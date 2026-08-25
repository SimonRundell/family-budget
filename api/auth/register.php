<?php
/**
 * POST /api/auth/register
 * Creates a new family account, seeds default categories, and returns a JWT.
 */
require_once __DIR__ . '/../cors.php';
require_once __DIR__ . '/../db.php';
require_once __DIR__ . '/../jwt.php';
require_once __DIR__ . '/../response.php';
require_once __DIR__ . '/../default_categories.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_error('Method not allowed.', 405);
}

$body = json_body();
$familyName = trim($body['family_name'] ?? '');
$email = trim(strtolower($body['email'] ?? ''));
$password = (string)($body['password'] ?? '');
$currency = trim($body['currency'] ?? 'GBP') ?: 'GBP';

if ($familyName === '' || $email === '' || $password === '') {
    json_error('Family name, email and password are required.');
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    json_error('Enter a valid email address.');
}

if (strlen($password) < 8 || !preg_match('/[A-Za-z]/', $password) || !preg_match('/[0-9]/', $password)) {
    json_error('Password must be at least 8 characters and include a letter and a number.');
}

$db = get_db();

$existing = $db->prepare('SELECT id FROM families WHERE email = ?');
$existing->execute([$email]);
if ($existing->fetch()) {
    json_error('An account with that email already exists.', 409);
}

$passwordHash = password_hash($password, PASSWORD_BCRYPT);

$db->beginTransaction();

try {
    $insertFamily = $db->prepare(
        'INSERT INTO families (email, password_hash, family_name, currency) VALUES (?, ?, ?, ?)'
    );
    $insertFamily->execute([$email, $passwordHash, $familyName, $currency]);
    $familyId = (int)$db->lastInsertId();

    $insertCategory = $db->prepare(
        'INSERT INTO categories (family_id, name, type, icon, colour, is_default, sort_order) VALUES (?, ?, ?, ?, ?, 1, ?)'
    );
    foreach (default_categories() as $category) {
        $insertCategory->execute([
            $familyId,
            $category['name'],
            $category['type'],
            $category['icon'],
            $category['colour'],
            $category['sort_order'],
        ]);
    }

    $insertMember = $db->prepare(
        'INSERT INTO members (family_id, name, colour, icon, sort_order) VALUES (?, ?, ?, ?, 0)'
    );
    $insertMember->execute([$familyId, 'Household', '#2F6F6B', 'house']);

    $db->commit();
} catch (Throwable $e) {
    $db->rollBack();
    json_error('Could not create account. Please try again.', 500);
}

$config = get_config();
$token = jwt_encode(['family_id' => $familyId, 'email' => $email], $config['jwt']['secret'], $config['jwt']['expiry_seconds']);

json_success([
    'token' => $token,
    'family' => [
        'id' => $familyId,
        'email' => $email,
        'family_name' => $familyName,
        'currency' => $currency,
    ],
], 201);
