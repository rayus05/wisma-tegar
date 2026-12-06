import { useState, useEffect } from 'react';
import API from '../api/axios';
import { Eye, Clock, CheckCircle2, X, Image as ImageIcon } from 'lucide-react';
import './Complaints.css';

export default function Complaints() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(null);

  const fetchComplaints = async () => {
    try {
      const res = await API.get('/complaints');
      setComplaints(res.data);
    } catch (err) {
      alert('Gagal mengambil data tiket pengaduan');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComplaints();
  }, []);

  const handleUpdateStatus = async (id, status) => {
    try {
      await API.put(`/complaints/${id}/status`, { status });
      fetchComplaints();
    } catch (err) {
      alert('Gagal memperbarui status pengaduan');
    }
  };

  const getBadgeStyle = (status) => {
    if (status === 'solved') return 'badge-solved';
    if (status === 'in_progress') return 'badge-in-progress';
    return 'badge-pending';
  };

  const getStatusLabel = (status) => {
    if (status === 'solved') return 'Selesai';
    if (status === 'in_progress') return 'Diproses';
    return 'Pending';
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Tiket Pengaduan Penghuni</h1>
      </div>

      <div className="table-card">
        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>Tanggal</th>
                <th>Penghuni / Kamar</th>
                <th>Judul Keluhan</th>
                <th>Deskripsi</th>
                <th>Foto</th>
                <th>Status</th>
                <th className="text-right">Aksi Status</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="7" className="text-center py-6">Memuat data...</td></tr>
              ) : complaints.length === 0 ? (
                <tr><td colSpan="7" className="text-center py-6">Belum ada pengaduan dari penghuni</td></tr>
              ) : (
                complaints.map((c) => (
                  <tr key={c.id}>
                    <td className="whitespace-nowrap text-xs text-gray-500">
                      {new Date(c.created_at).toLocaleDateString('id-ID', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric'
                      })}
                    </td>
                    <td>
                      <p className="font-semibold text-gray-900">{c.tenant_name || `Tenant ID: ${c.tenant_id}`}</p>
                      <p className="text-xs text-gray-500">Kamar {c.room_number || c.room_id}</p>
                    </td>
                    <td className="font-medium text-gray-800">{c.title}</td>
                    <td className="max-w-xs truncate text-gray-600" title={c.description}>
                      {c.description}
                    </td>
                    <td>
                      {c.image_url ? (
                        <button
                          onClick={() => setSelectedImage(c.image_url)}
                          className="flex items-center gap-1 text-blue-600 hover:underline text-xs font-semibold"
                        >
                          <ImageIcon size={14} /> Lihat Foto
                        </button>
                      ) : (
                        <span className="text-gray-400 text-xs">Tanpa Foto</span>
                      )}
                    </td>
                    <td>
                      <span className={getBadgeStyle(c.status)}>
                        {getStatusLabel(c.status)}
                      </span>
                    </td>
                    <td className="text-right">
                      <div className="flex justify-end gap-1.5">
                        {c.status === 'pending' && (
                          <button
                            className="btn-status-progress"
                            onClick={() => handleUpdateStatus(c.id, 'in_progress')}
                          >
                            <Clock size={14} /> Diproses
                          </button>
                        )}
                        {c.status !== 'solved' && (
                          <button
                            className="btn-status-solved"
                            onClick={() => handleUpdateStatus(c.id, 'solved')}
                          >
                            <CheckCircle2 size={14} /> Selesai
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Preview Foto Lampiran */}
      {selectedImage && (
        <div className="modal-overlay">
          <div className="modal-card">
            <div className="modal-header">
              <h3 className="text-lg font-bold text-gray-800">Foto Lampiran Keluhan</h3>
              <button onClick={() => setSelectedImage(null)} className="text-gray-400 hover:text-gray-600">
                <X size={20} />
              </button>
            </div>
            <div className="flex justify-center p-2 bg-gray-50 rounded-lg">
              <img src={selectedImage} alt="Lampiran Pengaduan" className="max-h-96 object-contain rounded-md" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}