
-- ==========================================
-- FinSight: Initial Database Schema
-- ==========================================

-- Enable UUID generation
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. Users
CREATE TABLE users (
                       id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                       full_name VARCHAR(100) NOT NULL,
                       email VARCHAR(150) UNIQUE NOT NULL,
                       password_hash TEXT NOT NULL,
                       created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Categories
CREATE TABLE categories (
                            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                            user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                            name VARCHAR(100) NOT NULL,
                            type VARCHAR(10) NOT NULL
                                CHECK (type IN ('INCOME', 'EXPENSE')),
                            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. Transactions
CREATE TABLE transactions (
                              id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                              user_id UUID NOT NULL REFERENCES users(id),
                              category_id UUID REFERENCES categories(id),
                              amount NUMERIC(14,2) NOT NULL CHECK (amount > 0),
                              type VARCHAR(10) NOT NULL
                                  CHECK (type IN ('INCOME', 'EXPENSE')),
                              description TEXT,
                              transaction_date DATE NOT NULL,
                              created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 4. Budgets
CREATE TABLE budgets (
                         id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                         user_id UUID NOT NULL REFERENCES users(id),
                         category_id UUID REFERENCES categories(id),
                         amount NUMERIC(14,2) NOT NULL CHECK (amount > 0),
                         month INTEGER NOT NULL CHECK (month BETWEEN 1 AND 12),
    year INTEGER NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 5. Predictions
CREATE TABLE predictions (
                             id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                             user_id UUID NOT NULL REFERENCES users(id),
                             predicted_amount NUMERIC(14,2),
                             prediction_type VARCHAR(50),
                             prediction_date DATE NOT NULL,
                             created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 6. Alerts
CREATE TABLE alerts (
                        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                        user_id UUID NOT NULL REFERENCES users(id),
                        message TEXT NOT NULL,
                        alert_type VARCHAR(50),
                        is_read BOOLEAN DEFAULT FALSE,
                        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes
CREATE INDEX idx_transactions_user ON transactions(user_id);
CREATE INDEX idx_transactions_date ON transactions(transaction_date);
CREATE INDEX idx_budgets_user ON budgets(user_id);
CREATE INDEX idx_predictions_user ON predictions(user_id);
CREATE INDEX idx_alerts_user ON alerts(user_id);
