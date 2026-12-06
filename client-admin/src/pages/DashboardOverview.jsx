import { useState, useEffect } from 'react';
import API from '../api/axios';
import { BedDouble, Wallet, CreditCard, AlertCircle } from 'lucide-react';
import './DashboardOverview.css';

export default function DashboardOverview() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await API.get('/stats');
        setStats(res.data);
      } catch (err) {
        console.error('Gagal memuat statistik:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) {
    return <div className="text-center py-10 text-gray-500">Memuat statistik dashboard...</div>;
  }

  const occupancyRate = stats?.rooms.total > 0 
    ? Math.round((stats.rooms.occupied / stats.rooms.total) * 100) 
    : 0;

  return (
    <div className="overview-container">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Ringkasan Operasional</h1>
        <p className="text-sm text-gray-500">Pantau performa dan layanan Wisma Tegar hari ini.</p>
      </div>

      <div className="stats-grid">
        {/* Kartu Okupansi Kamar */}
        <div className="stat-card">
          <div>
            <p className="stat-label">Okupansi Kamar</p>
            <p className="stat-value">{stats?.rooms.occupied} / {stats?.rooms.total}</p>
            <p className="stat-subtext">{occupancyRate}% Terisi ({stats?.rooms.vacant} Kosong)</p>
          </div>
          <div className="stat-icon-wrapper bg-blue-50 text-blue-600">
            <BedDouble size={24} />
          </div>
        </div>

        {/* Kartu Pendapatan Bulan Ini */}
        <div className="stat-card">
          <div>
            <p className="stat-label">Pendapatan (Bulan Ini)</p>
            <p className="stat-value">Rp {stats?.monthly_revenue.toLocaleString('id-ID')}</p>
            <p className="stat-subtext">Pembayaran terverifikasi</p>
          </div>
          <div className="stat-icon-wrapper bg-emerald-50 text-emerald-600">
            <Wallet size={24} />
          </div>
        </div>

        {/* Kartu Pembayaran Pending */}
        <div className="stat-card">
          <div>
            <p className="stat-label">Verifikasi Bayar</p>
            <p className="stat-value">{stats?.pending_payments}</p>
            <p className="stat-subtext">Menunggu konfirmasi</p>
          </div>
          <div className="stat-icon-wrapper bg-amber-50 text-amber-600">
            <CreditCard size={24} />
          </div>
        </div>

        {/* Kartu Tiket Aduan */}
        <div className="stat-card">
          <div>
            <p className="stat-label">Pengaduan Pending</p>
            <p className="stat-value">{stats?.pending_complaints}</p>
            <p className="stat-subtext">Perlu ditindaklanjuti</p>
          </div>
          <div className="stat-icon-wrapper bg-red-50 text-red-600">
            <AlertCircle size={24} />
          </div>
        </div>
      </div>

      {/* Rincian Status Kamar & Tindakan Cepat */}
      <div className="quick-section">
        <div className="quick-card">
          <div className="quick-card-header">
            <h3 className="quick-card-title">Status Kamar Saat Ini</h3>
          </div>
          <div className="space-y-4">
            <div className="flex justify-between items-center text-sm">
              <span className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-emerald-500"></span> Kamar Kosong
              </span>
              <span className="font-bold text-gray-700">{stats?.rooms.vacant} Kamar</span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-blue-500"></span> Kamar Terisi
              </span>
              <span className="font-bold text-gray-700">{stats?.rooms.occupied} Kamar</span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-amber-500"></span> Dalam Perbaikan
              </span>
              <span className="font-bold text-gray-700">{stats?.rooms.maintenance} Kamar</span>
            </div>
          </div>
        </div>

        <div className="quick-card">
          <div className="quick-card-header">
            <h3 className="quick-card-title">Aksi Cepat</h3>
          </div>
          <p className="text-sm text-gray-600 mb-4">
            Pengelolaan operasional harian kos dapat diakses secara langsung melalui menu berikut:
          </p>
          <div className="grid grid-cols-2 gap-3">
            <a href="/leases" className="p-3 bg-gray-50 hover:bg-gray-100 rounded-lg text-xs font-semibold text-gray-700 border border-gray-200 text-center">
              + Assign Penghuni
            </a>
            <a href="/payments" className="p-3 bg-gray-50 hover:bg-gray-100 rounded-lg text-xs font-semibold text-gray-700 border border-gray-200 text-center">
              Cek Pembayaran
            </a>
            <a href="/rooms" className="p-3 bg-gray-50 hover:bg-gray-100 rounded-lg text-xs font-semibold text-gray-700 border border-gray-200 text-center">
              Kelola Kamar
            </a>
            <a href="/complaints" className="p-3 bg-gray-50 hover:bg-gray-100 rounded-lg text-xs font-semibold text-gray-700 border border-gray-200 text-center">
              Respon Aduan
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}