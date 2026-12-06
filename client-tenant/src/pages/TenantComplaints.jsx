import { useState, useEffect } from 'react';
import API from '../api/axios';
import { Plus, MessageSquareWarning, Image as ImageIcon, X, Upload } from 'lucide-react';
import './TenantComplaints.css';

export default function TenantComplaints() {
  const [complaints, setComplaints] = useState([]);
  const [activeLease, setActiveLease] = useState(null);
  const [loading, setLoading] = useState(true);

  // State Modal Form & Preview
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [imagePreview, setImagePreview] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [viewImage, setViewImage] = useState(null);

  const fetchData = async () => {
    try {
      const [complaintsRes, leaseRes] = await Promise.all([
        API.get('/complaints/my'),
        API.get('/leases/my'),
      ]);
      setComplaints(complaintsRes.data);
      setActiveLease(leaseRes.data);
    } catch (err) {
      console.error('Gagal memuat data pengaduan:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleImageChange = (e) => {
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
        setImagePreview(compressedBase64);
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!activeLease?.room_id) {
      alert('Anda belum terdaftar pada kamar aktif. Hubungi pengelola kos.');
      return;
    }

    setSubmitting(true);
    try {
      await API.post('/complaints', {
        room_id: activeLease.room_id,
        title,
        description,
        image_url: imagePreview || null,
      });

      setTitle('');
      setDescription('');
      setImagePreview('');
      setIsFormOpen(false);
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal mengirim pengaduan');
    } finally {
      setSubmitting(false);
    }
  };

  const renderBadge = (status) => {
    if (status === 'solved') return <span className="badge-solved">Selesai</span>;
    if (status === 'in_progress') return <span className="badge-progress">Diproses</span>;
    return <span className="badge-pending">Menunggu</span>;
  };

  return (
    <div className="complaints-container">
      <div className="complaints-header">
        <h2 className="complaints-title">
          <MessageSquareWarning size={16} className="text-blue-600" />
          <span>Tiket Pengaduan</span>
        </h2>
        <button
          type="button"
          onClick={() => setIsFormOpen(true)}
          className="btn-new-complaint"
        >
          <Plus size={15} />
          <span>Buat Aduan</span>
        </button>
      </div>

      {loading ? (
        <div className="text-center py-8 text-xs text-gray-500">Memuat riwayat pengaduan...</div>
      ) : complaints.length === 0 ? (
        <div className="bg-white rounded-2xl p-6 text-center border border-gray-200 space-y-1">
          <p className="text-xs font-semibold text-gray-700">Belum ada pengaduan</p>
          <p className="text-[11px] text-gray-400">
            Laporkan kerusakan fasilitas kamar atau area kos melalui tombol Buat Aduan.
          </p>
        </div>
      ) : (
        <div className="complaint-list">
          {complaints.map((c) => (
            <div key={c.id} className="complaint-card">
              <div className="complaint-card-top">
                <div>
                  <h3 className="complaint-subject">{c.title}</h3>
                  <p className="complaint-date">
                    {new Date(c.created_at).toLocaleDateString('id-ID', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </p>
                </div>
                {renderBadge(c.status)}
              </div>

              <p className="complaint-desc">{c.description}</p>

              {c.image_url && (
                <div className="complaint-footer">
                  <button
                    type="button"
                    onClick={() => setViewImage(c.image_url)}
                    className="btn-attach-preview"
                  >
                    <ImageIcon size={14} />
                    <span>Lihat Foto Lampiran</span>
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Bottom Sheet Form Buat Aduan */}
      {isFormOpen && (
        <div className="sheet-overlay">
          <div className="sheet-card">
            <div className="sheet-header">
              <div>
                <h3 className="text-base font-bold text-gray-900">Buat Pengaduan Baru</h3>
                <p className="text-xs text-gray-500">
                  {activeLease
                    ? `Kamar ${activeLease.room_number} (${activeLease.room_type})`
                    : 'Kamar belum terhubung'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsFormOpen(false)}
                className="text-gray-400 hover:text-gray-600 p-1"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div className="form-field-group">
                <label className="form-field-label">Judul Keluhan</label>
                <input
                  type="text"
                  className="form-field-input"
                  placeholder="Contoh: Keran air kamar mandi bocor"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
              </div>

              <div className="form-field-group">
                <label className="form-field-label">Detail Kerusakan</label>
                <textarea
                  rows="3"
                  className="form-field-input"
                  placeholder="Jelaskan kondisi kerusakan secara singkat..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  required
                />
              </div>

              <div className="form-field-group">
                <label className="form-field-label">Foto Kondisi (Opsional)</label>
                <label className="photo-dropzone">
                  {imagePreview ? (
                    <img
                      src={imagePreview}
                      alt="Preview Keluhan"
                      className="max-h-40 rounded-xl object-contain"
                    />
                  ) : (
                    <>
                      <Upload size={18} className="text-blue-600" />
                      <span className="text-xs font-medium text-gray-600">
                        Ambil / Pilih Foto Kerusakan
                      </span>
                    </>
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="hidden"
                  />
                </label>
              </div>

              <button
                type="submit"
                disabled={submitting || !activeLease}
                className="btn-submit-complaint"
              >
                {submitting ? 'Mengirim Laporan...' : 'Kirim Tiket Pengaduan'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Modal Preview Foto Lampiran */}
      {viewImage && (
        <div className="sheet-overlay" onClick={() => setViewImage(null)}>
          <div className="sheet-card" onClick={(e) => e.stopPropagation()}>
            <div className="sheet-header">
              <h3 className="text-base font-bold text-gray-900">Foto Lampiran</h3>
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
                alt="Lampiran Aduan"
                className="max-h-80 object-contain rounded-lg"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}