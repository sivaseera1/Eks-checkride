export default function TraceLogCard({ history, onClear }) {
  return (
    <section className="card card-span-2" aria-labelledby="trace-title">
      <div className="card-header">
        <div>
          <h2 id="trace-title">Recent Request Trace Log</h2>
          <p className="card-desc">
            Most recent 25 <code>/api/orders/&lt;id&gt;</code> calls from this browser session.
          </p>
        </div>
        <button type="button" id="clear-log-btn" className="btn btn-ghost" onClick={onClear}>
          Clear Log
        </button>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Time</th>
              <th>Order ID</th>
              <th>HTTP</th>
              <th>Order Status</th>
              <th>Version</th>
              <th>Pod</th>
              <th>Zone</th>
              <th>Latency</th>
            </tr>
          </thead>
          <tbody id="trace-tbody">
            {history.length === 0 ? (
              <tr>
                <td colSpan={8} className="empty-row">
                  No requests recorded yet.
                </td>
              </tr>
            ) : (
              history.map((row) => (
                <tr key={row.id}>
                  <td className="mono-val">{row.time}</td>
                  <td className="mono-val">{row.orderId}</td>
                  <td>
                    <span className={`badge ${row.httpStatus === 200 ? "badge-ok" : "badge-err"}`}>
                      {row.httpStatus}
                    </span>
                  </td>
                  <td className="mono-val">{row.orderStatus}</td>
                  <td className="mono-val">{row.version}</td>
                  <td className="mono-val">{row.pod}</td>
                  <td className="mono-val">{row.zone}</td>
                  <td className="mono-val">{row.latencyMs} ms</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
