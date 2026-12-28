import { motion } from "motion/react";
import { BellRing, Sparkles, TrendingUp, Wallet } from "lucide-react";

const highlights = [
  {
    icon: TrendingUp,
    title: "Real-Time Cash Flow",
    desc: "Track income, expenses, and savings rate with interactive trendlines.",
  },
  {
    icon: BellRing,
    title: "Smart Budget Alerts",
    desc: "Automatic warnings at 80% and 100% thresholds before you overspend.",
  },
  {
    icon: Sparkles,
    title: "Next-Month Forecasting",
    desc: "Project upcoming expenses and savings directly from your history.",
  },
];

export default function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <div className="auth-split">
      <section className="auth-hero">
        <motion.div
          className="auth-hero-inner"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
        >
          <div className="brand" style={{ padding: 0, marginBottom: "2.25rem" }}>
            <div className="brand-mark">
              <Wallet size={18} />
            </div>
            <h2>FinSight</h2>
          </div>

          <h1 className="auth-headline">
            Clarity over every dollar, <span className="gradient-text">without the spreadsheets.</span>
          </h1>
          <p className="auth-lead">
            Your personal finance command center for budgeting, live analytics, and automated monthly forecasts.
          </p>

          <div className="auth-features">
            {highlights.map((item, i) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.title}
                  className="auth-feature-item"
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1 + i * 0.08 }}
                >
                  <div className="auth-feature-icon">
                    <Icon size={18} />
                  </div>
                  <div>
                    <strong>{item.title}</strong>
                    <p className="meta">{item.desc}</p>
                  </div>
                </motion.div>
              );
            })}
          </div>

          <div className="auth-preview-card">
            <div>
              <span className="meta">Sample Monthly Snapshot</span>
              <strong className="tabular" style={{ display: "block", fontSize: "1.35rem", marginTop: "0.2rem" }}>
                $4,820.00
              </strong>
            </div>
            <span className="preview-pill income">+34% Savings Rate</span>
          </div>
        </motion.div>
      </section>

      <section className="auth-form-side">
        <motion.div
          className="auth-card"
          initial={{ opacity: 0, scale: 0.97, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <h2>{title}</h2>
          <p className="subtitle" style={{ marginBottom: "1.5rem" }}>{subtitle}</p>
          {children}
          {footer && <div className="auth-footer">{footer}</div>}
        </motion.div>
      </section>
    </div>
  );
}