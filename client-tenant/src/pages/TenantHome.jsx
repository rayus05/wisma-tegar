import { useState, useEffect } from 'react';
import API from '../api/axios';
import { Copy, Check, Upload, Eye, X, Receipt, Building2 } from 'lucide-react';
import './TenantHome.css';

export default function TenantHome() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  // State Modal Upload & Preview
  const [selectedBill, setSelectedBill] = useState(null);
  const [previewProof, setPreviewProof] = useState('');
  const [uploading, setUploading] = useState(false);
  const [viewImage, setViewImage] = useState(null);

  const accountNumber = '1234567890'; // Nomor rekening pengelola Wisma Tegar

  const fetchMyPayments = async () => {
    try {
      const res = await API.get('/payments/my');
      setPayments(res.data);
    } catch (err) {
      console.error('Gagal mengambil tagihan:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyPayments();
  }, []);

  const handleCopyRekening = () => {
    navigator.clipboard.writeText(accountNumber);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Kompresi foto bukti transfer ke Base64 ringan agar cepat & aman disimpan
  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_WIDTH = 600;
        const scale = Math.min(1, MAX_WIDTH / img.width);
        canvas.width = img.width * scale;
        canvas.height = img.height * scale;

        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const compressedBase64 = canvas.toDataURL('image/jpeg', 0.65);
        setPreviewProof(compressedBase64);
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
  };

  const handleUploadSubmit = async (e) => {
    e.preventDefault();
    if (!previewProof || !selectedBill) return;

    setUploading(true);
    try {
      await API.post('/payments/upload', {
        payment_id: selectedBill.id,
        proof_url: previewProof,
      });
      setSelectedBill(null);
      setPreviewProof('');
      fetchMyPayments();
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal mengunggah bukti pembayaran');
    } finally {
      setUploading(false);
    }
  };

  const renderStatusBadge = (payment) => {
    if (payment.status === 'approved') {
      return <span className="badge-approved">Lunas</span>;
    }
    if (payment.status === 'rejected') {
      return <span className="badge-rejected">Ditolak</span>;
    }
    if (payment.proof_url) {
      return <span className="badge-verifying">Menunggu Verifikasi</span>;
    }
    return <span className="badge-unpaid">Belum Dibayar</span>;
  };

  const formatMonthYear = (ym) => {
    if (!ym) return '-';
    const [year, month] = ym.split('-');
    const date = new Date(year, Number(month) - 1);
    return date.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
  };

  return (
    <div className="home-container">
      {/* Kartu Informasi Transfer Kos */}
      <div className="bank-card">
        <div className="bank-card-header">
          <span className="flex items-center gap-1.5 font-medium">
            <Building2 size={14} /> Rekening Pembayaran Kos
          </span>
          <span>BCA</span>
        </div>
        <div className="bank-account-box">
          <div>
            <p className="text-base font-bold tracking-wider">{accountNumber}</p>
            <p className="text-[11px] text-blue-100">a.n. Pengelola Wisma Tegar</p>
          </div>
          <button type="button" onClick={handleCopyRekening} className="btn-copy">
            {copied ? <Check size={14} /> : <Copy size={14} />}
            <span>{copied ? 'Tersalin' : 'Salin'}</span>
          </button>
        </div>
      </div>

      {/* Daftar Tagihan */}
      <h2 className="section-heading">
        <Receipt size={16} className="text-blue-600" />
        <span>Tagihan & Riwayat Sewa</span>
      </h2>

      {loading ? (
        <div className="text-center py-8 text-xs text-gray-500">Memuat data tagihan...</div>
      ) : payments.length === 0 ? (
        <div className="bg-white rounded-2xl p-6 text-center border border-gray-200 text-xs text-gray-500">
          Belum ada tagihan sewa yang terdaftar.
        </div>
      ) : (
        <div className="bill-list">
          {payments.map((p) => {
            const canUpload =
              p.status === 'rejected' || (p.status === 'pending' && !p.proof_url);

            return (
              <div key={p.id} className="bill-card">
                <div className="bill-card-top">
                  <div>
                    <p className="bill-period">{formatMonthYear(p.month_year)}</p>
                    <p className="bill-room">Kamar {p.room_number}</p>
                  </div>
                  {renderStatusBadge(p)}
                </div>

                <div>
                  <p className="text-[11px] text-gray-400">Total Tagihan</p>
                  <p className="bill-amount">
                    Rp {Number(p.amount).toLocaleString('id-ID')}
                  </p>
                </div>

                <div className="bill-actions">
                  {canUpload && (
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedBill(p);
                        setPreviewProof('');
                      }}
                      className="btn-upload-proof"
                    >
                      <Upload size={15} />
                      <span>
                        {p.status === 'rejected' ? 'Unggah Ulang Bukti' : 'Unggah Bukti Bayar'}
                      </span>
                    </button>
                  )}

                  {p.proof_url && (
                    <button
                      type="button"
                      onClick={() => setViewImage(p.proof_url)}
                      className={`btn-view-proof ${!canUpload ? 'w-full' : ''}`}
                    >
                      <Eye size={15} />
                      <span>Lihat Bukti</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Bottom Sheet Upload Bukti Transfer */}
      {selectedBill && (
        <div className="sheet-overlay">
          <div className="sheet-card">
            <div className="sheet-header">
              <div>
                <h3 className="text-base font-bold text-gray-900">Unggah Bukti Transfer</h3>
                <p className="text-xs text-gray-500">
                  Tagihan {formatMonthYear(selectedBill.month_year)} • Rp{' '}
                  {Number(selectedBill.amount).toLocaleString('id-ID')}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedBill(null)}
                className="text-gray-400 hover:text-gray-600 p-1"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleUploadSubmit} className="space-y-4">
              <label className="upload-dropzone">
                {previewProof ? (
                  <img
                    src={previewProof}
                    alt="Preview Bukti"
                    className="max-h-52 rounded-xl object-contain"
                  />
                ) : (
                  <>
                    <div className="w-10 h-10 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center">
                      <Upload size={20} />
                    </div>
                    <p className="text-xs font-semibold text-gray-700">
                      Pilih Foto Struk / Screenshot Transfer
                    </p>
                    <p className="text-[11px] text-gray-400">Format JPG atau PNG</p>
                  </>
                )}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>

              <button
                type="submit"
                disabled={!previewProof || uploading}
                className="btn-upload-proof py-3 disabled:bg-blue-300"
              >
                {uploading ? 'Mengirim Bukti...' : 'Kirim Konfirmasi Pembayaran'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Modal Preview Bukti yang Sudah Diunggah */}
      {viewImage && (
        <div className="sheet-overlay" onClick={() => setViewImage(null)}>
          <div className="sheet-card" onClick={(e) => e.stopPropagation()}>
            <div className="sheet-header">
              <h3 className="text-base font-bold text-gray-900">Bukti Pembayaran</h3>
              <button
                type="button"
                onClick={() => setViewImage(null)}
                className="text-gray-400 hover:text-gray-600 p-1"
              >
                <X size={20} />
              </button>
            </div>
            <div className="bg-gray-50 rounded-xl p-2 flex justify-center">
              <img
                src={viewImage}
                alt="Bukti Transfer"
                className="max-h-80 object-contain rounded-lg"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}