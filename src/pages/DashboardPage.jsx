import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useFamily } from '../hooks/useFamily';
import { fetchSummary, fetchTrend, fetchBudgetVsActual } from '../api/reports';
import { onTransactionsChanged } from '../utils/events';
import SummaryCards from '../components/Dashboard/SummaryCards';
import BudgetProgressList from '../components/Dashboard/BudgetProgressList';
import TrendChart from '../components/Dashboard/TrendChart';
import OnboardingBanner from '../components/Dashboard/OnboardingBanner';

/**
 * Landing screen: family/member summary, budget tracking, and trend chart.
 */
export default function DashboardPage() {
  const { family } = useAuth();
  const { selectedMemberId } = useFamily();
  const [summary, setSummary] = useState({ income: 0, outgoing: 0, net: 0 });
  const [trend, setTrend] = useState([]);
  const [budgets, setBudgets] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    const memberId = selectedMemberId === 'all' ? undefined : selectedMemberId;
    const [summaryData, trendData, budgetData] = await Promise.all([
      fetchSummary({ member_id: memberId }),
      fetchTrend({ months: 6, member_id: memberId }),
      fetchBudgetVsActual({ member_id: memberId }),
    ]);
    setSummary(summaryData);
    setTrend(trendData.months);
    setBudgets(budgetData.budgets);
  }, [selectedMemberId]);

  useEffect(() => {
    setLoading(true);
    load().finally(() => setLoading(false));
    return onTransactionsChanged(() => load());
  }, [load]);

  if (loading) {
    return <p className="text-muted">Loading your dashboard…</p>;
  }

  const isNewFamily = summary.income === 0 && summary.outgoing === 0 && budgets.length === 0;

  return (
    <div className="stack stack--lg">
      {isNewFamily && <OnboardingBanner />}
      <SummaryCards summary={summary} currency={family?.currency} />

      <section className="card">
        <h2 className="display-md section-title">Income vs outgoing</h2>
        <TrendChart months={trend} currency={family?.currency} />
      </section>

      <section className="card">
        <h2 className="display-md section-title">Budget tracking</h2>
        <BudgetProgressList budgets={budgets} currency={family?.currency} />
      </section>
    </div>
  );
}
