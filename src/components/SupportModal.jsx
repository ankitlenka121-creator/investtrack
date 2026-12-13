import { useEffect, useState } from "react";
import { CheckCircle2, HelpCircle, Send, X } from "lucide-react";
import { useInvestTrack } from "../context/InvestTrackContext";

const FAQS = [
  {
    q: "How does live portfolio valuation work?",
    a: "Your portfolio value, unrealized P&L, and today's profit recalculate automatically from your share holdings and live simulated NSE prices.",
  },
  {
    q: "What is the difference between Market and Limit orders?",
    a: "Market orders execute immediately and update your holdings and cash balance. Limit orders are queued as Pending in Transactions, where you can Execute or Cancel them anytime.",
  },
  {
    q: "Where is my portfolio data stored?",
    a: "All trades, cash deposits, watchlist changes, and settings are persisted locally in your browser. You can export a JSON backup or reset demo data in Settings.",
  },
];

function SupportModal({ isOpen, onClose }) {
  const { showToast } = useInvestTrack();
  const [topic, setTopic] = useState("Portfolio & Holdings");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!isOpen) return undefined;
    setSubmitted(false);
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!message.trim()) return;
    setSubmitted(true);
    setMessage("");
    showToast("Support ticket submitted. We'll respond shortly.", "success");
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-panel"
        role="dialog"
        aria-modal="true"
        aria-label="InvestTrack Support"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <div className="support-header-title">
            <div className="settings-icon-box">
              <HelpCircle size={18} />
            </div>
            <div>
              <h3>InvestTrack Help &amp; Support</h3>
              <p>Quick answers and priority assistance</p>
            </div>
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

        <div className="faq-list">
          {FAQS.map((item) => (
            <div className="faq-item" key={item.q}>
              <strong>{item.q}</strong>
              <p>{item.a}</p>
            </div>
          ))}
        </div>

        {submitted ? (
          <div className="support-success-box">
            <CheckCircle2 size={24} />
            <div>
              <strong>Request Received</strong>
              <p>
                Our support team has logged your query under &ldquo;{topic}
                &rdquo;.
              </p>
            </div>
          </div>
        ) : (
          <form className="support-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="support-topic">Topic</label>
              <select
                id="support-topic"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
              >
                <option value="Portfolio & Holdings">
                  Portfolio &amp; Holdings
                </option>
                <option value="Orders & Transactions">
                  Orders &amp; Transactions
                </option>
                <option value="Watchlist & Alerts">
                  Watchlist &amp; Alerts
                </option>
                <option value="Feature Request">Feature Request</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="support-msg">How can we help?</label>
              <textarea
                id="support-msg"
                rows={3}
                placeholder="Describe your question or issue..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                required
              />
            </div>

            <div className="modal-footer-actions">
              <button
                type="button"
                className="secondary-btn"
                onClick={onClose}
              >
                Close
              </button>
              <button type="submit" className="primary-btn">
                <Send size={14} />
                <span>Send Message</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

export default SupportModal;
