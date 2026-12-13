import { useState } from "react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import {
  ArrowDownRight,
  ArrowUpRight,
  Award,
  Plus,
  TrendingDown,
  Wallet,
} from "lucide-react";
import { useInvestTrack } from "../context/InvestTrackContext";
import {
  formatPercent,
  formatRupees,
  formatSignedRupees,
} from "../data/stocks";

const SECTOR_COLORS = [
  "#123C32",
  "#167D61",
  "#E58A45",
  "#47A083",
  "#8CC4A4",
  "#64748B",
];

function HoldingsTable({ onOpenTrade, onSelectStock }) {
  const {
    enrichedHoldings,
    portfolioSummary,
    cashBalance,
    adjustCash,
    settings,
  } = useInvestTrack();
  const [sortBy, setSortBy] = useState("value");
  const [cashInput, setCashInput] = useState("");
  const [cashMode, setCashMode] = useState("deposit");

  const masked = settings.privacyMode;

  const sortedHoldings = [...enrichedHoldings].sort((a, b) => {
    if (sortBy === "pnl") return b.pnl - a.pnl;
    if (sortBy === "name") return a.symbol.localeCompare(b.symbol);
    return b.currentValue - a.currentValue;
  });

  const bestPerformer = [...enrichedHoldings].sort(
    (a, b) => b.pnlPct - a.pnlPct
  )[0];
  const weakestPerformer = [...enrichedHoldings].sort(
    (a, b) => a.pnlPct - b.pnlPct
  )[0];
  const topHolding = [...enrichedHoldings].sort(
    (a, b) => b.currentValue - a.currentValue
  )[0];

  const handleCashSubmit = (e) => {
    e.preventDefault();
    if (adjustCash(cashInput, cashMode)) {
      setCashInput("");
    }
  };

  return (
    <div className="portfolio-details-stack">
      {enrichedHoldings.length > 0 && (
        <div className="holding-highlights-strip">
          {bestPerformer && (
            <button
              type="button"
              className="highlight-pill"
              onClick={() => onSelectStock?.(bestPerformer.symbol)}
            >
              <span className="highlight-icon positive">
                <Award size={16} />
              </span>
              <div>
                <span>Top Gainer Holding</span>
                <strong>
                  {bestPerformer.symbol}{" "}
                  <em className="positive-text">
                    {formatPercent(bestPerformer.pnlPct)}
                  </em>
                </strong>
              </div>
            </button>
          )}

          {weakestPerformer && (
            <button
              type="button"
              className="highlight-pill"
              onClick={() => onSelectStock?.(weakestPerformer.symbol)}
            >
              <span className="highlight-icon amber">
                <TrendingDown size={16} />
              </span>
              <div>
                <span>Lowest Return Holding</span>
                <strong>
                  {weakestPerformer.symbol}{" "}
                  <em
                    className={
                      weakestPerformer.pnlPct >= 0
                        ? "positive-text"
                        : "negative-text"
                    }
                  >
                    {formatPercent(weakestPerformer.pnlPct)}
                  </em>
                </strong>
              </div>
            </button>
          )}

          {topHolding && portfolioSummary.totalValue > 0 && (
            <button
              type="button"
              className="highlight-pill"
              onClick={() => onSelectStock?.(topHolding.symbol)}
            >
              <span className="highlight-icon neutral">
                <Wallet size={16} />
              </span>
              <div>
                <span>Largest Allocation</span>
                <strong>
                  {topHolding.symbol} (
                  {(
                    (topHolding.currentValue / portfolioSummary.totalValue) *
                    100
                  ).toFixed(1)}
                  %)
                </strong>
              </div>
            </button>
          )}
        </div>
      )}

      <div className="portfolio-insights-grid">
        <section className="allocation-card">
          <div className="section-heading">
            <div>
              <h3>Sector Allocation</h3>
              <p>Diversification across sectors</p>
            </div>
          </div>

          {portfolioSummary.sectorAllocation.length > 0 ? (
            <div className="allocation-content">
              <div className="allocation-chart">
                <ResponsiveContainer width="100%" height={180}>
                  <PieChart>
                    <Pie
                      data={portfolioSummary.sectorAllocation}
                      dataKey="value"
                      nameKey="sector"
                      innerRadius={48}
                      outerRadius={74}
                      paddingAngle={3}
                    >
                      {portfolioSummary.sectorAllocation.map((entry, idx) => (
                        <Cell
                          key={entry.sector}
                          fill={SECTOR_COLORS[idx % SECTOR_COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(val) =>
                        masked ? "₹••••••" : formatRupees(val, 0)
                      }
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="allocation-legend">
                {portfolioSummary.sectorAllocation.map((item, idx) => (
                  <div className="allocation-row" key={item.sector}>
                    <div className="allocation-label">
                      <span
                        className="allocation-dot"
                        style={{
                          background:
                            SECTOR_COLORS[idx % SECTOR_COLORS.length],
                        }}
                      />
                      <span>{item.sector}</span>
                    </div>
                    <strong>{item.percentage.toFixed(1)}%</strong>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="empty-state-box">
              No active holdings yet. Place a Buy order to build your portfolio.
            </div>
          )}
        </section>

        <section className="wallet-card">
          <div className="section-heading">
            <div>
              <h3>Cash Wallet</h3>
              <p>Funds available for investing</p>
            </div>
            <div className="wallet-icon-badge">
              <Wallet size={18} />
            </div>
          </div>

          <div className="wallet-balance-display">
            <span>Available Balance</span>
            <h2>{masked ? "₹••••••" : formatRupees(cashBalance, 2)}</h2>
          </div>

          <form className="wallet-form" onSubmit={handleCashSubmit}>
            <div className="wallet-mode-tabs">
              <button
                type="button"
                className={cashMode === "deposit" ? "active" : ""}
                onClick={() => setCashMode("deposit")}
              >
                Add Funds
              </button>
              <button
                type="button"
                className={cashMode === "withdraw" ? "active" : ""}
                onClick={() => setCashMode("withdraw")}
              >
                Withdraw
              </button>
            </div>

            <div className="wallet-input-row">
              <input
                type="number"
                min="1"
                step="100"
                placeholder="Enter amount (₹)"
                value={cashInput}
                onChange={(e) => setCashInput(e.target.value)}
              />
              <button type="submit" className="primary-btn">
                {cashMode === "deposit" ? "Add" : "Withdraw"}
              </button>
            </div>

            <div className="wallet-quick-chips">
              {[5000, 10000, 25000].map((amt) => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => setCashInput(String(amt))}
                >
                  +{formatRupees(amt)}
                </button>
              ))}
            </div>
          </form>
        </section>
      </div>

      <section className="holdings-card">
        <div className="transactions-header">
          <div>
            <h3>Your Holdings ({sortedHoldings.length})</h3>
            <p>Click any stock to view chart, fundamentals, and alerts</p>
          </div>

          <div className="holdings-actions-bar">
            <select
              className="sort-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort holdings"
            >
              <option value="value">Sort: Highest Value</option>
              <option value="pnl">Sort: Highest P&amp;L</option>
              <option value="name">Sort: Symbol (A-Z)</option>
            </select>

            <button
              type="button"
              className="primary-btn"
              onClick={() => onOpenTrade("RELIANCE", "Buy")}
            >
              <Plus size={15} />
              <span>Buy Stock</span>
            </button>
          </div>
        </div>

        <div className="transactions-table-wrapper">
          <table className="transactions-table">
            <thead>
              <tr>
                <th>Company</th>
                <th>Qty</th>
                <th>Avg. Price</th>
                <th>LTP</th>
                <th>Current Value</th>
                <th>Day Change</th>
                <th>Total P&amp;L</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {sortedHoldings.length > 0 ? (
                sortedHoldings.map((holding) => {
                  const pnlPos = holding.pnl >= 0;
                  const dayPos = holding.dayChange >= 0;
                  return (
                    <tr key={holding.symbol}>
                      <td>
                        <button
                          type="button"
                          className="table-stock-link"
                          onClick={() => onSelectStock?.(holding.symbol)}
                        >
                          <div className="transaction-stock">
                            <strong>{holding.name}</strong>
                            <span>
                              {holding.symbol} · {holding.sector}
                            </span>
                          </div>
                        </button>
                      </td>
                      <td>{holding.quantity}</td>
                      <td>{formatRupees(holding.avgPrice, 2)}</td>
                      <td>
                        <strong>{formatRupees(holding.currentPrice, 2)}</strong>
                      </td>
                      <td>
                        <strong>
                          {masked
                            ? "₹••••••"
                            : formatRupees(holding.currentValue, 2)}
                        </strong>
                      </td>
                      <td>
                        <span
                          className={`inline-trend ${
                            dayPos ? "positive-text" : "negative-text"
                          }`}
                        >
                          {dayPos ? (
                            <ArrowUpRight size={13} />
                          ) : (
                            <ArrowDownRight size={13} />
                          )}
                          {formatPercent(holding.dayChangePct)}
                        </span>
                      </td>
                      <td>
                        <div className="pnl-cell">
                          <strong
                            className={
                              pnlPos ? "positive-text" : "negative-text"
                            }
                          >
                            {masked
                              ? "₹••••"
                              : formatSignedRupees(holding.pnl, 2)}
                          </strong>
                          <span
                            className={
                              pnlPos ? "positive-text" : "negative-text"
                            }
                          >
                            {formatPercent(holding.pnlPct)}
                          </span>
                        </div>
                      </td>
                      <td>
                        <div className="row-actions">
                          <button
                            type="button"
                            className="mini-btn buy"
                            onClick={() => onOpenTrade(holding.symbol, "Buy")}
                          >
                            Buy
                          </button>
                          <button
                            type="button"
                            className="mini-btn sell"
                            onClick={() => onOpenTrade(holding.symbol, "Sell")}
                          >
                            Sell
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan="8" className="no-transactions">
                    No holdings yet. Click &ldquo;Buy Stock&rdquo; to start
                    investing.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

export default HoldingsTable;
