import { Link } from 'react-router-dom';
import { Confetti } from '@phosphor-icons/react';

/**
 * Friendly first-run prompt shown while a brand-new family has no
 * transactions or budgets yet.
 */
export default function OnboardingBanner() {
  return (
    <section className="card card--highlight">
      <div className="row row--wrap row--between">
        <div className="row">
          <Confetti size={28} color="var(--color-accent)" weight="fill" />
          <div>
            <h2 className="display-md">Welcome to your budget</h2>
            <p className="text-muted">
              We've seeded some starter categories for you. A few quick steps to get going:
            </p>
          </div>
        </div>
      </div>
      <ul className="stack" aria-label="Getting started steps">
        <li>1. Use <strong>Manage</strong> on the member tabs to add everyone in the household.</li>
        <li>2. Tap the <strong>+</strong> button to log your first transaction.</li>
        <li>3. Head to <Link to="/budgets">Budgets</Link> to set your first monthly target.</li>
      </ul>
    </section>
  );
}
