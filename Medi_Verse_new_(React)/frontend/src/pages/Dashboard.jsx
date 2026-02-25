import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { apiFetch } from '../utils/api.js';
import { Calendar, Clock, Pill, Heart, FileText, Activity, RefreshCw, Video } from 'lucide-react';
import DoctorDashboard from './DoctorDashboard.jsx';

export default function Dashboard() {
    const { user } = useAuth();
    const [appointments, setAppointments] = useState([]);
    const [medicines, setMedicines] = useState([]);
    const [prescriptions, setPrescriptions] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!user?._id || user?.role === 'doctor') return;
        loadDashboardData();
    }, [user]);

    async function loadDashboardData() {
        setLoading(true);
        try {
            const [appts, meds, rxs] = await Promise.allSettled([
                apiFetch(`/appointments/${user._id}`),
                apiFetch(`/medicine/${user._id}`),
                apiFetch(`/prescriptions/${user._id}`)
            ]);
            setAppointments(appts.status === 'fulfilled' ? appts.value : []);
            setMedicines(meds.status === 'fulfilled' ? meds.value : []);
            setPrescriptions(rxs.status === 'fulfilled' ? rxs.value : []);
        } catch (e) { console.error(e); }
        setLoading(false);
    }

    // If the user is a doctor, render the DoctorDashboard instead
    if (user?.role === 'doctor') {
        return <DoctorDashboard />;
    }

    const upcomingAppts = appointments.filter(a => a.status !== 'Completed').slice(0, 5);
    const completedCount = appointments.filter(a => a.status === 'Completed').length;

    // Next medicine dose
    const now = new Date();
    let nextMed = null;
    let nextMedDiff = Infinity;
    medicines.forEach(med => {
        const [h, m] = (med.time || '00:00').split(':');
        const medTime = new Date();
        medTime.setHours(h, m, 0, 0);
        if (medTime < now) medTime.setDate(medTime.getDate() + 1);
        const diff = medTime - now;
        if (diff < nextMedDiff) { nextMedDiff = diff; nextMed = med; }
    });

    const formatCountdown = (ms) => {
        const hrs = Math.floor(ms / 3600000);
        const mins = Math.floor((ms % 3600000) / 60000);
        return `${hrs}h ${mins}m`;
    };

    return (
        <div className="dashboard-page">
            {/* Header */}
            <div className="dash-header">
                <div>
                    <h1>Welcome back, <span className="gradient-text">{user?.name || 'User'}</span> 👋</h1>
                    <p className="dash-subtitle">Here's your health overview for today</p>
                </div>
                <button className="dash-refresh" onClick={loadDashboardData} disabled={loading}>
                    <RefreshCw size={16} className={loading ? 'spin' : ''} /> Refresh
                </button>
            </div>

            {/* Stats Row */}
            <div className="dash-stats">
                <div className="stat-card blue-card">
                    <div className="stat-icon-wrap"><Calendar size={22} /></div>
                    <div>
                        <h3>{appointments.length}</h3>
                        <p>Total Appointments</p>
                    </div>
                </div>
                <div className="stat-card teal-card">
                    <div className="stat-icon-wrap"><Clock size={22} /></div>
                    <div>
                        <h3>{upcomingAppts.length}</h3>
                        <p>Upcoming</p>
                    </div>
                </div>
                <div className="stat-card green-card">
                    <div className="stat-icon-wrap"><Pill size={22} /></div>
                    <div>
                        <h3>{medicines.length}</h3>
                        <p>Active Medicines</p>
                    </div>
                </div>
                <div className="stat-card purple-card">
                    <div className="stat-icon-wrap"><FileText size={22} /></div>
                    <div>
                        <h3>{prescriptions.length}</h3>
                        <p>Prescriptions</p>
                    </div>
                </div>
            </div>

            <div className="dash-grid">
                {/* Upcoming Appointments */}
                <div className="dash-card">
                    <h2><Calendar size={20} /> Upcoming Appointments</h2>
                    {loading ? (
                        <div className="dash-loading">Loading…</div>
                    ) : upcomingAppts.length === 0 ? (
                        <div className="dash-empty">
                            <p>No upcoming appointments</p>
                            <a href="/appointments" className="dash-link">Book one now →</a>
                        </div>
                    ) : (
                        <div className="appt-list">
                            {upcomingAppts.map((apt, i) => (
                                <div key={apt._id || i} className="appt-item">
                                    <div className="appt-info">
                                        <strong>{apt.doctorName}</strong>
                                        <span className="appt-date">
                                            {new Date(apt.date).toLocaleDateString()} • {apt.time}
                                        </span>
                                        {apt.reason && <span className="appt-reason">{apt.reason}</span>}
                                    </div>
                                    <div className="appt-actions">
                                        <span className={`appt-status ${apt.status?.toLowerCase()}`}>
                                            {apt.status === 'Waiting' && `Token #${apt.tokenNumber}`}
                                            {apt.status !== 'Waiting' && apt.status}
                                        </span>
                                        {apt.status !== 'Completed' && (
                                            <a
                                                href={`https://meet.jit.si/MediVerse-${apt._id}`}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="join-call-btn"
                                            >
                                                <Video size={14} /> Join
                                            </a>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Medicine Reminders */}
                <div className="dash-card">
                    <h2><Pill size={20} /> Medicine Schedule</h2>
                    {medicines.length === 0 ? (
                        <div className="dash-empty">
                            <p>No medicines scheduled</p>
                            <a href="/medicine-schedule" className="dash-link">Add a reminder →</a>
                        </div>
                    ) : (
                        <>
                            {nextMed && (
                                <div className="next-dose-banner">
                                    <Clock size={18} />
                                    <div>
                                        <strong>Next dose in {formatCountdown(nextMedDiff)}</strong>
                                        <span>{nextMed.name} ({nextMed.dosage})</span>
                                    </div>
                                </div>
                            )}
                            <div className="med-list">
                                {medicines.slice(0, 5).map((med, i) => (
                                    <div key={med._id || i} className="med-item">
                                        <div className="med-time">{med.time}</div>
                                        <div className="med-info">
                                            <strong>{med.name}</strong>
                                            <span>{med.dosage} • {med.days?.join(', ') || 'Daily'}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </>
                    )}
                </div>

                {/* Recent Prescriptions */}
                <div className="dash-card full-width">
                    <h2><FileText size={20} /> Recent Prescriptions</h2>
                    {prescriptions.length === 0 ? (
                        <div className="dash-empty">
                            <p>No prescriptions found</p>
                            <a href="/prescriptions" className="dash-link">Add a record →</a>
                        </div>
                    ) : (
                        <div className="rx-list">
                            {prescriptions.slice(0, 4).map((rx, i) => (
                                <div key={rx._id || i} className="rx-item">
                                    <div className="rx-header">
                                        <strong>👨‍⚕️ {rx.doctorName}</strong>
                                        <span>{new Date(rx.date).toLocaleDateString()}</span>
                                    </div>
                                    <div className="rx-diagnosis">{rx.diagnosis}</div>
                                    <div className="rx-meds">
                                        {(rx.medicines || []).map((m, j) => (
                                            <span key={j} className="rx-pill">{m.name}</span>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            <style jsx>{`
        .dashboard-page { padding: 40px 60px; max-width: 1400px; margin: 0 auto; }
        .dash-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 40px; }
        .dash-header h1 { font-family: var(--font-display); font-size: 2rem; font-weight: 800; }
        .dash-subtitle { color: var(--text-secondary); margin-top: 4px; }
        .dash-refresh {
          display: flex; align-items: center; gap: 8px; padding: 12px 20px;
          border-radius: 14px; border: 1px solid #e2e8f0; background: white;
          font-weight: 600; cursor: pointer; transition: all 0.2s;
        }
        .dash-refresh:hover { border-color: var(--blue); color: var(--blue); }
        .spin { animation: spin 1s linear infinite; }
        @keyframes spin { to { transform: rotate(360deg); } }

        .dash-stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 20px; margin-bottom: 40px; }
        .stat-card {
          padding: 24px; border-radius: 20px; display: flex; align-items: center; gap: 16px;
          background: white; border: 1px solid #f0f4f8;
          box-shadow: 0 4px 20px rgba(0,0,0,0.04);
        }
        .stat-icon-wrap {
          width: 48px; height: 48px; border-radius: 14px;
          display: flex; align-items: center; justify-content: center;
        }
        .blue-card .stat-icon-wrap { background: #eff6ff; color: var(--blue); }
        .teal-card .stat-icon-wrap { background: #f0fdfa; color: var(--teal); }
        .green-card .stat-icon-wrap { background: #f0fdf4; color: #22c55e; }
        .purple-card .stat-icon-wrap { background: #faf5ff; color: #a855f7; }
        .stat-card h3 { font-size: 1.8rem; font-weight: 800; line-height: 1; }
        .stat-card p { font-size: 13px; color: var(--text-secondary); margin-top: 4px; }

        .dash-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; }
        .dash-card {
          background: white; border-radius: 20px; padding: 28px;
          border: 1px solid #f0f4f8; box-shadow: 0 4px 20px rgba(0,0,0,0.03);
        }
        .dash-card.full-width { grid-column: 1 / -1; }
        .dash-card h2 {
          font-size: 1.1rem; font-weight: 700; display: flex; align-items: center; gap: 10px;
          margin-bottom: 20px; padding-bottom: 14px; border-bottom: 1px solid #f0f4f8;
        }
        .dash-loading { text-align: center; padding: 40px; color: var(--text-secondary); }
        .dash-empty { text-align: center; padding: 30px; color: var(--text-secondary); }
        .dash-link {
          color: var(--blue); font-weight: 600; font-size: 14px; display: inline-block; margin-top: 8px;
        }

        .appt-list { display: flex; flex-direction: column; gap: 12px; }
        .appt-item {
          display: flex; justify-content: space-between; align-items: center;
          padding: 14px 16px; border-radius: 14px; background: #f9fbfd; border: 1px solid #f0f4f8;
        }
        .appt-info { display: flex; flex-direction: column; gap: 2px; }
        .appt-info strong { font-size: 15px; }
        .appt-date { font-size: 13px; color: var(--text-secondary); }
        .appt-reason { font-size: 12px; color: var(--text-muted); }
        .appt-actions { display: flex; align-items: center; gap: 10px; }
        .appt-status {
          font-size: 12px; font-weight: 700; padding: 4px 12px; border-radius: 8px;
        }
        .appt-status.waiting { background: #fef9c3; color: #a16207; }
        .appt-status.scheduled { background: #dbeafe; color: #1d4ed8; }
        .appt-status.completed { background: #dcfce7; color: #16a34a; }
        .join-call-btn {
          display: inline-flex; align-items: center; gap: 4px; padding: 6px 12px;
          background: var(--blue); color: white; border-radius: 8px; font-size: 12px; font-weight: 600;
        }

        .next-dose-banner {
          display: flex; align-items: center; gap: 12px; padding: 16px;
          background: linear-gradient(135deg, #eff6ff, #f0fdfa);
          border-radius: 14px; margin-bottom: 16px; border: 1px solid #dbeafe;
        }
        .next-dose-banner strong { display: block; font-size: 15px; }
        .next-dose-banner span { font-size: 13px; color: var(--text-secondary); }

        .med-list { display: flex; flex-direction: column; gap: 10px; }
        .med-item {
          display: flex; align-items: center; gap: 14px;
          padding: 12px 14px; border-radius: 12px; background: #f9fbfd; border: 1px solid #f0f4f8;
        }
        .med-time {
          min-width: 60px; font-weight: 700; font-size: 14px; color: var(--blue);
          text-align: center; padding: 6px; background: #eff6ff; border-radius: 8px;
        }
        .med-info strong { display: block; font-size: 14px; }
        .med-info span { font-size: 13px; color: var(--text-secondary); }

        .rx-list { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 16px; }
        .rx-item {
          padding: 18px; border-radius: 14px; background: #f9fbfd; border: 1px solid #f0f4f8;
          border-left: 4px solid var(--blue);
        }
        .rx-header { display: flex; justify-content: space-between; margin-bottom: 8px; }
        .rx-header span { font-size: 13px; color: var(--text-secondary); }
        .rx-diagnosis { font-size: 14px; color: var(--text-primary); margin-bottom: 10px; background: #eff6ff; padding: 6px 10px; border-radius: 8px; display: inline-block; }
        .rx-meds { display: flex; flex-wrap: wrap; gap: 6px; }
        .rx-pill {
          font-size: 12px; padding: 4px 10px; border-radius: 8px;
          background: #f0fdf4; color: #16a34a; border: 1px solid #dcfce7;
        }

        @media (max-width: 900px) {
          .dashboard-page { padding: 20px; }
          .dash-stats { grid-template-columns: repeat(2, 1fr); }
          .dash-grid { grid-template-columns: 1fr; }
        }
      `}</style>
        </div>
    );
}
