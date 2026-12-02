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
$loads = 0;
$catalogue = ['facilities' => [['id' => 'old-pool']]];
$load = static function () use (&$loads, &$catalogue): ?array {
    $loads++;
    return $catalogue;
};

checkRatings(swimRatingFacility($db, 'old-pool', $time, $load) === true && $loads === 1,
    'First vote populates the facility catalogue.');
checkRatings(swimRatingFacility($db, 'old-pool', $time + 1, $load) === true && $loads === 1,
    'Known pools reuse the fresh catalogue.');
$catalogue['facilities'][] = ['id' => 'new-pool'];
checkRatings(swimRatingFacility($db, 'new-pool', $time + 31, $load) === true && $loads === 2,
    'Newly published pools refresh before the normal cache expiry.');
checkRatings(swimRatingFacility($db, 'unknown', $time + 32, $load) === false && $loads === 2,
    'A confirmed miss reuses the recently checked catalogue.');

$catalogue = null;
checkRatings(swimRatingFacility($db, 'old-pool', $time + 632, $load) === true && $loads === 3,
    'Known pools remain rateable when refreshing the stale catalogue fails.');
checkRatings(swimRatingFacility($db, 'unknown', $time + 633, $load) === null && $loads === 3,
    'An unknown facility against a stale catalogue is unconfirmed and skips immediate refetch.');
checkRatings(swimRatingFacility(swimRatingsDb(':memory:'), 'old-pool', $time, $load) === null,
    'Cold catalogue outage returns unavailable.');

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

echo "Rating catalogue cache and SQLite vote checks passed.\n";
