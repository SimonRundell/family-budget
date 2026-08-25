<?php
/**
 * Shared CORS handler. Must be required first by every endpoint.
 *
 * In local development, reflects any http://localhost:PORT (or 127.0.0.1:PORT)
 * origin so Vite's dev server is accepted regardless of which port it picked.
 * In production, only the configured production origin is allowed.
 */
require_once __DIR__ . '/config.php';

$config = get_config();
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
$allowedOrigin = null;

if (!empty($config['cors']['allow_localhost_dev']) && preg_match('#^https?://(localhost|127\.0\.0\.1):\d+$#', $origin)) {
    $allowedOrigin = $origin;
} elseif ($origin !== '' && $origin === ($config['cors']['production_origin'] ?? null)) {
    $allowedOrigin = $origin;
}

if ($allowedOrigin !== null) {
    header('Access-Control-Allow-Origin: ' . $allowedOrigin);
}

header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Authorization, Content-Type');
header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}
