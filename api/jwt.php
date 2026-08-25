<?php
/**
 * Minimal dependency-free HS256 JWT encode/decode, sufficient for this app's
 * needs without pulling in Composer on shared hosting.
 */

/**
 * Base64url-encodes a string per the JWT spec.
 *
 * @param string $data
 * @return string
 */
function jwt_base64url_encode(string $data): string
{
    return rtrim(strtr(base64_encode($data), '+/', '-_'), '=');
}

/**
 * Base64url-decodes a string per the JWT spec.
 *
 * @param string $data
 * @return string|false
 */
function jwt_base64url_decode(string $data)
{
    $padded = str_pad($data, strlen($data) % 4 === 0 ? strlen($data) : strlen($data) + (4 - strlen($data) % 4), '=');
    return base64_decode(strtr($padded, '-_', '+/'));
}

/**
 * Signs a payload into a compact HS256 JWT.
 *
 * @param array  $payload    Claims to encode. `exp` is added automatically.
 * @param string $secret     HMAC signing secret.
 * @param int    $expirySecs Seconds from now until expiry.
 * @return string
 */
function jwt_encode(array $payload, string $secret, int $expirySecs): string
{
    $header = ['typ' => 'JWT', 'alg' => 'HS256'];
    $payload['iat'] = time();
    $payload['exp'] = time() + $expirySecs;

    $segments = [
        jwt_base64url_encode(json_encode($header)),
        jwt_base64url_encode(json_encode($payload)),
    ];

    $signature = hash_hmac('sha256', implode('.', $segments), $secret, true);
    $segments[] = jwt_base64url_encode($signature);

    return implode('.', $segments);
}

/**
 * Verifies and decodes a compact HS256 JWT.
 *
 * @param string $token
 * @param string $secret
 * @return array|null Decoded payload, or null if invalid/expired.
 */
function jwt_decode(string $token, string $secret): ?array
{
    $parts = explode('.', $token);
    if (count($parts) !== 3) {
        return null;
    }

    [$headerB64, $payloadB64, $signatureB64] = $parts;

    $expectedSignature = hash_hmac('sha256', $headerB64 . '.' . $payloadB64, $secret, true);
    $actualSignature = jwt_base64url_decode($signatureB64);

    if ($actualSignature === false || !hash_equals($expectedSignature, $actualSignature)) {
        return null;
    }

    $payload = json_decode(jwt_base64url_decode($payloadB64), true);
    if (!is_array($payload)) {
        return null;
    }

    if (!isset($payload['exp']) || time() >= $payload['exp']) {
        return null;
    }

    return $payload;
}
