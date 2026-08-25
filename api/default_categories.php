<?php
/**
 * Starter category set seeded for every newly registered family. All are
 * fully editable/deletable afterwards; `is_default` just marks provenance.
 *
 * @return array<int, array{name:string,type:string,icon:string,colour:string}>
 */
function default_categories(): array
{
    $outgoings = [
        ['Rent/Mortgage', 'home'],
        ['Electricity', 'lightning'],
        ['Gas', 'flame'],
        ['Water', 'drop'],
        ['Council Tax', 'bank'],
        ['Internet & Phone', 'wifi-high'],
        ['Mobile Phone', 'device-mobile'],
        ['Food & Groceries', 'shopping-cart'],
        ['Petrol/Fuel', 'gas-pump'],
        ['Car Insurance', 'car'],
        ['Car Tax/MOT', 'wrench'],
        ['Public Transport', 'bus'],
        ['Subscriptions & Streaming', 'monitor-play'],
        ['Insurance (Home/Life)', 'shield-check'],
        ['Childcare', 'baby'],
        ['School Costs', 'graduation-cap'],
        ['Clothing', 't-shirt'],
        ['Health & Personal Care', 'heartbeat'],
        ['Pets', 'paw-print'],
        ['Home Maintenance', 'hammer'],
        ['Eating Out', 'fork-knife'],
        ['Entertainment', 'popcorn'],
        ['Gifts & Celebrations', 'gift'],
        ['Savings & Investments', 'piggy-bank'],
        ['Debt Repayment', 'credit-card'],
        ['Other', 'dots-three'],
    ];

    $income = [
        ['Salary', 'briefcase'],
        ['Freelance/Self-Employed', 'laptop'],
        ['Benefits', 'hand-heart'],
        ['Child Benefit', 'baby'],
        ['Pension', 'armchair'],
        ['Interest/Investments', 'chart-line-up'],
        ['Gifts Received', 'gift'],
        ['Other Income', 'dots-three'],
    ];

    $palette = ['#2F6F6B', '#E07A5F', '#3D5A80', '#E9B44C', '#81A684', '#B56576', '#6D597A', '#457B9D'];

    $rows = [];
    $sort = 0;
    foreach ($outgoings as $i => [$name, $icon]) {
        $rows[] = ['name' => $name, 'type' => 'outgoing', 'icon' => $icon, 'colour' => $palette[$i % count($palette)], 'sort_order' => $sort++];
    }
    $sort = 0;
    foreach ($income as $i => [$name, $icon]) {
        $rows[] = ['name' => $name, 'type' => 'income', 'icon' => $icon, 'colour' => $palette[$i % count($palette)], 'sort_order' => $sort++];
    }

    return $rows;
}
