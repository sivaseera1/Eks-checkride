const SAMPLE_ORDERS = ["1001", "ORD-2048", "ORD-7741", "ORD-9902"];

const STAGES = [
  { key: "PLACED", num: 1, label: "Placed" },
  { key: "PACKED", num: 2, label: "Packed" },
  { key: "SHIPPED", num: 3, label: "Shipped" },
  { key: "OUT_FOR_DELIVERY", num: 4, label: "Out for Delivery" },
  { key: "DELIVERED", num: 5, label: "Delivered" },
];

export default function OrderLookupCard({
  orderInput,
  onOrderInputChange,
  onTrack,
  onQuickSelect,
  orderResult,
  orderError,
}) {
  const currentStageIdx = orderResult
    ? STAGES.findIndex((s) => s.key === orderResult.status)
    : -1;

  function handleSubmit(e) {
    e.preventDefault();
    onTrack(orderInput);
  }

  return (
    <section className="card card-span-2" aria-labelledby="order-lookup-title">
      <div className="card-header">
        <div>
          <h2 id="order-lookup-title">Order Tracking Lookup</h2>
          <p className="card-desc">
            Query <code>GET /api/orders/&lt;id&gt;</code> to inspect order status, pod routing, and zone placement.
          </p>
        </div>
        <div className="chip-row" aria-label="Sample order IDs">
          {SAMPLE_ORDERS.map((id) => (
            <button
              key={id}
              type="button"
              className="chip"
              data-order={id}
              onClick={() => onQuickSelect(id)}
            >
              {id}
            </button>
          ))}
        </div>
      </div>

      <form id="order-form" className="lookup-form" onSubmit={handleSubmit}>
        <label htmlFor="order-input" className="sr-only">Order ID</label>
        <input
          id="order-input"
          type="text"
          value={orderInput}
          onChange={(e) => onOrderInputChange(e.target.value)}
          placeholder="Enter Order ID (e.g. 1001 or ORD-2048)"
          autoComplete="off"
          required
        />
        <button type="submit" id="lookup-btn" className="btn btn-primary">
          Track Order
        </button>
      </form>

      {orderResult && (
        <div id="order-result" className="order-result">
          <div className="order-headline">
            <div>
              <span className="field-label">Order ID</span>
              <div id="res-order-id" className="order-id-val">{orderResult.orderId}</div>
            </div>
            <div className="order-badges">
              <span id="res-http" className="badge badge-ok">
                HTTP {orderResult.httpStatus}
              </span>
              <span id="res-status" className="badge badge-status">
                {orderResult.status}
              </span>
            </div>
          </div>

          <ol id="order-stepper" className="stepper" aria-label="Order fulfillment stages">
            {STAGES.map((stage, idx) => {
              let cls = "";
              if (currentStageIdx >= 0) {
                if (idx < currentStageIdx) cls = "done";
                else if (idx === currentStageIdx) cls = "active";
              }
              return (
                <li key={stage.key} data-stage={stage.key} className={cls || undefined}>
                  <span>{stage.num}</span>
                  {stage.label}
                </li>
              );
            })}
          </ol>

          <div className="kv-grid">
            <div className="kv-box">
              <span className="field-label">Serving Pod</span>
              <strong id="res-pod" className="mono-val">{orderResult.pod}</strong>
            </div>
            <div className="kv-box">
              <span className="field-label">Availability Zone</span>
              <strong id="res-zone" className="mono-val">{orderResult.zone}</strong>
            </div>
            <div className="kv-box">
              <span className="field-label">App Version</span>
              <strong id="res-version" className="mono-val">{orderResult.version}</strong>
            </div>
            <div className="kv-box">
              <span className="field-label">Latency</span>
              <strong id="res-latency" className="mono-val">{orderResult.latencyMs} ms</strong>
            </div>
          </div>
        </div>
      )}

      {orderError && (
        <div id="order-error" className="alert alert-error" role="alert">
          {orderError}
        </div>
      )}
    </section>
  );
}
