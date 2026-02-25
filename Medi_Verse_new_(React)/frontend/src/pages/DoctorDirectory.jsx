import React, { useEffect, useState } from 'react';
import { apiFetch } from '../utils/api.js';
import { Users, Search, Star, Phone, Clock, MapPin } from 'lucide-react';

export default function DoctorDirectory() {
    const [doctors, setDoctors] = useState([]);
    const [search, setSearch] = useState('');
    const [filterAvail, setFilterAvail] = useState('all');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadDoctors();
    }, []);

    async function loadDoctors() {
        setLoading(true);
        try {
            const data = await apiFetch('/doctors');
            setDoctors(data);
        } catch (e) { console.error(e); }
        setLoading(false);
    }

    const filtered = doctors.filter(doc => {
        const q = search.toLowerCase();
        const matchesSearch = doc.name?.toLowerCase().includes(q) || doc.specialty?.toLowerCase().includes(q);
        const matchesFilter =
            filterAvail === 'all' ? true :
                filterAvail === 'online' ? doc.isAvailable :
                    !doc.isAvailable;
        return matchesSearch && matchesFilter;
    });

    return (
        <div className="doctors-page">
            <div className="page-header">
                <h1><Users size={28} /> <span className="gradient-text">Our Medical Team</span></h1>
                <p>Find and consult with our experienced healthcare professionals</p>
            </div>

            {/* Toolbar */}
            <div className="toolbar">
                <div className="search-box">
                    <Search size={18} />
                    <input
                        type="text" placeholder="Search by name or specialty..."
                        value={search} onChange={(e) => setSearch(e.target.value)}
                    />
                </div>
                <div className="filter-pills">
                    <button className={filterAvail === 'all' ? 'pill active' : 'pill'} onClick={() => setFilterAvail('all')}>All</button>
                    <button className={filterAvail === 'online' ? 'pill active' : 'pill'} onClick={() => setFilterAvail('online')}>🟢 Online</button>
                    <button className={filterAvail === 'offline' ? 'pill active' : 'pill'} onClick={() => setFilterAvail('offline')}>🔴 Offline</button>
                </div>
            </div>

            {loading ? (
                <div className="loading-state">Loading doctors…</div>
            ) : filtered.length === 0 ? (
                <div className="empty-state">No doctors found.</div>
            ) : (
                <div className="doctors-grid">
                    {filtered.map((doc, i) => (
                        <div key={doc._id || i} className="doctor-card">
                            <div className="doc-avatar">
                                {doc.name?.split(' ').map(n => n[0]).join('').slice(0, 2)}
                            </div>
                            <div className="doc-info">
                                <h3>{doc.name}</h3>
                                <p className="doc-spec">{doc.specialty || 'General'}</p>
                                <div className={`doc-status ${doc.isAvailable ? 'online' : 'offline'}`}>
                                    {doc.isAvailable ? '🟢 Available Now' : '🔴 Offline'}
                                </div>
                                {doc.experience && <div className="doc-meta"><Clock size={12} /> {doc.experience}</div>}
                                {doc.hospital && <div className="doc-meta"><MapPin size={12} /> {doc.hospital}</div>}
                            </div>
                            <a href="/appointments" className="book-btn">Book Appointment</a>
                        </div>
                    ))}
                </div>
            )}

            <style jsx>{`
        .doctors-page { padding: 40px 60px; max-width: 1400px; margin: 0 auto; }
        .page-header { margin-bottom: 30px; }
        .page-header h1 { font-family: var(--font-display); font-size: 2rem; font-weight: 800; display: flex; align-items: center; gap: 12px; }
        .page-header p { color: var(--text-secondary); margin-top: 4px; }

        .toolbar {
          display: flex; justify-content: space-between; align-items: center;
          margin-bottom: 30px; gap: 16px; flex-wrap: wrap;
        }
        .search-box {
          display: flex; align-items: center; gap: 10px; padding: 12px 18px;
          border-radius: 14px; border: 1px solid #e2e8f0; background: white;
          flex: 1; max-width: 400px;
        }
        .search-box svg { color: var(--text-muted); }
        .search-box input { border: none; outline: none; font-size: 14px; width: 100%; }
        .filter-pills { display: flex; gap: 8px; }
        .pill {
          padding: 10px 18px; border-radius: 12px; border: 1px solid #e2e8f0;
          background: white; font-size: 13px; font-weight: 600; cursor: pointer; transition: all 0.2s;
        }
        .pill.active { background: var(--blue); color: white; border-color: var(--blue); }

        .loading-state, .empty-state { text-align: center; padding: 60px; color: var(--text-secondary); }

        .doctors-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 20px; }
        .doctor-card {
          background: white; border: 1px solid #f0f4f8; border-radius: 20px; padding: 28px;
          display: flex; flex-direction: column; align-items: center; text-align: center;
          box-shadow: 0 4px 20px rgba(0,0,0,0.03); transition: transform 0.2s;
        }
        .doctor-card:hover { transform: translateY(-4px); }
        .doc-avatar {
          width: 70px; height: 70px; border-radius: 50%;
          background: linear-gradient(135deg, var(--blue), var(--teal));
          color: white; display: flex; align-items: center; justify-content: center;
          font-size: 24px; font-weight: 800; margin-bottom: 16px;
        }
        .doc-info h3 { font-size: 1.1rem; font-weight: 700; }
        .doc-spec { color: var(--text-secondary); font-size: 14px; margin-bottom: 8px; }
        .doc-status {
          display: inline-block; padding: 4px 12px; border-radius: 10px;
          font-size: 12px; font-weight: 700; margin-bottom: 10px;
        }
        .doc-status.online { background: #dcfce7; color: #16a34a; }
        .doc-status.offline { background: #fee2e2; color: #dc2626; }
        .doc-meta { font-size: 12px; color: var(--text-secondary); display: flex; align-items: center; gap: 4px; margin-bottom: 4px; }
        .book-btn {
          margin-top: 14px; padding: 10px 24px; border-radius: 12px;
          background: linear-gradient(135deg, var(--blue), var(--teal));
          color: white; font-weight: 600; font-size: 13px; transition: all 0.2s;
        }
        .book-btn:hover { transform: scale(1.05); }

        @media (max-width: 700px) {
          .doctors-page { padding: 20px; }
          .doctors-grid { grid-template-columns: 1fr; }
        }
      `}</style>
        </div>
    );
}
