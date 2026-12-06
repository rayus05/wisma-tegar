import { useState, useEffect } from 'react';
import API from '../api/axios';
import { UserPlus, LogOut, X } from 'lucide-react';
import './Leases.css';

export default function Leases() {
  const [leases, setLeases] = useState([]);
  const [vacantRooms, setVacantRooms] = useState([]);
  const [tenants, setTenants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    tenant_id: '',
    room_id: '',
    start_date: new Date().toISOString().split('T')[0],
  });

  const fetchData = async () => {
    try {
      const [roomsRes, leasesRes, tenantsRes] = await Promise.all([
        API.get('/rooms'),
        API.get('/leases'),
        API.get('/users/tenants'),
      ]);

      const vacant = roomsRes.data.filter((r) => r.status === 'vacant');
      setVacantRooms(vacant);
      setLeases(leasesRes.data);
      setTenants(tenantsRes.data);
    } catch (err) {
      console.error('Detail error Leases:', err);
      alert(err.response?.data?.message || err.message || 'Gagal mengambil data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleOpenModal = () => {
    setFormData({
      tenant_id: '',
      room_id: vacantRooms[0]?.id || '',
      start_date: new Date().toISOString().split('T')[0],
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await API.post('/leases', formData);
      setIsModalOpen(false);
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal mendaftarkan penghuni');
    }
  };

  const handleEndLease = async (leaseId, roomNumber) => {
    if (!confirm(`Proses Check-Out untuk kamar ${roomNumber}? Status kamar akan kembali Kosong.`)) return;
    try {
      await API.put(`/leases/${leaseId}/end`, {
        end_date: new Date().toISOString().split('T')[0],
      });
      fetchData();
    } catch (err) {
      alert('Gagal memproses check-out');
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Penghuni & Kontrak Sewa</h1>
        <button className="btn-add" onClick={handleOpenModal} disabled={vacantRooms.length === 0}>
          <UserPlus size={18} />
          <span>Assign Penghuni Baru</span>
        </button>
      </div>

      <div className="table-card">
        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>Penghuni</th>
                <th>No. Kamar</th>
                <th>Tgl Masuk</th>
                <th>Tgl Keluar</th>
                <th>Status</th>
                <th className="text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="6" className="text-center py-6">Memuat data...</td></tr>
              ) : leases.length === 0 ? (
                <tr><td colSpan="6" className="text-center py-6">Belum ada kontrak sewa aktif</td></tr>
              ) : (
                leases.map((lease) => (
                  <tr key={lease.id}>
                    <td className="font-semibold text-gray-900">
                      {lease.tenant_name || `Tenant ID: ${lease.tenant_id}`}
                    </td>
                    <td>Kamar {lease.room_number || lease.room_id}</td>
                    <td>{new Date(lease.start_date).toLocaleDateString('id-ID')}</td>
                    <td>{lease.end_date ? new Date(lease.end_date).toLocaleDateString('id-ID') : '-'}</td>
                    <td>
                      <span className={lease.status === 'active' ? 'badge-active' : 'badge-ended'}>
                        {lease.status === 'active' ? 'Aktif' : 'Selesai'}
                      </span>
                    </td>
                    <td className="text-right">
                      {lease.status === 'active' && (
                        <button
                          className="btn-checkout"
                          onClick={() => handleEndLease(lease.id, lease.room_number || lease.room_id)}
                        >
                          <LogOut size={14} />
                          <span>Check-Out</span>
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-card">
            <div className="modal-header">
              <h3 className="text-lg font-bold text-gray-800">Assign Penghuni ke Kamar</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-1">Pilih Penghuni</label>
                  <select
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={formData.tenant_id}
                    onChange={(e) => setFormData({ ...formData, tenant_id: e.target.value })}
                    required
                  >
                    <option value="">-- Pilih Penghuni --</option>
                    {tenants.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name} ({t.phone})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-1">Pilih Kamar Kosong</label>
                  <select
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={formData.room_id}
                    onChange={(e) => setFormData({ ...formData, room_id: e.target.value })}
                    required
                  >
                    {vacantRooms.map((room) => (
                      <option key={room.id} value={room.id}>
                        Kamar {room.room_number} ({room.type} - Rp {Number(room.price).toLocaleString('id-ID')})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-1">Tanggal Masuk</label>
                  <input
                    type="date"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={formData.start_date}
                    onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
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
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700"
                >
                  Simpan Kontrak
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}