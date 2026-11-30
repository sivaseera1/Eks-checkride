import { useState } from "react";

export default function SelfHealingCard({ onTriggerBreak, feedback }) {
  const [confirming, setConfirming] = useState(false);

  async function handleConfirm() {
    setConfirming(false);
    await onTriggerBreak();
  }

  return (
    <section className="card" aria-labelledby="chaos-title">
      <div className="card-header">
        <div>
          <h2 id="chaos-title">Self-Healing Demo</h2>
          <p className="card-desc">
            Trigger <code>POST /break</code> to test Kubernetes liveness recovery.
          </p>
        </div>
      </div>

      <div className="chaos-box">
        <div>
          <h3>
            Liveness Failure (<code>POST /break</code>)
          </h3>
          <p className="card-desc">
            Flips liveness probe <code>/healthz</code> to HTTP 500 on the responding pod so Kubernetes restarts it.
          </p>
        </div>
        <div className="chaos-actions">
          {!confirming ? (
            <button
              type="button"
              id="break-btn"
              className="btn btn-danger"
              onClick={() => setConfirming(true)}
            >
              Trigger Liveness Failure
            </button>
          ) : (
            <>
              <button
                type="button"
                id="break-confirm-btn"
                className="btn btn-danger"
                onClick={handleConfirm}
              >
                Confirm /break
              </button>
              <button
                type="button"
                id="break-cancel-btn"
                className="btn btn-ghost"
                onClick={() => setConfirming(false)}
              >
                Cancel
              </button>
            </>
          )}
        </div>
        {feedback && (
          <div id="chaos-feedback" className="chaos-feedback">
            {feedback}
          </div>
        )}
      </div>
    </section>
  );
}
