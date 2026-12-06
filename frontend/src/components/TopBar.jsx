export default function TopBar({ version, pod, zone, probes }) {
  const probeItems = [
    { id: "probe-startup", label: "Startup", path: "/startup", ok: probes.startup },
    { id: "probe-ready", label: "Ready", path: "/ready", ok: probes.ready },
    { id: "probe-live", label: "Live", path: "/healthz", ok: probes.live },
  ];

  return (
    <header className="topbar">
      <div className="brand">
        <div className="brand-mark" aria-hidden="true">RO</div>
        <div>
          <h1>Retail Order API</h1>
          <p className="subtitle">
            EKS Shared Cluster Console &middot; Namespace <code>siva-p</code>
          </p>
        </div>
      </div>

      <div className="status-cluster">
        <div className="meta-pill" title="Current APP_VERSION">
          <span className="meta-label">Version</span>
          <span id="hdr-version" className="badge badge-version">{version || "--"}</span>
        </div>
        <div className="meta-pill" title="Last responding Pod">
          <span className="meta-label">Pod</span>
          <span id="hdr-pod" className="mono-val">{pod || "--"}</span>
        </div>
        <div className="meta-pill" title="Availability Zone">
          <span className="meta-label">Availability Zone</span>
          <span id="hdr-zone" className="mono-val">{zone || "--"}</span>
        </div>
        <div className="probe-group" aria-label="Kubernetes Probes">
          {probeItems.map((p) => {
            const cls =
              p.ok === null
                ? "probe-pill"
                : p.ok
                  ? "probe-pill ok"
                  : "probe-pill fail";
            const text =
              p.ok === null ? p.label : p.ok ? `${p.label}: OK` : `${p.label}: FAIL`;
            return (
              <span key={p.id} id={p.id} className={cls} title={p.path}>
                {text}
              </span>
            );
          })}
        </div>
      </div>
    </header>
  );
}
