import { Pause, Play, RefreshCw, TrendingDown, TrendingUp } from "lucide-react";
import { useInvestTrack } from "../context/InvestTrackContext";
import { formatPercent, formatRupees } from "../data/stocks";

function MarketOverview({ onSelectStock }) {
  const { indices, stocks, settings, updateSettings, tickMarket } =
    useInvestTrack();

  const sortedByChange = [...stocks]
    .map((s) => ({
      ...s,
      pct: s.prevClose > 0 ? ((s.price - s.prevClose) / s.prevClose) * 100 : 0,
    }))
    .sort((a, b) => b.pct - a.pct);

  const topGainers = sortedByChange.slice(0, 2);
  const topLosers = sortedByChange.slice(-2).reverse();

  return (
    <section className="market-overview">
      <div className="section-heading">
        <div>
          <h3>Market Overview</h3>
          <p>Indian market indices &amp; top movers</p>
        </div>

        <div className="market-controls">
          <button
            type="button"
            className="market-control-btn"
            onClick={() =>
              updateSettings({ liveSimulation: !settings.liveSimulation })
            }
            title={
              settings.liveSimulation
                ? "Pause live price ticks"
                : "Resume live price ticks"
            }
          >
            {settings.liveSimulation ? <Pause size={13} /> : <Play size={13} />}
            <span>{settings.liveSimulation ? "Live" : "Paused"}</span>
          </button>

          <button
            type="button"
            className="market-control-btn"
            onClick={tickMarket}
            title="Refresh market prices"
          >
            <RefreshCw size={13} />
          </button>

          <span className="market-status">
            <span
              className={`status-dot ${
                settings.liveSimulation ? "pulsing" : "paused"
              }`}
            />
            Market Watch
          </span>
        </div>
      </div>

      <div className="market-grid">
        {indices.map((index) => {
          const change = index.value - index.prevClose;
          const pct =
            index.prevClose > 0 ? (change / index.prevClose) * 100 : 0;
          const positive = change >= 0;
          const rangeSpan = Math.max(index.high - index.low, 0.01);
          const positionPct = Math.min(
            100,
            Math.max(0, ((index.value - index.low) / rangeSpan) * 100)
          );

          return (
            <div className="market-card" key={index.id}>
              <div className="market-card-top">
                <span className="market-name">{index.name}</span>
                <span className="market-exchange">{index.exchange}</span>
              </div>

              <h2>
                {index.value.toLocaleString("en-IN", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </h2>

              <div
                className={positive ? "market-positive" : "market-negative"}
              >
                {positive ? (
                  <TrendingUp size={14} />
                ) : (
                  <TrendingDown size={14} />
                )}
                <span>
                  {change >= 0 ? "+" : ""}
                  {change.toFixed(2)} ({pct >= 0 ? "+" : ""}
                  {pct.toFixed(2)}%)
                </span>
              </div>

              <div className="market-range">
                <div className="market-range-labels">
                  <span>L: {index.low.toLocaleString("en-IN")}</span>
                  <span>H: {index.high.toLocaleString("en-IN")}</span>
                </div>
                <div className="market-range-bar">
                  <div
                    className="market-range-marker"
                    style={{ left: `${positionPct}%` }}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {onSelectStock && (
        <div className="movers-strip">
          <span className="movers-label">Top Movers:</span>
          <div className="movers-pills">
            {topGainers.map((s) => (
              <button
                key={s.symbol}
                type="button"
                className="mover-pill positive"
                onClick={() => onSelectStock(s.symbol)}
              >
                <strong>{s.symbol}</strong>
                <span>{formatRupees(s.price, 0)}</span>
                <span>{formatPercent(s.pct)}</span>
              </button>
            ))}
            {topLosers.map((s) => (
              <button
                key={s.symbol}
                type="button"
                className={`mover-pill ${s.pct >= 0 ? "positive" : "negative"}`}
                onClick={() => onSelectStock(s.symbol)}
              >
                <strong>{s.symbol}</strong>
                <span>{formatRupees(s.price, 0)}</span>
                <span>{formatPercent(s.pct)}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

export default MarketOverview;
