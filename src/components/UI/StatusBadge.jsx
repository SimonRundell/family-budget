const LABELS = { 'on-track': 'On track', near: 'Getting close', over: 'Over budget' };

/**
 * Small coloured badge reflecting a budget's on-track/near/over status.
 * @param {{status:'on-track'|'near'|'over'}} props
 */
export default function StatusBadge({ status }) {
  return <span className={`status-badge is-${status}`}>{LABELS[status] || status}</span>;
}
