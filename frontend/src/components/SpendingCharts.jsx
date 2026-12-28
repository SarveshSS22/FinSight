import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const COLORS = ["#6366f1", "#10b981", "#f59e0b", "#f43f5e", "#a855f7", "#06b6d4"];

const tooltipStyle = {
  backgroundColor: "#141418",
  border: "1px solid rgba(255,255,255,0.12)",
  borderRadius: "10px",
  color: "#fafafa",
  boxShadow: "0 12px 32px rgba(0,0,0,0.45)",
};

export default function SpendingCharts({ summary, transactions = [] }) {
  const categoryData = (summary.expenseByCategory || []).map((item) => ({
    name: item.categoryName,
    value: Number(item.totalAmount),
  }));

  // Group transactions by YYYY-MM for the Cash Flow Area Chart
  const monthlyMap = {};
  transactions.forEach((tx) => {
    const monthKey = (tx.transactionDate || "").slice(0, 7);
    if (!monthKey) return;
    if (!monthlyMap[monthKey]) {
      monthlyMap[monthKey] = { month: monthKey, income: 0, expense: 0 };
    }
    if (tx.type === "INCOME") {
      monthlyMap[monthKey].income += Number(tx.amount);
    } else {
      monthlyMap[monthKey].expense += Number(tx.amount);
    }
  });

  const cashFlowTrend = Object.values(monthlyMap).sort((a, b) =>
    a.month.localeCompare(b.month)
  );

  return (
    <section className="bento-charts">
      <div className="panel bento-span-2">
        <div className="panel-header">
          <div>
            <h3>Cash Flow Trend</h3>
            <p className="meta">Monthly income vs. expenses over time</p>
          </div>
        </div>
        {cashFlowTrend.length === 0 ? (
          <p className="subtitle">Add transactions to visualize your cash flow curve.</p>
        ) : (
          <div className="chart-box">
            <ResponsiveContainer width="100%" height={260}>
              <AreaChart data={cashFlowTrend} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="incomeGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.38} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="expenseGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#f43f5e" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" vertical={false} />
                <XAxis dataKey="month" stroke="#71717a" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#71717a" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip
                  formatter={(value) => [`$${Number(value).toFixed(2)}`]}
                  contentStyle={tooltipStyle}
                />
                <Legend />
                <Area
                  type="monotone"
                  dataKey="income"
                  name="Income"
                  stroke="#10b981"
                  strokeWidth={2.5}
                  fill="url(#incomeGrad)"
                />
                <Area
                  type="monotone"
                  dataKey="expense"
                  name="Expenses"
                  stroke="#f43f5e"
                  strokeWidth={2.5}
                  fill="url(#expenseGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      <div className="panel">
        <div className="panel-header">
          <div>
            <h3>Spending Mix</h3>
            <p className="meta">Expenses by category</p>
          </div>
        </div>
        {categoryData.length === 0 ? (
          <p className="subtitle">Add an expense to see your category breakdown.</p>
        ) : (
          <div className="chart-box">
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie
                  data={categoryData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={62}
                  outerRadius={92}
                  paddingAngle={4}
                  stroke="none"
                >
                  {categoryData.map((entry, index) => (
                    <Cell key={entry.name} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value) => [`$${Number(value).toFixed(2)}`, "Spent"]}
                  contentStyle={tooltipStyle}
                  itemStyle={{ color: "#fafafa" }}
                />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </section>
  );
}