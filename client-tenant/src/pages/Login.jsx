import { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import './Login.css';

export default function Login() {
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {
      const user = await login(phone, password);
      if (user.role === 'tenant') {
        navigate('/home');
      } else {
        setError('Akun ini bukan akun penghuni kos.');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Nomor HP atau kata sandi salah.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="tenant-login-wrapper">
      <div className="tenant-login-box">
        <div className="brand-badge">WT</div>
        <h1 className="tenant-login-title">Wisma Tegar</h1>
        <p className="tenant-login-subtitle">Portal Layanan & Tagihan Penghuni</p>

        {error && <div className="alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <label className="input-label">Nomor WhatsApp / HP</label>
            <input
              type="tel"
              className="input-field"
              placeholder="Contoh: 081234567890"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
            />
          </div>

          <div className="input-group">
            <label className="input-label">Kata Sandi</label>
            <input
              type="password"
              className="input-field"
              placeholder="Masukkan kata sandi"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="btn-login-tenant" disabled={isSubmitting}>
            {isSubmitting ? 'Memproses...' : 'Masuk Aplikasi'}
          </button>
        </form>
      </div>
    </div>
  );
}