import { useState, useEffect } from 'react';
import API from '../api/axios';
import { Plus, Trash2, X, Calendar } from 'lucide-react';
import './Announcements.css';

export default function Announcements() {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({ title: '', content: '' });
  const [submitting, setSubmitting] = useState(false);

  const fetchAnnouncements = async () => {
    try {
      const res = await API.get('/announcements');
      setAnnouncements(res.data);
    } catch (err) {
      alert('Gagal memuat daftar pengumuman');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnnouncements();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await API.post('/announcements', formData);
      setFormData({ title: '', content: '' });
      setIsModalOpen(false);
      fetchAnnouncements();
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal menerbitkan pengumuman');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Hapus pengumuman ini?')) return;
    try {
      await API.delete(`/announcements/${id}`);
      fetchAnnouncements();
    } catch (err) {
      alert('Gagal menghapus pengumuman');
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Papan Pengumuman</h1>
        <button className="btn-add" onClick={() => setIsModalOpen(true)}>
          <Plus size={18} />
          <span>Buat Pengumuman</span>
        </button>
      </div>

      {loading ? (
        <div className="text-center py-8 text-gray-500 text-sm">Memuat pengumuman...</div>
      ) : announcements.length === 0 ? (
        <div className="bg-white rounded-xl p-8 text-center border border-gray-200 text-sm text-gray-500">
          Belum ada pengumuman yang diterbitkan.
        </div>
      ) : (
        <div className="announcement-grid">
          {announcements.map((item) => (
            <div key={item.id} className="announcement-card">
              <div>
                <div className="announcement-card-header">
                  <div>
                    <h3 className="announcement-title">{item.title}</h3>
                    <p className="announcement-date">
                      <Calendar size={12} />
                      {new Date(item.created_at).toLocaleDateString('id-ID', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric',
                      })}
                    </p>
                  </div>
                  <button
                    className="btn-delete-icon"
                    title="Hapus"
                    onClick={() => handleDelete(item.id)}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
                <p className="announcement-body mt-3">{item.content}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-card">
            <div className="modal-header">
              <h3 className="text-lg font-bold text-gray-800">Buat Pengumuman Baru</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-1">Judul Informasi</label>
                  <input
                    type="text"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Contoh: Jadwal Pembersihan Toren Air"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-1">Isi Pengumuman</label>
                  <textarea
                    rows="4"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Tulis informasi lengkap untuk seluruh penghuni kos..."
                    value={formData.content}
                    onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                    required
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border rounded-lg text-sm text-gray-600 hover:bg-gray-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:bg-blue-300"
                >
                  {submitting ? 'Menerbitkan...' : 'Publikasikan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}