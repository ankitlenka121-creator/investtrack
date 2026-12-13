import { useState } from "react";
import { InvestTrackProvider, useInvestTrack } from "./context/InvestTrackContext";
import Header from "./components/Header";
import Sidebar from "./components/Sidebar";
import PortfolioCard from "./components/PortfolioCard";
import PortfolioChart from "./components/PortfolioChart";
import MarketOverview from "./components/MarketOverview";
import Watchlist from "./components/Watchlist";
import Transactions from "./components/Transactions";
import HoldingsTable from "./components/HoldingsTable";
import GoalsAndSip from "./components/GoalsAndSip";
import Settings from "./components/Settings";
import TradeModal from "./components/TradeModal";
import StockDetailModal from "./components/StockDetailModal";
import SupportModal from "./components/SupportModal";

function DashboardShell() {
  const { toast, settings } = useInvestTrack();
  const [activePage, setActivePage] = useState("Dashboard");
  const [tradeModal, setTradeModal] = useState({
    open: false,
    symbol: "RELIANCE",
    type: "Buy",
  });
  const [detailSymbol, setDetailSymbol] = useState(null);
  const [supportOpen, setSupportOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const openTradeModal = (symbol = "RELIANCE", type = "Buy") => {
    setTradeModal({ open: true, symbol, type });
  };

  const todayDisplay = new Date().toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  const renderPage = () => {
    switch (activePage) {
      case "Dashboard":
        return (
          <>
            <div className="dashboard-heading">
              <div>
                <h1>Dashboard</h1>
                <p>
                  Welcome back, {settings.investorName || "Investor"}!
                  Here&apos;s your market and portfolio overview.
                </p>
              </div>
              <span className="dashboard-date">{todayDisplay}</span>
            </div>

            <MarketOverview onSelectStock={setDetailSymbol} />

            <div className="dashboard-grid">
              <PortfolioCard
                onViewPortfolio={() => setActivePage("Portfolio")}
                onOpenTrade={openTradeModal}
              />
              <PortfolioChart />
            </div>

            <div className="dashboard-secondary-grid">
              <Watchlist
                compact
                onViewAll={() => setActivePage("Watchlist")}
                onOpenTrade={openTradeModal}
                onSelectStock={setDetailSymbol}
              />
              <Transactions
                compact
                onViewAll={() => setActivePage("Transactions")}
                onOpenTrade={openTradeModal}
              />
            </div>
          </>
        );

      case "Portfolio":
        return (
          <>
            <div className="dashboard-heading dashboard-heading-scroll">
              <div>
                <h1>My Portfolio</h1>
                <p>Track your holdings, allocation, cash, and performance.</p>
              </div>
              <span className="dashboard-date">{todayDisplay}</span>
            </div>
            <section className="portfolio-section">
              <PortfolioCard onOpenTrade={openTradeModal} />
            </section>
            <section className="performance-section">
              <PortfolioChart />
            </section>
            <HoldingsTable
              onOpenTrade={openTradeModal}
              onSelectStock={setDetailSymbol}
            />
          </>
        );

      case "Watchlist":
        return (
          <>
            <div className="dashboard-heading dashboard-heading-scroll">
              <div>
                <h1>My Watchlist</h1>
                <p>
                  Monitor favourite stocks, 52-week ranges, and price alerts.
                </p>
              </div>
            </div>
            <Watchlist
              onOpenTrade={openTradeModal}
              onSelectStock={setDetailSymbol}
            />
          </>
        );

      case "Transactions":
        return (
          <>
            <div className="dashboard-heading dashboard-heading-scroll">
              <div>
                <h1>Transactions</h1>
                <p>Review, execute, and export your investment activity.</p>
              </div>
            </div>
            <Transactions onOpenTrade={openTradeModal} />
          </>
        );

      case "Goals & SIP":
        return (
          <>
            <div className="dashboard-heading dashboard-heading-scroll">
              <div>
                <h1>Goals &amp; SIP Planner</h1>
                <p>
                  Set target milestones and project monthly compounding wealth.
                </p>
              </div>
            </div>
            <GoalsAndSip />
          </>
        );

      case "Settings":
        return (
          <>
            <div className="dashboard-heading dashboard-heading-scroll">
              <div>
                <h1>Settings</h1>
                <p>Manage your investor profile, preferences, and data.</p>
              </div>
            </div>
            <Settings />
          </>
        );

      default:
        return <h1>Page not found</h1>;
    }
  };

  return (
    <div className="app">
      <Header
        onNavigate={setActivePage}
        onOpenTrade={openTradeModal}
        onSelectStock={setDetailSymbol}
        mobileMenuOpen={mobileMenuOpen}
        onToggleMobileMenu={() => setMobileMenuOpen((prev) => !prev)}
      />

      <div className="dashboard-layout">
        <Sidebar
          activePage={activePage}
          onNavigate={setActivePage}
          onOpenSupport={() => setSupportOpen(true)}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
        />

        <main className="dashboard-main">{renderPage()}</main>
      </div>

      <StockDetailModal
        symbol={detailSymbol}
        onClose={() => setDetailSymbol(null)}
        onOpenTrade={openTradeModal}
      />

      <TradeModal
        isOpen={tradeModal.open}
        initialSymbol={tradeModal.symbol}
        initialType={tradeModal.type}
        onClose={() => setTradeModal((prev) => ({ ...prev, open: false }))}
      />

      <SupportModal
        isOpen={supportOpen}
        onClose={() => setSupportOpen(false)}
      />

      {toast && (
        <div className={`toast-banner ${toast.variant}`} role="status">
          {toast.message}
        </div>
      )}
    </div>
  );
}

function App() {
  return (
    <InvestTrackProvider>
      <DashboardShell />
    </InvestTrackProvider>
  );
}

export default App;
