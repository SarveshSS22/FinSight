import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import FinancialHealthRing from "../components/FinancialHealthRing";
import {
  AlertTriangle,
  ArrowDownRight,
  ArrowLeftRight,
  ArrowUpRight,
  Download,
  LayoutDashboard,
  LogOut,
  Percent,
  PiggyBank,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
  Tags,
  Trash2,
  TrendingDown,
  TrendingUp,
  Wallet,
  X,
} from "lucide-react";
import api from "../api/axios";
import SpendingCharts from "../components/SpendingCharts";

export default function Dashboard() {
  const [user, setUser] = useState(null);
  const [summary, setSummary] = useState(null);
  const [categories, setCategories] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [budgets, setBudgets] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [predictions, setPredictions] = useState([]);
  const [generatingForecast, setGeneratingForecast] = useState(false);

  const [activeTab, setActiveTab] = useState("overview");
  const [showTxModal, setShowTxModal] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  // Transaction form state
  const [txAmount, setTxAmount] = useState("");
  const [txType, setTxType] = useState("EXPENSE");
  const [txCategoryId, setTxCategoryId] = useState("");
  const [txDescription, setTxDescription] = useState("");
  const [txDate, setTxDate] = useState(new Date().toISOString().split("T")[0]);

  // Category form state
  const [catName, setCatName] = useState("");
  const [catType, setCatType] = useState("EXPENSE");

  // Budget form state
  const now = new Date();
  const [budgetCategoryId, setBudgetCategoryId] = useState("");
  const [budgetAmount, setBudgetAmount] = useState("");
  const [budgetMonth, setBudgetMonth] = useState(now.getMonth() + 1);
  const [budgetYear, setBudgetYear] = useState(now.getFullYear());

  // Filter state
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState("ALL");
  const [filterCategory, setFilterCategory] = useState("ALL");
  const [filterMonth, setFilterMonth] = useState("");

  const loadAllData = useCallback(async () => {
    try {
      const [userRes, summaryRes, catRes, txRes, budgetRes, alertRes, predRes] =
        await Promise.all([
          api.get("/users/me"),
          api.get("/transactions/summary"),
          api.get("/categories"),
          api.get("/transactions"),
          api.get("/budgets"),
          api.get("/alerts"),
          api.get("/predictions"),
        ]);
      setUser(userRes.data);
      setSummary(summaryRes.data);
      setCategories(catRes.data);
      setTransactions(txRes.data);
      setBudgets(budgetRes.data);
      setAlerts(alertRes.data);
      setPredictions(predRes.data);
      setError("");
    } catch (err) {
      if (err.response?.status === 401 || err.response?.status === 403) {
        localStorage.removeItem("finsight_token");
        navigate("/login");
      } else {
        setError("Failed to load dashboard data.");
      }
    }
  }, [navigate]);

  useEffect(() => {
    loadAllData();
  }, [loadAllData]);

  const handleLogout = () => {
    localStorage.removeItem("finsight_token");
    localStorage.removeItem("finsight_user");
    navigate("/login");
  };

  const handleAddTransaction = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await api.post("/transactions", {
        categoryId: txCategoryId || null,
        amount: parseFloat(txAmount),
        type: txType,
        description: txDescription,
        transactionDate: txDate,
      });
      setTxAmount("");
      setTxDescription("");
      setShowTxModal(false);
      await loadAllData();
    } catch (err) {
      setError(err.response?.data?.message || "Could not add transaction");
    }
  };

  const handleDeleteTransaction = async (id) => {
    try {
      await api.delete(`/transactions/${id}`);
      await loadAllData();
    } catch {
      setError("Could not delete transaction");
    }
  };

  const handleAddCategory = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await api.post("/categories", { name: catName, type: catType });
      setCatName("");
      await loadAllData();
    } catch (err) {
      setError(err.response?.data?.message || "Could not add category");
    }
  };

  const handleDeleteCategory = async (id) => {
    try {
      await api.delete(`/categories/${id}`);
      await loadAllData();
    } catch {
      setError("Cannot delete a category used by existing transactions or budgets");
    }
  };

  const handleAddBudget = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await api.post("/budgets", {
        categoryId: budgetCategoryId || null,
        amount: parseFloat(budgetAmount),
        month: parseInt(budgetMonth, 10),
        year: parseInt(budgetYear, 10),
      });
      setBudgetAmount("");
      await loadAllData();
    } catch (err) {
      setError(err.response?.data?.message || "Could not add budget");
    }
  };

  const handleDeleteBudget = async (id) => {
    try {
      await api.delete(`/budgets/${id}`);
      await loadAllData();
    } catch {
      setError("Could not delete budget");
    }
  };

  const handleDismissAlert = async (id) => {
    try {
      await api.put(`/alerts/${id}/read`);
      setAlerts((prev) =>
        prev.map((a) => (a.id === id ? { ...a, isRead: true } : a))
      );
    } catch {
      setError("Could not dismiss alert");
    }
  };

  const handleGenerateForecast = async () => {
    setGeneratingForecast(true);
    setError("");
    try {
      const res = await api.post("/predictions/generate");
      setPredictions(res.data);
    } catch {
      setError("Could not generate spending forecast");
    } finally {
      setGeneratingForecast(false);
    }
  };

  const getCategoryName = (categoryId) => {
    if (!categoryId) return "Uncategorized";
    const found = categories.find((c) => c.id === categoryId);
    return found ? found.name : "Unknown";
  };

  const filteredTransactions = transactions.filter((tx) => {
    const categoryName = getCategoryName(tx.categoryId).toLowerCase();
    const description = (tx.description || "").toLowerCase();
    const query = searchQuery.trim().toLowerCase();

    const matchesSearch =
      !query || description.includes(query) || categoryName.includes(query);
    const matchesType = filterType === "ALL" || tx.type === filterType;
    const matchesCategory =
      filterCategory === "ALL" ||
      (filterCategory === "UNCATEGORIZED"
        ? !tx.categoryId
        : tx.categoryId === filterCategory);
    const matchesMonth =
      !filterMonth || (tx.transactionDate || "").startsWith(filterMonth);

    return matchesSearch && matchesType && matchesCategory && matchesMonth;
  });

  const handleExportCsv = () => {
    if (filteredTransactions.length === 0) return;
    const headers = ["Date", "Type", "Category", "Description", "Amount"];
    const escapeCsv = (val) => `"${String(val ?? "").replace(/"/g, '""')}"`;
    const rows = filteredTransactions.map((tx) => [
      tx.transactionDate,
      tx.type,
      getCategoryName(tx.categoryId),
      tx.description || "",
      Number(tx.amount).toFixed(2),
    ]);
    const csvContent = [
      headers.join(","),
      ...rows.map((row) => row.map(escapeCsv).join(",")),
    ].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `finsight-transactions${filterMonth ? `-${filterMonth}` : ""}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  if (!user || !summary) {
    return (
      <div className="auth-container">
        <p className="subtitle">Loading FinSight...</p>
      </div>
    );
  }

  const totalIncome = Number(summary.totalIncome || 0);
  const totalExpense = Number(summary.totalExpense || 0);
  const netBalance = Number(summary.netBalance || 0);
  const savingsRate =
    totalIncome > 0
      ? Math.round(((totalIncome - totalExpense) / totalIncome) * 100)
      : 0;

  const unreadAlerts = alerts.filter((a) => !a.isRead);
  const getPrediction = (type) => predictions.find((p) => p.predictionType === type);
  const predictedIncome = getPrediction("NEXT_MONTH_INCOME");
  const predictedExpense = getPrediction("NEXT_MONTH_EXPENSE");
  const predictedSavings = getPrediction("PROJECTED_SAVINGS");

  const initials = (user.fullName || "U")
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const pageTitles = {
    overview: "Financial Overview",
    transactions: "Transactions",
    budgets: "Monthly Budgets",
    categories: "Categories",
  };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div>
          <div className="brand">
            <div className="brand-mark">
              <Wallet size={18} />
            </div>
            <h2>FinSight</h2>
          </div>

          <nav className="nav-links">
            <button
              className={activeTab === "overview" ? "nav-item active" : "nav-item"}
              onClick={() => setActiveTab("overview")}
            >
              <LayoutDashboard size={18} /> Overview
            </button>
            <button
              className={activeTab === "transactions" ? "nav-item active" : "nav-item"}
              onClick={() => setActiveTab("transactions")}
            >
              <ArrowLeftRight size={18} /> Transactions
              <span className="nav-badge">{transactions.length}</span>
            </button>
            <button
              className={activeTab === "budgets" ? "nav-item active" : "nav-item"}
              onClick={() => setActiveTab("budgets")}
            >
              <PiggyBank size={18} /> Budgets
              <span className="nav-badge">{budgets.length}</span>
            </button>
            <button
              className={activeTab === "categories" ? "nav-item active" : "nav-item"}
              onClick={() => setActiveTab("categories")}
            >
              <Tags size={18} /> Categories
              <span className="nav-badge">{categories.length}</span>
            </button>
          </nav>
        </div>

        <div className="sidebar-footer">
          <div className="user-pill">
            <div className="avatar">{initials}</div>
            <div className="user-info">
              <strong>{user.fullName}</strong>
              <span>{user.email}</span>
            </div>
          </div>
          <button className="logout-btn" onClick={handleLogout}>
            <LogOut size={16} /> Sign Out
          </button>
        </div>
      </aside>

      <main className="main-content">
        <header className="page-header">
          <div>
            <h1>{pageTitles[activeTab]}</h1>
            <p className="subtitle">Track cash flow, budgets, and AI-assisted forecasts</p>
          </div>
          <button className="primary-cta" onClick={() => setShowTxModal(true)}>
            <Plus size={18} /> Add Transaction
          </button>
        </header>

        {error && <div className="error-box">{error}</div>}

        {unreadAlerts.length > 0 && (
          <div className="alerts-stack">
            {unreadAlerts.map((alert) => (
              <div
                key={alert.id}
                className={
                  alert.alertType === "BUDGET_EXCEEDED"
                    ? "alert-banner exceeded"
                    : "alert-banner warning"
                }
              >
                <div className="alert-left">
                  <AlertTriangle size={18} />
                  <span>
                    <strong>
                      {alert.alertType === "BUDGET_EXCEEDED"
                        ? "Budget Exceeded: "
                        : "Budget Warning: "}
                    </strong>
                    {alert.message}
                  </span>
                </div>
                <button
                  type="button"
                  className="alert-dismiss"
                  onClick={() => handleDismissAlert(alert.id)}
                >
                  Dismiss
                </button>
              </div>
            ))}
          </div>
        )}

         {activeTab === "overview" && (
  <motion.div
    key="overview"
    initial={{ opacity: 0, y: 12 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.28 }}
  >
    <section className="bento-top">
      <motion.div
        className="panel hero-balance-card"
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
      >
        <div className="hero-badge">
          <Wallet size={15} /> Total Net Balance
        </div>
        <div className="hero-amount">${netBalance.toFixed(2)}</div>
        <div className="hero-metrics">
          <div className="hero-metric">
            <span className="meta">Total Income</span>
            <strong className="income">+${totalIncome.toFixed(2)}</strong>
          </div>
          <div className="hero-metric">
            <span className="meta">Total Expenses</span>
            <strong className="expense">-${totalExpense.toFixed(2)}</strong>
          </div>
          <div className="hero-metric">
            <span className="meta">Savings Rate</span>
            <strong className={savingsRate >= 0 ? "income" : "expense"}>
              {savingsRate}%
            </strong>
          </div>
        </div>
      </motion.div>

      <motion.div
        className="panel"
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.12 }}
      >
        <h3>Financial Health</h3>
        <FinancialHealthRing savingsRate={savingsRate} budgets={budgets} />
      </motion.div>
    </section>

    <motion.section
      className="panel forecast-panel"
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.18 }}
    >
      <div className="panel-header">
        <div>
          <div className="forecast-title">
            <Sparkles size={18} color="#818cf8" />
            <h3>Next-Month Forecast</h3>
          </div>
          {predictedExpense && (
            <p className="meta">
              Projected for {predictedExpense.predictionDate.slice(0, 7)} from your monthly averages
            </p>
          )}
        </div>
        <button
          type="button"
          className="ghost-btn"
          onClick={handleGenerateForecast}
          disabled={generatingForecast}
        >
          <RefreshCw size={15} />
          {generatingForecast ? "Calculating..." : "Refresh Forecast"}
        </button>
      </div>

      {predictions.length === 0 ? (
        <p className="subtitle">
          Click <strong>Refresh Forecast</strong> to project next month&apos;s income, expenses, and savings.
        </p>
      ) : (
        <div className="forecast-grid">
          <div className="forecast-card">
            <span>Projected Income</span>
            <strong className="income">
              ${Number(predictedIncome?.predictedAmount || 0).toFixed(2)}
            </strong>
          </div>
          <div className="forecast-card">
            <span>Projected Expenses</span>
            <strong className="expense">
              ${Number(predictedExpense?.predictedAmount || 0).toFixed(2)}
            </strong>
          </div>
          <div className="forecast-card">
            <span>Projected Savings</span>
            <strong
              className={
                Number(predictedSavings?.predictedAmount || 0) >= 0
                  ? "income"
                  : "expense"
              }
            >
              ${Number(predictedSavings?.predictedAmount || 0).toFixed(2)}
            </strong>
          </div>
        </div>
      )}
    </motion.section>

    <SpendingCharts summary={summary} transactions={transactions} />

    <section className="panel">
      <div className="panel-header">
        <h3>Recent Activity</h3>
        <button className="ghost-btn" onClick={() => setActiveTab("transactions")}>
          View All
        </button>
      </div>
      {transactions.length === 0 ? (
        <p className="subtitle">No transactions yet. Click Add Transaction to get started.</p>
      ) : (
        <ul className="tx-list">
          {transactions.slice(0, 5).map((tx) => (
            <li key={tx.id} className="tx-row">
              <div className="tx-left">
                <div className={`tx-icon ${tx.type === "INCOME" ? "income" : "expense"}`}>
                  {tx.type === "INCOME" ? <ArrowUpRight size={17} /> : <ArrowDownRight size={17} />}
                </div>
                <div>
                  <strong>{tx.description || getCategoryName(tx.categoryId)}</strong>
                  <p className="meta">
                    <span className="pill">{getCategoryName(tx.categoryId)}</span>
                    {tx.transactionDate}
                  </p>
                </div>
              </div>
              <span className={`tx-amount ${tx.type === "INCOME" ? "income" : "expense"}`}>
                {tx.type === "INCOME" ? "+" : "-"}${Number(tx.amount).toFixed(2)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  </motion.div>
)}

        {activeTab === "transactions" && (
          <section className="panel">
            <div className="panel-header">
              <h3>All Transactions ({filteredTransactions.length})</h3>
              <button
                type="button"
                className="ghost-btn"
                onClick={handleExportCsv}
                disabled={filteredTransactions.length === 0}
              >
                <Download size={15} /> Export CSV
              </button>
            </div>

            <div className="filter-bar">
              <div className="search-wrap">
                <Search size={16} />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search description or category..."
                />
              </div>
              <select value={filterType} onChange={(e) => setFilterType(e.target.value)}>
                <option value="ALL">All Types</option>
                <option value="EXPENSE">Expense</option>
                <option value="INCOME">Income</option>
              </select>
              <select value={filterCategory} onChange={(e) => setFilterCategory(e.target.value)}>
                <option value="ALL">All Categories</option>
                <option value="UNCATEGORIZED">Uncategorized</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
              <input
                type="month"
                value={filterMonth}
                onChange={(e) => setFilterMonth(e.target.value)}
              />
            </div>

            {filteredTransactions.length === 0 ? (
              <p className="subtitle">No transactions match your filters.</p>
            ) : (
              <ul className="tx-list">
                {filteredTransactions.map((tx) => (
                  <li key={tx.id} className="tx-row">
                    <div className="tx-left">
                      <div className={`tx-icon ${tx.type === "INCOME" ? "income" : "expense"}`}>
                        {tx.type === "INCOME" ? <ArrowUpRight size={17} /> : <ArrowDownRight size={17} />}
                      </div>
                      <div>
                        <strong>{tx.description || getCategoryName(tx.categoryId)}</strong>
                        <p className="meta">
                          <span className="pill">{getCategoryName(tx.categoryId)}</span>
                          {tx.transactionDate}
                        </p>
                      </div>
                    </div>
                    <div className="tx-right">
                      <span className={`tx-amount ${tx.type === "INCOME" ? "income" : "expense"}`}>
                        {tx.type === "INCOME" ? "+" : "-"}${Number(tx.amount).toFixed(2)}
                      </span>
                      <button
                        className="icon-delete"
                        onClick={() => handleDeleteTransaction(tx.id)}
                        title="Delete transaction"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}

        {activeTab === "budgets" && (
          <div className="split-grid">
            <section className="panel">
              <h3>Set Monthly Budget</h3>
              <form onSubmit={handleAddBudget}>
                <label>Category</label>
                <select value={budgetCategoryId} onChange={(e) => setBudgetCategoryId(e.target.value)}>
                  <option value="">Overall Monthly Budget</option>
                  {categories
                    .filter((c) => c.type === "EXPENSE")
                    .map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                </select>

                <label>Limit Amount ($)</label>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  value={budgetAmount}
                  onChange={(e) => setBudgetAmount(e.target.value)}
                  placeholder="300.00"
                  required
                />

                <div className="row-inputs">
                  <div>
                    <label>Month</label>
                    <input
                      type="number"
                      min="1"
                      max="12"
                      value={budgetMonth}
                      onChange={(e) => setBudgetMonth(e.target.value)}
                      required
                    />
                  </div>
                  <div>
                    <label>Year</label>
                    <input
                      type="number"
                      min="2000"
                      value={budgetYear}
                      onChange={(e) => setBudgetYear(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <button type="submit">Save Budget</button>
              </form>
            </section>

            <section className="panel">
              <h3>Active Budgets</h3>
              {budgets.length === 0 ? (
                <p className="subtitle">No budgets configured yet.</p>
              ) : (
                <div className="budget-cards">
                  {budgets.map((b) => {
                    const rawPct = Math.round((Number(b.spentAmount) / Number(b.amount)) * 100);
                    const barPct = Math.min(100, rawPct);
                    const isOver = Number(b.spentAmount) > Number(b.amount);
                    const isWarn = !isOver && rawPct >= 80;
                    return (
                      <div key={b.id} className="budget-card">
                        <div className="budget-header">
                          <div>
                            <strong>{b.categoryName}</strong>
                            <p className="meta">{b.month}/{b.year} · {rawPct}% used</p>
                          </div>
                          <button
                            className="icon-delete"
                            onClick={() => handleDeleteBudget(b.id)}
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                        <div className="progress-track">
                          <div
                            className={`progress-fill ${isOver ? "over" : isWarn ? "warn" : ""}`}
                            style={{ width: `${barPct}%` }}
                          />
                        </div>
                        <div className="budget-stats">
                          <span>${Number(b.spentAmount).toFixed(2)} spent</span>
                          <span>
                            {isOver
                              ? `$${Math.abs(Number(b.remainingAmount)).toFixed(2)} over`
                              : `$${Number(b.remainingAmount).toFixed(2)} left`}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        )}

        {activeTab === "categories" && (
          <div className="split-grid">
            <section className="panel">
              <h3>Create Category</h3>
              <form onSubmit={handleAddCategory}>
                <label>Name</label>
                <input
                  type="text"
                  value={catName}
                  onChange={(e) => setCatName(e.target.value)}
                  placeholder="e.g., Groceries, Rent, Salary"
                  required
                />

                <label>Type</label>
                <select value={catType} onChange={(e) => setCatType(e.target.value)}>
                  <option value="EXPENSE">Expense</option>
                  <option value="INCOME">Income</option>
                </select>

                <button type="submit">Create Category</button>
              </form>
            </section>

            <section className="panel">
              <h3>Your Categories</h3>
              {categories.length === 0 ? (
                <p className="subtitle">No categories yet.</p>
              ) : (
                <div className="category-grid">
                  {categories.map((cat) => (
                    <div key={cat.id} className="category-chip">
                      <div>
                        <strong>{cat.name}</strong>
                        <p className={`meta ${cat.type === "INCOME" ? "income" : "expense"}`}>
                          {cat.type}
                        </p>
                      </div>
                      <button
                        className="icon-delete"
                        onClick={() => handleDeleteCategory(cat.id)}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}
      </main>

      {showTxModal && (
        <div className="modal-backdrop" onClick={() => setShowTxModal(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>New Transaction</h3>
              <button
                type="button"
                className="icon-delete"
                onClick={() => setShowTxModal(false)}
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleAddTransaction}>
              <div className="type-toggle">
                <button
                  type="button"
                  className={txType === "EXPENSE" ? "active-expense" : ""}
                  onClick={() => {
                    setTxType("EXPENSE");
                    setTxCategoryId("");
                  }}
                >
                  Expense
                </button>
                <button
                  type="button"
                  className={txType === "INCOME" ? "active-income" : ""}
                  onClick={() => {
                    setTxType("INCOME");
                    setTxCategoryId("");
                  }}
                >
                  Income
                </button>
              </div>

              <label>Amount ($)</label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                value={txAmount}
                onChange={(e) => setTxAmount(e.target.value)}
                placeholder="0.00"
                required
                autoFocus
              />

              <label>Category</label>
              <select
                value={txCategoryId}
                onChange={(e) => setTxCategoryId(e.target.value)}
              >
                <option value="">Uncategorized</option>
                {categories
                  .filter((c) => c.type === txType)
                  .map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
              </select>

              <label>Date</label>
              <input
                type="date"
                value={txDate}
                onChange={(e) => setTxDate(e.target.value)}
                required
              />

              <label>Description</label>
              <input
                type="text"
                value={txDescription}
                onChange={(e) => setTxDescription(e.target.value)}
                placeholder="e.g., Weekly groceries"
              />

              <button type="submit" className="btn-primary">
                Add Transaction
              </button>
            </form>
          </div>
        </div>
      )}
              <AnimatePresence>
        {showTxModal && (
          <motion.div
            className="modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowTxModal(false)}
          >
            <motion.div
              className="modal-card"
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 12 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="modal-header">
                <h3>New Transaction</h3>
                <button
                  type="button"
                  className="icon-delete"
                  onClick={() => setShowTxModal(false)}
                >
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handleAddTransaction}>
                <div className="type-toggle">
                  <button
                    type="button"
                    className={txType === "EXPENSE" ? "active-expense" : ""}
                    onClick={() => { setTxType("EXPENSE"); setTxCategoryId(""); }}
                  >
                    Expense
                  </button>
                  <button
                    type="button"
                    className={txType === "INCOME" ? "active-income" : ""}
                    onClick={() => { setTxType("INCOME"); setTxCategoryId(""); }}
                  >
                    Income
                  </button>
                </div>

                <label>Amount ($)</label>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  value={txAmount}
                  onChange={(e) => setTxAmount(e.target.value)}
                  placeholder="0.00"
                  required
                  autoFocus
                />

                <label>Category</label>
                <select
                  value={txCategoryId}
                  onChange={(e) => setTxCategoryId(e.target.value)}
                >
                  <option value="">Uncategorized</option>
                  {categories
                    .filter((c) => c.type === txType)
                    .map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                </select>

                <label>Date</label>
                <input
                  type="date"
                  value={txDate}
                  onChange={(e) => setTxDate(e.target.value)}
                  required
                />

                <label>Description</label>
                <input
                  type="text"
                  value={txDescription}
                  onChange={(e) => setTxDescription(e.target.value)}
                  placeholder="e.g., Weekly groceries"
                />

                <button type="submit" className="primary-cta" style={{ marginTop: "0.5rem" }}>
                  Save Transaction
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}