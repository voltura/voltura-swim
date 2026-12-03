<?php
declare(strict_types=1);

require __DIR__ . '/../hosting/swim-ratings.php';

function checkRatings(bool $condition, string $reason): void
{
    if (!$condition) {
        throw new RuntimeException($reason);
    }
}

$db = swimRatingsDb(':memory:');
$time = 1_798_000_000;
$stamp = '2026-12-03T00:00:00.000Z';
$pointer = ['version' => 1, 'release' => '20261203T000000000Z', 'generatedAt' => $stamp, 'publishedAt' => $stamp];
$index = ['version' => 1, 'generatedAt' => $stamp, 'ids' => ['old-pool']];
$read = static fn(string $path) => $path === 'current.v1.json' ? $pointer : $index;
checkRatings(swimRatingFacility('old-pool', $read) === true, 'A published pool accepts votes.');
checkRatings(swimRatingFacility('missing', $read) === false, 'A valid index confirms a missing ID.');
checkRatings(swimRatingFacility('old-pool', static fn($path) => null) === null, 'Unavailable files return unknown.');
checkRatings(swimRatingFacility('old-pool', static fn($path) => $path === 'current.v1.json' ? $pointer
    : array_replace($index, ['ids' => ['old-pool', 'old-pool']])) === null, 'Duplicate IDs invalidate the index.');
$reads = 0;
checkRatings(swimRatingFacility('old-pool', static function ($path) use (&$reads, $pointer, $index) {
    $reads++;
    return match ($reads) {
        1 => $pointer,
        2 => null,
        3 => array_replace($pointer, ['release' => '20261203T003000000Z']),
        4 => $path === 'releases/20261203T003000000Z/facility-ids.v1.json' ? $index : null,
    };
}) === true && $reads === 4, 'Pruning races re-read the changed pointer once.');

$vote = ['facility' => 'old-pool', 'voter' => str_repeat('a', 64), 'stars' => 3];
checkRatings(saveSwimRating($db, $vote, '192.0.2.1', $time) === ['count' => 1, 'average' => 3.0],
    'First vote is counted.');
$vote['stars'] = 5;
checkRatings(saveSwimRating($db, $vote, '192.0.2.1', $time) === ['count' => 1, 'average' => 5.0],
    'A retry or edit updates the same vote.');
$vote['stars'] = null;
checkRatings(saveSwimRating($db, $vote, '192.0.2.1', $time) === ['count' => 0, 'average' => 0.0],
    'Removing a vote updates the public summary.');

$db = swimRatingsDb(':memory:');
$day = intdiv($time, 86400) * 86400;
$first = ['facility' => 'pool-a', 'voter' => str_repeat('a', 64), 'stars' => 3];
foreach (['a', 'b', 'c'] as $token) {
    checkRatings(saveSwimRating($db, array_replace($first, ['voter' => str_repeat($token, 64)]),
        '192.0.2.1', $day) !== null, 'The same address can create a few distinct votes for a facility.');
}
$fourth = array_replace($first, ['voter' => str_repeat('d', 64)]);
checkRatings(saveSwimRating($db, $fourth, '192.0.2.1', $day + 3600) === null,
    'The daily first-vote limit survives the hourly write limit resetting.');
checkRatings(saveSwimRating($db, array_replace($first, ['stars' => 4]), '192.0.2.1', $day + 3600)['count'] === 3,
    'Edits still work after the facility limit.');
checkRatings(saveSwimRating($db, array_replace($first, ['stars' => null]), '192.0.2.1', $day + 3600)['count'] === 2,
    'Removal still works after the facility limit.');
checkRatings(saveSwimRating($db, $first, '192.0.2.1', $day + 3600)['count'] === 3,
    'Restoring the same voter’s rating does not use another slot.');
checkRatings(saveSwimRating($db, array_replace($fourth, ['facility' => 'pool-b']), '192.0.2.1', $day + 3600)['count'] === 1,
    'The same address can vote for another facility.');
checkRatings(saveSwimRating($db, array_replace($fourth, ['voter' => str_repeat('e', 64)]), '192.0.2.2', $day + 3600)['count'] === 4,
    'Another address can create a rating for the same facility.');
checkRatings(saveSwimRating($db, $fourth, '192.0.2.1', $day + 86400)['count'] === 5,
    'The facility allowance renews the next day.');

$legacy = new PDO('sqlite::memory:');
$legacy->exec("CREATE TABLE votes (facility TEXT NOT NULL, voter TEXT NOT NULL, stars INTEGER NOT NULL,
    PRIMARY KEY (facility, voter)) WITHOUT ROWID;
    INSERT INTO votes VALUES ('pool-a', 'existing-a', 2), ('pool-a', 'existing-b', 5);");
initializeSwimRatingTotals($legacy);
checkRatings(swimRatingSummary($legacy) === ['pool-a' => ['count' => 2, 'average' => 3.5]],
    'Existing databases keep ratings when the totals table is added.');
$legacy->exec("UPDATE votes SET stars=3 WHERE voter = 'existing-a';
    DELETE FROM votes WHERE voter = 'existing-b';
    INSERT INTO votes VALUES ('pool-b', 'existing-b', 4);");
initializeSwimRatingTotals($legacy);
checkRatings(swimRatingSummary($legacy) === [
    'pool-a' => ['count' => 1, 'average' => 3.0], 'pool-b' => ['count' => 1, 'average' => 4.0],
], 'Totals stay current with writes from the previous endpoint and a repeated migration.');

echo "Rating release index and SQLite vote checks passed.\n";
