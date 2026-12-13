import { useState } from "react";
import { Download, RotateCcw, Save, ShieldCheck, Sliders, User } from "lucide-react";
import { useInvestTrack } from "../context/InvestTrackContext";
import { formatRupees } from "../data/stocks";

function Settings() {
  const {
    settings,
    updateSettings,
    resetDemoData,
    holdings,
    watchlist,
    transactions,
    cashBalance,
    showToast,
  } = useInvestTrack();

  const [form, setForm] = useState({
    investorName: settings.investorName || "Investor",
    email: settings.email || "investor@investtrack.in",
    riskProfile: settings.riskProfile || "Balanced Growth",
    defaultPeriod: settings.defaultPeriod || "1W",
    liveSimulation: settings.liveSimulation ?? true,
    showNiftyBenchmark: settings.showNiftyBenchmark ?? true,
  });

  const [confirmReset, setConfirmReset] = useState(false);

  const handleSave = (e) => {
    e.preventDefault();
    updateSettings(form);
  };

  const handleExportBackup = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      settings: form,
      cashBalance,
      holdings,
      watchlist,
      transactions,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "investtrack-backup.json";
    link.click();
    URL.revokeObjectURL(url);
    showToast("Portfolio backup downloaded as JSON.", "info");
  };

  return (
    <div className="settings-stack">
      <form className="settings-grid" onSubmit={handleSave}>
        <section className="settings-card">
          <div className="settings-card-header">
            <div className="settings-icon-box">
              <User size={18} />
            </div>
            <div>
              <h3>Investor Profile</h3>
              <p>Customize your account display details</p>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="investorName">Display Name</label>
            <input
              id="investorName"
              type="text"
              value={form.investorName}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, investorName: e.target.value }))
              }
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="investorEmail">Email Address</label>
            <input
              id="investorEmail"
              type="email"
              value={form.email}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, email: e.target.value }))
              }
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="riskProfile">Risk Profile</label>
            <select
              id="riskProfile"
              value={form.riskProfile}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, riskProfile: e.target.value }))
              }
            >
              <option value="Conservative">Conservative</option>
              <option value="Balanced Growth">Balanced Growth</option>
              <option value="Aggressive Equity">Aggressive Equity</option>
            </select>
          </div>
        </section>

        <section className="settings-card">
          <div className="settings-card-header">
            <div className="settings-icon-box">
              <Sliders size={18} />
            </div>
            <div>
              <h3>Market &amp; Chart Preferences</h3>
              <p>Control live simulation and analytics defaults</p>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="defaultPeriod">Default Performance Timeframe</label>
            <select
              id="defaultPeriod"
              value={form.defaultPeriod}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, defaultPeriod: e.target.value }))
              }
            >
              {["1W", "1M", "3M", "6M", "1Y", "ALL"].map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>

          <label className="toggle-row">
            <div>
              <strong>Live Market Simulation</strong>
              <span>Automatically tick NSE/BSE prices every few seconds</span>
            </div>
            <input
              type="checkbox"
              checked={form.liveSimulation}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  liveSimulation: e.target.checked,
                }))
              }
            />
          </label>

          <label className="toggle-row">
            <div>
              <strong>Show NIFTY 50 Benchmark</strong>
              <span>Overlay NIFTY 50 dashed line on performance charts</span>
            </div>
            <input
              type="checkbox"
              checked={form.showNiftyBenchmark}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  showNiftyBenchmark: e.target.checked,
                }))
              }
            />
          </label>

          <div className="settings-save-bar">
            <button type="submit" className="primary-btn">
              <Save size={15} />
              <span>Save Preferences</span>
            </button>
          </div>
        </section>
      </form>

      <section className="settings-card settings-data-card">
        <div className="settings-card-header">
          <div className="settings-icon-box">
            <ShieldCheck size={18} />
          </div>
          <div>
            <h3>Portfolio Data &amp; Backup</h3>
            <p>
              Currently tracking {holdings.length} holdings, {watchlist.length}{" "}
              watchlist stocks, {transactions.length} transactions, and{" "}
              {formatRupees(cashBalance, 2)} cash.
            </p>
          </div>
        </div>

        <div className="settings-data-actions">
          <button
            type="button"
            className="secondary-btn"
            onClick={handleExportBackup}
          >
            <Download size={15} />
            <span>Download JSON Backup</span>
          </button>

          {!confirmReset ? (
            <button
              type="button"
              className="danger-outline-btn"
              onClick={() => setConfirmReset(true)}
            >
              <RotateCcw size={15} />
              <span>Reset Demo Data</span>
            </button>
          ) : (
            <div className="confirm-reset-group">
              <span>Restore initial demo state?</span>
              <button
                type="button"
                className="danger-btn"
                onClick={() => {
                  resetDemoData();
                  setConfirmReset(false);
                }}
              >
                Confirm Reset
              </button>
              <button
                type="button"
                className="secondary-btn"
                onClick={() => setConfirmReset(false)}
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

export default Settings;
