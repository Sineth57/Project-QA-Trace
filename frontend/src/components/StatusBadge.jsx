import Badge from './Badge.jsx';
import { statusMeta } from '../utils/labels.js';

export default function StatusBadge({ status }) {
  const { label, tone } = statusMeta(status);
  return <Badge tone={tone}>{label}</Badge>;
}
