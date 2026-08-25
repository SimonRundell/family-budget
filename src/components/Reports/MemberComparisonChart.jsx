import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import EmptyState from '../UI/EmptyState';
import { formatCurrency } from '../../utils/format';
import { UsersThree } from '@phosphor-icons/react';

/**
 * Grouped bar chart comparing income vs outgoing across household members.
 * @param {{memberData:object[],currency:string}} props
 */
export default function MemberComparisonChart({ memberData, currency }) {
  if (memberData.length === 0) {
    return <EmptyState icon={<UsersThree size={40} />} title="No transactions in this range" />;
  }

  return (
    <ResponsiveContainer width="100%" height={280}>
      <BarChart data={memberData} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
        <XAxis dataKey="name" stroke="var(--color-ink-faint)" fontSize={12} tickLine={false} axisLine={false} />
        <YAxis stroke="var(--color-ink-faint)" fontSize={12} tickLine={false} axisLine={false} width={56} />
        <Tooltip
          formatter={(value) => formatCurrency(value, currency)}
          contentStyle={{ borderRadius: 12, border: '1px solid var(--color-border)', fontFamily: 'var(--font-body)' }}
        />
        <Legend />
        <Bar dataKey="income" name="Income" fill="var(--color-primary)" radius={[6, 6, 0, 0]} />
        <Bar dataKey="outgoing" name="Outgoing" fill="var(--color-accent)" radius={[6, 6, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
