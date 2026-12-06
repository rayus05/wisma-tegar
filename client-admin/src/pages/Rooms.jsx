import { useState, useEffect } from 'react';
import API from '../api/axios';
import { Plus, Edit2, Trash2, X } from 'lucide-react';
import './Rooms.css';

export default function Rooms() {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({ room_number: '', type: '', price: '', status: 'vacant' });

  const fetchRooms = async () => {
    try {
      const res = await API.get('/rooms');
      setRooms(res.data);
    } catch (err) {
      alert('Gagal mengambil data kamar');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRooms();
  }, []);

  const handleOpenModal = (room = null) => {
    if (room) {
      setEditingId(room.id);
      setFormData({ room_number: room.room_number, type: room.type, price: room.price, status: room.status });
    } else {
      setEditingId(null);
      setFormData({ room_number: '', type: 'Standard', price: '', status: 'vacant' });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await API.put(`/rooms/${editingId}`, formData);
      } else {
        await API.post('/rooms', formData);
      }
      setIsModalOpen(false);
      fetchRooms();
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal menyimpan data');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Yakin ingin menghapus kamar ini?')) return;
    try {
      await API.delete(`/rooms/${id}`);
      fetchRooms();
    } catch (err) {
      alert('Gagal menghapus kamar');
    }
  };

  const getBadgeStyle = (status) => {
    if (status === 'vacant') return 'badge-vacant';
    if (status === 'occupied') return 'badge-occupied';
    return 'badge-maintenance';
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Kelola Kamar</h1>
        <button className="btn-add" onClick={() => handleOpenModal()}>
          <Plus size={18} />
          <span>Tambah Kamar</span>
        </button>
      </div>

      <div className="table-card">
        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>No. Kamar</th>
                <th>Tipe Kamar</th>
                <th>Harga Sewa / Bulan</th>
                <th>Status</th>
                <th className="text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="5" className="text-center py-6">Memuat data...</td></tr>
              ) : rooms.length === 0 ? (
                <tr><td colSpan="5" className="text-center py-6">Belum ada data kamar</td></tr>
              ) : (
                rooms.map((room) => (
                  <tr key={room.id}>
                    <td className="font-semibold text-gray-900">{room.room_number}</td>
                    <td>{room.type}</td>
                    <td>Rp {Number(room.price).toLocaleString('id-ID')}</td>
                    <td>
                      <span className={`badge ${getBadgeStyle(room.status)}`}>
                        {room.status === 'vacant' ? 'Kosong' : room.status === 'occupied' ? 'Terisi' : 'Perbaikan'}
                      </span>
                    </td>
                    <td className="text-right space-x-1">
                      <button className="action-btn hover:text-blue-600" onClick={() => handleOpenModal(room)}>
                        <Edit2 size={16} />
                      </button>
                      <button className="action-btn hover:text-red-600" onClick={() => handleDelete(room.id)}>
                        <Trash2 size={16} />
                      </button>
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
              <h3 className="text-lg font-bold text-gray-800">{editingId ? 'Edit Kamar' : 'Tambah Kamar Baru'}</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-1">Nomor Kamar</label>
                  <input
                    type="text"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={formData.room_number}
                    onChange={(e) => setFormData({ ...formData, room_number: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-1">Tipe Kamar</label>
                  <input
                    type="text"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={formData.type}
                    onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-1">Harga (Rp)</label>
                  <input
                    type="number"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    required
                  />
                </div>
                {editingId && (
                  <div>
                    <label className="text-sm font-medium text-gray-700 block mb-1">Status</label>
                    <select
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      value={formData.status}
                      onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    >
                      <option value="vacant">Kosong</option>
                      <option value="occupied">Terisi</option>
                      <option value="maintenance">Dalam Perbaikan</option>
                    </select>
                  </div>
                )}
              </div>
              <div className="modal-footer">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 border rounded-lg text-sm text-gray-600 hover:bg-gray-50">Batal</button>
                <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700">Simpan</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}