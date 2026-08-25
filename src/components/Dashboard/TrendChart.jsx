import { Area, AreaChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { formatCurrency, formatMonth } from '../../utils/format';

/**
 * Income vs outgoing area chart over the trailing months.
 * @param {{months:object[],currency:string}} props
 */
export default function TrendChart({ months, currency }) {
  const data = months.map((m) => ({ ...m, label: formatMonth(m.month) }));

  return (
    <ResponsiveContainer width="100%" height={280}>
      <AreaChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
        <defs>
          <linearGradient id="incomeGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="var(--color-primary)" stopOpacity={0.35} />
            <stop offset="95%" stopColor="var(--color-primary)" stopOpacity={0} />
          </linearGradient>
          <linearGradient id="outgoingGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="var(--color-accent)" stopOpacity={0.35} />
            <stop offset="95%" stopColor="var(--color-accent)" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
        <XAxis dataKey="label" stroke="var(--color-ink-faint)" fontSize={12} tickLine={false} axisLine={false} />
        <YAxis stroke="var(--color-ink-faint)" fontSize={12} tickLine={false} axisLine={false} width={56} />
        <Tooltip
          formatter={(value) => formatCurrency(value, currency)}
          contentStyle={{ borderRadius: 12, border: '1px solid var(--color-border)', fontFamily: 'var(--font-body)' }}
        />
        <Legend />
        <Area type="monotone" dataKey="income" name="Income" stroke="var(--color-primary)" fill="url(#incomeGradient)" strokeWidth={2} />
        <Area type="monotone" dataKey="outgoing" name="Outgoing" stroke="var(--color-accent)" fill="url(#outgoingGradient)" strokeWidth={2} />
      </AreaChart>
    </ResponsiveContainer>
  );
}
