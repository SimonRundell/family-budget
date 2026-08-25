<?php
/**
 * POST /api/auth/reset-password
 * Consumes a token issued by forgot-password.php and sets a new password.
 */
require_once __DIR__ . '/../cors.php';
require_once __DIR__ . '/../db.php';
require_once __DIR__ . '/../response.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_error('Method not allowed.', 405);
}

$body = json_body();
$token = (string)($body['token'] ?? '');
$password = (string)($body['password'] ?? '');

if ($token === '' || $password === '') {
    json_error('Token and new password are required.');
}

if (strlen($password) < 8 || !preg_match('/[A-Za-z]/', $password) || !preg_match('/[0-9]/', $password)) {
    json_error('Password must be at least 8 characters and include a letter and a number.');
}

if (!str_contains($token, '.')) {
    json_error('Invalid or expired reset link.', 400);
}

[$familyId, ] = explode('.', $token, 2);
if (!ctype_digit($familyId)) {
    json_error('Invalid or expired reset link.', 400);
}

$db = get_db();
$stmt = $db->prepare(
    'SELECT id, token_hash FROM password_resets WHERE family_id = ? AND used = 0 AND expires_at > NOW()'
);
$stmt->execute([$familyId]);

$tokenHash = hash('sha256', $token);
$matchedId = null;
foreach ($stmt->fetchAll() as $row) {
    if (hash_equals($row['token_hash'], $tokenHash)) {
        $matchedId = (int)$row['id'];
        break;
    }
}

if ($matchedId === null) {
    json_error('Invalid or expired reset link.', 400);
}

$db->beginTransaction();
try {
    $db->prepare('UPDATE families SET password_hash = ? WHERE id = ?')
        ->execute([password_hash($password, PASSWORD_BCRYPT), $familyId]);
    $db->prepare('UPDATE password_resets SET used = 1 WHERE id = ?')->execute([$matchedId]);
    $db->commit();
} catch (Throwable $e) {
    $db->rollBack();
    json_error('Could not reset password. Please try again.', 500);
}

json_success(['message' => 'Password updated. You can now log in.']);
