export function AnalyticsPeriod({ days, onChange }) {
  return (
    <select
      aria-label="Analytics period"
      value={days}
      onChange={(event) => onChange(Number(event.target.value))}
    >
      <option value={7}>Last 7 days</option>
      <option value={30}>Last 30 days</option>
      <option value={90}>Last 90 days</option>
    </select>
  )
}
