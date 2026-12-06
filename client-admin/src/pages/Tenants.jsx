import { useState, useEffect } from 'react';
import API from '../api/axios';
import { UserPlus, Edit2, Trash2, X, Search } from 'lucide-react';
import './Tenants.css';

export default function Tenants() {
  const [tenants, setTenants] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    password: '',
  });

  const fetchTenants = async () => {
    try {
      const res = await API.get('/users/tenants');
      setTenants(res.data);
    } catch (err) {
      alert('Gagal memuat data akun penghuni');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTenants();
  }, []);

  const handleOpenModal = (tenant = null) => {
    if (tenant) {
      setEditingId(tenant.id);
      setFormData({ name: tenant.name, phone: tenant.phone, password: '' });
    } else {
      setEditingId(null);
      setFormData({ name: '', phone: '', password: '' });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (editingId) {
        await API.put(`/users/tenants/${editingId}`, formData);
      } else {
        await API.post('/users/tenants', formData);
      }
      setIsModalOpen(false);
      fetchTenants();
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal menyimpan data penghuni');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (tenant) => {
    if (!confirm(`Hapus akun penghuni "${tenant.name}"?`)) return;
    try {
      await API.delete(`/users/tenants/${tenant.id}`);
      fetchTenants();
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal menghapus akun penghuni');
    }
  };

  const filteredTenants = tenants.filter(
    (t) =>
      t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.phone.includes(searchQuery)
  );

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Akun Penghuni</h1>
        <button className="btn-add" onClick={() => handleOpenModal()}>
          <UserPlus size={18} />
          <span>Tambah Akun Penghuni</span>
        </button>
      </div>

      <div className="search-bar-wrapper">
        <Search size={16} className="absolute left-3.5 top-2.5 text-gray-400" />
        <input
          type="text"
          className="search-input"
          placeholder="Cari nama atau nomor HP..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      <div className="table-card">
        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>Nama Lengkap</th>
                <th>Nomor WhatsApp / HP</th>
                <th>Status Hunian</th>
                <th>Terdaftar Sejak</th>
                <th className="text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="5" className="text-center py-6">Memuat data...</td></tr>
              ) : filteredTenants.length === 0 ? (
                <tr><td colSpan="5" className="text-center py-6">Belum ada akun penghuni</td></tr>
              ) : (
                filteredTenants.map((tenant) => (
                  <tr key={tenant.id}>
                    <td className="font-semibold text-gray-900">{tenant.name}</td>
                    <td>{tenant.phone}</td>
                    <td>
                      {tenant.active_room ? (
                        <span className="badge-occupied-room">Kamar {tenant.active_room}</span>
                      ) : (
                        <span className="badge-no-room">Belum Ada Kamar</span>
                      )}
                    </td>
                    <td className="text-xs text-gray-500">
                      {tenant.created_at
                        ? new Date(tenant.created_at).toLocaleDateString('id-ID', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })
                        : '-'}
                    </td>
                    <td className="text-right space-x-1">
                      <button
                        title="Edit / Reset Password"
                        className="action-btn hover:text-blue-600"
                        onClick={() => handleOpenModal(tenant)}
                      >
                        <Edit2 size={16} />
                      </button>
                      <button
                        title="Hapus Akun"
                        className="action-btn hover:text-red-600"
                        onClick={() => handleDelete(tenant)}
                      >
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

      {/* Modal Tambah / Edit Akun Penghuni */}
      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-card">
            <div className="modal-header">
              <h3 className="text-lg font-bold text-gray-800">
                {editingId ? 'Edit Akun Penghuni' : 'Buat Akun Penghuni Baru'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-1">Nama Lengkap</label>
                  <input
                    type="text"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Contoh: Rizky Pratama"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-1">
                    Nomor WhatsApp / HP (Untuk Login)
                  </label>
                  <input
                    type="tel"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Contoh: 082233445566"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-1">
                    {editingId ? 'Kata Sandi Baru (Opsional)' : 'Kata Sandi Awal'}
                  </label>
                  <input
                    type="password"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder={
                      editingId
                        ? 'Kosongkan jika tidak ingin mengganti sandi'
                        : 'Minimal 6 karakter'
                    }
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    required={!editingId}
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
                  {submitting ? 'Menyimpan...' : 'Simpan Akun'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}