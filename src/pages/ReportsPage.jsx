import { useCallback, useEffect, useState } from 'react';
import { DownloadSimple } from '@phosphor-icons/react';
import { useAuth } from '../hooks/useAuth';
import { useFamily } from '../hooks/useFamily';
import { fetchByCategory, fetchByMember, fetchBudgetVsActual, fetchTrend } from '../api/reports';
import { downloadTransactionsCsv } from '../utils/csv';
import { formatMonth } from '../utils/format';
import TrendChart from '../components/Dashboard/TrendChart';
import CategoryBreakdownChart from '../components/Reports/CategoryBreakdownChart';
import MemberComparisonChart from '../components/Reports/MemberComparisonChart';
import BudgetAdherenceChart from '../components/Reports/BudgetAdherenceChart';

const ADHERENCE_MONTHS = 6;

/**
 * Reports: category breakdown, member comparison, income/outgoing trend, and
 * budget adherence over time, with CSV export.
 */
export default function ReportsPage() {
  const { family } = useAuth();
  const { selectedMemberId } = useFamily();
  const [from, setFrom] = useState(() => new Date().toISOString().slice(0, 8) + '01');
  const [to, setTo] = useState(() => new Date().toISOString().slice(0, 10));
  const [categoryData, setCategoryData] = useState([]);
  const [memberData, setMemberData] = useState([]);
  const [trend, setTrend] = useState([]);
  const [adherence, setAdherence] = useState([]);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);

  const load = useCallback(async () => {
    const memberFilter = selectedMemberId === 'all' ? undefined : selectedMemberId;

    const [byCategory, byMember, trendData] = await Promise.all([
      fetchByCategory({ from, to }),
      fetchByMember({ from, to }),
      fetchTrend({ months: 6, member_id: memberFilter }),
    ]);

    setCategoryData(byCategory.categories);
    setMemberData(byMember.members.map((m) => ({ name: m.name, income: m.income, outgoing: m.outgoing })));
    setTrend(trendData.months);

    const monthlyAdherence = await Promise.all(
      trendData.months.slice(-ADHERENCE_MONTHS).map(async (month) => {
        const [year, monthNum] = month.month.split('-');
        const monthStart = `${month.month}-01`;
        const monthEnd = new Date(Number(year), Number(monthNum), 0).toISOString().slice(0, 10);
        const result = await fetchBudgetVsActual({ from: monthStart, to: monthEnd, member_id: memberFilter });
        const withBudget = result.budgets.filter((b) => b.budget_amount > 0);
        const avg = withBudget.length
          ? Math.round(withBudget.reduce((sum, b) => sum + b.percentage, 0) / withBudget.length)
          : null;
        return { label: formatMonth(month.month), adherence: avg };
      })
    );
    setAdherence(monthlyAdherence);
  }, [from, to, selectedMemberId]);

  useEffect(() => {
    setLoading(true);
    load().finally(() => setLoading(false));
  }, [load]);

  const handleExport = async () => {
    setExporting(true);
    try {
      const memberFilter = selectedMemberId === 'all' ? undefined : selectedMemberId;
      await downloadTransactionsCsv({ from, to, member_id: memberFilter });
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="stack stack--lg">
      <div className="row row--between row--wrap">
        <h1 className="display-lg">Reports</h1>
        <button type="button" className="btn btn--secondary" onClick={handleExport} disabled={exporting}>
          <DownloadSimple size={18} /> {exporting ? 'Exporting…' : 'Export CSV'}
        </button>
      </div>

      <div className="card card--tight row row--wrap">
        <div className="field">
          <label className="field__label" htmlFor="report_from">From</label>
          <input id="report_from" type="date" className="input" value={from} onChange={(e) => setFrom(e.target.value)} />
        </div>
        <div className="field">
          <label className="field__label" htmlFor="report_to">To</label>
          <input id="report_to" type="date" className="input" value={to} onChange={(e) => setTo(e.target.value)} />
        </div>
      </div>

      {loading ? (
        <p className="text-muted">Crunching the numbers…</p>
      ) : (
        <>
          <section className="card">
            <h2 className="display-md section-title">Income vs outgoing (last 6 months)</h2>
            <TrendChart months={trend} currency={family?.currency} />
          </section>

          <div className="grid grid--2">
            <section className="card">
              <h2 className="display-md section-title">Breakdown by category</h2>
              <CategoryBreakdownChart categoryData={categoryData} currency={family?.currency} />
            </section>
            <section className="card">
              <h2 className="display-md section-title">Comparison by member</h2>
              <MemberComparisonChart memberData={memberData} currency={family?.currency} />
            </section>
          </div>

          <section className="card">
            <h2 className="display-md section-title">Budget adherence over time</h2>
            <BudgetAdherenceChart data={adherence} />
          </section>
        </>
      )}
    </div>
  );
}
