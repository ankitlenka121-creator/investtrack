import { useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Calculator, Plus, Target, Trash2, TrendingUp } from "lucide-react";
import { useInvestTrack } from "../context/InvestTrackContext";
import { formatRupees } from "../data/stocks";

function GoalsAndSip() {
  const {
    goals,
    cashBalance,
    settings,
    addGoal,
    contributeToGoal,
    deleteGoal,
  } = useInvestTrack();

  const masked = settings.privacyMode;
  const displayMoney = (val) => (masked ? "₹••••••" : formatRupees(val, 0));

  // New Goal Form
  const [showGoalForm, setShowGoalForm] = useState(false);
  const [goalForm, setGoalForm] = useState({
    title: "",
    category: "Wealth",
    targetAmount: "500000",
    savedAmount: "0",
    targetYear: "2030",
  });

  // Per-goal contribution inputs
  const [contribAmounts, setContribAmounts] = useState({});

  // SIP Calculator state
  const [monthlySip, setMonthlySip] = useState(15000);
  const [annualRate, setAnnualRate] = useState(12);
  const [years, setYears] = useState(10);

  const sipProjection = useMemo(() => {
    const P = Math.max(500, Number(monthlySip) || 0);
    const r = Math.max(0.1, Number(annualRate) || 0) / 12 / 100;
    const totalMonths = Math.max(1, Number(years) || 1) * 12;

    const yearlyData = [];
    for (let yr = 1; yr <= years; yr += 1) {
      const m = yr * 12;
      const invested = P * m;
      const futureVal = P * ((Math.pow(1 + r, m) - 1) / r) * (1 + r);
      const gains = Math.max(0, futureVal - invested);
      yearlyData.push({
        year: `Yr ${yr}`,
        invested: Math.round(invested),
        gains: Math.round(gains),
        total: Math.round(futureVal),
      });
    }

    const last = yearlyData[yearlyData.length - 1] || {
      invested: P * totalMonths,
      gains: 0,
      total: P * totalMonths,
    };

    return {
      yearlyData,
      totalInvested: last.invested,
      estReturns: last.gains,
      totalValue: last.total,
    };
  }, [monthlySip, annualRate, years]);

  const totalGoalTarget = goals.reduce((s, g) => s + g.targetAmount, 0);
  const totalGoalSaved = goals.reduce((s, g) => s + g.savedAmount, 0);
  const overallGoalPct =
    totalGoalTarget > 0
      ? Math.min(100, (totalGoalSaved / totalGoalTarget) * 100)
      : 0;

  const handleAddGoal = (e) => {
    e.preventDefault();
    if (addGoal(goalForm)) {
      setGoalForm({
        title: "",
        category: "Wealth",
        targetAmount: "500000",
        savedAmount: "0",
        targetYear: "2030",
      });
      setShowGoalForm(false);
    }
  };

  return (
    <div className="goals-sip-stack">
      {/* Financial Goals Section */}
      <section className="goals-card">
        <div className="transactions-header">
          <div>
            <h3>Financial Goals</h3>
            <p>
              Track milestones and allocate cash from your wallet (Available:{" "}
              <strong>{displayMoney(cashBalance)}</strong>)
            </p>
          </div>
          <button
            type="button"
            className="primary-btn"
            onClick={() => setShowGoalForm((prev) => !prev)}
          >
            <Plus size={15} />
            <span>{showGoalForm ? "Close Form" : "New Goal"}</span>
          </button>
        </div>

        <div className="transaction-summary-strip">
          <div className="txn-stat-pill">
            <span>Total Goal Target</span>
            <strong>{displayMoney(totalGoalTarget)}</strong>
          </div>
          <div className="txn-stat-pill">
            <span>Total Allocated</span>
            <strong className="positive-text">
              {displayMoney(totalGoalSaved)}
            </strong>
          </div>
          <div className="txn-stat-pill">
            <span>Overall Progress</span>
            <strong>{overallGoalPct.toFixed(1)}%</strong>
          </div>
        </div>

        {showGoalForm && (
          <form className="goal-create-form" onSubmit={handleAddGoal}>
            <div className="form-group">
              <label htmlFor="goal-title">Goal Name</label>
              <input
                id="goal-title"
                type="text"
                placeholder="e.g. Europe Trip"
                value={goalForm.title}
                onChange={(e) =>
                  setGoalForm((p) => ({ ...p, title: e.target.value }))
                }
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="goal-cat">Category</label>
              <select
                id="goal-cat"
                value={goalForm.category}
                onChange={(e) =>
                  setGoalForm((p) => ({ ...p, category: e.target.value }))
                }
              >
                <option value="Safety Net">Safety Net</option>
                <option value="Wealth">Wealth</option>
                <option value="Real Estate">Real Estate</option>
                <option value="Education">Education</option>
                <option value="Travel">Travel</option>
              </select>
            </div>
            <div className="form-group">
              <label htmlFor="goal-target">Target Amount (₹)</label>
              <input
                id="goal-target"
                type="number"
                min="1000"
                step="1000"
                value={goalForm.targetAmount}
                onChange={(e) =>
                  setGoalForm((p) => ({ ...p, targetAmount: e.target.value }))
                }
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="goal-saved">Starting Amount (₹)</label>
              <input
                id="goal-saved"
                type="number"
                min="0"
                step="500"
                value={goalForm.savedAmount}
                onChange={(e) =>
                  setGoalForm((p) => ({ ...p, savedAmount: e.target.value }))
                }
              />
            </div>
            <div className="form-group">
              <label htmlFor="goal-year">Target Year</label>
              <input
                id="goal-year"
                type="number"
                min="2026"
                max="2060"
                value={goalForm.targetYear}
                onChange={(e) =>
                  setGoalForm((p) => ({ ...p, targetYear: e.target.value }))
                }
              />
            </div>
            <div className="goal-form-submit">
              <button type="submit" className="primary-btn">
                Create Goal
              </button>
            </div>
          </form>
        )}

        <div className="goals-grid">
          {goals.map((goal) => {
            const pct =
              goal.targetAmount > 0
                ? Math.min(100, (goal.savedAmount / goal.targetAmount) * 100)
                : 0;
            const remaining = Math.max(0, goal.targetAmount - goal.savedAmount);
            const contribVal = contribAmounts[goal.id] ?? "";

            return (
              <div className="goal-item-card" key={goal.id}>
                <div className="goal-item-top">
                  <div className="goal-item-title">
                    <span className="goal-icon-pill">
                      <Target size={15} />
                    </span>
                    <div>
                      <strong>{goal.title}</strong>
                      <span>
                        {goal.category} · Target {goal.targetYear}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="icon-remove-btn"
                    onClick={() => deleteGoal(goal.id)}
                    title="Delete goal"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>

                <div className="goal-amounts-row">
                  <span>
                    Saved: <strong>{displayMoney(goal.savedAmount)}</strong>
                  </span>
                  <span>
                    Target: <strong>{displayMoney(goal.targetAmount)}</strong>
                  </span>
                </div>

                <div className="goal-progress-track">
                  <div
                    className="goal-progress-fill"
                    style={{ width: `${pct}%` }}
                  />
                </div>

                <div className="goal-progress-meta">
                  <span className="positive-text">{pct.toFixed(1)}% funded</span>
                  <span>
                    {remaining === 0
                      ? "Goal Achieved!"
                      : `${displayMoney(remaining)} left`}
                  </span>
                </div>

                <div className="goal-contrib-row">
                  <input
                    type="number"
                    min="100"
                    step="500"
                    placeholder="Allocate ₹"
                    value={contribVal}
                    onChange={(e) =>
                      setContribAmounts((prev) => ({
                        ...prev,
                        [goal.id]: e.target.value,
                      }))
                    }
                  />
                  <button
                    type="button"
                    className="mini-btn buy"
                    onClick={() => {
                      if (contributeToGoal(goal.id, contribVal || 5000)) {
                        setContribAmounts((prev) => ({
                          ...prev,
                          [goal.id]: "",
                        }));
                      }
                    }}
                  >
                    + Add {contribVal ? "" : "₹5K"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Interactive SIP Calculator */}
      <section className="sip-card">
        <div className="transactions-header">
          <div className="support-header-title">
            <div className="settings-icon-box">
              <Calculator size={18} />
            </div>
            <div>
              <h3>SIP Wealth Calculator</h3>
              <p>Simulate monthly compounding returns over time</p>
            </div>
          </div>
          <span className="transaction-count">
            <TrendingUp size={13} /> Compounding Estimator
          </span>
        </div>

        <div className="sip-layout">
          <div className="sip-controls">
            <div className="sip-slider-group">
              <div className="sip-slider-label">
                <span>Monthly SIP Investment</span>
                <strong>{formatRupees(monthlySip, 0)}</strong>
              </div>
              <input
                type="range"
                min="1000"
                max="100000"
                step="500"
                value={monthlySip}
                onChange={(e) => setMonthlySip(Number(e.target.value))}
              />
            </div>

            <div className="sip-slider-group">
              <div className="sip-slider-label">
                <span>Expected Return Rate (p.a.)</span>
                <strong>{annualRate}%</strong>
              </div>
              <input
                type="range"
                min="6"
                max="24"
                step="0.5"
                value={annualRate}
                onChange={(e) => setAnnualRate(Number(e.target.value))}
              />
            </div>

            <div className="sip-slider-group">
              <div className="sip-slider-label">
                <span>Time Horizon</span>
                <strong>{years} Years</strong>
              </div>
              <input
                type="range"
                min="1"
                max="30"
                step="1"
                value={years}
                onChange={(e) => setYears(Number(e.target.value))}
              />
            </div>

            <div className="sip-result-boxes">
              <div>
                <span>Invested Amount</span>
                <strong>{formatRupees(sipProjection.totalInvested, 0)}</strong>
              </div>
              <div>
                <span>Est. Wealth Gain</span>
                <strong className="positive-text">
                  +{formatRupees(sipProjection.estReturns, 0)}
                </strong>
              </div>
              <div className="sip-total-highlight">
                <span>Projected Corpus</span>
                <strong>{formatRupees(sipProjection.totalValue, 0)}</strong>
              </div>
            </div>
          </div>

          <div className="sip-chart-panel">
            <ResponsiveContainer width="100%" height={280}>
              <BarChart
                data={sipProjection.yearlyData}
                margin={{ top: 10, right: 10, left: 10, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#E2E8E2"
                />
                <XAxis
                  dataKey="year"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#718078", fontSize: 11 }}
                />
                <YAxis
                  hide
                />
                <Tooltip
                  formatter={(val, name) => [
                    formatRupees(val, 0),
                    name === "invested" ? "Invested" : "Est. Gains",
                  ]}
                />
                <Bar
                  dataKey="invested"
                  stackId="sip"
                  fill="#123C32"
                  radius={[0, 0, 4, 4]}
                />
                <Bar
                  dataKey="gains"
                  stackId="sip"
                  fill="#E58A45"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
            <div className="sip-chart-legend">
              <span>
                <i style={{ background: "#123C32" }} /> Invested Capital
              </span>
              <span>
                <i style={{ background: "#E58A45" }} /> Compounded Gains
              </span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default GoalsAndSip;
