/**
 * A budget-vs-actual progress bar that shifts colour as spend approaches or
 * exceeds the target.
 * @param {{percentage:number}} props
 */
export default function ProgressBar({ percentage }) {
  const clamped = Math.min(100, Math.max(0, percentage));
  const statusClass = percentage >= 100 ? 'is-over' : percentage >= 80 ? 'is-near' : '';

  return (
    <div className="progress-bar">
      <div className={`progress-bar__fill ${statusClass}`} style={{ width: `${clamped}%` }} />
    </div>
  );
}
