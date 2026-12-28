import { motion } from "motion/react";

export default function FinancialHealthRing({ savingsRate, budgets }) {
  // Base score from savings rate (0-60 pts) + budget discipline (0-40 pts)
  const clampedSavings = Math.max(0, Math.min(50, savingsRate));
  const savingsPoints = Math.round((clampedSavings / 50) * 60);

  let budgetPoints = 40;
  if (budgets.length > 0) {
    const withinBudget = budgets.filter(
      (b) => Number(b.spentAmount) <= Number(b.amount)
    ).length;
    budgetPoints = Math.round((withinBudget / budgets.length) * 40);
  }

  const score = Math.max(10, Math.min(100, savingsPoints + budgetPoints));
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  const status =
    score >= 80
      ? { label: "Excellent", color: "#10b981" }
      : score >= 55
      ? { label: "Steady", color: "#6366f1" }
      : { label: "Needs Focus", color: "#f59e0b" };

  return (
    <div className="health-widget">
      <div className="ring-wrap">
        <svg width="132" height="132" viewBox="0 0 132 132">
          <circle
            cx="66"
            cy="66"
            r={radius}
            fill="none"
            stroke="rgba(255,255,255,0.08)"
            strokeWidth="10"
          />
          <motion.circle
            cx="66"
            cy="66"
            r={radius}
            fill="none"
            stroke={status.color}
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset }}
            transition={{ duration: 1, ease: "easeOut" }}
            transform="rotate(-90 66 66)"
          />
        </svg>
        <div className="ring-center">
          <span className="ring-score">{score}</span>
          <span className="ring-sub">/ 100</span>
        </div>
      </div>

      <div className="health-meta">
        <span className="health-badge" style={{ color: status.color }}>
          {status.label}
        </span>
        <p className="meta">
          Based on your {savingsRate}% savings rate and {budgets.length} active{" "}
          {budgets.length === 1 ? "budget" : "budgets"}.
        </p>
      </div>
    </div>
  );
}