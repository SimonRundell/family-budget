import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { ChartBar, House, PiggyBank, Plus, Receipt, SignOut, Tag, Wallet } from '@phosphor-icons/react';
import { useAuth } from '../../hooks/useAuth';
import MemberTabBar from './MemberTabBar';
import QuickAddModal from '../Transactions/QuickAddModal';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: House, end: true },
  { to: '/transactions', label: 'Transactions', icon: Receipt },
  { to: '/categories', label: 'Categories', icon: Tag },
  { to: '/budgets', label: 'Budgets', icon: Wallet },
  { to: '/reports', label: 'Reports', icon: ChartBar },
];

/**
 * Shared authenticated-app shell: header/nav, member tab bar, and the
 * always-accessible quick-add floating action button.
 * @param {{children: React.ReactNode}} props
 */
export default function AppShell({ children }) {
  const { family, logout } = useAuth();
  const [quickAddOpen, setQuickAddOpen] = useState(false);

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="app-header__brand">
          <PiggyBank size={24} weight="fill" />
          {family?.family_name || 'Family Budget'}
        </div>
        <nav className="row row--wrap" aria-label="Main navigation">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} className={({ isActive }) => `pill-tab ${isActive ? 'is-active' : ''}`}>
              <span className="row"><Icon size={16} />{label}</span>
            </NavLink>
          ))}
        </nav>
        <button type="button" className="btn btn--ghost btn--sm" onClick={logout}>
          <SignOut size={16} /> Sign out
        </button>
      </header>

      <div className="app-body">
        <MemberTabBar />
        <main className="app-main">{children}</main>
      </div>

      <button type="button" className="fab" onClick={() => setQuickAddOpen(true)} aria-label="Quick add transaction">
        <Plus size={26} weight="bold" />
      </button>

      {quickAddOpen && <QuickAddModal onClose={() => setQuickAddOpen(false)} />}
    </div>
  );
}
