const BURST_COUNTS = [10, 25, 50];

export default function TrafficSpreadCard({
  bursting,
  autoPoll,
  onToggleAutoPoll,
  onRunBurst,
  total,
  success,
  latencySumMs,
}) {
  const successRate = total > 0 ? `${Math.round((success / total) * 100)}%` : "--";
  const avgLatency = total > 0 ? `${Math.round(latencySumMs / total)} ms` : "--";

  return (
    <section className="card" aria-labelledby="traffic-title">
      <div className="card-header">
        <div>
          <h2 id="traffic-title">Traffic &amp; Load Spread</h2>
          <p className="card-desc">
            Send concurrent bursts to test Service load balancing, AZ spread, and HPA CPU load.
          </p>
        </div>
      </div>

      <div className="burst-controls">
        {BURST_COUNTS.map((count) => (
          <button
            key={count}
            type="button"
            className="btn btn-secondary burst-btn"
            data-count={count}
            disabled={bursting}
            onClick={() => onRunBurst(count)}
          >
            Burst {count}&times;
          </button>
        ))}
        <label className="toggle-wrap">
          <input
            type="checkbox"
            id="auto-poll-toggle"
            checked={autoPoll}
            onChange={(e) => onToggleAutoPoll(e.target.checked)}
          />
          <span>Auto-poll (2s)</span>
        </label>
      </div>

      <div className="kpi-strip">
        <div className="kpi">
          <span className="field-label">Requests</span>
          <strong id="stat-total">{total}</strong>
        </div>
        <div className="kpi">
          <span className="field-label">Success Rate</span>
          <strong id="stat-success">{successRate}</strong>
        </div>
        <div className="kpi">
          <span className="field-label">Avg Latency</span>
          <strong id="stat-avg-ms">{avgLatency}</strong>
        </div>
      </div>
    </section>
  );
}
