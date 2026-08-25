<?php
/**
 * GET /api/reports/budget-vs-actual?period=&from=&to=
 * For each currently-effective budget, compares the target against actual
 * spend/income in the given date range (default: current month).
 */
require_once __DIR__ . '/../cors.php';
require_once __DIR__ . '/../db.php';
require_once __DIR__ . '/../auth.php';
require_once __DIR__ . '/../response.php';
require_once __DIR__ . '/report_helpers.php';

$auth = require_auth();
$familyId = $auth['family_id'];
$db = get_db();

[$from, $to] = resolve_date_range($_GET['from'] ?? null, $_GET['to'] ?? null);
$asOf = $to;

$where = ['b.family_id = ?'];
$params = [$familyId];
if (in_array($_GET['period'] ?? '', ['monthly', 'annual'], true)) {
    $where[] = 'b.period = ?';
    $params[] = $_GET['period'];
}
if (isset($_GET['member_id']) && $_GET['member_id'] !== '' && $_GET['member_id'] !== 'all') {
    $where[] = 'b.member_id <=> ?';
    $params[] = $_GET['member_id'] === 'null' ? null : (int)$_GET['member_id'];
}
$whereSql = implode(' AND ', $where);

$sql = "SELECT b.id AS budget_id, b.category_id, c.name AS category_name, c.icon AS category_icon, c.colour AS category_colour, c.type AS category_type,
               b.member_id, m.name AS member_name, b.period, b.amount AS budget_amount, b.effective_from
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
$budgets = $stmt->fetchAll();

$actualStmt = $db->prepare(
    'SELECT COALESCE(SUM(amount), 0) FROM transactions
     WHERE family_id = ? AND category_id = ? AND member_id <=> ? AND date BETWEEN ? AND ?'
);

$results = [];
foreach ($budgets as $row) {
    $actualStmt->execute([$familyId, $row['category_id'], $row['member_id'], $from, $to]);
    $actual = round((float)$actualStmt->fetchColumn(), 2);
    $budgetAmount = round((float)$row['budget_amount'], 2);
    $percentage = $budgetAmount > 0 ? round(($actual / $budgetAmount) * 100, 1) : 0.0;

    $results[] = [
        'budget_id' => (int)$row['budget_id'],
        'category_id' => (int)$row['category_id'],
        'category_name' => $row['category_name'],
        'category_icon' => $row['category_icon'],
        'category_colour' => $row['category_colour'],
        'member_id' => $row['member_id'] !== null ? (int)$row['member_id'] : null,
        'member_name' => $row['member_name'],
        'period' => $row['period'],
        'effective_from' => $row['effective_from'],
        'budget_amount' => $budgetAmount,
        'actual_amount' => $actual,
        'percentage' => $percentage,
        'status' => $percentage >= 100 ? 'over' : ($percentage >= 80 ? 'near' : 'on-track'),
    ];
}

usort($results, fn($a, $b) => $b['percentage'] <=> $a['percentage']);

json_success(['from' => $from, 'to' => $to, 'budgets' => $results]);
