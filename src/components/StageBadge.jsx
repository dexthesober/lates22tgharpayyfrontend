import { STAGE_COLORS } from '../utils/constants';

export default function StageBadge({ stage, size = 'sm' }) {
  const color = STAGE_COLORS[stage] || '#6366f1';
  const padding = size === 'xs' ? 'px-1.5 py-0.5 text-[10px]' : 'px-2 py-0.5 text-xs';
  return (
    <span className={`inline-flex items-center font-semibold rounded-full whitespace-nowrap ${padding}`}
      style={{ background: color + '22', color, border: `1px solid ${color}44` }}>
      {stage}
    </span>
  );
}
