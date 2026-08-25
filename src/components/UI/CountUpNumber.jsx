import { useCountUp } from '../../hooks/useCountUp';
import { formatCurrency } from '../../utils/format';

/**
 * Displays a currency amount that animates upward from zero when it mounts
 * or changes, per the dashboard's "big confident numbers" brief.
 * @param {{value:number,currency?:string,className?:string}} props
 */
export default function CountUpNumber({ value, currency = 'GBP', className = '' }) {
  const animated = useCountUp(value);
  return <span className={className}>{formatCurrency(animated, currency)}</span>;
}
