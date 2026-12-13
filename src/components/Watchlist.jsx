import { useState } from "react";
import { Bell, Plus, Star, Trash2, TrendingDown, TrendingUp } from "lucide-react";
import { useInvestTrack } from "../context/InvestTrackContext";
import { formatPercent, formatRupees } from "../data/stocks";

function Watchlist({
  compact = false,
  onViewAll,
  onOpenTrade,
  onSelectStock,
}) {
  const {
    stocks,
    stocksBySymbol,
    watchlist,
    toggleWatchlist,
    alerts,
    removePriceAlert,
  } = useInvestTrack();
  const [search, setSearch] = useState("");
  const [trendFilter, setTrendFilter] = useState("All");
  const [addDropdownOpen, setAddDropdownOpen] = useState(false);

  const watchedStocks = watchlist
    .map((sym) => stocksBySymbol[sym])
    .filter(Boolean)
    .map((s) => {
      const changePct =
        s.prevClose > 0 ? ((s.price - s.prevClose) / s.prevClose) * 100 : 0;
      return {
        ...s,
        changePct,
        positive: changePct >= 0,
      };
    });

  const filteredStocks = watchedStocks.filter((s) => {
    const matchesSearch =
      !search.trim() ||
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.symbol.toLowerCase().includes(search.toLowerCase());
    const matchesTrend =
      trendFilter === "All" ||
      (trendFilter === "Gainers" && s.positive) ||
      (trendFilter === "Losers" && !s.positive);
    return matchesSearch && matchesTrend;
  });

  const displayStocks = compact ? watchedStocks.slice(0, 4) : filteredStocks;
  const availableToAdd = stocks.filter((s) => !watchlist.includes(s.symbol));

  return (
    <section className="watchlist-card">
      <div className="watchlist-header">
        <div>
          <h3>My Watchlist</h3>
          <p>
            {compact
              ? "Keep an eye on your favourite stocks"
              : `Tracking ${watchedStocks.length} Indian equities · Click any stock for charts & alerts`}
          </p>
        </div>

        {compact ? (
          <button
            type="button"
            className="watchlist-view-all"
            onClick={onViewAll}
          >
            View all →
          </button>
        ) : (
          <div className="watchlist-add-wrapper">
            <button
              type="button"
              className="primary-btn"
              disabled={availableToAdd.length === 0}
              onClick={() => setAddDropdownOpen((prev) => !prev)}
            >
              <Plus size={15} />
              <span>Add Stock</span>
            </button>

            {addDropdownOpen && availableToAdd.length > 0 && (
              <div className="watchlist-add-menu">
                <p className="watchlist-add-title">Add to Watchlist</p>
                {availableToAdd.map((stock) => (
                  <button
                    key={stock.symbol}
                    type="button"
                    className="watchlist-add-option"
                    onClick={() => {
                      toggleWatchlist(stock.symbol);
                      if (availableToAdd.length <= 1) {
                        setAddDropdownOpen(false);
                      }
                    }}
                  >
                    <div>
                      <strong>{stock.symbol}</strong>
                      <span>{stock.name}</span>
                    </div>
                    <span>{formatRupees(stock.price, 2)}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {!compact && (
        <div className="transaction-controls">
          <input
            type="text"
            className="transaction-search"
            placeholder="Filter watchlist stocks..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <div className="transaction-filters">
            {["All", "Gainers", "Losers"].map((item) => (
              <button
                key={item}
                type="button"
                className={trendFilter === item ? "active" : ""}
                onClick={() => setTrendFilter(item)}
              >
                {item}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="watchlist-table">
        <div
          className={`watchlist-row watchlist-table-heading ${
            compact ? "" : "expanded"
          }`}
        >
          <span>Company</span>
          <span>Price</span>
          <span>Change</span>
          {!compact && <span>52W Range</span>}
          {!compact && <span>Actions</span>}
        </div>

        {displayStocks.length > 0 ? (
          displayStocks.map((stock) => {
            const range52 = Math.max(stock.week52High - stock.week52Low, 1);
            const rangePct = Math.min(
              100,
              Math.max(0, ((stock.price - stock.week52Low) / range52) * 100)
            );

            return (
              <div
                className={`watchlist-row ${compact ? "" : "expanded"}`}
                key={stock.symbol}
              >
                <button
                  type="button"
                  className="stock-company stock-company-btn"
                  onClick={() => onSelectStock?.(stock.symbol)}
                >
                  <div className="stock-avatar">{stock.symbol.charAt(0)}</div>
                  <div>
                    <strong>{stock.name}</strong>
                    <span>
                      {stock.symbol}
                      {!compact ? ` · ${stock.sector}` : ""}
                    </span>
                  </div>
                </button>

                <strong className="stock-price">
                  {formatRupees(stock.price, 2)}
                </strong>

                <span
                  className={`stock-change ${
                    stock.positive ? "positive" : "negative"
                  }`}
                >
                  {stock.positive ? (
                    <TrendingUp size={13} />
                  ) : (
                    <TrendingDown size={13} />
                  )}
                  {formatPercent(stock.changePct)}
                </span>

                {!compact && (
                  <div className="week52-cell">
                    <div className="week52-labels">
                      <span>{formatRupees(stock.week52Low, 0)}</span>
                      <span>{formatRupees(stock.week52High, 0)}</span>
                    </div>
                    <div className="market-range-bar">
                      <div
                        className="market-range-marker"
                        style={{ left: `${rangePct}%` }}
                      />
                    </div>
                  </div>
                )}

                {!compact && (
                  <div className="row-actions">
                    <button
                      type="button"
                      className="mini-btn buy"
                      onClick={() => onOpenTrade(stock.symbol, "Buy")}
                    >
                      Trade
                    </button>
                    <button
                      type="button"
                      className="icon-remove-btn"
                      title={`Remove ${stock.symbol} from watchlist`}
                      onClick={() => toggleWatchlist(stock.symbol)}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                )}
              </div>
            );
          })
        ) : (
          <div className="empty-state-box">
            No watchlist stocks match your filter.
          </div>
        )}
      </div>

      {!compact && (
        <div className="alerts-section-box">
          <div className="discover-header">
            <h4>
              <Bell size={14} /> Price Alerts ({alerts.length})
            </h4>
            <span>Open any stock to set a new target alert</span>
          </div>

          {alerts.length > 0 ? (
            <div className="alerts-grid">
              {alerts.map((alert) => {
                const live = stocksBySymbol[alert.symbol];
                return (
                  <div
                    key={alert.id}
                    className={`alert-chip ${
                      alert.triggered ? "triggered" : "active"
                    }`}
                  >
                    <div>
                      <strong>
                        {alert.symbol}{" "}
                        {alert.condition === "above" ? "≥" : "≤"}{" "}
                        {formatRupees(alert.targetPrice, 2)}
                      </strong>
                      <span>
                        {alert.triggered
                          ? `Triggered (${alert.triggeredAt || "Today"})`
                          : `Watching · Now ${
                              live ? formatRupees(live.price, 2) : "—"
                            }`}
                      </span>
                    </div>
                    <button
                      type="button"
                      className="icon-remove-btn"
                      onClick={() => removePriceAlert(alert.id)}
                      title="Delete alert"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="muted-note">
              No price alerts configured. Click any stock above to create one.
            </p>
          )}
        </div>
      )}

      {!compact && availableToAdd.length > 0 && (
        <div className="discover-stocks">
          <div className="discover-header">
            <h4>Discover More NSE Stocks</h4>
            <span>Click to add to your watchlist</span>
          </div>
          <div className="discover-grid">
            {availableToAdd.slice(0, 6).map((stock) => {
              const pct =
                stock.prevClose > 0
                  ? ((stock.price - stock.prevClose) / stock.prevClose) * 100
                  : 0;
              return (
                <div key={stock.symbol} className="discover-chip">
                  <div>
                    <strong>{stock.symbol}</strong>
                    <span>
                      {formatRupees(stock.price, 2)} ({formatPercent(pct)})
                    </span>
                  </div>
                  <button
                    type="button"
                    className="discover-add-btn"
                    onClick={() => toggleWatchlist(stock.symbol)}
                  >
                    <Star size={13} />
                    <span>Watch</span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}

export default Watchlist;
