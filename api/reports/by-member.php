<?php
/**
 * GET /api/reports/by-member?from=&to=
 * Income/outgoing totals grouped by member for a date range. Transactions
 * with no member (shared/household spend) are grouped under member_id null.
 */
require_once __DIR__ . '/../cors.php';
require_once __DIR__ . '/../db.php';
require_once __DIR__ . '/../auth.php';
require_once __DIR__ . '/../response.php';
require_once __DIR__ . '/report_helpers.php';

$auth = require_auth();
$db = get_db();

[$from, $to] = resolve_date_range($_GET['from'] ?? null, $_GET['to'] ?? null);

$sql = "SELECT t.member_id, m.name, m.colour, t.type, SUM(t.amount) AS total
        FROM transactions t
        LEFT JOIN members m ON m.id = t.member_id
        WHERE t.family_id = ? AND t.date BETWEEN ? AND ?
        GROUP BY t.member_id, m.name, m.colour, t.type
        ORDER BY m.sort_order ASC";

$stmt = $db->prepare($sql);
$stmt->execute([$auth['family_id'], $from, $to]);

$byMember = [];
foreach ($stmt->fetchAll() as $row) {
    $key = $row['member_id'] ?? 'shared';
    if (!isset($byMember[$key])) {
        $byMember[$key] = [
            'member_id' => $row['member_id'] !== null ? (int)$row['member_id'] : null,
            'name' => $row['name'] ?? 'Shared / Household',
            'colour' => $row['colour'] ?? '#2F6F6B',
            'income' => 0.0,
            'outgoing' => 0.0,
        ];
    }
    $byMember[$key][$row['type']] = round((float)$row['total'], 2);
}

json_success(['from' => $from, 'to' => $to, 'members' => array_values($byMember)]);
