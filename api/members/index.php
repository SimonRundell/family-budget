<?php
/**
 * /api/members
 * GET    — list this family's members (active by default; ?include_inactive=1 to include deactivated)
 * POST   — create a member
 * PUT    — update a member (?id=)
 * DELETE — soft-delete (deactivate) a member (?id=)
 */
require_once __DIR__ . '/../cors.php';
require_once __DIR__ . '/../db.php';
require_once __DIR__ . '/../auth.php';
require_once __DIR__ . '/../response.php';

$auth = require_auth();
$familyId = $auth['family_id'];
$db = get_db();
$method = $_SERVER['REQUEST_METHOD'];
$id = isset($_GET['id']) ? (int)$_GET['id'] : null;

if ($method === 'GET') {
    $includeInactive = isset($_GET['include_inactive']) && $_GET['include_inactive'] === '1';
    $sql = 'SELECT id, name, colour, icon, is_active, sort_order FROM members WHERE family_id = ?';
    if (!$includeInactive) {
        $sql .= ' AND is_active = 1';
    }
    $sql .= ' ORDER BY sort_order ASC, id ASC';

    $stmt = $db->prepare($sql);
    $stmt->execute([$familyId]);
    json_success($stmt->fetchAll());
}

if ($method === 'POST') {
    $body = json_body();
    $name = trim($body['name'] ?? '');
    if ($name === '') {
        json_error('Member name is required.');
    }

    $colour = $body['colour'] ?? '#2F6F6B';
    $icon = $body['icon'] ?? 'user';
    $sortOrder = (int)($body['sort_order'] ?? 0);

    $stmt = $db->prepare(
        'INSERT INTO members (family_id, name, colour, icon, sort_order) VALUES (?, ?, ?, ?, ?)'
    );
    $stmt->execute([$familyId, $name, $colour, $icon, $sortOrder]);

    json_success(['id' => (int)$db->lastInsertId()], 201);
}

if ($method === 'PUT') {
    if ($id === null) {
        json_error('Member id is required.');
    }

    $owns = $db->prepare('SELECT id FROM members WHERE id = ? AND family_id = ?');
    $owns->execute([$id, $familyId]);
    if (!$owns->fetch()) {
        json_error('Member not found.', 404);
    }

    $body = json_body();
    $fields = [];
    $values = [];

    foreach (['name' => 'string', 'colour' => 'string', 'icon' => 'string', 'sort_order' => 'int', 'is_active' => 'int'] as $field => $cast) {
        if (array_key_exists($field, $body)) {
            $fields[] = "$field = ?";
            $values[] = $cast === 'int' ? (int)$body[$field] : trim((string)$body[$field]);
        }
    }

    if (empty($fields)) {
        json_error('No fields to update.');
    }

    $values[] = $id;
    $values[] = $familyId;
    $db->prepare('UPDATE members SET ' . implode(', ', $fields) . ' WHERE id = ? AND family_id = ?')
        ->execute($values);

    json_success(['id' => $id]);
}

if ($method === 'DELETE') {
    if ($id === null) {
        json_error('Member id is required.');
    }

    $stmt = $db->prepare('UPDATE members SET is_active = 0 WHERE id = ? AND family_id = ?');
    $stmt->execute([$id, $familyId]);

    if ($stmt->rowCount() === 0) {
        json_error('Member not found.', 404);
    }

    json_success(['id' => $id]);
}

json_error('Method not allowed.', 405);
