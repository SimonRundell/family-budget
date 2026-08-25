<?php
/**
 * POST /api/auth/forgot-password
 * Issues a time-limited reset token. Always responds success (does not leak
 * whether an email is registered).
 */
require_once __DIR__ . '/../cors.php';
require_once __DIR__ . '/../db.php';
require_once __DIR__ . '/../response.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_error('Method not allowed.', 405);
}

$body = json_body();
$email = trim(strtolower($body['email'] ?? ''));

if ($email === '') {
    json_error('Email is required.');
}

$db = get_db();
$stmt = $db->prepare('SELECT id FROM families WHERE email = ?');
$stmt->execute([$email]);
$family = $stmt->fetch();

$config = get_config();
$devToken = null;

if ($family) {
    $familyId = (int)$family['id'];
    $randomPart = bin2hex(random_bytes(32));
    $token = $familyId . '.' . $randomPart;
    $tokenHash = hash('sha256', $token);
    $expiresAt = (new DateTime())->modify('+1 hour')->format('Y-m-d H:i:s');

    $insert = $db->prepare(
        'INSERT INTO password_resets (family_id, token_hash, expires_at) VALUES (?, ?, ?)'
    );
    $insert->execute([$familyId, $tokenHash, $expiresAt]);

    if (!empty($config['mail']['enabled'])) {
        $resetUrl = ($config['mail']['app_url'] ?? '') . '/reset-password?token=' . urlencode($token);
        @mail(
            $email,
            'Reset your Family Budget password',
            "Use this link within 1 hour to reset your password:\n\n{$resetUrl}",
            'From: ' . ($config['mail']['from_name'] ?? 'Family Budget') . ' <' . ($config['mail']['from_address'] ?? 'no-reply@example.com') . '>'
        );
    } elseif (($config['environment'] ?? '') === 'local') {
        // No SMTP configured locally: surface the token directly so the reset flow is testable.
        $devToken = $token;
    }
}

$response = ['message' => 'If that email is registered, a reset link has been sent.'];
if ($devToken !== null) {
    $response['dev_token'] = $devToken;
}

json_success($response);
