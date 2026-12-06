import { useState, useEffect } from 'react';
import API from '../api/axios';
import { Megaphone, Calendar } from 'lucide-react';
import './TenantAnnouncements.css';

export default function TenantAnnouncements() {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnnouncements = async () => {
      try {
        const res = await API.get('/announcements');
        setAnnouncements(res.data);
      } catch (err) {
        console.error('Gagal memuat pengumuman:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchAnnouncements();
  }, []);

  return (
    <div className="info-container">
      <h2 className="info-heading">
        <Megaphone size={16} className="text-blue-600" />
        <span>Papan Pengumuman Kos</span>
      </h2>

      {loading ? (
        <div className="text-center py-8 text-xs text-gray-500">Memuat pengumuman...</div>
      ) : announcements.length === 0 ? (
        <div className="bg-white rounded-2xl p-6 text-center border border-gray-200 text-xs text-gray-500">
          Belum ada pengumuman terbaru dari pengelola.
        </div>
      ) : (
        <div className="info-list">
          {announcements.map((item) => (
            <article key={item.id} className="info-card">
              <span className="info-card-date">
                <Calendar size={11} />
                {new Date(item.created_at).toLocaleDateString('id-ID', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric',
                })}
              </span>
              <h3 className="info-card-title">{item.title}</h3>
              <p className="info-card-content">{item.content}</p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}