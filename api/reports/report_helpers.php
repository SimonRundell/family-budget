<?php
/**
 * Resolves a from/to date range, defaulting to the current calendar month.
 *
 * @param string|null $from
 * @param string|null $to
 * @return array{0:string,1:string}
 */
function resolve_date_range(?string $from, ?string $to): array
{
    if (!$from || !preg_match('/^\d{4}-\d{2}-\d{2}$/', $from)) {
        $from = date('Y-m-01');
    }
    if (!$to || !preg_match('/^\d{4}-\d{2}-\d{2}$/', $to)) {
        $to = date('Y-m-d');
    }
    return [$from, $to];
}
