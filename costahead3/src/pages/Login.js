import React, { useState } from 'react';
import { supabase } from '../services/supabase';

export default function Login() {
  const [isRegister, setIsRegister] = useState(false);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  async function handleSubmit() {
    setLoading(true);
    setError('');
    setSuccess('');

    if (isRegister) {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { first_name: firstName, last_name: lastName } }
      });

      if (error) { setError(error.message); setLoading(false); return; }

      if (data.user) {
        await supabase.from('profiles').insert({
          id: data.user.id,
          first_name: firstName,
          last_name: lastName,
        });
        setSuccess('Account created! Please check your email to confirm.');
      }
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) { setError(error.message); }
    }
    setLoading(false);
  }

  return (
    <div style={s.page}>
      <div style={s.card}>
        <div style={s.logo}>🌍 CostAhead</div>
        <div style={s.tagline}>Plan Better, Live Smarter</div>

        <h2 style={s.title}>{isRegister ? 'Create Account' : 'Welcome Back'}</h2>
        <p style={s.subtitle}>{isRegister ? 'Sign up to track your budget' : 'Sign in to your account'}</p>

        {isRegister && (
          <div style={s.row}>
            <div style={s.field}>
              <label style={s.label}>First Name</label>
              <input style={s.input} placeholder="John" value={firstName} onChange={e => setFirstName(e.target.value)} />
            </div>
            <div style={s.field}>
              <label style={s.label}>Last Name</label>
              <input style={s.input} placeholder="Doe" value={lastName} onChange={e => setLastName(e.target.value)} />
            </div>
          </div>
        )}

        <div style={s.field}>
          <label style={s.label}>Email</label>
          <input style={s.input} type="email" placeholder="your@email.com" value={email} onChange={e => setEmail(e.target.value)} />
        </div>

        <div style={s.field}>
          <label style={s.label}>Password</label>
          <input style={s.input} type="password" placeholder="••••••••" value={password} onChange={e => setPassword(e.target.value)} />
        </div>

        {error && <p style={s.error}>⚠️ {error}</p>}
        {success && <p style={s.success}>✅ {success}</p>}

        <button style={s.btn} onClick={handleSubmit} disabled={loading}>
          {loading ? 'Loading...' : isRegister ? 'Create Account' : 'Sign In'}
        </button>

        <p style={s.toggle}>
          {isRegister ? 'Already have an account? ' : "Don't have an account? "}
          <span style={s.link} onClick={() => { setIsRegister(!isRegister); setError(''); setSuccess(''); }}>
            {isRegister ? 'Sign In' : 'Sign Up'}
          </span>
        </p>

        <button style={s.backBtn} onClick={() => window.location.href = '/'}>
          ← Back to Home
        </button>
      </div>
    </div>
  );
}

const s = {
  page: { minHeight: '100vh', background: 'linear-gradient(135deg, #f0f4ff, #e8f0fe)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: "'Segoe UI', sans-serif" },
  card: { background: '#fff', borderRadius: 20, padding: '40px 36px', width: 420, boxShadow: '0 8px 32px rgba(59,91,219,0.12)' },
  logo: { fontWeight: 900, fontSize: 24, color: '#1a1a2e', marginBottom: 4 },
  tagline: { color: '#aaa', fontSize: 12, marginBottom: 28 },
  title: { fontWeight: 800, fontSize: 24, color: '#1a1a2e', margin: '0 0 6px' },
  subtitle: { color: '#888', fontSize: 14, marginBottom: 24 },
  row: { display: 'flex', gap: 12, marginBottom: 4 },
  field: { display: 'flex', flexDirection: 'column', flex: 1, marginBottom: 16 },
  label: { fontSize: 12, fontWeight: 600, color: '#666', marginBottom: 6 },
  input: { padding: '11px 14px', borderRadius: 10, border: '1.5px solid #e0e7ff', fontSize: 14, background: '#f8faff', outline: 'none' },
  error: { color: '#e03131', fontSize: 13, marginBottom: 12 },
  success: { color: '#2f9e44', fontSize: 13, marginBottom: 12 },
  btn: { width: '100%', background: 'linear-gradient(135deg, #1e3a8a, #3b5bdb)', color: '#fff', border: 'none', borderRadius: 10, padding: '13px', fontWeight: 700, fontSize: 15, cursor: 'pointer', marginBottom: 16 },
  toggle: { textAlign: 'center', fontSize: 13, color: '#888', marginBottom: 12 },
  link: { color: '#3b5bdb', fontWeight: 700, cursor: 'pointer' },
  backBtn: { width: '100%', background: '#f8faff', color: '#3b5bdb', border: '1.5px solid #e0e7ff', borderRadius: 10, padding: '11px', fontWeight: 600, fontSize: 14, cursor: 'pointer' },
};