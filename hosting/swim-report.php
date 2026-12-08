<?php
declare(strict_types=1);

const REPORT_ORIGIN = 'https://swim.voltura.se';
const REPORT_MAILBOX = 'swim@voltura.se';
const REPORT_MAX_BYTES = 10_240;
const REPORT_CORRECTION_MAX_LENGTH = 1000;

function reportText(array $input, string $key, int $maxLength, bool $multiLine = false, bool $matchTextareaLimit = false): ?string
{
    $value = $input[$key] ?? '';
    if (!is_string($value) || !preg_match('//u', $value)) {
        return null;
    }
    $normalized = str_replace(["\r\n", "\r"], "\n", $value);
    $value = trim($normalized);
    if (preg_match($multiLine ? '/[\x00-\x08\x0B-\x1F\x7F]/' : '/[\x00-\x1F\x7F]/', $matchTextareaLimit ? $normalized : $value)) {
        return null;
    }
    $length = preg_match_all('/./us', $matchTextareaLimit ? $normalized : $value);
    // HTML maxlength counts UTF-16 code units, including two units for supplementary characters.
    $extra = $matchTextareaLimit ? preg_match_all('/[\x{10000}-\x{10FFFF}]/u', $normalized) : 0;
    return $length !== false && $extra !== false && $length + $extra <= $maxLength ? $value : null;
}

function reportPayload(string $body): ?array
{
    if (strlen($body) > REPORT_MAX_BYTES) {
        return null;
    }
    $input = json_decode($body, true, 8);
    if (!is_array($input)) {
        return null;
    }
    $type = array_key_exists('type', $input) ? $input['type'] : 'missing';
    if ($type !== 'missing' && $type !== 'correction') {
        return null;
    }
    $market = $input['market'] ?? 'se';
    if (!in_array($market, ['se', 'ax', 'no', 'fi', 'dk', 'is'], true)) {
        return null;
    }
    $name = reportText($input, 'name', 120);
    $municipality = reportText($input, 'municipality', 90);
    // URL encoding can expand a 500-character input before it reaches PHP.
    $website = reportText($input, 'website', 4600);
    $correction = $type === 'correction';
    $details = reportText($input, 'details', $correction ? REPORT_CORRECTION_MAX_LENGTH : 1200, true, $correction);
    $company = reportText($input, 'company', 200);
    if (!$name || !$municipality || $website === null || $details === null || ($correction && $details === '') || $company !== '') {
        return null;
    }
    if ($website !== '') {
        $parts = parse_url($website);
        if (!filter_var($website, FILTER_VALIDATE_URL) || !is_array($parts)
            || !in_array(strtolower($parts['scheme'] ?? ''), ['https', 'http'], true)
            || isset($parts['user']) || isset($parts['pass'])) {
            return null;
        }
    }
    $report = compact('name', 'municipality', 'website', 'details');
    if ($market !== 'se') {
        $report['market'] = $market;
    }
    return $correction ? $report + ['type' => $type] : $report;
}

function sendPoolReport(array $report): bool
{
    $message = "Pool: {$report['name']}\nMunicipality: {$report['municipality']}";
    if (isset($report['market'])) {
        $message .= "\nCatalogue: " . strtoupper($report['market']);
    }
    if ($report['website'] !== '') {
        $message .= "\nOfficial website: {$report['website']}";
    }
    if ($report['details'] !== '') {
        $message .= "\n\nDetails:\n{$report['details']}";
    }
    $subject = ($report['type'] ?? '') === 'correction' ? 'Voltura Swim: Suggested correction' : 'Voltura Swim: Missing pool';
    return @mail(REPORT_MAILBOX, $subject, chunk_split(base64_encode($message)), [
        'From' => 'Voltura Swim <' . REPORT_MAILBOX . '>',
        'MIME-Version' => '1.0',
        'Content-Type' => 'text/plain; charset=UTF-8',
        'Content-Transfer-Encoding' => 'base64',
    ]);
}

function writePoolReportLedger(string $path, array $entries): bool
{
    $encoded = json_encode($entries, JSON_THROW_ON_ERROR);
    $temporary = $path . '.' . bin2hex(random_bytes(6)) . '.tmp';
    try {
        return @file_put_contents($temporary, $encoded) === strlen($encoded) && @rename($temporary, $path);
    } finally {
        if (is_file($temporary)) {
            @unlink($temporary);
        }
    }
}

function deliverPoolReport(array $report, string $address, callable $send, string $storage, int $now): int
{
    if (!is_dir($storage) && !@mkdir($storage, 0700) && !is_dir($storage)) {
        return 503;
    }
    $path = $storage . DIRECTORY_SEPARATOR . 'delivery.json';
    $handle = @fopen($path . '.lock', 'c');
    if ($handle === false) {
        return 503;
    }
    try {
        if (!flock($handle, LOCK_EX | LOCK_NB)) {
            return 503;
        }
        $contents = file_exists($path) ? @file_get_contents($path) : '';
        // The previous writer could leave an empty file before the first successful send.
        $stored = $contents === '' ? [] : (is_string($contents) ? json_decode($contents) : null);
        if (!is_array($stored)) {
            throw new RuntimeException('Invalid report delivery ledger');
        }
        $recent = [];
        foreach ($stored as $item) {
            $entry = (array)$item;
            if (!is_object($item) || !is_int($entry['time'] ?? null)
                || !is_string($entry['origin'] ?? null) || !is_string($entry['id'] ?? null)
                || (array_key_exists('pending', $entry) && !is_bool($entry['pending']))) {
                throw new RuntimeException('Invalid report delivery ledger entry');
            }
            if ($entry['time'] > $now - 3600) {
                $recent[] = $entry;
            }
        }
        $origin = hash('sha256', $address);
        $id = hash('sha256', json_encode($report, JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR));
        $fromAddress = 0;
        foreach ($recent as $entry) {
            if ($entry['id'] === $id && $entry['time'] > $now - 900) {
                return ($entry['pending'] ?? false) ? 503 : 200;
            }
            if ($entry['origin'] === $origin && $entry['time'] > $now - 900) {
                $fromAddress++;
            }
        }
        if ($fromAddress >= 3 || count($recent) >= 30) {
            return 429;
        }
        // Reserve before mail delivery so uncertain outcomes cannot send a duplicate on retry.
        $entry = ['time' => $now, 'origin' => $origin, 'id' => $id];
        if (!writePoolReportLedger($path, [...$recent, $entry + ['pending' => true]])) {
            return 503;
        }
        $sent = $send($report);
        if (!writePoolReportLedger($path, $sent ? [...$recent, $entry] : $recent)) {
            throw new RuntimeException('Could not update report delivery ledger');
        }
        return $sent ? 200 : 503;
    } finally {
        fclose($handle);
    }
}

function handlePoolReport(): void
{
    header('Cache-Control: no-store');
    header('Content-Type: application/json; charset=utf-8');
    header('X-Content-Type-Options: nosniff');
    header('Vary: Origin');
    $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
    $method = $_SERVER['REQUEST_METHOD'] ?? '';
    $nativePost = $method === 'POST' && $origin === ''
        && ($_SERVER['HTTP_X_VOLTURA_SWIM_CLIENT'] ?? '') === 'ios-v1';
    if ($origin !== REPORT_ORIGIN && !$nativePost) {
        http_response_code(403);
        echo '{"ok":false}';
        return;
    }
    if ($origin === REPORT_ORIGIN) {
        header('Access-Control-Allow-Origin: ' . REPORT_ORIGIN);
        header('Access-Control-Allow-Methods: POST, OPTIONS');
        header('Access-Control-Allow-Headers: Content-Type');
    }
    if ($method === 'OPTIONS') {
        http_response_code(function_exists('mail') ? 204 : 503);
        return;
    }
    $status = 405;
    if ($method === 'POST') {
        $type = strtolower(trim(explode(';', $_SERVER['CONTENT_TYPE'] ?? '')[0]));
        $body = $type === 'application/json' ? file_get_contents('php://input', false, null, 0, REPORT_MAX_BYTES + 1) : false;
        $report = is_string($body) ? reportPayload($body) : null;
        if ($report === null) {
            $status = 400;
        } else {
            // Keep the existing delivery ledger across the move from the web root.
            $ledgerKey = dirname(__DIR__) . '/swim-report.php';
            $storage = sys_get_temp_dir() . DIRECTORY_SEPARATOR . 'voltura-swim-' . substr(hash('sha256', $ledgerKey), 0, 20);
            try {
                $status = deliverPoolReport($report, $_SERVER['REMOTE_ADDR'] ?? '', 'sendPoolReport', $storage, time());
            } catch (Throwable $failure) {
                error_log('Voltura Swim report delivery failed: ' . get_class($failure));
                $status = 503;
            }
        }
    }
    http_response_code($status);
    echo $status === 200 ? '{"ok":true}' : '{"ok":false}';
}

if (PHP_SAPI !== 'cli') {
    handlePoolReport();
}
