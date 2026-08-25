<?php
/**
 * /api/categories
 * GET    — list this family's categories (active by default; ?include_inactive=1; ?type=income|outgoing)
 * POST   — create a category
 * PUT    — update a category (?id=)
 * DELETE — soft-delete (deactivate) a category (?id=)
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
    $params = [$familyId];
    $sql = 'SELECT id, name, type, icon, colour, is_default, is_active, sort_order FROM categories WHERE family_id = ?';

    if (!$includeInactive) {
        $sql .= ' AND is_active = 1';
    }
    if (in_array($_GET['type'] ?? '', ['income', 'outgoing'], true)) {
        $sql .= ' AND type = ?';
        $params[] = $_GET['type'];
    }
    $sql .= ' ORDER BY sort_order ASC, id ASC';

    $stmt = $db->prepare($sql);
    $stmt->execute($params);
    json_success($stmt->fetchAll());
}

if ($method === 'POST') {
    $body = json_body();
    $name = trim($body['name'] ?? '');
    $type = $body['type'] ?? '';

    if ($name === '' || !in_array($type, ['income', 'outgoing'], true)) {
        json_error('Category name and a valid type (income/outgoing) are required.');
    }

    $icon = $body['icon'] ?? 'tag';
    $colour = $body['colour'] ?? '#2F6F6B';
    $sortOrder = (int)($body['sort_order'] ?? 0);

    $stmt = $db->prepare(
        'INSERT INTO categories (family_id, name, type, icon, colour, is_default, sort_order) VALUES (?, ?, ?, ?, ?, 0, ?)'
    );
    $stmt->execute([$familyId, $name, $type, $icon, $colour, $sortOrder]);

    json_success(['id' => (int)$db->lastInsertId()], 201);
}

if ($method === 'PUT') {
    if ($id === null) {
        json_error('Category id is required.');
    }

    $owns = $db->prepare('SELECT id FROM categories WHERE id = ? AND family_id = ?');
    $owns->execute([$id, $familyId]);
    if (!$owns->fetch()) {
        json_error('Category not found.', 404);
    }

    $body = json_body();
    $fields = [];
    $values = [];

    foreach (['name' => 'string', 'type' => 'string', 'icon' => 'string', 'colour' => 'string', 'sort_order' => 'int', 'is_active' => 'int'] as $field => $cast) {
        if (array_key_exists($field, $body)) {
            if ($field === 'type' && !in_array($body[$field], ['income', 'outgoing'], true)) {
                json_error('Type must be income or outgoing.');
            }
            $fields[] = "$field = ?";
            $values[] = $cast === 'int' ? (int)$body[$field] : trim((string)$body[$field]);
        }
    }

    if (empty($fields)) {
        json_error('No fields to update.');
    }

    $values[] = $id;
    $values[] = $familyId;
    $db->prepare('UPDATE categories SET ' . implode(', ', $fields) . ' WHERE id = ? AND family_id = ?')
        ->execute($values);

    json_success(['id' => $id]);
}

if ($method === 'DELETE') {
    if ($id === null) {
        json_error('Category id is required.');
    }

    $stmt = $db->prepare('UPDATE categories SET is_active = 0 WHERE id = ? AND family_id = ?');
    $stmt->execute([$id, $familyId]);

    if ($stmt->rowCount() === 0) {
        json_error('Category not found.', 404);
    }

    json_success(['id' => $id]);
}

json_error('Method not allowed.', 405);
