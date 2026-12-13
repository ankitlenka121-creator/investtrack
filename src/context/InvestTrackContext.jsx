import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  BASE_CHART_HISTORY,
  INITIAL_ALERTS,
  INITIAL_GOALS,
  INITIAL_HOLDINGS,
  INITIAL_MARKET_INDICES,
  INITIAL_NOTIFICATIONS,
  INITIAL_SETTINGS,
  INITIAL_STOCKS,
  INITIAL_TRANSACTIONS,
  INITIAL_WATCHLIST,
  formatRupees,
} from "../data/stocks";

const STORAGE_KEY = "investtrack_state_v1";
const INITIAL_CASH = 54200;

const InvestTrackContext = createContext(null);

function loadPersistedState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : null;
  } catch {
    return null;
  }
}

function formatTodayLabel() {
  return new Date().toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function roundPrice(val) {
  return Math.round(val * 100) / 100;
}

export function InvestTrackProvider({ children }) {
  const saved = useMemo(() => loadPersistedState(), []);

  const [indices, setIndices] = useState(INITIAL_MARKET_INDICES);
  const [stocks, setStocks] = useState(INITIAL_STOCKS);
  const [holdings, setHoldings] = useState(
    () => saved?.holdings ?? INITIAL_HOLDINGS
  );
  const [watchlist, setWatchlist] = useState(
    () => saved?.watchlist ?? INITIAL_WATCHLIST
  );
  const [transactions, setTransactions] = useState(
    () => saved?.transactions ?? INITIAL_TRANSACTIONS
  );
  const [cashBalance, setCashBalance] = useState(
    () => saved?.cashBalance ?? INITIAL_CASH
  );
  const [notifications, setNotifications] = useState(
    () => saved?.notifications ?? INITIAL_NOTIFICATIONS
  );
  const [settings, setSettings] = useState(() => ({
    ...INITIAL_SETTINGS,
    ...(saved?.settings ?? {}),
  }));
  const [alerts, setAlerts] = useState(
    () => saved?.alerts ?? INITIAL_ALERTS
  );
  const [goals, setGoals] = useState(() => saved?.goals ?? INITIAL_GOALS);
  const [toast, setToast] = useState(null);

  // Persist user portfolio, watchlist, transactions, cash, notifications, alerts, goals, and settings
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          holdings,
          watchlist,
          transactions,
          cashBalance,
          notifications,
          settings,
          alerts,
          goals,
        })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [
    holdings,
    watchlist,
    transactions,
    cashBalance,
    notifications,
    settings,
    alerts,
    goals,
  ]);

  const showToast = useCallback((message, variant = "success") => {
    const id = Date.now();
    setToast({ id, message, variant });
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), 3400);
    return () => clearTimeout(timer);
  }, [toast]);

  const pushNotification = useCallback((title, message, type = "order") => {
    setNotifications((prev) => [
      {
        id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        title,
        message,
        time: "Just now",
        read: false,
        type,
      },
      ...prev.slice(0, 19),
    ]);
  }, []);

  const tickMarket = useCallback(() => {
    setStocks((prev) =>
      prev.map((stock) => {
        const deltaFactor = (Math.random() - 0.49) * 0.0045;
        const nextPrice = Math.max(
          stock.prevClose * 0.9,
          roundPrice(stock.price * (1 + deltaFactor))
        );
        return {
          ...stock,
          price: nextPrice,
          dayHigh: Math.max(stock.dayHigh, nextPrice),
          dayLow: Math.min(stock.dayLow, nextPrice),
        };
      })
    );

    setIndices((prev) =>
      prev.map((idx) => {
        const deltaFactor = (Math.random() - 0.49) * 0.0022;
        const nextVal = roundPrice(idx.value * (1 + deltaFactor));
        return {
          ...idx,
          value: nextVal,
          high: Math.max(idx.high, nextVal),
          low: Math.min(idx.low, nextVal),
        };
      })
    );
  }, []);

  useEffect(() => {
    if (!settings.liveSimulation) return undefined;
    const interval = setInterval(tickMarket, 4500);
    return () => clearInterval(interval);
  }, [settings.liveSimulation, tickMarket]);

  const stocksBySymbol = useMemo(() => {
    const map = {};
    stocks.forEach((s) => {
      map[s.symbol] = s;
    });
    return map;
  }, [stocks]);

  const enrichedHoldings = useMemo(() => {
    return holdings
      .map((item) => {
        const market = stocksBySymbol[item.symbol];
        if (!market) return null;
        const currentValue = item.quantity * market.price;
        const investedValue = item.quantity * item.avgPrice;
        const pnl = currentValue - investedValue;
        const pnlPct = investedValue > 0 ? (pnl / investedValue) * 100 : 0;
        const dayChange = (market.price - market.prevClose) * item.quantity;
        const dayChangePct =
          market.prevClose > 0
            ? ((market.price - market.prevClose) / market.prevClose) * 100
            : 0;

        return {
          ...item,
          name: market.name,
          sector: market.sector,
          currentPrice: market.price,
          prevClose: market.prevClose,
          currentValue,
          investedValue,
          pnl,
          pnlPct,
          dayChange,
          dayChangePct,
        };
      })
      .filter(Boolean);
  }, [holdings, stocksBySymbol]);

  const portfolioSummary = useMemo(() => {
    const totalValue = enrichedHoldings.reduce(
      (sum, h) => sum + h.currentValue,
      0
    );
    const invested = enrichedHoldings.reduce(
      (sum, h) => sum + h.investedValue,
      0
    );
    const todaysProfit = enrichedHoldings.reduce(
      (sum, h) => sum + h.dayChange,
      0
    );
    const overallProfit = totalValue - invested;
    const totalReturn = invested > 0 ? (overallProfit / invested) * 100 : 0;

    // Sector breakdown
    const sectorTotals = {};
    enrichedHoldings.forEach((h) => {
      sectorTotals[h.sector] = (sectorTotals[h.sector] || 0) + h.currentValue;
    });

    const sectorAllocation = Object.entries(sectorTotals)
      .map(([sector, value]) => ({
        sector,
        value: Math.round(value),
        percentage: totalValue > 0 ? (value / totalValue) * 100 : 0,
      }))
      .sort((a, b) => b.value - a.value);

    return {
      totalValue,
      invested,
      todaysProfit,
      overallProfit,
      totalReturn,
      sectorAllocation,
    };
  }, [enrichedHoldings]);

  const chartSeries = useMemo(() => {
    const currentTotal = Math.max(portfolioSummary.totalValue, 10000);
    const niftyCurrent = indices[0]?.value ?? 24850.45;
    const result = {};

    Object.entries(BASE_CHART_HISTORY).forEach(([period, points]) => {
      result[period] = points.map((pt, index) => {
        const isLast = index === points.length - 1;
        const portfolioVal = isLast
          ? Math.round(currentTotal)
          : Math.round(currentTotal * pt.portfolioRatio);
        // Scale NIFTY benchmark cleanly into the same rupee comparison band
        const baselineStart = points[0].portfolioRatio * currentTotal;
        const niftyFirst = points[0].nifty;
        const niftyLast = niftyCurrent * 10;
        const niftyVal = isLast
          ? Math.round(baselineStart * (niftyLast / (niftyFirst * 1.05 || 1)))
          : Math.round(baselineStart * (pt.nifty / (niftyFirst || 1)));
        return {
          date: pt.date,
          portfolio: portfolioVal,
          nifty: niftyVal,
        };
      });
    });

    return result;
  }, [portfolioSummary.totalValue, indices]);

  const executeTradeEffects = useCallback(
    ({ symbol, type, quantity, price }) => {
      const qty = Number(quantity);
      const unitPrice = Number(price);
      const total = qty * unitPrice;

      if (type === "Buy") {
        if (total > cashBalance) {
          return {
            ok: false,
            error: `Insufficient cash balance. Available: ${formatRupees(cashBalance, 2)}`,
          };
        }

        setCashBalance((prev) => roundPrice(prev - total));
        setHoldings((prev) => {
          const existing = prev.find((h) => h.symbol === symbol);
          if (!existing) {
            return [...prev, { symbol, quantity: qty, avgPrice: unitPrice }];
          }
          const newQty = existing.quantity + qty;
          const newAvg = roundPrice(
            (existing.quantity * existing.avgPrice + total) / newQty
          );
          return prev.map((h) =>
            h.symbol === symbol
              ? { ...h, quantity: newQty, avgPrice: newAvg }
              : h
          );
        });
      } else {
        const existing = holdings.find((h) => h.symbol === symbol);
        if (!existing || existing.quantity < qty) {
          return {
            ok: false,
            error: `Insufficient shares of ${symbol}. Owned: ${existing?.quantity ?? 0}`,
          };
        }

        setCashBalance((prev) => roundPrice(prev + total));
        setHoldings((prev) => {
          const remaining = existing.quantity - qty;
          if (remaining <= 0) {
            return prev.filter((h) => h.symbol !== symbol);
          }
          return prev.map((h) =>
            h.symbol === symbol ? { ...h, quantity: remaining } : h
          );
        });
      }

      return { ok: true };
    },
    [cashBalance, holdings]
  );

  const placeOrder = useCallback(
    ({ symbol, type, quantity, price, orderMode = "Market" }) => {
      const market = stocksBySymbol[symbol];
      if (!market) {
        return { ok: false, error: "Selected stock not found." };
      }

      const qty = Math.floor(Number(quantity));
      const orderPrice =
        orderMode === "Market" ? market.price : roundPrice(Number(price));

      if (!qty || qty <= 0) {
        return { ok: false, error: "Quantity must be at least 1 share." };
      }
      if (!orderPrice || orderPrice <= 0) {
        return { ok: false, error: "Order price must be greater than ₹0." };
      }

      if (orderMode === "Market") {
        const res = executeTradeEffects({
          symbol,
          type,
          quantity: qty,
          price: orderPrice,
        });
        if (!res.ok) return res;
      } else {
        // Basic validation even for pending limit orders
        if (type === "Buy" && qty * orderPrice > cashBalance) {
          return {
            ok: false,
            error: `Insufficient cash balance for limit order (${formatRupees(qty * orderPrice, 2)} required).`,
          };
        }
        if (type === "Sell") {
          const owned = holdings.find((h) => h.symbol === symbol)?.quantity ?? 0;
          if (qty > owned) {
            return {
              ok: false,
              error: `Cannot place sell order for ${qty} shares (only ${owned} owned).`,
            };
          }
        }
      }

      const status = orderMode === "Market" ? "Completed" : "Pending";
      const newTxn = {
        id: `TXN-${Math.floor(1000 + Math.random() * 9000)}`,
        company: market.name,
        symbol,
        type,
        quantity: qty,
        price: orderPrice,
        date: formatTodayLabel(),
        status,
      };

      setTransactions((prev) => [newTxn, ...prev]);

      const verb = status === "Completed" ? `${type === "Buy" ? "Bought" : "Sold"}` : `Placed ${type} limit order for`;
      const msg = `${verb} ${qty} ${symbol} @ ${formatRupees(orderPrice, 2)}.`;
      pushNotification(
        status === "Completed" ? "Order Executed" : "Pending Limit Order",
        msg,
        "order"
      );
      showToast(msg, "success");

      return { ok: true, transaction: newTxn };
    },
    [
      stocksBySymbol,
      executeTradeEffects,
      cashBalance,
      holdings,
      pushNotification,
      showToast,
    ]
  );

  const settlePendingOrder = useCallback(
    (txnId) => {
      const txn = transactions.find((t) => t.id === txnId);
      if (!txn || txn.status !== "Pending") return;

      const res = executeTradeEffects({
        symbol: txn.symbol,
        type: txn.type,
        quantity: txn.quantity,
        price: txn.price,
      });

      if (!res.ok) {
        showToast(res.error, "error");
        return;
      }

      setTransactions((prev) =>
        prev.map((t) => (t.id === txnId ? { ...t, status: "Completed" } : t))
      );
      const msg = `Settled ${txn.type} order for ${txn.quantity} ${txn.symbol} @ ${formatRupees(txn.price, 2)}.`;
      pushNotification("Order Settled", msg, "order");
      showToast(msg, "success");
    },
    [transactions, executeTradeEffects, pushNotification, showToast]
  );

  const cancelPendingOrder = useCallback(
    (txnId) => {
      const txn = transactions.find((t) => t.id === txnId);
      if (!txn || txn.status !== "Pending") return;

      setTransactions((prev) =>
        prev.map((t) => (t.id === txnId ? { ...t, status: "Cancelled" } : t))
      );
      const msg = `Cancelled pending ${txn.type} order for ${txn.quantity} ${txn.symbol}.`;
      pushNotification("Order Cancelled", msg, "order");
      showToast(msg, "info");
    },
    [transactions, pushNotification, showToast]
  );

  const toggleWatchlist = useCallback(
    (symbol) => {
      const exists = watchlist.includes(symbol);
      setWatchlist((prev) =>
        exists ? prev.filter((s) => s !== symbol) : [symbol, ...prev]
      );
      showToast(
        exists
          ? `Removed ${symbol} from Watchlist`
          : `Added ${symbol} to Watchlist`,
        exists ? "info" : "success"
      );
    },
    [watchlist, showToast]
  );

  const adjustCash = useCallback(
    (amount, mode = "deposit") => {
      const val = roundPrice(Number(amount));
      if (!val || val <= 0) {
        showToast("Enter a valid amount greater than ₹0.", "error");
        return false;
      }
      if (mode === "withdraw" && val > cashBalance) {
        showToast("Insufficient cash balance to withdraw.", "error");
        return false;
      }
      setCashBalance((prev) =>
        roundPrice(mode === "deposit" ? prev + val : prev - val)
      );
      const msg =
        mode === "deposit"
          ? `Added ${formatRupees(val, 2)} to InvestTrack Cash.`
          : `Withdrew ${formatRupees(val, 2)} from InvestTrack Cash.`;
      pushNotification("Cash Wallet Updated", msg, "wallet");
      showToast(msg, "success");
      return true;
    },
    [cashBalance, pushNotification, showToast]
  );

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const clearNotifications = useCallback(() => {
    setNotifications([]);
  }, []);

  const updateSettings = useCallback(
    (partial) => {
      setSettings((prev) => ({ ...prev, ...partial }));
      showToast("Preferences saved", "success");
    },
    [showToast]
  );

  const togglePrivacyMode = useCallback(() => {
    setSettings((prev) => ({ ...prev, privacyMode: !prev.privacyMode }));
  }, []);

  // Monitor price alerts on live ticks
  useEffect(() => {
    const activeAlerts = alerts.filter((a) => !a.triggered);
    if (activeAlerts.length === 0) return;

    const triggeredIds = [];
    activeAlerts.forEach((alert) => {
      const stock = stocks.find((s) => s.symbol === alert.symbol);
      if (!stock) return;
      const hit =
        (alert.condition === "above" && stock.price >= alert.targetPrice) ||
        (alert.condition === "below" && stock.price <= alert.targetPrice);
      if (hit) {
        triggeredIds.push({ id: alert.id, alert, currentPrice: stock.price });
      }
    });

    if (triggeredIds.length > 0) {
      const hitSet = new Set(triggeredIds.map((t) => t.id));
      setAlerts((prev) =>
        prev.map((a) =>
          hitSet.has(a.id)
            ? { ...a, triggered: true, triggeredAt: formatTodayLabel() }
            : a
        )
      );
      triggeredIds.forEach(({ alert, currentPrice }) => {
        const msg = `${alert.symbol} crossed ${alert.condition} ${formatRupees(alert.targetPrice, 2)} (Now ${formatRupees(currentPrice, 2)}).`;
        pushNotification("Price Alert Triggered", msg, "alert");
        showToast(msg, "info");
      });
    }
  }, [stocks, alerts, pushNotification, showToast]);

  const addPriceAlert = useCallback(
    ({ symbol, condition, targetPrice }) => {
      const target = roundPrice(Number(targetPrice));
      if (!symbol || !target || target <= 0) {
        showToast("Enter a valid target price.", "error");
        return false;
      }
      const newAlert = {
        id: `alert-${Date.now()}`,
        symbol,
        condition,
        targetPrice: target,
        triggered: false,
        createdAt: formatTodayLabel(),
      };
      setAlerts((prev) => [newAlert, ...prev]);
      showToast(
        `Price alert set: ${symbol} ${condition} ${formatRupees(target, 2)}`,
        "success"
      );
      return true;
    },
    [showToast]
  );

  const removePriceAlert = useCallback((id) => {
    setAlerts((prev) => prev.filter((a) => a.id !== id));
  }, []);

  const addGoal = useCallback(
    ({ title, category, targetAmount, savedAmount = 0, targetYear }) => {
      const target = roundPrice(Number(targetAmount));
      const initialSaved = Math.max(0, roundPrice(Number(savedAmount) || 0));
      if (!title?.trim() || !target || target <= 0) {
        showToast("Provide a goal title and valid target amount.", "error");
        return false;
      }
      const nextGoal = {
        id: `goal-${Date.now()}`,
        title: title.trim(),
        category: category || "Wealth",
        targetAmount: target,
        savedAmount: Math.min(target, initialSaved),
        targetYear: Number(targetYear) || 2030,
      };
      setGoals((prev) => [nextGoal, ...prev]);
      showToast(`Goal "${nextGoal.title}" added!`, "success");
      return true;
    },
    [showToast]
  );

  const contributeToGoal = useCallback(
    (goalId, amount) => {
      const val = roundPrice(Number(amount));
      if (!val || val <= 0) {
        showToast("Enter a contribution amount greater than ₹0.", "error");
        return false;
      }
      if (val > cashBalance) {
        showToast("Insufficient cash wallet balance.", "error");
        return false;
      }
      setCashBalance((prev) => roundPrice(prev - val));
      setGoals((prev) =>
        prev.map((g) =>
          g.id === goalId
            ? { ...g, savedAmount: roundPrice(g.savedAmount + val) }
            : g
        )
      );
      const goal = goals.find((g) => g.id === goalId);
      const msg = `Allocated ${formatRupees(val, 0)} toward "${goal?.title || "Goal"}".`;
      pushNotification("Goal Contribution", msg, "wallet");
      showToast(msg, "success");
      return true;
    },
    [cashBalance, goals, pushNotification, showToast]
  );

  const deleteGoal = useCallback(
    (goalId) => {
      setGoals((prev) => prev.filter((g) => g.id !== goalId));
      showToast("Goal removed.", "info");
    },
    [showToast]
  );

  const resetDemoData = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setIndices(INITIAL_MARKET_INDICES);
    setStocks(INITIAL_STOCKS);
    setHoldings(INITIAL_HOLDINGS);
    setWatchlist(INITIAL_WATCHLIST);
    setTransactions(INITIAL_TRANSACTIONS);
    setCashBalance(INITIAL_CASH);
    setNotifications(INITIAL_NOTIFICATIONS);
    setSettings(INITIAL_SETTINGS);
    setAlerts(INITIAL_ALERTS);
    setGoals(INITIAL_GOALS);
    showToast("Demo portfolio restored to initial state.", "info");
  }, [showToast]);

  const value = {
    indices,
    stocks,
    stocksBySymbol,
    holdings,
    enrichedHoldings,
    portfolioSummary,
    chartSeries,
    watchlist,
    transactions,
    cashBalance,
    notifications,
    settings,
    alerts,
    goals,
    toast,
    showToast,
    tickMarket,
    placeOrder,
    settlePendingOrder,
    cancelPendingOrder,
    toggleWatchlist,
    adjustCash,
    markAllNotificationsRead,
    clearNotifications,
    updateSettings,
    togglePrivacyMode,
    addPriceAlert,
    removePriceAlert,
    addGoal,
    contributeToGoal,
    deleteGoal,
    resetDemoData,
  };

  return (
    <InvestTrackContext.Provider value={value}>
      {children}
    </InvestTrackContext.Provider>
  );
}

export function useInvestTrack() {
  const ctx = useContext(InvestTrackContext);
  if (!ctx) {
    throw new Error("useInvestTrack must be used within InvestTrackProvider");
  }
  return ctx;
}
