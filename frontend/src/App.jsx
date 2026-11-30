import { useCallback, useEffect, useRef, useState } from "react";
import TopBar from "./components/TopBar.jsx";
import OrderLookupCard from "./components/OrderLookupCard.jsx";
import TrafficSpreadCard from "./components/TrafficSpreadCard.jsx";
import SelfHealingCard from "./components/SelfHealingCard.jsx";
import TraceLogCard from "./components/TraceLogCard.jsx";

const MAX_HISTORY = 25;

async function fetchJsonWithStatus(url, options) {
  const start = performance.now();
  const res = await fetch(url, options);
  const latencyMs = Math.round(performance.now() - start);
  let data = null;
  try {
    data = await res.json();
  } catch {
    data = null;
  }
  return { status: res.status, ok: res.ok, data, latencyMs };
}

export default function App() {
  const [headerMeta, setHeaderMeta] = useState({ version: "--", pod: "--", zone: "--" });
  const [probes, setProbes] = useState({ startup: null, ready: null, live: null });
  const [orderInput, setOrderInput] = useState("1001");
  const [orderResult, setOrderResult] = useState(null);
  const [orderError, setOrderError] = useState("");
  const [stats, setStats] = useState({ total: 0, success: 0, latencySumMs: 0, history: [] });
  const [bursting, setBursting] = useState(false);
  const [autoPoll, setAutoPoll] = useState(false);
  const [chaosFeedback, setChaosFeedback] = useState("");

  const orderInputRef = useRef(orderInput);
  orderInputRef.current = orderInput;
  const traceSeqRef = useRef(0);

  const refreshTelemetry = useCallback(async () => {
    try {
      const [infoRes, startupRes, readyRes, liveRes] = await Promise.all([
        fetchJsonWithStatus("/api/info"),
        fetchJsonWithStatus("/startup"),
        fetchJsonWithStatus("/ready"),
        fetchJsonWithStatus("/healthz"),
      ]);

      if (infoRes.data) {
        const info = infoRes.data;
        setHeaderMeta({
          version: info.version || "--",
          pod: info.pod || "--",
          zone: info.zone || "--",
        });
      }

      setProbes({
        startup: Boolean(startupRes.ok && startupRes.data?.started),
        ready: Boolean(readyRes.ok && readyRes.data?.ready),
        live: Boolean(liveRes.ok && liveRes.data?.live),
      });
    } catch (err) {
      console.error("Telemetry refresh failed", err);
    }
  }, []);

  const lookupOrder = useCallback(async (orderId, updatePrimaryCard = true) => {
    const cleanId = (orderId || "").trim();
    if (!cleanId) return;

    const result = await fetchJsonWithStatus(`/api/orders/${encodeURIComponent(cleanId)}`);
    const payload = result.data || {};
    const pod = payload.pod || "--";
    const zone = payload.zone || "--";
    const version = payload.version || "--";
    const orderStatus = result.ok ? payload.status || "UNKNOWN" : payload.error || "ERROR";

    setHeaderMeta((prev) => ({
      pod: pod !== "--" ? pod : prev.pod,
      zone: zone !== "--" ? zone : prev.zone,
      version: version !== "--" ? version : prev.version,
    }));

    const entry = {
      id: ++traceSeqRef.current,
      time: new Date().toLocaleTimeString(),
      orderId: cleanId,
      httpStatus: result.status,
      orderStatus,
      version,
      pod,
      zone,
      latencyMs: result.latencyMs,
    };

    setStats((prev) => ({
      total: prev.total + 1,
      success: prev.success + (result.status === 200 ? 1 : 0),
      latencySumMs: prev.latencySumMs + result.latencyMs,
      history: [entry, ...prev.history].slice(0, MAX_HISTORY),
    }));

    if (updatePrimaryCard) {
      if (result.ok) {
        setOrderError("");
        setOrderResult({
          orderId: payload.orderId || cleanId,
          httpStatus: result.status,
          status: orderStatus,
          pod,
          zone,
          version,
          latencyMs: result.latencyMs,
        });
      } else {
        setOrderResult(null);
        setOrderError(`HTTP ${result.status} from ${pod} (${zone}, ${version}): ${orderStatus}`);
      }
    }
  }, []);

  const handleTrack = useCallback(
    async (id) => {
      await lookupOrder(id, true);
      await refreshTelemetry();
    },
    [lookupOrder, refreshTelemetry]
  );

  const handleQuickSelect = useCallback(
    async (id) => {
      setOrderInput(id);
      await lookupOrder(id, true);
      await refreshTelemetry();
    },
    [lookupOrder, refreshTelemetry]
  );

  const handleRunBurst = useCallback(
    async (count) => {
      setBursting(true);
      try {
        const baseId = (orderInputRef.current || "1001").trim();
        const tasks = Array.from({ length: count }, (_, idx) =>
          lookupOrder(`${baseId}-${idx + 1}`, idx === count - 1)
        );
        await Promise.all(tasks);
        await refreshTelemetry();
      } finally {
        setBursting(false);
      }
    },
    [lookupOrder, refreshTelemetry]
  );

  const handleClearLog = useCallback(() => {
    setStats({ total: 0, success: 0, latencySumMs: 0, history: [] });
  }, []);

  const handleTriggerBreak = useCallback(async () => {
    const res = await fetchJsonWithStatus("/break", { method: "POST" });
    setChaosFeedback(
      res.ok
        ? "POST /break sent: /healthz now returns 500. Kubelet will restart this pod after failureThreshold."
        : `Failed to trigger /break (HTTP ${res.status}).`
    );
    await refreshTelemetry();
  }, [refreshTelemetry]);

  useEffect(() => {
    refreshTelemetry();
    lookupOrder("1001", true);
  }, [refreshTelemetry, lookupOrder]);

  useEffect(() => {
    if (!autoPoll) return undefined;
    const timer = setInterval(async () => {
      await lookupOrder(orderInputRef.current || "1001", true);
      await refreshTelemetry();
    }, 2000);
    return () => clearInterval(timer);
  }, [autoPoll, lookupOrder, refreshTelemetry]);

  return (
    <div className="app-shell">
      <TopBar
        version={headerMeta.version}
        pod={headerMeta.pod}
        zone={headerMeta.zone}
        probes={probes}
      />

      <main className="dashboard-grid">
        <OrderLookupCard
          orderInput={orderInput}
          onOrderInputChange={setOrderInput}
          onTrack={handleTrack}
          onQuickSelect={handleQuickSelect}
          orderResult={orderResult}
          orderError={orderError}
        />

        <TrafficSpreadCard
          bursting={bursting}
          autoPoll={autoPoll}
          onToggleAutoPoll={setAutoPoll}
          onRunBurst={handleRunBurst}
          total={stats.total}
          success={stats.success}
          latencySumMs={stats.latencySumMs}
        />

        <SelfHealingCard
          onTriggerBreak={handleTriggerBreak}
          feedback={chaosFeedback}
        />

        <TraceLogCard
          history={stats.history}
          onClear={handleClearLog}
        />
      </main>
    </div>
  );
}
