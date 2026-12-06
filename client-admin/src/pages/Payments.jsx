import { useState, useEffect, useMemo } from 'react';
import API from '../api/axios';
import {
  Check,
  X,
  ExternalLink,
  Eye,
  Plus,
  Download,
  Wallet,
  Clock,
  FileSpreadsheet,
  Filter,
} from 'lucide-react';
import './Payments.css';

export default function Payments() {
  const [payments, setPayments] = useState([]);
  const [activeLeases, setActiveLeases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(null);

  // State Filter Rekap & Laporan
  const [filterMonth, setFilterMonth] = useState(''); // kosong = semua periode
  const [filterStatus, setFilterStatus] = useState('all');

  // State Modal Buat Tagihan
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [formData, setFormData] = useState({
    lease_id: '',
    month_year: new Date().toISOString().slice(0, 7),
    amount: '',
  });

  const fetchData = async () => {
    try {
      const [paymentsRes, leasesRes] = await Promise.all([
        API.get('/payments'),
        API.get('/leases'),
      ]);
      setPayments(paymentsRes.data);
      const active = leasesRes.data.filter((l) => l.status === 'active');
      setActiveLeases(active);
    } catch (err) {
      alert('Gagal mengambil data pembayaran');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Filter data transaksi berdasarkan bulan & status
  const filteredPayments = useMemo(() => {
    return payments.filter((p) => {
      const matchMonth = filterMonth ? p.month_year === filterMonth : true;
      const matchStatus = filterStatus !== 'all' ? p.status === filterStatus : true;
      return matchMonth && matchStatus;
    });
  }, [payments, filterMonth, filterStatus]);

  // Kalkulasi Rekapitulasi Keuangan dari data terfilter
  const recap = useMemo(() => {
    let approvedTotal = 0;
    let approvedCount = 0;
    let pendingTotal = 0;
    let pendingCount = 0;

    filteredPayments.forEach((p) => {
      const nominal = Number(p.amount) || 0;
      if (p.status === 'approved') {
        approvedTotal += nominal;
        approvedCount += 1;
      } else if (p.status === 'pending') {
        pendingTotal += nominal;
        pendingCount += 1;
      }
    });

    return {
      approvedTotal,
      approvedCount,
      pendingTotal,
      pendingCount,
      totalTransactions: filteredPayments.length,
    };
  }, [filteredPayments]);

  const formatMonthLabel = (ym) => {
    if (!ym) return 'Semua Periode';
    const [year, month] = ym.split('-');
    const date = new Date(year, Number(month) - 1);
    return date.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
  };

  // Fungsi Ekspor ke File CSV
  const handleExportCSV = () => {
    if (filteredPayments.length === 0) return;

    const headers = [
      'No',
      'Nama Penghuni',
      'Nomor Kamar',
      'Periode Tagihan',
      'Nominal (Rp)',
      'Status Pembayaran',
      'Bukti Transfer',
    ];

    const translateStatus = (status) => {
      if (status === 'approved') return 'Lunas / Disetujui';
      if (status === 'rejected') return 'Ditolak';
      return 'Menunggu Pembayaran/Verifikasi';
    };

    const escapeCsv = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;

    const rows = filteredPayments.map((p, index) => [
      index + 1,
      escapeCsv(p.tenant_name || `Lease ID: ${p.lease_id}`),
      escapeCsv(`Kamar ${p.room_number || '-'}`),
      escapeCsv(p.month_year),
      Number(p.amount) || 0,
      escapeCsv(translateStatus(p.status)),
      escapeCsv(p.proof_url ? 'Ada Lampiran' : 'Belum Diunggah'),
    ]);

    // Baris Ringkasan di bagian bawah CSV
    rows.push([]);
    rows.push(['', '', '', escapeCsv('TOTAL PENDAPATAN LUNAS (RP)'), recap.approvedTotal, '', '']);
    rows.push(['', '', '', escapeCsv('TOTAL TAGIHAN TERTUNDA (RP)'), recap.pendingTotal, '', '']);

    const csvContent =
      '\uFEFF' +
      [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    const periodSlug = filterMonth || 'semua-periode';
    link.href = url;
    link.setAttribute('download', `Laporan_Keuangan_Wisma_Tegar_${periodSlug}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleOpenCreate = () => {
    const defaultLease = activeLeases[0];
    setFormData({
      lease_id: defaultLease?.id || '',
      month_year: new Date().toISOString().slice(0, 7),
      amount: defaultLease?.price || '',
    });
    setIsCreateOpen(true);
  };

  const handleLeaseSelect = (leaseId) => {
    const selected = activeLeases.find((l) => String(l.id) === String(leaseId));
    setFormData({
      ...formData,
      lease_id: leaseId,
      amount: selected?.price || formData.amount,
    });
  };

  const handleCreateBill = async (e) => {
    e.preventDefault();
    try {
      await API.post('/payments', formData);
      setIsCreateOpen(false);
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal menerbitkan tagihan');
    }
  };

  const handleVerify = async (id, status) => {
    const actionText = status === 'approved' ? 'menyetujui' : 'menolak';
    if (!confirm(`Apakah Anda yakin ingin ${actionText} pembayaran ini?`)) return;

    try {
      await API.put(`/payments/${id}/verify`, { status });
      fetchData();
    } catch (err) {
      alert('Gagal memperbarui status pembayaran');
    }
  };

  const getBadgeStyle = (status) => {
    if (status === 'approved') return 'badge-approved';
    if (status === 'rejected') return 'badge-rejected';
    return 'badge-pending';
  };

  return (
    <div>
      {/* Header Halaman */}
      <div className="page-header">
        <h1 className="page-title">Pembayaran & Laporan Keuangan</h1>
        <div className="header-actions">
          <button
            type="button"
            className="btn-export"
            onClick={handleExportCSV}
            disabled={filteredPayments.length === 0}
          >
            <Download size={17} />
            <span>Ekspor CSV</span>
          </button>
          <button
            type="button"
            className="btn-add"
            onClick={handleOpenCreate}
            disabled={activeLeases.length === 0}
          >
            <Plus size={18} />
            <span>Buat Tagihan</span>
          </button>
        </div>
      </div>

      {/* Kartu Ringkasan Rekapitulasi Keuangan */}
      <div className="recap-grid">
        <div className="recap-card">
          <div>
            <p className="recap-label">Pendapatan Terverifikasi</p>
            <p className="recap-value text-emerald-700">
              Rp {recap.approvedTotal.toLocaleString('id-ID')}
            </p>
            <p className="recap-sub">
              {recap.approvedCount} transaksi lunas • {formatMonthLabel(filterMonth)}
            </p>
          </div>
          <div className="recap-icon-approved">
            <Wallet size={22} />
          </div>
        </div>

        <div className="recap-card">
          <div>
            <p className="recap-label">Tagihan Tertunda (Pending)</p>
            <p className="recap-value text-amber-600">
              Rp {recap.pendingTotal.toLocaleString('id-ID')}
            </p>
            <p className="recap-sub">{recap.pendingCount} tagihan belum lunas</p>
          </div>
          <div className="recap-icon-pending">
            <Clock size={22} />
          </div>
        </div>

        <div className="recap-card">
          <div>
            <p className="recap-label">Total Catatan Tagihan</p>
            <p className="recap-value">{recap.totalTransactions} Tagihan</p>
            <p className="recap-sub">Siap diekspor ke spreadsheet</p>
          </div>
          <div className="recap-icon-count">
            <FileSpreadsheet size={22} />
          </div>
        </div>
      </div>

      {/* Bar Filter Periode & Status */}
      <div className="filter-bar">
        <div className="flex items-center gap-2 text-sm font-semibold text-gray-700">
          <Filter size={16} className="text-blue-600" />
          <span>Filter Laporan:</span>
        </div>

        <div className="filter-controls">
          <input
            type="month"
            className="filter-input"
            value={filterMonth}
            onChange={(e) => setFilterMonth(e.target.value)}
            title="Filter berdasarkan bulan tagihan"
          />

          <select
            className="filter-input"
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
          >
            <option value="all">Semua Status</option>
            <option value="approved">Lunas / Disetujui</option>
            <option value="pending">Menunggu Verifikasi</option>
            <option value="rejected">Ditolak</option>
          </select>

          {(filterMonth || filterStatus !== 'all') && (
            <button
              type="button"
              onClick={() => {
                setFilterMonth('');
                setFilterStatus('all');
              }}
              className="btn-reset-filter"
            >
              Reset Filter
            </button>
          )}
        </div>
      </div>

      {/* Tabel Data Pembayaran */}
      <div className="table-card">
        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>Penghuni</th>
                <th>Kamar</th>
                <th>Bulan/Tahun</th>
                <th>Jumlah (Rp)</th>
                <th>Bukti Transfer</th>
                <th>Status</th>
                <th className="text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="7" className="text-center py-6">Memuat data...</td></tr>
              ) : filteredPayments.length === 0 ? (
                <tr>
                  <td colSpan="7" className="text-center py-6 text-gray-500">
                    Tidak ada transaksi pada periode atau filter yang dipilih.
                  </td>
                </tr>
              ) : (
                filteredPayments.map((p) => (
                  <tr key={p.id}>
                    <td className="font-semibold text-gray-900">
                      {p.tenant_name || `Lease ID: ${p.lease_id}`}
                    </td>
                    <td>Kamar {p.room_number || '-'}</td>
                    <td>{p.month_year}</td>
                    <td className="font-medium text-gray-800">
                      Rp {Number(p.amount).toLocaleString('id-ID')}
                    </td>
                    <td>
                      {p.proof_url ? (
                        <button
                          onClick={() => setSelectedImage(p.proof_url)}
                          className="flex items-center gap-1 text-blue-600 hover:underline text-xs font-semibold"
                        >
                          <Eye size={14} /> Lihat Foto
                        </button>
                      ) : (
                        <span className="text-gray-400 text-xs">Belum diunggah</span>
                      )}
                    </td>
                    <td>
                      <span className={getBadgeStyle(p.status)}>
                        {p.status === 'approved'
                          ? 'Disetujui'
                          : p.status === 'rejected'
                          ? 'Ditolak'
                          : 'Menunggu'}
                      </span>
                    </td>
                    <td className="text-right space-x-1">
                      {p.status === 'pending' && p.proof_url && (
                        <>
                          <button
                            title="Setujui"
                            className="btn-approve"
                            onClick={() => handleVerify(p.id, 'approved')}
                          >
                            <Check size={16} />
                          </button>
                          <button
                            title="Tolak"
                            className="btn-reject"
                            onClick={() => handleVerify(p.id, 'rejected')}
                          >
                            <X size={16} />
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Buat Tagihan Baru */}
      {isCreateOpen && (
        <div className="modal-overlay">
          <div className="modal-card">
            <div className="modal-header">
              <h3 className="text-lg font-bold text-gray-800">Terbitkan Tagihan Sewa</h3>
              <button onClick={() => setIsCreateOpen(false)} className="text-gray-400 hover:text-gray-600">
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleCreateBill}>
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-1">
                    Penghuni & Kamar Aktif
                  </label>
                  <select
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={formData.lease_id}
                    onChange={(e) => handleLeaseSelect(e.target.value)}
                    required
                  >
                    {activeLeases.map((l) => (
                      <option key={l.id} value={l.id}>
                        Kamar {l.room_number} - {l.tenant_name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-1">Periode Bulan</label>
                  <input
                    type="month"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={formData.month_year}
                    onChange={(e) => setFormData({ ...formData, month_year: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-1">
                    Nominal Tagihan (Rp)
                  </label>
                  <input
                    type="number"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Contoh: 850000"
                    value={formData.amount}
                    onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                    required
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  onClick={() => setIsCreateOpen(false)}
                  className="px-4 py-2 border rounded-lg text-sm text-gray-600 hover:bg-gray-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700"
                >
                  Terbitkan Tagihan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Preview Bukti Transfer */}
      {selectedImage && (
        <div className="modal-overlay">
          <div className="modal-card">
            <div className="modal-header">
              <h3 className="text-lg font-bold text-gray-800">Bukti Transfer</h3>
              <button onClick={() => setSelectedImage(null)} className="text-gray-400 hover:text-gray-600">
                <X size={20} />
              </button>
            </div>
            <div className="flex justify-center p-2 bg-gray-50 rounded-lg">
              <img
                src={selectedImage}
                alt="Bukti Transfer"
                className="max-h-96 object-contain rounded-md"
              />
            </div>
            <div className="mt-4 flex justify-end">
              <a
                href={selectedImage}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700"
              >
                <ExternalLink size={14} /> Buka Tab Baru
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}