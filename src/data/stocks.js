export const formatRupees = (value, decimals = 0) => {
  const num = Number(value) || 0;
  const absFormatted = Math.abs(num).toLocaleString("en-IN", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
  return `${num < 0 ? "-" : ""}₹${absFormatted}`;
};

export const formatSignedRupees = (value, decimals = 0) => {
  const num = Number(value) || 0;
  const absFormatted = Math.abs(num).toLocaleString("en-IN", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
  if (num > 0) return `+₹${absFormatted}`;
  if (num < 0) return `-₹${absFormatted}`;
  return `₹${absFormatted}`;
};

export const formatPercent = (value, decimals = 2) => {
  const num = Number(value) || 0;
  const sign = num > 0 ? "+" : "";
  return `${sign}${num.toFixed(decimals)}%`;
};

export const INITIAL_MARKET_INDICES = [
  {
    id: "nifty50",
    name: "NIFTY 50",
    exchange: "NSE",
    value: 24850.45,
    prevClose: 24665.15,
    high: 24912.3,
    low: 24640.8,
  },
  {
    id: "sensex",
    name: "SENSEX",
    exchange: "BSE",
    value: 81250.3,
    prevClose: 80830.15,
    high: 81410.0,
    low: 80795.4,
  },
  {
    id: "niftybank",
    name: "NIFTY BANK",
    exchange: "NSE",
    value: 56420.8,
    prevClose: 56546.4,
    high: 56680.1,
    low: 56290.5,
  },
];

export const INITIAL_STOCKS = [
  {
    symbol: "RELIANCE",
    name: "Reliance Industries",
    sector: "Energy",
    price: 1485.5,
    prevClose: 1467.15,
    dayHigh: 1494.0,
    dayLow: 1462.4,
    week52High: 1608.8,
    week52Low: 1185.2,
    marketCap: "₹20.1L Cr",
    pe: 28.4,
  },
  {
    symbol: "TCS",
    name: "Tata Consultancy Services",
    sector: "IT Services",
    price: 3240.8,
    prevClose: 3255.45,
    dayHigh: 3274.0,
    dayLow: 3228.5,
    week52High: 4120.0,
    week52Low: 3056.1,
    marketCap: "₹11.7L Cr",
    pe: 26.8,
  },
  {
    symbol: "INFY",
    name: "Infosys",
    sector: "IT Services",
    price: 1560.25,
    prevClose: 1547.55,
    dayHigh: 1572.9,
    dayLow: 1541.0,
    week52High: 1991.45,
    week52Low: 1358.35,
    marketCap: "₹6.5L Cr",
    pe: 24.9,
  },
  {
    symbol: "HDFCBANK",
    name: "HDFC Bank",
    sector: "Banking",
    price: 1725.6,
    prevClose: 1706.8,
    dayHigh: 1734.2,
    dayLow: 1702.5,
    week52High: 1880.0,
    week52Low: 1426.8,
    marketCap: "₹13.1L Cr",
    pe: 19.6,
  },
  {
    symbol: "ICICIBANK",
    name: "ICICI Bank",
    sector: "Banking",
    price: 1294.4,
    prevClose: 1278.9,
    dayHigh: 1301.5,
    dayLow: 1274.2,
    week52High: 1362.35,
    week52Low: 1048.1,
    marketCap: "₹9.1L Cr",
    pe: 18.9,
  },
  {
    symbol: "ITC",
    name: "ITC Limited",
    sector: "FMCG",
    price: 468.75,
    prevClose: 465.2,
    dayHigh: 472.0,
    dayLow: 463.8,
    week52High: 528.5,
    week52Low: 401.6,
    marketCap: "₹5.8L Cr",
    pe: 27.1,
  },
  {
    symbol: "SBIN",
    name: "State Bank of India",
    sector: "Banking",
    price: 834.9,
    prevClose: 841.3,
    dayHigh: 846.0,
    dayLow: 831.25,
    week52High: 912.0,
    week52Low: 680.0,
    marketCap: "₹7.4L Cr",
    pe: 11.4,
  },
  {
    symbol: "BHARTIARTL",
    name: "Bharti Airtel",
    sector: "Telecom",
    price: 1648.3,
    prevClose: 1621.4,
    dayHigh: 1659.0,
    dayLow: 1618.0,
    week52High: 1779.0,
    week52Low: 1185.0,
    marketCap: "₹9.4L Cr",
    pe: 52.3,
  },
  {
    symbol: "TATAMOTORS",
    name: "Tata Motors",
    sector: "Automobile",
    price: 912.6,
    prevClose: 924.1,
    dayHigh: 930.0,
    dayLow: 907.5,
    week52High: 1179.0,
    week52Low: 718.0,
    marketCap: "₹3.4L Cr",
    pe: 10.8,
  },
  {
    symbol: "LT",
    name: "Larsen & Toubro",
    sector: "Infrastructure",
    price: 3618.4,
    prevClose: 3580.0,
    dayHigh: 3642.0,
    dayLow: 3569.5,
    week52High: 3963.5,
    week52Low: 3175.0,
    marketCap: "₹4.9L Cr",
    pe: 34.2,
  },
  {
    symbol: "BAJFINANCE",
    name: "Bajaj Finance",
    sector: "Financials",
    price: 7142.0,
    prevClose: 7065.5,
    dayHigh: 7188.0,
    dayLow: 7040.0,
    week52High: 7829.0,
    week52Low: 6187.8,
    marketCap: "₹4.4L Cr",
    pe: 29.7,
  },
  {
    symbol: "SUNPHARMA",
    name: "Sun Pharmaceutical",
    sector: "Healthcare",
    price: 1842.15,
    prevClose: 1827.8,
    dayHigh: 1854.0,
    dayLow: 1821.4,
    week52High: 1960.35,
    week52Low: 1377.2,
    marketCap: "₹4.4L Cr",
    pe: 38.5,
  },
];

// Initial holdings calibrated so portfolio value starts near ₹2,45,800 with realistic avg buy prices
export const INITIAL_HOLDINGS = [
  { symbol: "RELIANCE", quantity: 45, avgPrice: 1210.0 },
  { symbol: "TCS", quantity: 20, avgPrice: 2810.0 },
  { symbol: "INFY", quantity: 35, avgPrice: 1295.0 },
  { symbol: "HDFCBANK", quantity: 35, avgPrice: 1445.0 },
];

export const INITIAL_WATCHLIST = [
  "RELIANCE",
  "TCS",
  "INFY",
  "HDFCBANK",
  "ICICIBANK",
  "TATAMOTORS",
];

export const INITIAL_TRANSACTIONS = [
  {
    id: "TXN-1005",
    company: "Reliance Industries",
    symbol: "RELIANCE",
    type: "Buy",
    quantity: 10,
    price: 1250,
    date: "05 Dec 2026",
    status: "Completed",
  },
  {
    id: "TXN-1004",
    company: "Tata Consultancy Services",
    symbol: "TCS",
    type: "Sell",
    quantity: 5,
    price: 3200,
    date: "04 Dec 2026",
    status: "Completed",
  },
  {
    id: "TXN-1003",
    company: "Infosys",
    symbol: "INFY",
    type: "Buy",
    quantity: 15,
    price: 1545,
    date: "03 Dec 2026",
    status: "Pending",
  },
  {
    id: "TXN-1002",
    company: "HDFC Bank",
    symbol: "HDFCBANK",
    type: "Buy",
    quantity: 8,
    price: 1680,
    date: "02 Dec 2026",
    status: "Completed",
  },
  {
    id: "TXN-1001",
    company: "ITC Limited",
    symbol: "ITC",
    type: "Sell",
    quantity: 20,
    price: 450,
    date: "01 Dec 2026",
    status: "Completed",
  },
];

export const INITIAL_NOTIFICATIONS = [
  {
    id: "notif-1",
    title: "Pending Limit Order",
    message: "Your Buy order for 15 INFY @ ₹1,545 is awaiting execution.",
    time: "2h ago",
    read: false,
    type: "order",
  },
  {
    id: "notif-2",
    title: "NIFTY 50 Rally",
    message: "NIFTY 50 crossed 24,850 (+0.75%) led by Energy & Banking.",
    time: "4h ago",
    read: false,
    type: "market",
  },
  {
    id: "notif-3",
    title: "Order Executed",
    message: "Bought 10 RELIANCE shares at ₹1,250.00.",
    time: "8d ago",
    read: true,
    type: "order",
  },
];

export const INITIAL_SETTINGS = {
  investorName: "Investor",
  email: "investor@investtrack.in",
  riskProfile: "Balanced Growth",
  liveSimulation: true,
  defaultPeriod: "1W",
  showNiftyBenchmark: true,
  privacyMode: false,
};

export const INITIAL_ALERTS = [
  {
    id: "alert-1",
    symbol: "RELIANCE",
    condition: "above",
    targetPrice: 1500,
    triggered: false,
    createdAt: "05 Dec 2026",
  },
  {
    id: "alert-2",
    symbol: "TCS",
    condition: "below",
    targetPrice: 3200,
    triggered: false,
    createdAt: "04 Dec 2026",
  },
];

export const INITIAL_GOALS = [
  {
    id: "goal-1",
    title: "Emergency Reserve",
    category: "Safety Net",
    targetAmount: 300000,
    savedAmount: 185000,
    targetYear: 2027,
  },
  {
    id: "goal-2",
    title: "Home Down Payment",
    category: "Real Estate",
    targetAmount: 1200000,
    savedAmount: 420000,
    targetYear: 2029,
  },
  {
    id: "goal-3",
    title: "Retirement Wealth",
    category: "Long-Term",
    targetAmount: 5000000,
    savedAmount: 950000,
    targetYear: 2040,
  },
];

export function generateStockSeries(stock, period = "1M") {
  if (!stock) return [];
  const counts = { "1W": 7, "1M": 15, "3M": 18, "1Y": 12 };
  const labelsMap = {
    "1W": ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Today"],
    "1Y": [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ],
  };
  const n = counts[period] || 15;
  const seed = stock.symbol
    .split("")
    .reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const volatility = period === "1W" ? 0.014 : period === "1M" ? 0.032 : 0.08;
  const points = [];

  for (let i = 0; i < n; i += 1) {
    const progress = i / Math.max(n - 1, 1);
    const wave =
      Math.sin((i + seed) * 1.15) * volatility * 0.55 +
      Math.cos((i * 0.7 + seed) * 0.8) * volatility * 0.35;
    const baseTrend = (progress - 1) * volatility * ((seed % 3) - 0.5);
    const value =
      i === n - 1
        ? stock.price
        : Math.round(stock.price * (1 + wave + baseTrend) * 100) / 100;
    const label = labelsMap[period]?.[i] ?? `D${i + 1}`;
    points.push({ label, price: Math.max(1, value) });
  }
  return points;
}

export const BASE_CHART_HISTORY = {
  "1W": [
    { date: "Mon", portfolioRatio: 0.814, nifty: 241800 },
    { date: "Tue", portfolioRatio: 0.846, nifty: 243100 },
    { date: "Wed", portfolioRatio: 0.831, nifty: 244200 },
    { date: "Thu", portfolioRatio: 0.887, nifty: 245000 },
    { date: "Fri", portfolioRatio: 0.916, nifty: 246100 },
    { date: "Sat", portfolioRatio: 0.956, nifty: 247400 },
    { date: "Sun", portfolioRatio: 1.0, nifty: 248500 },
  ],
  "1M": [
    { date: "Week 1", portfolioRatio: 0.812, nifty: 235000 },
    { date: "Week 2", portfolioRatio: 0.854, nifty: 239500 },
    { date: "Week 3", portfolioRatio: 0.836, nifty: 242100 },
    { date: "Week 4", portfolioRatio: 1.0, nifty: 248500 },
  ],
  "3M": [
    { date: "Oct", portfolioRatio: 0.732, nifty: 222000 },
    { date: "Nov", portfolioRatio: 0.834, nifty: 234500 },
    { date: "Dec", portfolioRatio: 1.0, nifty: 248500 },
  ],
  "6M": [
    { date: "Jul", portfolioRatio: 0.651, nifty: 211000 },
    { date: "Aug", portfolioRatio: 0.712, nifty: 218000 },
    { date: "Sep", portfolioRatio: 0.745, nifty: 224000 },
    { date: "Oct", portfolioRatio: 0.854, nifty: 231000 },
    { date: "Nov", portfolioRatio: 0.915, nifty: 240000 },
    { date: "Dec", portfolioRatio: 1.0, nifty: 248500 },
  ],
  "1Y": [
    { date: "Jan", portfolioRatio: 0.57, nifty: 196000 },
    { date: "Mar", portfolioRatio: 0.631, nifty: 204000 },
    { date: "May", portfolioRatio: 0.684, nifty: 213000 },
    { date: "Jul", portfolioRatio: 0.732, nifty: 221000 },
    { date: "Sep", portfolioRatio: 0.793, nifty: 230000 },
    { date: "Nov", portfolioRatio: 0.895, nifty: 241000 },
    { date: "Dec", portfolioRatio: 1.0, nifty: 248500 },
  ],
  ALL: [
    { date: "2021", portfolioRatio: 0.407, nifty: 148000 },
    { date: "2022", portfolioRatio: 0.509, nifty: 168000 },
    { date: "2023", portfolioRatio: 0.59, nifty: 189000 },
    { date: "2024", portfolioRatio: 0.732, nifty: 214000 },
    { date: "2025", portfolioRatio: 0.875, nifty: 234000 },
    { date: "2026", portfolioRatio: 1.0, nifty: 248500 },
  ],
};
