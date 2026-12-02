<?php
declare(strict_types=1);

const REPORT_ORIGIN = 'https://swim.voltura.se';
const REPORT_MAILBOX = 'swim@voltura.se';
const REPORT_MAX_BYTES = 8192;

function reportText(array $input, string $key, int $maxLength, bool $multiLine = false): ?string
{
    $value = $input[$key] ?? '';
    if (!is_string($value) || !preg_match('//u', $value)) {
        return null;
    }
    $value = trim(str_replace(["\r\n", "\r"], "\n", $value));
    if (preg_match($multiLine ? '/[\x00-\x08\x0B-\x1F\x7F]/' : '/[\x00-\x1F\x7F]/', $value)) {
        return null;
    }
    $length = preg_match_all('/./us', $value);
    return $length !== false && $length <= $maxLength ? $value : null;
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
    $name = reportText($input, 'name', 120);
    $municipality = reportText($input, 'municipality', 90);
    $website = reportText($input, 'website', 500);
    $details = reportText($input, 'details', 1200, true);
    $company = reportText($input, 'company', 200);
    if (!$name || !$municipality || $website === null || $details === null || $company !== '') {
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
    return compact('name', 'municipality', 'website', 'details');
}

function sendPoolReport(array $report): bool
{
    $message = "Pool: {$report['name']}\nMunicipality: {$report['municipality']}";
    if ($report['website'] !== '') {
        $message .= "\nOfficial website: {$report['website']}";
    }
    if ($report['details'] !== '') {
        $message .= "\n\nDetails:\n{$report['details']}";
    }
    return @mail(REPORT_MAILBOX, 'Voltura Swim: Missing pool', chunk_split(base64_encode($message)), [
        'From' => 'Voltura Swim <' . REPORT_MAILBOX . '>',
        'MIME-Version' => '1.0',
        'Content-Type' => 'text/plain; charset=UTF-8',
        'Content-Transfer-Encoding' => 'base64',
    ]);
}

function deliverPoolReport(array $report, string $address, callable $send, string $storage, int $now): int
{
    if (!is_dir($storage) && !@mkdir($storage, 0700) && !is_dir($storage)) {
        return 503;
    }
    $handle = @fopen($storage . DIRECTORY_SEPARATOR . 'delivery.json', 'c+');
    if ($handle === false) {
        return 503;
    }
    try {
        if (!flock($handle, LOCK_EX)) {
            return 503;
        }
        $stored = json_decode(stream_get_contents($handle), true);
        $recent = array_values(array_filter(is_array($stored) ? $stored : [], static fn(array $item): bool => $item['time'] > $now - 3600));
        $origin = hash('sha256', $address);
        $id = hash('sha256', json_encode($report, JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR));
        $fromAddress = 0;
        foreach ($recent as $entry) {
            if ($entry['id'] === $id && $entry['time'] > $now - 900) {
                return 200;
            }
            if ($entry['origin'] === $origin && $entry['time'] > $now - 900) {
                $fromAddress++;
            }
        }
        if ($fromAddress >= 3 || count($recent) >= 30) {
            return 429;
        }
        if (!$send($report)) {
            return 503;
        }
        $recent[] = ['time' => $now, 'origin' => $origin, 'id' => $id];
        rewind($handle);
        ftruncate($handle, 0);
        fwrite($handle, json_encode($recent, JSON_THROW_ON_ERROR));
        fflush($handle);
        return 200;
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
    if ($origin !== REPORT_ORIGIN) {
        http_response_code(403);
        echo '{"ok":false}';
        return;
    }
    header('Access-Control-Allow-Origin: ' . REPORT_ORIGIN);
    header('Access-Control-Allow-Methods: POST, OPTIONS');
    header('Access-Control-Allow-Headers: Content-Type');
    $method = $_SERVER['REQUEST_METHOD'] ?? '';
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
            $storage = sys_get_temp_dir() . DIRECTORY_SEPARATOR . 'voltura-swim-' . substr(hash('sha256', __FILE__), 0, 20);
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
