import { useEffect, useRef, useState } from "react";
import {
  Bell,
  Briefcase,
  ChevronDown,
  Eye,
  EyeOff,
  Menu,
  Plus,
  Search,
  Settings,
  Star,
  Target,
  TrendingDown,
  TrendingUp,
  X,
} from "lucide-react";
import { useInvestTrack } from "../context/InvestTrackContext";
import { formatPercent, formatRupees } from "../data/stocks";

function Header({
  onNavigate,
  onOpenTrade,
  onSelectStock,
  mobileMenuOpen,
  onToggleMobileMenu,
}) {
  const {
    stocks,
    watchlist,
    toggleWatchlist,
    notifications,
    markAllNotificationsRead,
    clearNotifications,
    portfolioSummary,
    cashBalance,
    settings,
    togglePrivacyMode,
  } = useInvestTrack();

  const [query, setQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const searchRef = useRef(null);
  const inputRef = useRef(null);
  const notifRef = useRef(null);
  const profileRef = useRef(null);

  const unreadCount = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    function handleOutside(e) {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setSearchOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    }
    function handleKeys(e) {
      if (e.key === "Escape") {
        setSearchOpen(false);
        setNotifOpen(false);
        setProfileOpen(false);
        inputRef.current?.blur();
      }
      if (
        (e.key === "/" || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k")) &&
        document.activeElement?.tagName !== "INPUT" &&
        document.activeElement?.tagName !== "TEXTAREA" &&
        document.activeElement?.tagName !== "SELECT"
      ) {
        e.preventDefault();
        inputRef.current?.focus();
        setSearchOpen(true);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleKeys);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleKeys);
    };
  }, []);

  const trimmed = query.trim().toLowerCase();
  const matchingStocks = trimmed
    ? stocks.filter(
        (s) =>
          s.symbol.toLowerCase().includes(trimmed) ||
          s.name.toLowerCase().includes(trimmed) ||
          s.sector.toLowerCase().includes(trimmed)
      )
    : stocks.slice(0, 5);

  const avatarInitial =
    settings.investorName?.trim()?.charAt(0)?.toUpperCase() || "I";
  const netWorth = portfolioSummary.totalValue + cashBalance;

  return (
    <header className="header">
      <div className="header-left">
        <button
          type="button"
          className="mobile-menu-btn"
          onClick={onToggleMobileMenu}
          aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileMenuOpen}
        >
          {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>

        <div className="profile-tag-wrapper" ref={profileRef}>
          <button
            type="button"
            className="profile-tag-btn"
            onClick={() => setProfileOpen((prev) => !prev)}
            aria-expanded={profileOpen}
            title="Investor Profile"
          >
            <div className="profile-avatar">{avatarInitial}</div>
            <div className="profile-info">
              <strong>{settings.investorName || "Investor"}</strong>
              <span className="profile-tag-badge">
                {settings.riskProfile || "Balanced"}
              </span>
            </div>
            <ChevronDown size={14} className="profile-chevron" />
          </button>

          {profileOpen && (
            <div className="profile-dropdown">
              <div className="profile-dropdown-head">
                <div className="profile-avatar large">{avatarInitial}</div>
                <div>
                  <strong>{settings.investorName || "Investor"}</strong>
                  <span>{settings.email || "investor@investtrack.in"}</span>
                </div>
              </div>

              <div className="profile-dropdown-networth">
                <span>Net Worth</span>
                <strong>
                  {settings.privacyMode
                    ? "₹••••••"
                    : formatRupees(netWorth, 0)}
                </strong>
              </div>

              <div className="profile-dropdown-links">
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen(false);
                    onNavigate("Portfolio");
                  }}
                >
                  <Briefcase size={14} />
                  <span>My Portfolio</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen(false);
                    onNavigate("Goals & SIP");
                  }}
                >
                  <Target size={14} />
                  <span>Goals &amp; SIP</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen(false);
                    onNavigate("Settings");
                  }}
                >
                  <Settings size={14} />
                  <span>Account Settings</span>
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="header-divider" />

        <div
          className="header-brand"
          role="button"
          tabIndex={0}
          onClick={() => onNavigate("Dashboard")}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") onNavigate("Dashboard");
          }}
        >
          <div className="brand-logo">I</div>

          <div className="brand-text">
            <h2 className="brand-title">
              Invest<span>Track</span>
            </h2>
            <p className="brand-tagline">INVEST SMART. TRACK BETTER.</p>
          </div>
        </div>
      </div>

      <div className="header-search-wrapper" ref={searchRef}>
        <div className="header-search">
          <Search size={16} className="header-search-icon" />
          <input
            ref={inputRef}
            type="text"
            placeholder="Search stocks, symbols, sectors..."
            value={query}
            onFocus={() => setSearchOpen(true)}
            onChange={(e) => {
              setQuery(e.target.value);
              setSearchOpen(true);
            }}
          />
          {query ? (
            <button
              type="button"
              className="search-clear-btn"
              aria-label="Clear search"
              onClick={() => setQuery("")}
            >
              <X size={14} />
            </button>
          ) : (
            <kbd className="search-kbd">/</kbd>
          )}
        </div>

        {searchOpen && (
          <div className="search-dropdown">
            <div className="search-dropdown-header">
              <span>{trimmed ? "Matching Stocks" : "Popular NSE Stocks"}</span>
              <span>{matchingStocks.length} results</span>
            </div>

            {matchingStocks.length > 0 ? (
              <div className="search-dropdown-list">
                {matchingStocks.slice(0, 6).map((stock) => {
                  const pct =
                    stock.prevClose > 0
                      ? ((stock.price - stock.prevClose) / stock.prevClose) * 100
                      : 0;
                  const positive = pct >= 0;
                  const watched = watchlist.includes(stock.symbol);

                  return (
                    <div
                      key={stock.symbol}
                      className="search-result-item"
                      onClick={() => {
                        setSearchOpen(false);
                        setQuery("");
                        onSelectStock(stock.symbol);
                      }}
                    >
                      <div className="search-result-left">
                        <div className="stock-avatar small">
                          {stock.symbol.charAt(0)}
                        </div>
                        <div>
                          <strong>{stock.symbol}</strong>
                          <span>
                            {stock.name} · {stock.sector}
                          </span>
                        </div>
                      </div>

                      <div className="search-result-right">
                        <div className="search-result-price">
                          <strong>{formatRupees(stock.price, 2)}</strong>
                          <span
                            className={
                              positive ? "positive-text" : "negative-text"
                            }
                          >
                            {positive ? (
                              <TrendingUp size={12} />
                            ) : (
                              <TrendingDown size={12} />
                            )}{" "}
                            {formatPercent(pct)}
                          </span>
                        </div>
                        <button
                          type="button"
                          className={`watch-star-btn ${watched ? "watched" : ""}`}
                          title={
                            watched ? "Remove from Watchlist" : "Add to Watchlist"
                          }
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleWatchlist(stock.symbol);
                          }}
                        >
                          <Star
                            size={15}
                            fill={watched ? "currentColor" : "none"}
                          />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="search-empty">
                No stocks found matching &ldquo;{query}&rdquo;
              </div>
            )}
          </div>
        )}
      </div>

      <div className="header-actions">
        <button
          type="button"
          className="quick-trade-btn"
          onClick={() => onOpenTrade("RELIANCE", "Buy")}
        >
          <Plus size={16} />
          <span>Trade</span>
        </button>

        <button
          type="button"
          className="notification-btn"
          onClick={togglePrivacyMode}
          aria-label={
            settings.privacyMode ? "Show balances" : "Hide balances"
          }
          title={
            settings.privacyMode ? "Show portfolio amounts" : "Hide portfolio amounts"
          }
        >
          {settings.privacyMode ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>

        <div className="notif-wrapper" ref={notifRef}>
          <button
            type="button"
            className="notification-btn"
            aria-label="Notifications"
            onClick={() => setNotifOpen((prev) => !prev)}
          >
            <Bell size={18} />
            {unreadCount > 0 && (
              <span className="notif-badge">
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="notif-dropdown">
              <div className="notif-dropdown-header">
                <strong>Notifications</strong>
                <div className="notif-header-actions">
                  {unreadCount > 0 && (
                    <button type="button" onClick={markAllNotificationsRead}>
                      Mark all read
                    </button>
                  )}
                  {notifications.length > 0 && (
                    <button type="button" onClick={clearNotifications}>
                      Clear
                    </button>
                  )}
                </div>
              </div>

              {notifications.length > 0 ? (
                <div className="notif-list">
                  {notifications.map((item) => (
                    <div
                      key={item.id}
                      className={`notif-item ${item.read ? "read" : "unread"}`}
                    >
                      <div className="notif-item-top">
                        <strong>{item.title}</strong>
                        <span>{item.time}</span>
                      </div>
                      <p>{item.message}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="notif-empty">All caught up!</div>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export default Header;
