import { IndianRupee, TrendingDown, TrendingUp } from "lucide-react";
import { useInvestTrack } from "../context/InvestTrackContext";
import {
  formatPercent,
  formatRupees,
  formatSignedRupees,
} from "../data/stocks";

function PortfolioCard({ onViewPortfolio, onOpenTrade }) {
  const { portfolioSummary, cashBalance, settings } = useInvestTrack();
  const { totalValue, invested, todaysProfit, overallProfit, totalReturn } =
    portfolioSummary;

  const isOverallPositive = overallProfit >= 0;
  const isTodayPositive = todaysProfit >= 0;
  const masked = settings.privacyMode;

  return (
    <section className="portfolio-card">
      <div className="portfolio-card-header">
        <div>
          <p className="card-label">TOTAL PORTFOLIO VALUE</p>
          <h2>{masked ? "₹••••••" : formatRupees(totalValue, 0)}</h2>

          <div className="portfolio-growth">
            <span
              className={`growth-badge ${
                isOverallPositive ? "" : "negative"
              }`}
            >
              {isOverallPositive ? (
                <TrendingUp size={13} />
              ) : (
                <TrendingDown size={13} />
              )}
              {formatPercent(totalReturn, 2)}
            </span>
            <span>Overall returns</span>
          </div>
        </div>

        <div className="portfolio-card-icon">
          <IndianRupee size={22} />
        </div>
      </div>

      <div className="portfolio-stats">
        <div className="portfolio-stat">
          <span>Invested Amount</span>
          <strong>{masked ? "₹••••••" : formatRupees(invested, 0)}</strong>
        </div>

        <div className="portfolio-stat">
          <span>Today&apos;s Profit</span>
          <strong
            className={isTodayPositive ? "positive-value" : "negative-value"}
          >
            {masked ? "₹••••" : formatSignedRupees(todaysProfit, 0)}
          </strong>
        </div>

        <div className="portfolio-stat">
          <span>Available Cash</span>
          <strong>{masked ? "₹•••••" : formatRupees(cashBalance, 0)}</strong>
        </div>

        <div className="portfolio-stat">
          <span>Total Net Worth</span>
          <strong>
            {masked ? "₹••••••" : formatRupees(totalValue + cashBalance, 0)}
          </strong>
        </div>
      </div>

      <div className="portfolio-card-footer">
        <div>
          <span>Total P&amp;L: </span>
          <span
            className={isOverallPositive ? "positive-value" : "negative-value"}
          >
            {masked ? "₹•••••" : formatSignedRupees(overallProfit, 0)}
          </span>
        </div>

        {(onViewPortfolio || onOpenTrade) && (
          <div className="portfolio-card-actions">
            {onOpenTrade && (
              <button
                type="button"
                className="portfolio-pill-btn"
                onClick={() => onOpenTrade("RELIANCE", "Buy")}
              >
                + Invest
              </button>
            )}
            {onViewPortfolio && (
              <button
                type="button"
                className="portfolio-link-btn"
                onClick={onViewPortfolio}
              >
                Details →
              </button>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

export default PortfolioCard;
