import React, { useState, useEffect } from 'react';
import { supabase } from '../services/supabase';

const CATEGORIES = ['Food', 'Transport', 'Housing', 'Utilities', 'Shopping', 'Entertainment', 'Others'];
const CATEGORY_ICONS = {
  Food: '🍽️', Transport: '🚌', Housing: '🏠',
  Utilities: '📡', Shopping: '🛍️', Entertainment: '🎭', Others: '💰',
};
const CATEGORY_COLORS = {
  Food: '#5CB85C', Transport: '#F5A623', Housing: '#4A90D9',
  Utilities: '#9B59B6', Shopping: '#E74C3C', Entertainment: '#F39C12', Others: '#95A5A6',
};

export default function Dashboard({ user }) {
  const [profile, setProfile] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [budgets, setBudgets] = useState([]);
  const [page, setPage] = useState('dashboard');
  const [activity, setActivity] = useState('');
  const [category, setCategory] = useState('Food');
  const [amount, setAmount] = useState('');
  const [currency, setCurrency] = useState('IDR');
  const [loading, setLoading] = useState(false);
  const [budgetCategory, setBudgetCategory] = useState('Food');
  const [budgetAmount, setBudgetAmount] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchProfile();
    fetchTransactions();
    fetchBudgets();
  }, []);

  async function fetchProfile() {
    const { data } = await supabase.from('profiles').select('*').eq('id', user.id).single();
    setProfile(data);
  }

  async function fetchTransactions() {
    const { data } = await supabase
      .from('transactions')
      .select('*')
      .eq('user_id', user.id)
      .order('date', { ascending: false })
      .limit(10);
    setTransactions(data || []);
  }

  async function fetchBudgets() {
    const now = new Date();
    const { data } = await supabase
      .from('budgets')
      .select('*')
      .eq('user_id', user.id)
      .eq('month', now.getMonth() + 1)
      .eq('year', now.getFullYear());
    setBudgets(data || []);
  }

  async function addTransaction() {
    if (!activity || !amount) return;
    setLoading(true);
    await supabase.from('transactions').insert({
      user_id: user.id,
      activity,
      category,
      amount: parseFloat(amount),
      currency,
      date: new Date().toISOString(),
    });
    setActivity('');
    setAmount('');
    setSuccess('Transaction added!');
    setTimeout(() => setSuccess(''), 2000);
    fetchTransactions();
    setLoading(false);
  }

  async function addBudget() {
    if (!budgetAmount) return;
    setLoading(true);
    const now = new Date();
    await supabase.from('budgets').upsert({
      user_id: user.id,
      category: budgetCategory,
      amount: parseFloat(budgetAmount),
      currency,
      month: now.getMonth() + 1,
      year: now.getFullYear(),
    });
    setBudgetAmount('');
    setSuccess('Budget set!');
    setTimeout(() => setSuccess(''), 2000);
    fetchBudgets();
    setLoading(false);
  }

  async function handleLogout() {
    await supabase.auth.signOut();
  }

  // Stats
  const totalSpent = transactions.reduce((sum, t) => sum + parseFloat(t.amount || 0), 0);
  const totalBudget = budgets.reduce((sum, b) => sum + parseFloat(b.amount || 0), 0);
  const remaining = totalBudget - totalSpent;
  const spentPct = totalBudget > 0 ? Math.round((totalSpent / totalBudget) * 100) : 0;

  const spentByCategory = CATEGORIES.map(cat => ({
    cat,
    amount: transactions.filter(t => t.category === cat).reduce((sum, t) => sum + parseFloat(t.amount || 0), 0),
  })).filter(c => c.amount > 0);

  const fmt = (val) => `Rp${Math.round(val).toLocaleString('id-ID')}`;

  const firstName = profile?.first_name || user?.email?.split('@')[0] || 'User';

  return (
    <div style={s.page}>
      {/* SIDEBAR */}
      <aside style={s.sidebar}>
        <div style={s.sidebarLogo}>🌍 CostAhead</div>
        <nav style={s.nav}>
          {[
            { id: 'dashboard', label: 'Dashboard', icon: '📊' },
            { id: 'transactions', label: 'Transactions', icon: '📋' },
            { id: 'addExpense', label: 'Add Expense', icon: '➕' },
            { id: 'budget', label: 'Set Budget', icon: '💰' },
          ].map(item => (
            <div key={item.id} style={{ ...s.navItem, ...(page === item.id ? s.navActive : {}) }}
              onClick={() => setPage(item.id)}>
              <span>{item.icon}</span>
              <span>{item.label}</span>
            </div>
          ))}
        </nav>
        <div style={s.sidebarUser}>
          <div style={s.avatar}>👤</div>
          <div>
            <div style={s.userName}>{firstName}</div>
            <div style={s.userEmail}>{user?.email}</div>
          </div>
          <button style={s.logoutBtn} onClick={handleLogout}>↪</button>
        </div>
      </aside>

      {/* MAIN */}
      <main style={s.main}>
        {/* DASHBOARD PAGE */}
        {page === 'dashboard' && (
          <>
            <div style={s.topBar}>
              <div>
                <h1 style={s.pageTitle}>Welcome back, {firstName}! 👋</h1>
                <p style={s.pageSubtitle}>Track your daily budget effortlessly</p>
              </div>
            </div>

            {/* STATS CARDS */}
            <div style={s.statsGrid}>
              <div style={s.statCard}>
                <div style={s.statIcon}>💼</div>
                <div style={s.statLabel}>Total Budget</div>
                <div style={s.statValue}>{fmt(totalBudget)}</div>
                <div style={s.statBadge}>This Month</div>
              </div>
              <div style={s.statCard}>
                <div style={s.statIcon}>💸</div>
                <div style={s.statLabel}>Total Spent</div>
                <div style={s.statValue}>{fmt(totalSpent)}</div>
                <div style={{ ...s.statBadge, background: spentPct > 80 ? '#fff0f0' : '#f0fff4', color: spentPct > 80 ? '#e03131' : '#2f9e44' }}>
                  {spentPct}% of budget used
                </div>
              </div>
              <div style={s.statCard}>
                <div style={s.statIcon}>💵</div>
                <div style={s.statLabel}>Remaining</div>
                <div style={{ ...s.statValue, color: remaining < 0 ? '#e03131' : '#2f9e44' }}>{fmt(remaining)}</div>
                <div style={{ ...s.statBadge, background: remaining < 0 ? '#fff0f0' : '#f0fff4', color: remaining < 0 ? '#e03131' : '#2f9e44' }}>
                  {remaining < 0 ? '⚠️ Over budget!' : '✅ On track'}
                </div>
              </div>
              <div style={s.statCard}>
                <div style={s.statIcon}>📊</div>
                <div style={s.statLabel}>Transactions</div>
                <div style={s.statValue}>{transactions.length}</div>
                <div style={s.statBadge}>This month</div>
              </div>
            </div>

            {/* BOTTOM GRID */}
            <div style={s.bottomGrid}>
              {/* RECENT TRANSACTIONS */}
              <div style={s.tableCard}>
                <div style={s.cardTitle}>Recent Transactions</div>
                <table style={s.table}>
                  <thead>
                    <tr>
                      {['Date', 'Activity', 'Category', 'Amount'].map(h => (
                        <th key={h} style={s.th}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {transactions.length === 0 ? (
                      <tr><td colSpan={4} style={{ textAlign: 'center', padding: 20, color: '#aaa' }}>No transactions yet</td></tr>
                    ) : transactions.slice(0, 5).map(t => (
                      <tr key={t.id}>
                        <td style={s.td}>{new Date(t.date).toLocaleDateString('id-ID')}</td>
                        <td style={s.td}>{t.activity}</td>
                        <td style={s.td}>{CATEGORY_ICONS[t.category]} {t.category}</td>
                        <td style={{ ...s.td, color: '#e03131', fontWeight: 700 }}>-{fmt(t.amount)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* CATEGORY BREAKDOWN */}
              <div style={s.pieCard}>
                <div style={s.cardTitle}>Spending by Category</div>
                {spentByCategory.length === 0 ? (
                  <div style={{ textAlign: 'center', color: '#aaa', padding: 20 }}>No data yet</div>
                ) : spentByCategory.map(({ cat, amount }) => {
                  const pct = totalSpent > 0 ? Math.round((amount / totalSpent) * 100) : 0;
                  return (
                    <div key={cat} style={s.catRow}>
                      <div style={s.catLeft}>
                        <div style={{ ...s.catDot, background: CATEGORY_COLORS[cat] }} />
                        <span style={s.catName}>{cat}</span>
                      </div>
                      <div style={s.barWrap}>
                        <div style={{ ...s.bar, width: `${pct}%`, background: CATEGORY_COLORS[cat] }} />
                      </div>
                      <div style={s.catRight}>
                        <span style={s.catPct}>{pct}%</span>
                        <span style={s.catAmt}>{fmt(amount)}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </>
        )}

        {/* TRANSACTIONS PAGE */}
        {page === 'transactions' && (
          <div style={s.tableCard}>
            <div style={s.cardTitle}>All Transactions</div>
            <table style={s.table}>
              <thead>
                <tr>
                  {['Date', 'Activity', 'Category', 'Amount'].map(h => (
                    <th key={h} style={s.th}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {transactions.length === 0 ? (
                  <tr><td colSpan={4} style={{ textAlign: 'center', padding: 20, color: '#aaa' }}>No transactions yet</td></tr>
                ) : transactions.map(t => (
                  <tr key={t.id}>
                    <td style={s.td}>{new Date(t.date).toLocaleDateString('id-ID')}</td>
                    <td style={s.td}>{t.activity}</td>
                    <td style={s.td}>{CATEGORY_ICONS[t.category]} {t.category}</td>
                    <td style={{ ...s.td, color: '#e03131', fontWeight: 700 }}>-{fmt(t.amount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* ADD EXPENSE PAGE */}
        {page === 'addExpense' && (
          <div style={s.formCard}>
            <div style={s.cardTitle}>➕ Add Expense</div>
            {success && <p style={s.successMsg}>✅ {success}</p>}
            <div style={s.formGrid}>
              <div style={s.field}>
                <label style={s.label}>Activity</label>
                <input style={s.input} placeholder="e.g. Lunch at cafeteria" value={activity} onChange={e => setActivity(e.target.value)} />
              </div>
              <div style={s.field}>
                <label style={s.label}>Category</label>
                <select style={s.input} value={category} onChange={e => setCategory(e.target.value)}>
                  {CATEGORIES.map(c => <option key={c} value={c}>{CATEGORY_ICONS[c]} {c}</option>)}
                </select>
              </div>
              <div style={s.field}>
                <label style={s.label}>Amount (IDR)</label>
                <input style={s.input} type="number" placeholder="e.g. 25000" value={amount} onChange={e => setAmount(e.target.value)} />
              </div>
            </div>
            <button style={s.submitBtn} onClick={addTransaction} disabled={loading}>
              {loading ? 'Saving...' : '➕ Add Expense'}
            </button>
          </div>
        )}

        {/* SET BUDGET PAGE */}
        {page === 'budget' && (
          <div style={s.formCard}>
            <div style={s.cardTitle}>💰 Set Monthly Budget</div>
            {success && <p style={s.successMsg}>✅ {success}</p>}
            <div style={s.formGrid}>
              <div style={s.field}>
                <label style={s.label}>Category</label>
                <select style={s.input} value={budgetCategory} onChange={e => setBudgetCategory(e.target.value)}>
                  {CATEGORIES.map(c => <option key={c} value={c}>{CATEGORY_ICONS[c]} {c}</option>)}
                </select>
              </div>
              <div style={s.field}>
                <label style={s.label}>Budget Amount (IDR)</label>
                <input style={s.input} type="number" placeholder="e.g. 500000" value={budgetAmount} onChange={e => setBudgetAmount(e.target.value)} />
              </div>
            </div>
            <button style={s.submitBtn} onClick={addBudget} disabled={loading}>
              {loading ? 'Saving...' : '💾 Save Budget'}
            </button>

            {/* CURRENT BUDGETS */}
            <div style={{ marginTop: 24 }}>
              <div style={s.cardTitle}>Current Budgets This Month</div>
              {budgets.length === 0 ? (
                <p style={{ color: '#aaa' }}>No budgets set yet</p>
              ) : budgets.map(b => (
                <div key={b.id} style={s.budgetRow}>
                  <span>{CATEGORY_ICONS[b.category]} {b.category}</span>
                  <span style={s.budgetAmt}>{fmt(b.amount)}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

const s = {
  page: { display: 'flex', minHeight: '100vh', fontFamily: "'Segoe UI', sans-serif", background: '#f0f4ff' },
  sidebar: { width: 220, background: '#fff', boxShadow: '2px 0 8px rgba(0,0,0,0.06)', display: 'flex', flexDirection: 'column', padding: '24px 0' },
  sidebarLogo: { fontWeight: 900, fontSize: 18, color: '#1a1a2e', padding: '0 20px 24px' },
  nav: { flex: 1 },
  navItem: { display: 'flex', alignItems: 'center', gap: 10, padding: '12px 20px', cursor: 'pointer', color: '#555', fontSize: 14, fontWeight: 500 },
  navActive: { background: '#f0f4ff', color: '#3b5bdb', fontWeight: 700, borderRight: '3px solid #3b5bdb' },
  sidebarUser: { display: 'flex', alignItems: 'center', gap: 10, padding: '16px 20px', borderTop: '1px solid #f0f0f0' },
  avatar: { fontSize: 28, background: '#e8f0fe', borderRadius: '50%', width: 36, height: 36, display: 'flex', alignItems: 'center', justifyContent: 'center' },
  userName: { fontWeight: 700, fontSize: 13, color: '#1a1a2e' },
  userEmail: { fontSize: 11, color: '#aaa' },
  logoutBtn: { marginLeft: 'auto', background: 'none', border: 'none', cursor: 'pointer', fontSize: 18, color: '#aaa' },
  main: { flex: 1, padding: '28px 32px', overflowY: 'auto' },
  topBar: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
  pageTitle: { fontSize: 26, fontWeight: 900, color: '#1a1a2e', margin: 0 },
  pageSubtitle: { color: '#aaa', fontSize: 13, margin: '4px 0 0' },
  statsGrid: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 24 },
  statCard: { background: '#fff', borderRadius: 16, padding: '20px 18px', boxShadow: '0 2px 10px rgba(0,0,0,0.05)' },
  statIcon: { fontSize: 24, marginBottom: 8 },
  statLabel: { fontSize: 13, color: '#888', marginBottom: 6 },
  statValue: { fontSize: 22, fontWeight: 900, color: '#1a1a2e', marginBottom: 8 },
  statBadge: { display: 'inline-block', background: '#f0f4ff', color: '#3b5bdb', borderRadius: 20, padding: '4px 10px', fontSize: 11, fontWeight: 600 },
  bottomGrid: { display: 'grid', gridTemplateColumns: '1fr 340px', gap: 16 },
  tableCard: { background: '#fff', borderRadius: 16, padding: '20px 24px', boxShadow: '0 2px 10px rgba(0,0,0,0.05)' },
  cardTitle: { fontWeight: 800, fontSize: 16, color: '#1a1a2e', marginBottom: 16 },
  table: { width: '100%', borderCollapse: 'collapse' },
  th: { textAlign: 'left', fontSize: 12, color: '#aaa', fontWeight: 600, padding: '8px 12px', background: '#f8faff', textTransform: 'uppercase' },
  td: { padding: '12px 12px', fontSize: 13, color: '#333', borderBottom: '1px solid #f0f0f0' },
  pieCard: { background: '#fff', borderRadius: 16, padding: '20px 24px', boxShadow: '0 2px 10px rgba(0,0,0,0.05)' },
  catRow: { display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 },
  catLeft: { display: 'flex', alignItems: 'center', gap: 8, width: 110 },
  catDot: { width: 10, height: 10, borderRadius: '50%' },
  catName: { fontSize: 13, color: '#333' },
  barWrap: { flex: 1, height: 8, background: '#f0f0f0', borderRadius: 4, overflow: 'hidden' },
  bar: { height: '100%', borderRadius: 4 },
  catRight: { display: 'flex', gap: 8, alignItems: 'center', width: 120, justifyContent: 'flex-end' },
  catPct: { fontSize: 12, color: '#aaa' },
  catAmt: { fontSize: 13, fontWeight: 700, color: '#1a1a2e' },
  formCard: { background: '#fff', borderRadius: 16, padding: '28px 32px', boxShadow: '0 2px 10px rgba(0,0,0,0.05)', maxWidth: 600 },
  formGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 20 },
  field: { display: 'flex', flexDirection: 'column' },
  label: { fontSize: 12, fontWeight: 600, color: '#666', marginBottom: 6 },
  input: { padding: '10px 12px', borderRadius: 10, border: '1.5px solid #e0e7ff', fontSize: 14, background: '#f8faff', outline: 'none' },
  submitBtn: { background: 'linear-gradient(135deg, #1e3a8a, #3b5bdb)', color: '#fff', border: 'none', borderRadius: 10, padding: '12px 24px', fontWeight: 700, fontSize: 14, cursor: 'pointer' },
  successMsg: { color: '#2f9e44', fontWeight: 600, marginBottom: 16 },
  budgetRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderBottom: '1px solid #f0f0f0', fontSize: 14 },
  budgetAmt: { fontWeight: 700, color: '#3b5bdb' },
};