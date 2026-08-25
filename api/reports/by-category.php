<?php
/**
 * GET /api/reports/by-category?from=&to=
 * Spend/income totals grouped by category for a date range.
 */
require_once __DIR__ . '/../cors.php';
require_once __DIR__ . '/../db.php';
require_once __DIR__ . '/../auth.php';
require_once __DIR__ . '/../response.php';
require_once __DIR__ . '/report_helpers.php';

$auth = require_auth();
$db = get_db();

[$from, $to] = resolve_date_range($_GET['from'] ?? null, $_GET['to'] ?? null);

$sql = 'SELECT c.id AS category_id, c.name, c.icon, c.colour, c.type, SUM(t.amount) AS total, COUNT(*) AS transaction_count
        FROM transactions t
        JOIN categories c ON c.id = t.category_id
        WHERE t.family_id = ? AND t.date BETWEEN ? AND ?
        GROUP BY c.id, c.name, c.icon, c.colour, c.type
        ORDER BY total DESC';

$stmt = $db->prepare($sql);
$stmt->execute([$auth['family_id'], $from, $to]);

$rows = array_map(function ($row) {
    $row['total'] = round((float)$row['total'], 2);
    $row['transaction_count'] = (int)$row['transaction_count'];
    return $row;
}, $stmt->fetchAll());

json_success(['from' => $from, 'to' => $to, 'categories' => $rows]);
