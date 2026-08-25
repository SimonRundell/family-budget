import { Bar, BarChart, CartesianGrid, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import EmptyState from '../UI/EmptyState';
import { Target } from '@phosphor-icons/react';

/**
 * Average budget adherence (% of target spent) per month, with a 100% reference line.
 * @param {{data:{label:string,adherence:number}[]}} props
 */
export default function BudgetAdherenceChart({ data }) {
  const hasBudgets = data.some((d) => d.adherence !== null);

  if (!hasBudgets) {
    return <EmptyState icon={<Target size={40} />} title="No budgets to compare yet" description="Set a few budgets to see adherence trends here." />;
  }

  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
        <XAxis dataKey="label" stroke="var(--color-ink-faint)" fontSize={12} tickLine={false} axisLine={false} />
        <YAxis stroke="var(--color-ink-faint)" fontSize={12} tickLine={false} axisLine={false} unit="%" width={48} />
        <Tooltip
          formatter={(value) => `${value}%`}
          contentStyle={{ borderRadius: 12, border: '1px solid var(--color-border)', fontFamily: 'var(--font-body)' }}
        />
        <ReferenceLine y={100} stroke="var(--color-over)" strokeDasharray="4 4" />
        <Bar dataKey="adherence" name="Avg. of budget spent" fill="var(--color-primary)" radius={[6, 6, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
