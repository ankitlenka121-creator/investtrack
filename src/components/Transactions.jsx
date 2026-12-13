import { useState } from "react";
import { Check, Download, Plus, X } from "lucide-react";
import { useInvestTrack } from "../context/InvestTrackContext";
import { formatRupees } from "../data/stocks";

function Transactions({ compact = false, onViewAll, onOpenTrade }) {
  const { transactions, settlePendingOrder, cancelPendingOrder, showToast } =
    useInvestTrack();
  const [filter, setFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [searchTerm, setSearchTerm] = useState("");

  const filteredTransactions = transactions.filter((transaction) => {
    const matchesFilter = filter === "All" || transaction.type === filter;
    const matchesStatus =
      statusFilter === "All" || transaction.status === statusFilter;

    const matchesSearch =
      transaction.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
      transaction.symbol.toLowerCase().includes(searchTerm.toLowerCase());

    return matchesFilter && matchesStatus && matchesSearch;
  });

  const displayTransactions = compact
    ? transactions.slice(0, 4)
    : filteredTransactions;

  const totalBuy = transactions
    .filter((t) => t.type === "Buy" && t.status === "Completed")
    .reduce((sum, t) => sum + t.quantity * t.price, 0);

  const totalSell = transactions
    .filter((t) => t.type === "Sell" && t.status === "Completed")
    .reduce((sum, t) => sum + t.quantity * t.price, 0);

  const pendingCount = transactions.filter(
    (t) => t.status === "Pending"
  ).length;

  const handleExportCsv = () => {
    const headers = [
      "ID",
      "Company",
      "Symbol",
      "Type",
      "Quantity",
      "Price",
      "Total",
      "Date",
      "Status",
    ];
    const rows = filteredTransactions.map((t) => [
      t.id,
      `"${t.company}"`,
      t.symbol,
      t.type,
      t.quantity,
      t.price,
      t.quantity * t.price,
      `"${t.date}"`,
      t.status,
    ]);
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "investtrack-transactions.csv";
    link.click();
    URL.revokeObjectURL(url);
    showToast("Transactions exported as CSV.", "info");
  };

  return (
    <section className="transactions-card">
      <div className="transactions-header">
        <div>
          <h3>{compact ? "Recent Activity" : "Transaction History"}</h3>
          <p>
            {compact
              ? "Your latest stock orders"
              : "Track, settle, and export all your stock purchases and sales."}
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
          <div className="transactions-header-actions">
            <span className="transaction-count">
              {filteredTransactions.length} Transactions
            </span>
            <button
              type="button"
              className="secondary-btn"
              onClick={handleExportCsv}
              disabled={filteredTransactions.length === 0}
            >
              <Download size={14} />
              <span>Export CSV</span>
            </button>
            <button
              type="button"
              className="primary-btn"
              onClick={() => onOpenTrade("RELIANCE", "Buy")}
            >
              <Plus size={15} />
              <span>New Order</span>
            </button>
          </div>
        )}
      </div>

      {!compact && (
        <>
          <div className="transaction-summary-strip">
            <div className="txn-stat-pill">
              <span>Completed Buys</span>
              <strong className="positive-text">
                {formatRupees(totalBuy, 0)}
              </strong>
            </div>
            <div className="txn-stat-pill">
              <span>Completed Sells</span>
              <strong>{formatRupees(totalSell, 0)}</strong>
            </div>
            <div className="txn-stat-pill">
              <span>Pending Orders</span>
              <strong className={pendingCount > 0 ? "amber-text" : ""}>
                {pendingCount}
              </strong>
            </div>
          </div>

          <div className="transaction-controls">
            <input
              type="text"
              className="transaction-search"
              placeholder="Search company or symbol..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />

            <div className="transaction-filter-groups">
              <div className="transaction-filters">
                {["All", "Buy", "Sell"].map((item) => (
                  <button
                    key={item}
                    type="button"
                    className={filter === item ? "active" : ""}
                    onClick={() => setFilter(item)}
                  >
                    {item}
                  </button>
                ))}
              </div>

              <select
                className="sort-select"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                aria-label="Filter by status"
              >
                <option value="All">Status: All</option>
                <option value="Completed">Completed</option>
                <option value="Pending">Pending</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>
          </div>
        </>
      )}

      <div className="transactions-table-wrapper">
        <table
          className={`transactions-table ${compact ? "compact-table" : ""}`}
        >
          <thead>
            <tr>
              <th>Stock</th>
              <th>Type</th>
              <th>Qty</th>
              <th>Price</th>
              <th>Total</th>
              {!compact && <th>Date</th>}
              <th>Status</th>
              {!compact && <th>Action</th>}
            </tr>
          </thead>

          <tbody>
            {displayTransactions.length > 0 ? (
              displayTransactions.map((transaction) => (
                <tr key={transaction.id}>
                  <td>
                    <div className="transaction-stock">
                      <strong>{transaction.company}</strong>
                      <span>{transaction.symbol}</span>
                    </div>
                  </td>

                  <td>
                    <span
                      className={`transaction-type ${transaction.type.toLowerCase()}`}
                    >
                      {transaction.type}
                    </span>
                  </td>

                  <td>{transaction.quantity}</td>

                  <td>{formatRupees(transaction.price, 2)}</td>

                  <td>
                    <strong>
                      {formatRupees(
                        transaction.quantity * transaction.price,
                        2
                      )}
                    </strong>
                  </td>

                  {!compact && <td>{transaction.date}</td>}

                  <td>
                    <span
                      className={`transaction-status ${transaction.status.toLowerCase()}`}
                    >
                      {transaction.status}
                    </span>
                  </td>

                  {!compact && (
                    <td>
                      {transaction.status === "Pending" ? (
                        <div className="row-actions">
                          <button
                            type="button"
                            className="mini-btn buy"
                            title="Execute pending order now"
                            onClick={() => settlePendingOrder(transaction.id)}
                          >
                            <Check size={13} />
                            <span>Execute</span>
                          </button>
                          <button
                            type="button"
                            className="mini-btn sell"
                            title="Cancel pending order"
                            onClick={() => cancelPendingOrder(transaction.id)}
                          >
                            <X size={13} />
                          </button>
                        </div>
                      ) : (
                        <span className="muted-dash">—</span>
                      )}
                    </td>
                  )}
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={compact ? "6" : "8"} className="no-transactions">
                  No matching transactions found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default Transactions;
