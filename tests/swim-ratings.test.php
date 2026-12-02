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

echo "Rating catalogue cache and SQLite vote checks passed.\n";
