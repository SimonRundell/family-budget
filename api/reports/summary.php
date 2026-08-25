<?php
/**
 * GET /api/reports/summary?from=&to=
 * Total income, outgoing and net position for a date range (default: current month).
 */
require_once __DIR__ . '/../cors.php';
require_once __DIR__ . '/../db.php';
require_once __DIR__ . '/../auth.php';
require_once __DIR__ . '/../response.php';
require_once __DIR__ . '/report_helpers.php';

$auth = require_auth();
$db = get_db();

[$from, $to] = resolve_date_range($_GET['from'] ?? null, $_GET['to'] ?? null);

$sql = 'SELECT type, SUM(amount) AS total FROM transactions WHERE family_id = ? AND date BETWEEN ? AND ?';
$params = [$auth['family_id'], $from, $to];
if (isset($_GET['member_id']) && $_GET['member_id'] !== '' && $_GET['member_id'] !== 'all') {
    $sql .= ' AND member_id <=> ?';
    $params[] = $_GET['member_id'] === 'null' ? null : (int)$_GET['member_id'];
}
$sql .= ' GROUP BY type';

$stmt = $db->prepare($sql);
$stmt->execute($params);

$totals = ['income' => 0.0, 'outgoing' => 0.0];
foreach ($stmt->fetchAll() as $row) {
    $totals[$row['type']] = (float)$row['total'];
}

json_success([
    'from' => $from,
    'to' => $to,
    'income' => round($totals['income'], 2),
    'outgoing' => round($totals['outgoing'], 2),
    'net' => round($totals['income'] - $totals['outgoing'], 2),
]);
