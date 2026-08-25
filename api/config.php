<?php
/**
 * Loads the environment-specific settings from .config.json and caches them
 * for the lifetime of the request.
 *
 * @return array Decoded configuration array.
 */
function get_config(): array
{
    static $config = null;

    if ($config === null) {
        $path = __DIR__ . '/.config.json';
        $raw = file_get_contents($path);
        $config = json_decode($raw, true);

        if (!is_array($config)) {
            http_response_code(500);
            header('Content-Type: application/json; charset=utf-8');
            echo json_encode(['success' => false, 'error' => 'Server configuration is invalid.']);
            exit;
        }
    }

    return $config;
}
