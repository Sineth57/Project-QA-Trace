import Badge from './Badge.jsx';

// Shows a stored value (like "HIGH") as a coloured label, using a list from utils/labels.js.
export default function OptionBadge({ options, value }) {
  const match = options.find((o) => o.value === value);
  return <Badge tone={match?.tone || 'grey'}>{match?.label || value}</Badge>;
}
