<?php
/**
 * GET /api/reports/trend?months=6
 * Monthly income/outgoing/net time series for the trailing N months (including the current one).
 */
require_once __DIR__ . '/../cors.php';
require_once __DIR__ . '/../db.php';
require_once __DIR__ . '/../auth.php';
require_once __DIR__ . '/../response.php';

$auth = require_auth();
$db = get_db();

$months = max(1, min(24, (int)($_GET['months'] ?? 6)));

$start = (new DateTime('first day of this month'))->modify('-' . ($months - 1) . ' months')->format('Y-m-01');

$sql = "SELECT DATE_FORMAT(date, '%Y-%m') AS month, type, SUM(amount) AS total
        FROM transactions
        WHERE family_id = ? AND date >= ?";
$params = [$auth['family_id'], $start];
if (isset($_GET['member_id']) && $_GET['member_id'] !== '' && $_GET['member_id'] !== 'all') {
    $sql .= ' AND member_id <=> ?';
    $params[] = $_GET['member_id'] === 'null' ? null : (int)$_GET['member_id'];
}
$sql .= ' GROUP BY month, type ORDER BY month ASC';

$stmt = $db->prepare($sql);
$stmt->execute($params);

$byMonth = [];
for ($i = 0; $i < $months; $i++) {
    $key = (new DateTime($start))->modify("+$i months")->format('Y-m');
    $byMonth[$key] = ['month' => $key, 'income' => 0.0, 'outgoing' => 0.0, 'net' => 0.0];
}

foreach ($stmt->fetchAll() as $row) {
    if (isset($byMonth[$row['month']])) {
        $byMonth[$row['month']][$row['type']] = round((float)$row['total'], 2);
    }
}

foreach ($byMonth as &$row) {
    $row['net'] = round($row['income'] - $row['outgoing'], 2);
}
unset($row);

json_success(['months' => array_values($byMonth)]);
