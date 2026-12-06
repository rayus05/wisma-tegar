import { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import API from '../api/axios';
import {
  BedDouble,
  Phone,
  LogOut,
  KeyRound,
  ChevronRight,
  X,
  Eye,
  EyeOff,
} from 'lucide-react';
import './TenantProfile.css';

export default function TenantProfile() {
  const { user, logout } = useContext(AuthContext);
  const [lease, setLease] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  // State Modal Ubah Kata Sandi
  const [isPwdModalOpen, setIsPwdModalOpen] = useState(false);
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showOld, setShowOld] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [pwdError, setPwdError] = useState('');
  const [pwdSuccess, setPwdSuccess] = useState('');
  const [submittingPwd, setSubmittingPwd] = useState(false);

  useEffect(() => {
    const fetchLease = async () => {
      try {
        const res = await API.get('/leases/my');
        setLease(res.data);
      } catch (err) {
        console.error('Gagal memuat data kamar:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchLease();
  }, []);

  const handleOpenPwdModal = () => {
    setOldPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setPwdError('');
    setPwdSuccess('');
    setShowOld(false);
    setShowNew(false);
    setIsPwdModalOpen(true);
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPwdError('');
    setPwdSuccess('');

    if (newPassword.length < 6) {
      setPwdError('Kata sandi baru minimal 6 karakter.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setPwdError('Konfirmasi kata sandi baru tidak cocok.');
      return;
    }

    if (oldPassword === newPassword) {
      setPwdError('Kata sandi baru tidak boleh sama dengan kata sandi lama.');
      return;
    }

    setSubmittingPwd(true);
    try {
      const res = await API.put('/auth/change-password', {
        old_password: oldPassword,
        new_password: newPassword,
      });
      setPwdSuccess(res.data.message || 'Kata sandi berhasil diperbarui.');
      setOldPassword('');
      setNewPassword('');
      setConfirmPassword('');

      setTimeout(() => {
        setIsPwdModalOpen(false);
      }, 1500);
    } catch (err) {
      setPwdError(err.response?.data?.message || 'Gagal memperbarui kata sandi.');
    } finally {
      setSubmittingPwd(false);
    }
  };

  const handleLogout = () => {
    if (!confirm('Keluar dari aplikasi Wisma Tegar?')) return;
    logout();
    navigate('/login');
  };

  return (
    <div className="profile-container">
      {/* Kartu Identitas Penghuni */}
      <div className="profile-card">
        <div className="profile-avatar">
          {user?.name?.charAt(0).toUpperCase() || 'P'}
        </div>
        <div>
          <h2 className="text-base font-bold text-gray-900">{user?.name}</h2>
          <p className="text-xs text-gray-500 flex items-center gap-1 mt-1">
            <Phone size={12} /> {user?.phone}
          </p>
        </div>
      </div>

      {/* Informasi Kamar Aktif */}
      <div className="room-detail-card">
        <h3 className="room-detail-title">
          <BedDouble size={14} className="text-blue-600" />
          <span>Informasi Hunian Aktif</span>
        </h3>

        {loading ? (
          <p className="text-xs text-gray-400 py-2">Memuat detail kamar...</p>
        ) : !lease ? (
          <p className="text-xs text-gray-500 py-2">
            Belum ada kamar aktif yang terhubung ke akun Anda.
          </p>
        ) : (
          <div>
            <div className="detail-row">
              <span className="text-gray-500">Nomor Kamar</span>
              <span className="font-bold text-gray-900">Kamar {lease.room_number}</span>
            </div>
            <div className="detail-row">
              <span className="text-gray-500">Tipe Kamar</span>
              <span className="font-semibold text-gray-800">{lease.room_type}</span>
            </div>
            <div className="detail-row">
              <span className="text-gray-500">Tarif Bulanan</span>
              <span className="font-semibold text-gray-800">
                Rp {Number(lease.price).toLocaleString('id-ID')}
              </span>
            </div>
            <div className="detail-row">
              <span className="text-gray-500">Tanggal Masuk</span>
              <span className="font-semibold text-gray-800">
                {new Date(lease.start_date).toLocaleDateString('id-ID', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                })}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Tombol Ubah Kata Sandi */}
      <button
        type="button"
        onClick={handleOpenPwdModal}
        className="btn-security-action"
      >
        <span className="flex items-center gap-2.5">
          <span className="p-2 bg-blue-50 text-blue-600 rounded-xl">
            <KeyRound size={16} />
          </span>
          <span>Ubah Kata Sandi</span>
        </span>
        <ChevronRight size={16} className="text-gray-400" />
      </button>

      {/* Tombol Keluar */}
      <button type="button" onClick={handleLogout} className="btn-logout-full">
        <LogOut size={15} />
        <span>Keluar dari Akun</span>
      </button>

      {/* Bottom Sheet Modal Ubah Kata Sandi */}
      {isPwdModalOpen && (
        <div className="sheet-overlay" onClick={() => setIsPwdModalOpen(false)}>
          <div className="sheet-card" onClick={(e) => e.stopPropagation()}>
            <div className="sheet-header">
              <div>
                <h3 className="text-base font-bold text-gray-900">Ubah Kata Sandi</h3>
                <p className="text-xs text-gray-500">Perbarui kata sandi akun Anda</p>
              </div>
              <button
                type="button"
                onClick={() => setIsPwdModalOpen(false)}
                className="text-gray-400 hover:text-gray-600 p-1"
              >
                <X size={20} />
              </button>
            </div>

            {pwdError && <div className="alert-pwd-error">{pwdError}</div>}
            {pwdSuccess && <div className="alert-pwd-success">{pwdSuccess}</div>}

            <form onSubmit={handlePasswordSubmit} className="space-y-3.5">
              <div className="pwd-field-group">
                <label className="pwd-field-label">Kata Sandi Lama</label>
                <div className="pwd-input-wrapper">
                  <input
                    type={showOld ? 'text' : 'password'}
                    className="pwd-field-input"
                    placeholder="Masukkan kata sandi saat ini"
                    value={oldPassword}
                    onChange={(e) => setOldPassword(e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowOld(!showOld)}
                    className="pwd-toggle-btn"
                  >
                    {showOld ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <div className="pwd-field-group">
                <label className="pwd-field-label">Kata Sandi Baru</label>
                <div className="pwd-input-wrapper">
                  <input
                    type={showNew ? 'text' : 'password'}
                    className="pwd-field-input"
                    placeholder="Minimal 6 karakter"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowNew(!showNew)}
                    className="pwd-toggle-btn"
                  >
                    {showNew ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <div className="pwd-field-group">
                <label className="pwd-field-label">Konfirmasi Kata Sandi Baru</label>
                <input
                  type={showNew ? 'text' : 'password'}
                  className="pwd-field-input"
                  placeholder="Ulangi kata sandi baru"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                />
              </div>

              <button
                type="submit"
                disabled={submittingPwd}
                className="btn-save-pwd"
              >
                {submittingPwd ? 'Menyimpan...' : 'Simpan Kata Sandi Baru'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}