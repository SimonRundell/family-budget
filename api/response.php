<?php
/**
 * Helpers for emitting the standard { success, data|error } response envelope.
 */

/**
 * Emits a successful JSON response and terminates the script.
 *
 * @param mixed $data   Payload to return under the "data" key.
 * @param int   $status HTTP status code.
 */
function json_success($data = null, int $status = 200): void
{
    http_response_code($status);
    echo json_encode(['success' => true, 'data' => $data]);
    exit;
}

/**
 * Emits an error JSON response and terminates the script.
 *
 * @param string $message Human-readable error message.
 * @param int    $status  HTTP status code.
 */
function json_error(string $message, int $status = 400): void
{
    http_response_code($status);
    echo json_encode(['success' => false, 'error' => $message]);
    exit;
}

/**
 * Decodes the JSON request body into an associative array.
 *
 * @return array
 */
function json_body(): array
{
    $raw = file_get_contents('php://input');
    $decoded = json_decode($raw, true);
    return is_array($decoded) ? $decoded : [];
}
