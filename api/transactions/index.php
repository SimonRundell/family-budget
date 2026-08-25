<?php
/**
 * /api/transactions
 * GET    — paginated, filterable list (?member_id=&category_id=&type=&from=&to=&page=&per_page=)
 * POST   — create a transaction
 * PUT    — update a transaction (?id=)
 * DELETE — permanently remove a transaction (?id=)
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

$validRecurrence = ['weekly', 'monthly', 'annual', 'one-off'];

if ($method === 'GET') {
    $where = ['t.family_id = ?'];
    $params = [$familyId];

    if (!empty($_GET['member_id'])) {
        $where[] = 't.member_id = ?';
        $params[] = (int)$_GET['member_id'];
    }
    if (!empty($_GET['category_id'])) {
        $where[] = 't.category_id = ?';
        $params[] = (int)$_GET['category_id'];
    }
    if (in_array($_GET['type'] ?? '', ['income', 'outgoing'], true)) {
        $where[] = 't.type = ?';
        $params[] = $_GET['type'];
    }
    if (!empty($_GET['from'])) {
        $where[] = 't.date >= ?';
        $params[] = $_GET['from'];
    }
    if (!empty($_GET['to'])) {
        $where[] = 't.date <= ?';
        $params[] = $_GET['to'];
    }

    $whereSql = implode(' AND ', $where);

    $page = max(1, (int)($_GET['page'] ?? 1));
    $perPage = min(100, max(1, (int)($_GET['per_page'] ?? 25)));
    $offset = ($page - 1) * $perPage;

    $countStmt = $db->prepare("SELECT COUNT(*) FROM transactions t WHERE $whereSql");
    $countStmt->execute($params);
    $total = (int)$countStmt->fetchColumn();

    $sql = "SELECT t.id, t.member_id, m.name AS member_name, m.colour AS member_colour,
                   t.category_id, c.name AS category_name, c.icon AS category_icon, c.colour AS category_colour,
                   t.type, t.description, t.amount, t.date, t.is_recurring, t.recurrence_label, t.notes
            FROM transactions t
            LEFT JOIN members m ON m.id = t.member_id
            JOIN categories c ON c.id = t.category_id
            WHERE $whereSql
            ORDER BY t.date DESC, t.id DESC
            LIMIT $perPage OFFSET $offset";

    $stmt = $db->prepare($sql);
    $stmt->execute($params);

    json_success([
        'items' => $stmt->fetchAll(),
        'page' => $page,
        'per_page' => $perPage,
        'total' => $total,
        'total_pages' => (int)ceil($total / $perPage),
    ]);
}

if ($method === 'POST') {
    $body = json_body();
    [$errors, $clean] = validate_transaction_input($db, $familyId, $body, $validRecurrence);
    if ($errors) {
        json_error($errors[0]);
    }

    $stmt = $db->prepare(
        'INSERT INTO transactions (family_id, member_id, category_id, type, description, amount, date, is_recurring, recurrence_label, notes)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
    );
    $stmt->execute([
        $familyId, $clean['member_id'], $clean['category_id'], $clean['type'], $clean['description'],
        $clean['amount'], $clean['date'], $clean['is_recurring'], $clean['recurrence_label'], $clean['notes'],
    ]);

    json_success(['id' => (int)$db->lastInsertId()], 201);
}

if ($method === 'PUT') {
    if ($id === null) {
        json_error('Transaction id is required.');
    }

    $owns = $db->prepare('SELECT id FROM transactions WHERE id = ? AND family_id = ?');
    $owns->execute([$id, $familyId]);
    if (!$owns->fetch()) {
        json_error('Transaction not found.', 404);
    }

    $body = json_body();
    [$errors, $clean] = validate_transaction_input($db, $familyId, $body, $validRecurrence);
    if ($errors) {
        json_error($errors[0]);
    }

    $stmt = $db->prepare(
        'UPDATE transactions SET member_id = ?, category_id = ?, type = ?, description = ?, amount = ?, date = ?, is_recurring = ?, recurrence_label = ?, notes = ?
         WHERE id = ? AND family_id = ?'
    );
    $stmt->execute([
        $clean['member_id'], $clean['category_id'], $clean['type'], $clean['description'],
        $clean['amount'], $clean['date'], $clean['is_recurring'], $clean['recurrence_label'], $clean['notes'],
        $id, $familyId,
    ]);

    json_success(['id' => $id]);
}

if ($method === 'DELETE') {
    if ($id === null) {
        json_error('Transaction id is required.');
    }

    $stmt = $db->prepare('DELETE FROM transactions WHERE id = ? AND family_id = ?');
    $stmt->execute([$id, $familyId]);

    if ($stmt->rowCount() === 0) {
        json_error('Transaction not found.', 404);
    }

    json_success(['id' => $id]);
}

json_error('Method not allowed.', 405);

/**
 * Validates and normalizes transaction input shared by create/update.
 *
 * @param PDO   $db
 * @param int   $familyId
 * @param array $body
 * @param array $validRecurrence
 * @return array{0: string[], 1: array}
 */
function validate_transaction_input(PDO $db, int $familyId, array $body, array $validRecurrence): array
{
    $errors = [];

    $type = $body['type'] ?? '';
    if (!in_array($type, ['income', 'outgoing'], true)) {
        $errors[] = 'Type must be income or outgoing.';
    }

    $description = trim($body['description'] ?? '');
    if ($description === '') {
        $errors[] = 'Description is required.';
    }

    $amount = is_numeric($body['amount'] ?? null) ? round((float)$body['amount'], 2) : null;
    if ($amount === null || $amount <= 0) {
        $errors[] = 'Amount must be a positive number.';
    }

    $date = $body['date'] ?? '';
    if (!preg_match('/^\d{4}-\d{2}-\d{2}$/', $date)) {
        $errors[] = 'Date must be in YYYY-MM-DD format.';
    }

    $categoryId = (int)($body['category_id'] ?? 0);
    $catCheck = $db->prepare('SELECT id FROM categories WHERE id = ? AND family_id = ?');
    $catCheck->execute([$categoryId, $familyId]);
    if (!$catCheck->fetch()) {
        $errors[] = 'Category not found.';
    }

    $memberId = isset($body['member_id']) && $body['member_id'] !== null ? (int)$body['member_id'] : null;
    if ($memberId !== null) {
        $memCheck = $db->prepare('SELECT id FROM members WHERE id = ? AND family_id = ?');
        $memCheck->execute([$memberId, $familyId]);
        if (!$memCheck->fetch()) {
            $errors[] = 'Member not found.';
        }
    }

    $recurrenceLabel = $body['recurrence_label'] ?? null;
    if ($recurrenceLabel !== null && !in_array($recurrenceLabel, $validRecurrence, true)) {
        $errors[] = 'Invalid recurrence label.';
    }

    return [$errors, [
        'type' => $type,
        'description' => $description,
        'amount' => $amount,
        'date' => $date,
        'category_id' => $categoryId,
        'member_id' => $memberId,
        'is_recurring' => !empty($body['is_recurring']) ? 1 : 0,
        'recurrence_label' => $recurrenceLabel,
        'notes' => isset($body['notes']) && $body['notes'] !== '' ? trim($body['notes']) : null,
    ]];
}
