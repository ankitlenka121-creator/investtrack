import { useEffect, useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useInvestTrack } from "../context/InvestTrackContext";
import { formatRupees, formatSignedRupees } from "../data/stocks";

const periods = ["1W", "1M", "3M", "6M", "1Y", "ALL"];

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload || !payload.length) return null;

  return (
    <div className="chart-tooltip">
      <p>{label}</p>

      {payload.map((item) => (
        <div key={item.dataKey} className="tooltip-row">
          <span
            className="tooltip-dot"
            style={{ background: item.color }}
          />
          <span>{item.name}</span>
          <strong>{formatRupees(item.value)}</strong>
        </div>
      ))}
    </div>
  );
}

function PortfolioChart() {
  const { chartSeries, settings } = useInvestTrack();
  const [period, setPeriod] = useState(settings.defaultPeriod || "1W");
  const [showNifty, setShowNifty] = useState(
    settings.showNiftyBenchmark ?? true
  );

  useEffect(() => {
    if (settings.defaultPeriod) {
      setPeriod(settings.defaultPeriod);
    }
  }, [settings.defaultPeriod]);

  useEffect(() => {
    setShowNifty(settings.showNiftyBenchmark ?? true);
  }, [settings.showNiftyBenchmark]);

  const data = chartSeries[period] || chartSeries["1W"];
  const latestValue = data[data.length - 1]?.portfolio ?? 0;
  const firstValue = data[0]?.portfolio ?? 0;

  const profit = latestValue - firstValue;
  const percentage = firstValue > 0 ? (profit / firstValue) * 100 : 0;
  const masked = settings.privacyMode;

  return (
    <div className="portfolio-chart-card">
      <div className="chart-header">
        <div>
          <h3>Portfolio Performance</h3>
          <p>Track your investment growth against NIFTY 50</p>
        </div>

        <div className="chart-periods">
          {periods.map((item) => (
            <button
              key={item}
              type="button"
              className={period === item ? "active" : ""}
              onClick={() => setPeriod(item)}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      <div className="chart-summary">
        <h2>{masked ? "₹••••••" : formatRupees(latestValue)}</h2>

        <span className={profit >= 0 ? "positive" : "negative"}>
          {masked ? "₹••••" : formatSignedRupees(profit)} (
          {percentage >= 0 ? "+" : ""}
          {percentage.toFixed(2)}%)
        </span>
      </div>

      <div className="chart-legend">
        <span>
          <i className="legend-blue" />
          My Portfolio
        </span>

        <button
          type="button"
          className={`legend-toggle ${showNifty ? "active" : "muted"}`}
          onClick={() => setShowNifty((prev) => !prev)}
          title="Toggle NIFTY 50 benchmark comparison"
        >
          <i className="legend-grey" />
          NIFTY 50 {showNifty ? "(Shown)" : "(Hidden)"}
        </button>
      </div>

      <div className="chart-container">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={data}
            margin={{ top: 15, right: 10, left: 5, bottom: 5 }}
          >
            <defs>
              <linearGradient
                id="portfolioGradient"
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop offset="0%" stopColor="#167D61" stopOpacity={0.26} />
                <stop offset="95%" stopColor="#167D61" stopOpacity={0} />
              </linearGradient>
            </defs>

            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="#E2E8E2"
            />

            <XAxis
              dataKey="date"
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#718078", fontSize: 12 }}
            />

            <YAxis
              hide
              domain={["dataMin - 10000", "dataMax + 10000"]}
            />

            <Tooltip content={<CustomTooltip />} />

            <Area
              type="monotone"
              dataKey="portfolio"
              name="Portfolio"
              stroke="#123C32"
              strokeWidth={3}
              fill="url(#portfolioGradient)"
              activeDot={{
                r: 6,
                fill: "#E58A45",
                stroke: "#123C32",
                strokeWidth: 2,
              }}
              isAnimationActive={false}
            />

            {showNifty && (
              <Line
                type="monotone"
                dataKey="nifty"
                name="NIFTY 50"
                stroke="#94A39A"
                strokeWidth={2}
                strokeDasharray="5 5"
                dot={false}
                activeDot={{ r: 5 }}
                isAnimationActive={false}
              />
            )}
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export default PortfolioChart;
