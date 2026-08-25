import { ArrowDown, ArrowUp, Scales } from '@phosphor-icons/react';
import CountUpNumber from '../UI/CountUpNumber';

/**
 * The dashboard's headline income/outgoing/net figures.
 * @param {{summary:{income:number,outgoing:number,net:number},currency:string}} props
 */
export default function SummaryCards({ summary, currency }) {
  const netClass = summary.net < 0 ? 'amount--negative' : 'amount--income';

  return (
    <div className="grid grid--3">
      <div className="stat-card">
        <span className="stat-card__label"><ArrowUp size={14} weight="bold" /> Income this month</span>
        <CountUpNumber value={summary.income} currency={currency} className="display-xl amount amount--income" />
      </div>
      <div className="stat-card">
        <span className="stat-card__label"><ArrowDown size={14} weight="bold" /> Outgoing this month</span>
        <CountUpNumber value={summary.outgoing} currency={currency} className="display-xl amount" />
      </div>
      <div className="stat-card">
        <span className="stat-card__label"><Scales size={14} weight="bold" /> Net position</span>
        <CountUpNumber value={summary.net} currency={currency} className={`display-xl amount ${netClass}`} />
      </div>
    </div>
  );
}
