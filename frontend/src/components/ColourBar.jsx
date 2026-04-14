export default function ColourBar({ daysLeft, shelfDays }) {
  const ratio = shelfDays > 0 ? daysLeft / shelfDays : 0;
  const width = Math.min(100, Math.max(0, ratio * 100));

  let color;
  if (ratio > 0.6) color = '#22c55e';
  else if (ratio > 0.3) color = '#f59e0b';
  else color = '#ef4444';

  return (
    <div className="h-1.5 bg-[#1a1a1a] rounded-full overflow-hidden">
      <div
        className="h-full rounded-full transition-all duration-500"
        style={{ width: `${width}%`, backgroundColor: color }}
      />
    </div>
  );
}
