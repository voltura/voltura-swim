<?php
declare(strict_types=1);

require __DIR__ . '/../hosting/swim-report.php';

function checkReport(bool $condition, string $reason): void
{
    if (!$condition) {
        throw new RuntimeException($reason);
    }
}

$body = ['name' => 'Åby simhall', 'municipality' => 'Mölndal', 'website' => 'https://www.molndal.se/',
    'details' => "Publikt bad\nMed motionssim.", 'company' => ''];
$report = reportPayload(json_encode($body, JSON_THROW_ON_ERROR));
checkReport($report !== null && $report['name'] === 'Åby simhall', 'Valid report keeps Swedish text.');
$unicodeUrl = 'https://example.com/' . rawurlencode(str_repeat('å', 90));
checkReport(reportPayload(json_encode(array_replace($body, ['website' => $unicodeUrl])))['website'] === $unicodeUrl,
    'Website URLs remain valid after browser percent-encoding.');
checkReport(reportPayload('{"name":"a"}') === null, 'Municipality is required.');
checkReport(reportPayload(str_repeat('x', REPORT_MAX_BYTES + 1)) === null, 'Oversize request rejected.');
checkReport(reportPayload(json_encode(array_replace($body, ['company' => 'spam']))) === null, 'Honeypot rejected.');
checkReport(reportPayload(json_encode(array_replace($body, ['website' => 'ftp://example.com/']))) === null, 'Non-web scheme rejected.');
checkReport(reportPayload(json_encode(array_replace($body, ['name' => "bad\nheader"]))) === null, 'Control character rejected.');

$storage = sys_get_temp_dir() . DIRECTORY_SEPARATOR . 'voltura-swim-test-' . bin2hex(random_bytes(6));
$sent = 0;
$send = static function (array $current) use (&$sent): bool {
    $sent++;
    return $current['name'] !== 'Unavailable transport';
};
try {
    $now = 1_798_000_000;
    checkReport(deliverPoolReport($report, '192.0.2.1', $send, $storage, $now) === 200, 'Valid report delivered.');
    checkReport(deliverPoolReport($report, '192.0.2.1', $send, $storage, $now + 5) === 200 && $sent === 1,
        'Retry does not deliver another copy.');
    $lock = fopen($storage . DIRECTORY_SEPARATOR . 'delivery.json.lock', 'c');
    checkReport($lock !== false && flock($lock, LOCK_EX | LOCK_NB), 'The delivery lock can be held by another request.');
    try {
        checkReport(deliverPoolReport($report, '192.0.2.1', $send, $storage, $now + 5) === 503 && $sent === 1,
            'A busy report endpoint returns a retryable response without sending mail.');
    } finally {
        fclose($lock);
    }
    foreach (['Pool 2', 'Pool 3'] as $name) {
        checkReport(deliverPoolReport(array_replace($report, ['name' => $name]), '192.0.2.1', $send, $storage, $now) === 200,
            'Early reports accepted.');
    }
    checkReport(deliverPoolReport(array_replace($report, ['name' => 'Pool 4']), '192.0.2.1', $send, $storage, $now) === 429 && $sent === 3,
        'Limit avoids extra delivery.');
    checkReport(deliverPoolReport(array_replace($report, ['name' => 'Unavailable transport']), '192.0.2.2', $send, $storage, $now) === 503,
        'Transport failure reported to client.');
    checkReport(deliverPoolReport($report, '192.0.2.1', $send, $storage, $now + 901) === 200, 'Limit expires.');

    $retry = array_replace($report, ['name' => 'Retry Pool']);
    checkReport(deliverPoolReport($retry, '192.0.2.2', static fn(): bool => false, $storage, $now + 905) === 503,
        'Definite transport failure leaves the report retryable.');
    checkReport(deliverPoolReport($retry, '192.0.2.2', $send, $storage, $now + 906) === 200,
        'Retry after transport recovers sends the report.');

    $unconfirmed = array_replace($report, ['name' => 'Interrupted delivery']);
    try {
        deliverPoolReport($unconfirmed, '192.0.2.3', static function (): bool {
            throw new RuntimeException('Simulated interruption during delivery');
        }, $storage, $now + 907);
        checkReport(false, 'Interrupted delivery propagates to the handler.');
    } catch (RuntimeException $error) {
        checkReport($error->getMessage() === 'Simulated interruption during delivery', 'Delivery interrupted as expected.');
    }
    $before = $sent;
    checkReport(deliverPoolReport($unconfirmed, '192.0.2.3', $send, $storage, $now + 908) === 503 && $sent === $before,
        'An uncertain delivery stays unconfirmed and is not sent again on immediate retry.');

    file_put_contents($storage . DIRECTORY_SEPARATOR . 'delivery.json', '[');
    try {
        deliverPoolReport($retry, '192.0.2.2', $send, $storage, $now + 909);
        checkReport(false, 'Unreadable ledger prevents sending.');
    } catch (RuntimeException $error) {
        checkReport($error->getMessage() === 'Invalid report delivery ledger' && $sent === $before,
            'Corrupt ledger does not reset duplicate protection or send mail.');
    }
    echo "Missing-pool validation, retry and delivery checks passed.\n";
} finally {
    if (is_dir($storage)) {
        unlink($storage . DIRECTORY_SEPARATOR . 'delivery.json');
        unlink($storage . DIRECTORY_SEPARATOR . 'delivery.json.lock');
        rmdir($storage);
    }
}
