import { useEffect, useMemo, useState } from "react";
import {
  Area,
  AreaChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  BellPlus,
  Star,
  Trash2,
  TrendingDown,
  TrendingUp,
  X,
} from "lucide-react";
import { useInvestTrack } from "../context/InvestTrackContext";
import {
  formatPercent,
  formatRupees,
  formatSignedRupees,
  generateStockSeries,
} from "../data/stocks";

const CHART_PERIODS = ["1W", "1M", "3M", "1Y"];

function StockDetailModal({ symbol, onClose, onOpenTrade }) {
  const {
    stocksBySymbol,
    enrichedHoldings,
    watchlist,
    toggleWatchlist,
    alerts,
    addPriceAlert,
    removePriceAlert,
    settings,
  } = useInvestTrack();

  const [period, setPeriod] = useState("1M");
  const [alertCondition, setAlertCondition] = useState("above");
  const [alertPrice, setAlertPrice] = useState("");

  const stock = symbol ? stocksBySymbol[symbol] : null;

  useEffect(() => {
    if (!stock) return;
    setAlertPrice(String(Math.round(stock.price * 1.02)));
    setAlertCondition("above");
  }, [symbol]);

  useEffect(() => {
    if (!symbol) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [symbol, onClose]);

  const series = useMemo(
    () => generateStockSeries(stock, period),
    [stock, period]
  );

  if (!symbol || !stock) return null;

  const holding = enrichedHoldings.find((h) => h.symbol === stock.symbol);
  const watched = watchlist.includes(stock.symbol);
  const stockAlerts = alerts.filter((a) => a.symbol === stock.symbol);

  const change = stock.price - stock.prevClose;
  const changePct = stock.prevClose > 0 ? (change / stock.prevClose) * 100 : 0;
  const positive = change >= 0;
  const masked = settings.privacyMode;

  const handleAlertSubmit = (e) => {
    e.preventDefault();
    if (
      addPriceAlert({
        symbol: stock.symbol,
        condition: alertCondition,
        targetPrice: alertPrice,
      })
    ) {
      setAlertPrice("");
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-panel modal-panel-wide"
        role="dialog"
        aria-modal="true"
        aria-label={`${stock.symbol} Details`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <div className="stock-detail-title">
            <div className="stock-avatar">{stock.symbol.charAt(0)}</div>
            <div>
              <div className="trade-symbol-row">
                <h3>{stock.name}</h3>
                <span className="sector-pill">{stock.sector}</span>
              </div>
              <p>NSE: {stock.symbol}</p>
            </div>
          </div>

          <div className="modal-header-actions">
            <button
              type="button"
              className={`watch-star-btn ${watched ? "watched" : ""}`}
              onClick={() => toggleWatchlist(stock.symbol)}
              title={watched ? "Remove from Watchlist" : "Add to Watchlist"}
            >
              <Star size={16} fill={watched ? "currentColor" : "none"} />
            </button>
            <button
              type="button"
              className="modal-close-btn"
              onClick={onClose}
              aria-label="Close"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        <div className="stock-detail-price-bar">
          <div>
            <h2>{formatRupees(stock.price, 2)}</h2>
            <span className={positive ? "positive-text" : "negative-text"}>
              {positive ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
              {formatSignedRupees(change, 2)} ({formatPercent(changePct)}) today
            </span>
          </div>

          <div className="chart-periods">
            {CHART_PERIODS.map((p) => (
              <button
                key={p}
                type="button"
                className={period === p ? "active" : ""}
                onClick={() => setPeriod(p)}
              >
                {p}
              </button>
            ))}
          </div>
        </div>

        <div className="stock-detail-chart">
          <ResponsiveContainer width="100%" height={180}>
            <AreaChart
              data={series}
              margin={{ top: 8, right: 8, left: 8, bottom: 0 }}
            >
              <defs>
                <linearGradient id="stockSparkGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop
                    offset="0%"
                    stopColor={positive ? "#167D61" : "#DC2626"}
                    stopOpacity={0.25}
                  />
                  <stop
                    offset="100%"
                    stopColor={positive ? "#167D61" : "#DC2626"}
                    stopOpacity={0}
                  />
                </linearGradient>
              </defs>
              <XAxis
                dataKey="label"
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#718078", fontSize: 11 }}
              />
              <YAxis hide domain={["dataMin - 15", "dataMax + 15"]} />
              <Tooltip
                formatter={(val) => [formatRupees(val, 2), stock.symbol]}
              />
              <Area
                type="monotone"
                dataKey="price"
                stroke={positive ? "#167D61" : "#DC2626"}
                strokeWidth={2.5}
                fill="url(#stockSparkGrad)"
                isAnimationActive={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="stock-fundamentals-grid">
          <div className="fundamental-box">
            <span>Day Range</span>
            <strong>
              {formatRupees(stock.dayLow, 0)} – {formatRupees(stock.dayHigh, 0)}
            </strong>
          </div>
          <div className="fundamental-box">
            <span>52W Range</span>
            <strong>
              {formatRupees(stock.week52Low, 0)} –{" "}
              {formatRupees(stock.week52High, 0)}
            </strong>
          </div>
          <div className="fundamental-box">
            <span>Market Cap</span>
            <strong>{stock.marketCap}</strong>
          </div>
          <div className="fundamental-box">
            <span>P/E Ratio</span>
            <strong>{stock.pe}</strong>
          </div>
        </div>

        {holding && (
          <div className="holding-position-banner">
            <div>
              <span>Your Position</span>
              <strong>
                {holding.quantity} shares @ {formatRupees(holding.avgPrice, 2)}
              </strong>
            </div>
            <div>
              <span>Value</span>
              <strong>
                {masked ? "₹••••••" : formatRupees(holding.currentValue, 2)}
              </strong>
            </div>
            <div>
              <span>Unrealized P&amp;L</span>
              <strong
                className={
                  holding.pnl >= 0 ? "positive-text" : "negative-text"
                }
              >
                {masked
                  ? "₹••••"
                  : `${formatSignedRupees(holding.pnl, 2)} (${formatPercent(holding.pnlPct)})`}
              </strong>
            </div>
          </div>
        )}

        <div className="price-alert-box">
          <div className="price-alert-header">
            <BellPlus size={15} />
            <strong>Set Price Alert for {stock.symbol}</strong>
          </div>
          <form className="price-alert-form" onSubmit={handleAlertSubmit}>
            <select
              value={alertCondition}
              onChange={(e) => setAlertCondition(e.target.value)}
              aria-label="Alert condition"
            >
              <option value="above">Price rises above</option>
              <option value="below">Price drops below</option>
            </select>
            <input
              type="number"
              min="1"
              step="0.5"
              placeholder="Target ₹"
              value={alertPrice}
              onChange={(e) => setAlertPrice(e.target.value)}
              required
            />
            <button type="submit" className="secondary-btn">
              Add Alert
            </button>
          </form>

          {stockAlerts.length > 0 && (
            <div className="mini-alerts-list">
              {stockAlerts.map((a) => (
                <div className="mini-alert-pill" key={a.id}>
                  <span>
                    {a.condition === "above" ? "≥" : "≤"}{" "}
                    {formatRupees(a.targetPrice, 2)}{" "}
                    {a.triggered ? "• Triggered" : "• Active"}
                  </span>
                  <button
                    type="button"
                    onClick={() => removePriceAlert(a.id)}
                    aria-label="Delete alert"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="modal-footer-actions">
          {holding && (
            <button
              type="button"
              className="danger-btn"
              onClick={() => {
                onClose();
                onOpenTrade(stock.symbol, "Sell");
              }}
            >
              Sell {stock.symbol}
            </button>
          )}
          <button
            type="button"
            className="primary-btn"
            onClick={() => {
              onClose();
              onOpenTrade(stock.symbol, "Buy");
            }}
          >
            Buy {stock.symbol}
          </button>
        </div>
      </div>
    </div>
  );
}

export default StockDetailModal;
