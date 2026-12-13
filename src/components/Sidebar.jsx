import { useEffect } from "react";
import {
  ArrowLeftRight,
  Briefcase,
  HelpCircle,
  LayoutDashboard,
  Settings,
  Star,
  Target,
  X,
} from "lucide-react";

const navigationItems = [
  { icon: LayoutDashboard, label: "Dashboard" },
  { icon: Briefcase, label: "Portfolio" },
  { icon: Star, label: "Watchlist" },
  { icon: ArrowLeftRight, label: "Transactions" },
  { icon: Target, label: "Goals & SIP" },
];

function Sidebar({
  activePage,
  onNavigate,
  onOpenSupport,
  mobileOpen = false,
  onCloseMobile,
}) {
  useEffect(() => {
    if (!mobileOpen) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") onCloseMobile?.();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mobileOpen, onCloseMobile]);

  const handleSelect = (page) => {
    onNavigate(page);
    onCloseMobile?.();
  };

  return (
    <>
      {mobileOpen && (
        <div
          className="sidebar-backdrop"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside className={`sidebar ${mobileOpen ? "mobile-open" : ""}`}>
        <div className="sidebar-mobile-header">
          <div className="sidebar-mobile-brand">
            <span className="brand-logo small">I</span>
            <strong>Menu</strong>
          </div>
          <button
            type="button"
            className="sidebar-close-btn"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
          >
            <X size={18} />
          </button>
        </div>

        <div className="sidebar-section">
          <p className="sidebar-heading">MENU</p>

          <nav className="sidebar-nav">
            {navigationItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.label}
                  type="button"
                  className={`sidebar-link ${
                    activePage === item.label ? "active" : ""
                  }`}
                  onClick={() => handleSelect(item.label)}
                >
                  <span className="sidebar-icon">
                    <Icon size={18} />
                  </span>
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="sidebar-bottom">
          <p className="sidebar-heading">PREFERENCES</p>

          <button
            type="button"
            className={`sidebar-link ${
              activePage === "Settings" ? "active" : ""
            }`}
            onClick={() => handleSelect("Settings")}
          >
            <span className="sidebar-icon">
              <Settings size={18} />
            </span>
            <span>Settings</span>
          </button>

          <div className="sidebar-help">
            <div className="help-icon">
              <HelpCircle size={16} />
            </div>
            <strong>Need help?</strong>
            <p>We&apos;re here to help you.</p>
            <button
              type="button"
              className="help-button"
              onClick={() => {
                onCloseMobile?.();
                onOpenSupport();
              }}
            >
              Get Support
            </button>
          </div>
        </div>

        <div className="sidebar-footer">
          <span>InvestTrack v1.0</span>
          <span>© 2026</span>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
