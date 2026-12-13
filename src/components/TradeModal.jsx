import { useEffect, useState } from "react";
import { Star, TrendingDown, TrendingUp, X } from "lucide-react";
import { useInvestTrack } from "../context/InvestTrackContext";
import { formatPercent, formatRupees } from "../data/stocks";

function TradeModal({ isOpen, initialSymbol, initialType, onClose }) {
  const {
    stocks,
    stocksBySymbol,
    holdings,
    cashBalance,
    watchlist,
    toggleWatchlist,
    placeOrder,
  } = useInvestTrack();

  const [symbol, setSymbol] = useState(initialSymbol || "RELIANCE");
  const [type, setType] = useState(initialType || "Buy");
  const [orderMode, setOrderMode] = useState("Market");
  const [quantity, setQuantity] = useState(1);
  const [limitPrice, setLimitPrice] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isOpen) return;
    const nextSymbol = initialSymbol || "RELIANCE";
    setSymbol(nextSymbol);
    setType(initialType || "Buy");
    setOrderMode("Market");
    setQuantity(1);
    const stock = stocksBySymbol[nextSymbol];
    setLimitPrice(stock ? String(stock.price) : "");
    setError("");
  }, [isOpen, initialSymbol, initialType, stocksBySymbol]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const stock = stocksBySymbol[symbol] || stocks[0];
  const holding = holdings.find((h) => h.symbol === stock.symbol);
  const ownedQty = holding?.quantity ?? 0;
  const isWatched = watchlist.includes(stock.symbol);

  const changePct =
    stock.prevClose > 0
      ? ((stock.price - stock.prevClose) / stock.prevClose) * 100
      : 0;
  const positive = changePct >= 0;

  const effectivePrice =
    orderMode === "Market" ? stock.price : Number(limitPrice) || 0;
  const estimatedTotal = Math.max(0, Number(quantity) || 0) * effectivePrice;

  const handleStockChange = (nextSym) => {
    setSymbol(nextSym);
    const next = stocksBySymbol[nextSym];
    if (next) setLimitPrice(String(next.price));
    setError("");
  };

  const handleMax = () => {
    if (type === "Buy") {
      if (effectivePrice > 0) {
        setQuantity(Math.max(1, Math.floor(cashBalance / effectivePrice)));
      }
    } else {
      setQuantity(Math.max(1, ownedQty));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");
    const result = placeOrder({
      symbol: stock.symbol,
      type,
      quantity,
      price: effectivePrice,
      orderMode,
    });
    if (!result.ok) {
      setError(result.error);
      return;
    }
    onClose();
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-panel"
        role="dialog"
        aria-modal="true"
        aria-label="Trade Stock"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <div>
            <h3>Execute Order</h3>
            <p>Buy or sell Indian equities in your portfolio</p>
          </div>
          <button
            type="button"
            className="modal-close-btn"
            onClick={onClose}
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        <div className="trade-stock-banner">
          <div>
            <div className="trade-symbol-row">
              <strong>{stock.symbol}</strong>
              <span className="sector-pill">{stock.sector}</span>
              <button
                type="button"
                className={`watch-star-btn ${isWatched ? "watched" : ""}`}
                onClick={() => toggleWatchlist(stock.symbol)}
                title={isWatched ? "Remove from Watchlist" : "Add to Watchlist"}
              >
                <Star size={15} fill={isWatched ? "currentColor" : "none"} />
              </button>
            </div>
            <p className="trade-company-name">{stock.name}</p>
          </div>

          <div className="trade-price-col">
            <strong>{formatRupees(stock.price, 2)}</strong>
            <span className={positive ? "positive-text" : "negative-text"}>
              {positive ? <TrendingUp size={13} /> : <TrendingDown size={13} />}{" "}
              {formatPercent(changePct)}
            </span>
          </div>
        </div>

        <div className="trade-meta-strip">
          <span>Day Low: {formatRupees(stock.dayLow, 2)}</span>
          <span>Day High: {formatRupees(stock.dayHigh, 2)}</span>
          <span>P/E: {stock.pe}</span>
          <span>MCap: {stock.marketCap}</span>
        </div>

        <form className="trade-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="trade-symbol">Select Stock</label>
            <select
              id="trade-symbol"
              value={stock.symbol}
              onChange={(e) => handleStockChange(e.target.value)}
            >
              {stocks.map((s) => (
                <option key={s.symbol} value={s.symbol}>
                  {s.symbol} — {s.name} ({formatRupees(s.price, 2)})
                </option>
              ))}
            </select>
          </div>

          <div className="trade-side-toggle">
            <button
              type="button"
              className={`side-btn buy ${type === "Buy" ? "active" : ""}`}
              onClick={() => {
                setType("Buy");
                setError("");
              }}
            >
              Buy
            </button>
            <button
              type="button"
              className={`side-btn sell ${type === "Sell" ? "active" : ""}`}
              onClick={() => {
                setType("Sell");
                setError("");
              }}
            >
              Sell
            </button>
          </div>

          <div className="trade-two-col">
            <div className="form-group">
              <label htmlFor="trade-mode">Order Type</label>
              <select
                id="trade-mode"
                value={orderMode}
                onChange={(e) => setOrderMode(e.target.value)}
              >
                <option value="Market">Market (Instant)</option>
                <option value="Limit">Limit (Pending)</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="trade-qty">Quantity (Shares)</label>
              <input
                id="trade-qty"
                type="number"
                min="1"
                step="1"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="wallet-quick-chips">
            {[1, 5, 10, 25].map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => setQuantity((prev) => Number(prev || 0) + q)}
              >
                +{q}
              </button>
            ))}
            <button type="button" onClick={handleMax}>
              Max ({type === "Buy" ? "Cash" : `${ownedQty} held`})
            </button>
          </div>

          {orderMode === "Limit" && (
            <div className="form-group">
              <label htmlFor="trade-limit-price">Limit Price (₹)</label>
              <input
                id="trade-limit-price"
                type="number"
                min="0.05"
                step="0.05"
                value={limitPrice}
                onChange={(e) => setLimitPrice(e.target.value)}
                required
              />
            </div>
          )}

          <div className="trade-summary-box">
            <div>
              <span>
                {type === "Buy" ? "Available Cash" : "Shares Owned"}
              </span>
              <strong>
                {type === "Buy"
                  ? formatRupees(cashBalance, 2)
                  : `${ownedQty} shares`}
              </strong>
            </div>
            <div>
              <span>Estimated Order Value</span>
              <strong>{formatRupees(estimatedTotal, 2)}</strong>
            </div>
          </div>

          {error && <div className="form-error">{error}</div>}

          <div className="modal-footer-actions">
            <button type="button" className="secondary-btn" onClick={onClose}>
              Cancel
            </button>
            <button
              type="submit"
              className={type === "Buy" ? "primary-btn" : "danger-btn"}
            >
              {orderMode === "Market"
                ? `${type} ${quantity || 0} ${stock.symbol}`
                : `Place Limit ${type}`}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default TradeModal;
