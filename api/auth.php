<?php
/**
 * Auth middleware: validates the Authorization: Bearer JWT on protected
 * endpoints and returns the decoded token payload (family_id, email).
 */
require_once __DIR__ . '/config.php';
require_once __DIR__ . '/jwt.php';
require_once __DIR__ . '/response.php';

/**
 * Requires a valid JWT and returns its payload, or halts the request with a
 * 401 response.
 *
 * @return array{family_id:int,email:string}
 */
function require_auth(): array
{
    $headers = function_exists('getallheaders') ? getallheaders() : [];
    $authHeader = $headers['Authorization'] ?? $_SERVER['HTTP_AUTHORIZATION'] ?? '';

    if (!preg_match('/^Bearer\s+(.+)$/i', $authHeader, $matches)) {
        json_error('Missing or malformed Authorization header.', 401);
    }

    $config = get_config();
    $payload = jwt_decode($matches[1], $config['jwt']['secret']);

    if ($payload === null || !isset($payload['family_id'])) {
        json_error('Invalid or expired token.', 401);
    }

    return $payload;
}
