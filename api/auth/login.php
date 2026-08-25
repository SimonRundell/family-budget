<?php
/**
 * POST /api/auth/login
 * Validates family credentials, rate-limits repeated failures, returns a JWT.
 */
require_once __DIR__ . '/../cors.php';
require_once __DIR__ . '/../db.php';
require_once __DIR__ . '/../jwt.php';
require_once __DIR__ . '/../response.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_error('Method not allowed.', 405);
}

$body = json_body();
$email = trim(strtolower($body['email'] ?? ''));
$password = (string)($body['password'] ?? '');
$ip = $_SERVER['REMOTE_ADDR'] ?? 'unknown';

if ($email === '' || $password === '') {
    json_error('Email and password are required.');
}

$db = get_db();

$windowStart = (new DateTime())->modify('-15 minutes')->format('Y-m-d H:i:s');
$attemptsStmt = $db->prepare(
    'SELECT COUNT(*) FROM login_attempts WHERE email = ? AND success = 0 AND attempted_at > ?'
);
$attemptsStmt->execute([$email, $windowStart]);
if ((int)$attemptsStmt->fetchColumn() >= 5) {
    json_error('Too many failed attempts. Please try again in 15 minutes.', 429);
}

$logAttempt = function (bool $success) use ($db, $email, $ip) {
    $stmt = $db->prepare('INSERT INTO login_attempts (email, ip_address, success) VALUES (?, ?, ?)');
    $stmt->execute([$email, $ip, $success ? 1 : 0]);
};

$stmt = $db->prepare('SELECT id, email, password_hash, family_name, currency FROM families WHERE email = ?');
$stmt->execute([$email]);
$family = $stmt->fetch();

if (!$family || !password_verify($password, $family['password_hash'])) {
    $logAttempt(false);
    json_error('Incorrect email or password.', 401);
}

$logAttempt(true);

$config = get_config();
$token = jwt_encode(
    ['family_id' => (int)$family['id'], 'email' => $family['email']],
    $config['jwt']['secret'],
    $config['jwt']['expiry_seconds']
);

json_success([
    'token' => $token,
    'family' => [
        'id' => (int)$family['id'],
        'email' => $family['email'],
        'family_name' => $family['family_name'],
        'currency' => $family['currency'],
    ],
]);
