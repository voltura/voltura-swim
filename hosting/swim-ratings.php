<?php
declare(strict_types=1);

const SWIM_RATINGS_ORIGIN = 'https://swim.voltura.se';
const SWIM_RATINGS_LIMIT = 60;
const SWIM_NEW_VOTES_PER_FACILITY_DAILY = 3;

function swimRatingsDb(string $path): PDO
{
    $db = new PDO('sqlite:' . $path);
    $db->exec('PRAGMA busy_timeout = 4000');
    $db->exec('CREATE TABLE IF NOT EXISTS votes (
        facility TEXT NOT NULL, voter TEXT NOT NULL, stars INTEGER NOT NULL CHECK (stars BETWEEN 1 AND 5),
        PRIMARY KEY (facility, voter)
    ) WITHOUT ROWID;
    CREATE TABLE IF NOT EXISTS vote_limits (
        rate_key TEXT NOT NULL, hour INTEGER NOT NULL, writes INTEGER NOT NULL, PRIMARY KEY (rate_key, hour)
    ) WITHOUT ROWID;
    CREATE TABLE IF NOT EXISTS vote_creations (
        day INTEGER NOT NULL, rate_key TEXT NOT NULL, facility TEXT NOT NULL, voter TEXT NOT NULL,
        PRIMARY KEY (day, rate_key, facility, voter)
    ) WITHOUT ROWID;
    CREATE TABLE IF NOT EXISTS config (name TEXT PRIMARY KEY, value TEXT NOT NULL, checked INTEGER NOT NULL DEFAULT 0)');
    initializeSwimRatingTotals($db);
    return $db;
}

function initializeSwimRatingTotals(PDO $db): void
{
    if ($db->query("SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = 'rating_totals'")->fetchColumn()) {
        return;
    }
    // Keep totals in step with every vote, including writes by the previous endpoint during rollback.
    $db->beginTransaction();
    try {
        $db->exec('CREATE TABLE IF NOT EXISTS rating_totals (
            facility TEXT PRIMARY KEY, count INTEGER NOT NULL, points INTEGER NOT NULL
        ) WITHOUT ROWID;
        INSERT OR IGNORE INTO rating_totals SELECT facility, COUNT(*), SUM(stars) FROM votes GROUP BY facility;
        CREATE TRIGGER IF NOT EXISTS rating_total_added AFTER INSERT ON votes BEGIN
            INSERT INTO rating_totals VALUES (NEW.facility, 1, NEW.stars)
                ON CONFLICT(facility) DO UPDATE SET count = count + 1, points = points + NEW.stars;
        END;
        CREATE TRIGGER IF NOT EXISTS rating_total_edited AFTER UPDATE OF stars ON votes BEGIN
            UPDATE rating_totals SET points = points + NEW.stars - OLD.stars WHERE facility = OLD.facility;
        END;
        CREATE TRIGGER IF NOT EXISTS rating_total_removed AFTER DELETE ON votes BEGIN
            UPDATE rating_totals SET count = count - 1, points = points - OLD.stars WHERE facility = OLD.facility;
            DELETE FROM rating_totals WHERE facility = OLD.facility AND count = 0;
        END;');
        $db->commit();
    } catch (Throwable $error) {
        $db->rollBack();
        throw $error;
    }
}

function swimRatingRequest(string $body): ?array
{
    if (strlen($body) > 1024) {
        return null;
    }
    $data = json_decode($body, true, 5);
    if (!is_array($data) || !is_string($data['facility'] ?? null) || !is_string($data['voter'] ?? null)
        || !preg_match('/\A[a-z0-9][a-z0-9-]{0,99}\z/', $data['facility'])
        || !preg_match('/\A[a-f0-9]{64}\z/', $data['voter']) || !array_key_exists('stars', $data)
        || ($data['stars'] !== null && (!is_int($data['stars']) || $data['stars'] < 1 || $data['stars'] > 5))) {
        return null;
    }
    return $data;
}

function swimRatingFacility(string $facility, callable $read): ?bool
{
    $pointer = $read('current.v1.json');
    for ($attempt = 0; $attempt < 2; $attempt++) {
        $release = $pointer['release'] ?? null;
        if (($pointer['version'] ?? null) !== 1 || !is_string($release)
            || !preg_match('/\\A[0-9]{8}T[0-9]{9}Z\\z/', $release)) {
            return null;
        }
        foreach (['generatedAt', 'publishedAt'] as $name) {
            $value = $pointer[$name] ?? null;
            if (!is_string($value) || !preg_match('/\\A[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{2}:[0-9]{2}:[0-9]{2}(?:\\.[0-9]{3})?Z\\z/', $value)
                || strtotime($value) === false) {
                return null;
            }
        }
        $index = $read('releases/' . $release . '/facility-ids.v1.json');
        if ($index === null && $attempt === 0) {
            $next = $read('current.v1.json');
            if (($next['release'] ?? null) !== $release) {
                $pointer = $next;
                continue;
            }
        }
        $ids = $index['ids'] ?? null;
        if (($index['version'] ?? null) !== 1 || ($index['generatedAt'] ?? null) !== $pointer['generatedAt']
            || !is_array($ids) || !array_is_list($ids) || !$ids) {
            return null;
        }
        $known = [];
        foreach ($ids as $id) {
            if (!is_string($id) || !preg_match('/\\A[a-z0-9][a-z0-9-]{0,99}\\z/', $id) || isset($known[$id])) {
                return null;
            }
            $known[$id] = true;
        }
        return isset($known[$facility]);
    }
    return null;
}

function swimRatingSummary(PDO $db, ?string $facility = null): array
{
    $query = $db->prepare('SELECT facility, count, 1.0 * points / count AS average FROM rating_totals'
        . ($facility === null ? '' : ' WHERE facility = ?'));
    $query->execute($facility === null ? [] : [$facility]);
    $ratings = [];
    foreach ($query as $row) {
        $ratings[$row['facility']] = ['count' => (int)$row['count'], 'average' => (float)$row['average']];
    }
    return $ratings;
}

function allowSwimVoteCreation(PDO $db, string $facility, string $voter, string $rateKey, int $day): bool
{
    $existing = $db->prepare('SELECT 1 FROM votes WHERE facility = ? AND voter = ?');
    $existing->execute([$facility, $voter]);
    if ($existing->fetchColumn() !== false) {
        return true;
    }

    $db->prepare('DELETE FROM vote_creations WHERE day < ?')->execute([$day]);
    $created = $db->prepare('SELECT COUNT(*) AS total, MAX(voter = ?) AS seen FROM vote_creations
        WHERE day = ? AND rate_key = ? AND facility = ?');
    $created->execute([$voter, $day, $rateKey, $facility]);
    $usage = $created->fetch(PDO::FETCH_ASSOC);
    if ((int)$usage['seen'] === 1) {
        return true;
    }
    if ((int)$usage['total'] >= SWIM_NEW_VOTES_PER_FACILITY_DAILY) {
        return false;
    }

    $db->prepare('INSERT INTO vote_creations (day, rate_key, facility, voter) VALUES (?, ?, ?, ?)')
        ->execute([$day, $rateKey, $facility, $voter]);
    return true;
}

function saveSwimRating(PDO $db, array $vote, string $address, int $now): ?array
{
    $id = $vote['facility'];
    $voter = hash('sha256', $vote['voter']);
    $hour = intdiv($now, 3600);
    $db->beginTransaction();
    try {
        $db->exec("INSERT OR IGNORE INTO config (name, value) VALUES ('rate_key', lower(hex(randomblob(32))))");
        $secret = $db->query("SELECT value FROM config WHERE name = 'rate_key'")->fetchColumn();
        $key = hash_hmac('sha256', $address, $secret);
        $db->prepare('DELETE FROM vote_limits WHERE hour < ?')->execute([$hour]);
        $limit = $db->prepare('INSERT INTO vote_limits (rate_key, hour, writes) VALUES (?, ?, 1)
            ON CONFLICT(rate_key, hour) DO UPDATE SET writes = writes + 1 WHERE writes < ' . SWIM_RATINGS_LIMIT);
        $limit->execute([$key, $hour]);
        if ($limit->rowCount() === 0) {
            $db->rollBack();
            return null;
        }
        if ($vote['stars'] === null) {
            $db->prepare('DELETE FROM votes WHERE facility = ? AND voter = ?')->execute([$id, $voter]);
        } else {
            if (!allowSwimVoteCreation($db, $id, $voter, $key, intdiv($now, 86400))) {
                $db->rollBack();
                return null;
            }
            $db->prepare('INSERT INTO votes (facility, voter, stars) VALUES (?, ?, ?)
                ON CONFLICT(facility, voter) DO UPDATE SET stars = excluded.stars')->execute([$id, $voter, $vote['stars']]);
        }
        $summary = swimRatingSummary($db, $id)[$id] ?? ['count' => 0, 'average' => 0.0];
        $db->commit();
        return $summary;
    } catch (Throwable $error) {
        if ($db->inTransaction()) {
            $db->rollBack();
        }
        throw $error;
    }
}

function handleSwimRatings(): void
{
    $method = $_SERVER['REQUEST_METHOD'] ?? '';
    $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
    $nativePost = $method === 'POST' && $origin === ''
        && ($_SERVER['HTTP_X_VOLTURA_SWIM_CLIENT'] ?? '') === 'ios-v1';
    header('Content-Type: application/json; charset=utf-8');
    header('X-Content-Type-Options: nosniff');
    header('Cache-Control: no-store');
    header('Vary: Origin');
    if ($origin === SWIM_RATINGS_ORIGIN) {
        header('Access-Control-Allow-Origin: ' . SWIM_RATINGS_ORIGIN);
        header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
        header('Access-Control-Allow-Headers: Content-Type');
    } elseif ($method !== 'GET' && !$nativePost) {
        http_response_code(403);
        return;
    }
    if ($method === 'OPTIONS') {
        http_response_code(204);
        return;
    }
    if (!in_array($method, ['GET', 'POST'], true)) {
        header('Allow: GET, POST, OPTIONS');
        http_response_code(405);
        return;
    }
    try {
        if ($method === 'POST') {
            $type = strtolower(trim(explode(';', $_SERVER['CONTENT_TYPE'] ?? '')[0]));
            $body = $type === 'application/json' ? file_get_contents('php://input', false, null, 0, 1025) : false;
            $vote = is_string($body) ? swimRatingRequest($body) : null;
            if ($vote === null) {
                http_response_code(400);
                return;
            }
        }
        $staging = basename(__DIR__) === 'staging';
        $storage = dirname(__DIR__, $staging ? 3 : 2) . '/httpd.private/voltura-swim';
        if (!is_dir($storage) || !is_writable($storage)) {
            throw new RuntimeException('Private rating storage unavailable');
        }
        $db = swimRatingsDb($storage . ($staging ? '/voltura-swim-ratings-staging.sqlite' : '/voltura-swim-ratings.sqlite'));
        if ($method === 'GET') {
            $body = json_encode(['ratings' => (object)swimRatingSummary($db)], JSON_THROW_ON_ERROR);
            header('Cache-Control: public, max-age=30');
            echo $body;
            return;
        }
        $time = time();
        $readIndex = static function (string $path, string $marketPath = ''): ?array {
            $limit = $path === 'current.v1.json' ? 2048 : 262144;
            $body = @file_get_contents(__DIR__ . '/data/' . $marketPath . $path, false, null, 0, $limit + 1);
            $json = is_string($body) && strlen($body) <= $limit ? json_decode($body, true, 6) : null;
            return is_array($json) ? $json : null;
        };
        $marketPath = preg_match('/^(ax|no|fi|dk|is)-/', $vote['facility'], $market) ? $market[1] . '/' : '';
        $known = swimRatingFacility($vote['facility'], static fn(string $path): ?array => $readIndex($path, $marketPath));
        if ($known === null) {
            http_response_code(503);
            return;
        }
        if (!$known) {
            http_response_code(404);
            return;
        }
        $summary = saveSwimRating($db, $vote, $_SERVER['REMOTE_ADDR'] ?? '', $time);
        if ($summary === null) {
            http_response_code(429);
            return;
        }
        echo json_encode($summary, JSON_THROW_ON_ERROR);
    } catch (Throwable $error) {
        error_log('Voltura Swim ratings: ' . $error->getMessage());
        http_response_code(503);
    }
}

if (PHP_SAPI !== 'cli') {
    handleSwimRatings();
}
