import { useState } from 'react';
import { Link } from 'react-router-dom';
import { setNewPassword, logout, MIN_PASSWORD_LENGTH } from '../../config/auth';
import './AdminPanel.css';

// Opened from the reset link in the email, which signs the user in for this one step
export default function ResetPassword() {
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [status, setStatus] = useState('form'); // 'form', 'saving', 'done'

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (password !== confirm) {
      setError('The two passwords do not match.');
      return;
    }
    setStatus('saving');
    try {
      await setNewPassword(password);
      await logout();
      setStatus('done');
    } catch (err) {
      setError(/session/i.test(err.message) ? 'This reset link has expired. Please request a new one.' : err.message);
      setStatus('form');
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px', background: 'var(--admin-bg)' }}>
      <div className="admin-card" style={{ width: '100%', maxWidth: '440px' }}>
        <h1 className="admin-card-title">Set a new password</h1>
        {status === 'done' ? (
          <p role="status">Your password has been changed. <Link to="/admin/login" style={{ color: 'var(--admin-gold)' }}>Sign in</Link></p>
        ) : (
          <form onSubmit={handleSubmit}>
            {error && <p role="alert" style={{ color: '#ef4444', marginBottom: '16px' }}>{error}</p>}
            <div className="admin-form-group">
              <label className="admin-label" htmlFor="new-password">New password (at least {MIN_PASSWORD_LENGTH} characters)</label>
              <input id="new-password" type="password" autoComplete="new-password" required minLength={MIN_PASSWORD_LENGTH} className="admin-input" value={password} onChange={(e) => setPassword(e.target.value)} />
            </div>
            <div className="admin-form-group">
              <label className="admin-label" htmlFor="confirm-password">Type it again</label>
              <input id="confirm-password" type="password" autoComplete="new-password" required className="admin-input" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
            </div>
            <button type="submit" disabled={status === 'saving'} className="admin-btn admin-btn-primary" style={{ width: '100%' }}>
              {status === 'saving' ? 'Saving...' : 'Save new password'}
            </button>
            <p style={{ marginTop: '16px' }}><Link to="/admin/login" style={{ color: 'var(--admin-gold)' }}>Back to login</Link></p>
          </form>
        )}
      </div>
    </div>
  );
}
