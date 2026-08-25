<?php
/**
 * /api/budgets
 * GET  — the currently-effective budget per category/member combination (?period=&member_id=)
 * POST — set a budget; inserts a new row so effective_from-based history is preserved
 * PUT  — correct an existing budget row in place (?id=)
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
    $asOf = $_GET['as_of'] ?? date('Y-m-d');
    $where = ['b.family_id = ?', 'b.effective_from <= ?'];
    $params = [$familyId, $asOf];

    if (in_array($_GET['period'] ?? '', ['monthly', 'annual'], true)) {
        $where[] = 'b.period = ?';
        $params[] = $_GET['period'];
    }
    if (isset($_GET['member_id']) && $_GET['member_id'] !== '') {
        $where[] = 'b.member_id <=> ?';
        $params[] = $_GET['member_id'] === 'null' ? null : (int)$_GET['member_id'];
    }

    $whereSql = implode(' AND ', $where);

    // Latest row per (category_id, member_id) pair at or before as_of.
    $sql = "SELECT b.id, b.category_id, c.name AS category_name, c.icon AS category_icon, c.colour AS category_colour,
                   b.member_id, m.name AS member_name, b.period, b.amount, b.effective_from
            FROM budgets b
            JOIN categories c ON c.id = b.category_id
            LEFT JOIN members m ON m.id = b.member_id
            INNER JOIN (
                SELECT category_id, member_id, MAX(effective_from) AS max_effective
                FROM budgets
                WHERE family_id = ? AND effective_from <= ?
                GROUP BY category_id, member_id
            ) latest ON latest.category_id = b.category_id
                    AND b.member_id <=> latest.member_id
                    AND b.effective_from = latest.max_effective
            WHERE $whereSql
            ORDER BY c.sort_order ASC, c.id ASC";

    $stmt = $db->prepare($sql);
    $stmt->execute(array_merge([$familyId, $asOf], $params));
    json_success($stmt->fetchAll());
}

if ($method === 'POST') {
    $body = json_body();
    [$errors, $clean] = validate_budget_input($db, $familyId, $body);
    if ($errors) {
        json_error($errors[0]);
    }

    $stmt = $db->prepare(
        'INSERT INTO budgets (family_id, category_id, member_id, period, amount, effective_from) VALUES (?, ?, ?, ?, ?, ?)'
    );
    $stmt->execute([$familyId, $clean['category_id'], $clean['member_id'], $clean['period'], $clean['amount'], $clean['effective_from']]);

    json_success(['id' => (int)$db->lastInsertId()], 201);
}

if ($method === 'PUT') {
    if ($id === null) {
        json_error('Budget id is required.');
    }

    $owns = $db->prepare('SELECT id FROM budgets WHERE id = ? AND family_id = ?');
    $owns->execute([$id, $familyId]);
    if (!$owns->fetch()) {
        json_error('Budget not found.', 404);
    }

    $body = json_body();
    [$errors, $clean] = validate_budget_input($db, $familyId, $body);
    if ($errors) {
        json_error($errors[0]);
    }

    $stmt = $db->prepare(
        'UPDATE budgets SET category_id = ?, member_id = ?, period = ?, amount = ?, effective_from = ? WHERE id = ? AND family_id = ?'
    );
    $stmt->execute([$clean['category_id'], $clean['member_id'], $clean['period'], $clean['amount'], $clean['effective_from'], $id, $familyId]);

    json_success(['id' => $id]);
}

json_error('Method not allowed.', 405);

/**
 * Validates and normalizes budget input shared by create/update.
 *
 * @param PDO   $db
 * @param int   $familyId
 * @param array $body
 * @return array{0: string[], 1: array}
 */
function validate_budget_input(PDO $db, int $familyId, array $body): array
{
    $errors = [];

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

    $period = $body['period'] ?? '';
    if (!in_array($period, ['monthly', 'annual'], true)) {
        $errors[] = 'Period must be monthly or annual.';
    }

    $amount = is_numeric($body['amount'] ?? null) ? round((float)$body['amount'], 2) : null;
    if ($amount === null || $amount < 0) {
        $errors[] = 'Amount must be zero or a positive number.';
    }

    $effectiveFrom = $body['effective_from'] ?? date('Y-m-d');
    if (!preg_match('/^\d{4}-\d{2}-\d{2}$/', $effectiveFrom)) {
        $errors[] = 'effective_from must be in YYYY-MM-DD format.';
    }

    return [$errors, [
        'category_id' => $categoryId,
        'member_id' => $memberId,
        'period' => $period,
        'amount' => $amount,
        'effective_from' => $effectiveFrom,
    ]];
}
