import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { apiFetch } from '../utils/api.js';
import { Calendar, Clock, User, FileText, Video, Trash2, X, AlertTriangle } from 'lucide-react';

export default function Appointments() {
    const { user } = useAuth();
    const [doctors, setDoctors] = useState([]);
    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [msg, setMsg] = useState({ text: '', type: '' });
    const [form, setForm] = useState({ doctorName: '', doctorId: '', date: '', time: '', reason: '', isEmergency: false });
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        loadDoctors();
        if (user?._id) loadAppointments();
    }, [user]);

    async function loadDoctors() {
        try {
            const data = await apiFetch('/doctors');
            setDoctors(data);
        } catch (e) { console.error(e); }
    }

    async function loadAppointments() {
        setLoading(true);
        try {
            const data = await apiFetch(`/appointments/${user._id}`);
            setAppointments(data);
        } catch (e) { console.error(e); }
        setLoading(false);
    }

    async function handleBook(e) {
        e.preventDefault();
        if (!user?._id) { setMsg({ text: 'Please login first', type: 'error' }); return; }
        setSubmitting(true);
        try {
            const result = await apiFetch('/appointments', {
                method: 'POST',
                body: JSON.stringify({
                    patientId: user._id,
                    doctorName: form.doctorName,
                    doctorId: form.doctorId,
                    date: form.date,
                    time: form.time,
                    reason: form.isEmergency ? `🚨 EMERGENCY: ${form.reason}` : form.reason,
                    isEmergency: form.isEmergency
                })
            });
            setMsg({ text: '✅ ' + (result.message || 'Appointment booked!'), type: 'success' });
            setForm({ doctorName: '', doctorId: '', date: '', time: '', reason: '', isEmergency: false });
            loadAppointments();
        } catch (err) {
            setMsg({ text: '❌ ' + err.message, type: 'error' });
        }
        setSubmitting(false);
        setTimeout(() => setMsg({ text: '', type: '' }), 5000);
    }

    async function handleCancel(id) {
        if (!confirm('Are you sure you want to cancel?')) return;
        try {
            await apiFetch(`/appointments/${id}`, { method: 'DELETE' });
            setMsg({ text: 'Appointment cancelled', type: 'success' });
            loadAppointments();
        } catch (e) { setMsg({ text: 'Failed to cancel', type: 'error' }); }
        setTimeout(() => setMsg({ text: '', type: '' }), 3000);
    }

    function handleDoctorChange(e) {
        const sel = e.target.options[e.target.selectedIndex];
        setForm({ ...form, doctorName: sel.value, doctorId: sel.dataset.id || '' });
    }

    // Sort: completed first (newest first), then pending
    const sorted = [...appointments].sort((a, b) => {
        const aCompleted = a.status === 'Completed' ? 0 : 1;
        const bCompleted = b.status === 'Completed' ? 0 : 1;
        if (aCompleted !== bCompleted) return aCompleted - bCompleted;
        return new Date(b.date) - new Date(a.date);
    });

    return (
        <div className="appointments-page">
            <div className="page-header">
                <h1><Calendar size={28} /> <span className="gradient-text">Book an Appointment</span></h1>
                <p>Select a doctor, pick a time, and confirm your visit</p>
            </div>

            {msg.text && (
                <div className={`toast-msg ${msg.type}`}>
                    {msg.text}
                    <button onClick={() => setMsg({ text: '', type: '' })}><X size={14} /></button>
                </div>
            )}

            <div className="apt-layout">
                {/* Booking Form */}
                <div className="apt-form-card">
                    <h2>📋 New Booking</h2>
                    <form onSubmit={handleBook}>
                        <div className="form-field">
                            <label>Choose Doctor (Live Availability)</label>
                            <select required value={form.doctorName} onChange={handleDoctorChange}>
                                <option value="">-- Select a Doctor --</option>
                                {doctors.map((doc, i) => (
                                    <option key={doc._id || i} value={doc.name} data-id={doc.userId}>
                                        {doc.name} - {doc.specialty} [{doc.isAvailable ? '🟢 Online' : '🔴 Offline'}]
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div className="form-row">
                            <div className="form-field">
                                <label>Date</label>
                                <input type="date" required value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} />
                            </div>
                            <div className="form-field">
                                <label>Time</label>
                                <input type="time" required value={form.time} onChange={e => setForm({ ...form, time: e.target.value })} />
                            </div>
                        </div>
                        <div className="form-field">
                            <label>Reason for Visit</label>
                            <textarea rows={3} placeholder="Describe your symptoms..." value={form.reason} onChange={e => setForm({ ...form, reason: e.target.value })} />
                        </div>

                        {/* Emergency Toggle */}
                        <div className={`emergency-toggle ${form.isEmergency ? 'active' : ''}`} onClick={() => setForm({ ...form, isEmergency: !form.isEmergency })}>
                            <AlertTriangle size={18} />
                            <div>
                                <strong>🚨 Emergency Appointment</strong>
                                <span>Mark this as an urgent/emergency visit</span>
                            </div>
                            <div className={`toggle-switch ${form.isEmergency ? 'on' : ''}`}>
                                <div className="toggle-dot" />
                            </div>
                        </div>

                        <button type="submit" className={`submit-btn ${form.isEmergency ? 'emergency' : ''}`} disabled={submitting}>
                            {submitting ? 'Booking...' : form.isEmergency ? '🚨 Book Emergency Appointment' : 'Confirm Booking'}
                        </button>
                    </form>
                </div>

                {/* My Appointments */}
                <div className="apt-list-card">
                    <h2>🗓️ My Appointments</h2>
                    {loading ? (
                        <div className="loading-state">Loading…</div>
                    ) : sorted.length === 0 ? (
                        <div className="empty-state">No appointments yet. Book your first one!</div>
                    ) : (
                        <div className="apt-list">
                            {sorted.map((apt, i) => {
                                const isEmergency = apt.reason?.startsWith('🚨') || apt.isEmergency;
                                return (
                                    <div key={apt._id || i} className={`apt-item ${isEmergency ? 'emergency-item' : ''}`}>
                                        <div className="apt-left">
                                            <div className="apt-datetime">
                                                <Calendar size={14} /> {new Date(apt.date).toLocaleDateString()}
                                                <Clock size={14} /> {apt.time}
                                                {apt.tokenNumber && <span className="token-num">Token #{apt.tokenNumber}</span>}
                                            </div>
                                            <strong>
                                                {isEmergency && <span className="emg-badge">🚨 EMERGENCY</span>}
                                                {apt.doctorName}
                                            </strong>
                                            {apt.reason && <span className="apt-reason-text">{apt.reason}</span>}
                                            <span className={`apt-badge ${apt.status?.toLowerCase()}`}>
                                                {apt.status}
                                            </span>
                                        </div>
                                        <div className="apt-right">
                                            {apt.status !== 'Completed' ? (
                                                <>
                                                    <a href={`https://meet.jit.si/MediVerse-${apt._id}`} target="_blank" rel="noreferrer" className="call-btn">
                                                        <Video size={14} /> Join Call
                                                    </a>
                                                    <button className="cancel-btn" onClick={() => handleCancel(apt._id)}>
                                                        <Trash2 size={14} />
                                                    </button>
                                                </>
                                            ) : (
                                                <span className="done-badge">✅ Done</span>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>

            <style jsx>{`
        .appointments-page { padding: 40px 60px; max-width: 1400px; margin: 0 auto; }
        .page-header { margin-bottom: 30px; }
        .page-header h1 { font-family: var(--font-display); font-size: 2rem; font-weight: 800; display: flex; align-items: center; gap: 12px; }
        .page-header p { color: var(--text-secondary); margin-top: 4px; }

        .toast-msg {
          padding: 14px 20px; border-radius: 14px; margin-bottom: 20px;
          display: flex; justify-content: space-between; align-items: center;
          font-size: 14px; font-weight: 600;
        }
        .toast-msg.success { background: #f0fdf4; color: #16a34a; border: 1px solid #dcfce7; }
        .toast-msg.error { background: #fff5f5; color: #dc2626; border: 1px solid #ffe0e0; }
        .toast-msg button { background: none; border: none; cursor: pointer; color: inherit; }

        .apt-layout { display: grid; grid-template-columns: 1fr 1.2fr; gap: 30px; }

        .apt-form-card, .apt-list-card {
          background: white; border-radius: 20px; padding: 30px;
          border: 1px solid #f0f4f8; box-shadow: 0 4px 20px rgba(0,0,0,0.03);
        }
        .apt-form-card h2, .apt-list-card h2 {
          font-size: 1.1rem; font-weight: 700; margin-bottom: 20px;
          padding-bottom: 14px; border-bottom: 1px solid #f0f4f8;
        }

        .form-field { margin-bottom: 18px; }
        .form-field label { display: block; font-size: 13px; font-weight: 600; color: var(--text-secondary); margin-bottom: 6px; }
        .form-field input, .form-field select, .form-field textarea {
          width: 100%; padding: 14px; border-radius: 12px; border: 1px solid #e2e8f0;
          background: #fcfdfe; font-size: 14px; transition: border-color 0.2s;
        }
        .form-field input:focus, .form-field select:focus, .form-field textarea:focus {
          border-color: var(--blue); outline: none; box-shadow: 0 0 0 3px rgba(0,119,255,0.05);
        }
        .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }

        /* Emergency Toggle */
        .emergency-toggle {
          display: flex; align-items: center; gap: 12px; padding: 16px;
          border-radius: 14px; cursor: pointer; margin-bottom: 18px;
          background: #fafafa; border: 2px solid #e5e7eb; transition: all 0.3s;
        }
        .emergency-toggle:hover { border-color: #fca5a5; }
        .emergency-toggle.active { background: #fef2f2; border-color: #dc2626; }
        .emergency-toggle strong { display: block; font-size: 14px; }
        .emergency-toggle span { font-size: 12px; color: var(--text-secondary); }
        .emergency-toggle .toggle-switch {
          margin-left: auto; width: 44px; height: 24px; border-radius: 12px;
          background: #d1d5db; position: relative; transition: all 0.3s; flex-shrink: 0;
        }
        .emergency-toggle .toggle-switch.on { background: #dc2626; }
        .toggle-dot {
          width: 18px; height: 18px; border-radius: 50%; background: white;
          position: absolute; top: 3px; left: 3px; transition: all 0.3s;
          box-shadow: 0 1px 3px rgba(0,0,0,0.2);
        }
        .toggle-switch.on .toggle-dot { left: 23px; }

        .submit-btn {
          width: 100%; padding: 16px; border-radius: 14px;
          background: linear-gradient(135deg, var(--blue), var(--teal));
          color: white; font-weight: 700; font-size: 15px; transition: all 0.2s;
          box-shadow: 0 6px 20px rgba(0,119,255,0.2); border: none; cursor: pointer;
        }
        .submit-btn.emergency {
          background: linear-gradient(135deg, #dc2626, #ef4444);
          box-shadow: 0 6px 20px rgba(220,38,38,0.3);
          animation: emergencyPulse 1.5s ease-in-out infinite;
        }
        @keyframes emergencyPulse {
          0%, 100% { box-shadow: 0 6px 20px rgba(220,38,38,0.3); }
          50% { box-shadow: 0 6px 30px rgba(220,38,38,0.5); }
        }
        .submit-btn:hover:not(:disabled) { transform: translateY(-2px); }
        .submit-btn:disabled { opacity: 0.7; cursor: wait; }

        .loading-state, .empty-state { text-align: center; padding: 40px; color: var(--text-secondary); }

        .apt-list { display: flex; flex-direction: column; gap: 12px; }
        .apt-item {
          display: flex; justify-content: space-between; align-items: center;
          padding: 16px; border-radius: 14px; background: #f9fbfd; border: 1px solid #f0f4f8;
          transition: all 0.2s;
        }
        .apt-item.emergency-item { border-left: 4px solid #dc2626; background: #fffbfb; }
        .apt-left { display: flex; flex-direction: column; gap: 4px; }
        .apt-datetime { display: flex; align-items: center; gap: 6px; font-size: 13px; color: var(--text-secondary); flex-wrap: wrap; }
        .token-num {
          background: var(--blue); color: white; padding: 2px 8px; border-radius: 6px;
          font-size: 11px; font-weight: 700;
        }
        .emg-badge {
          background: #dc2626; color: white; padding: 2px 8px; border-radius: 6px;
          font-size: 11px; font-weight: 700; margin-right: 6px;
        }
        .apt-reason-text { font-size: 12px; color: var(--text-muted); }
        .apt-badge {
          font-size: 12px; font-weight: 700; padding: 3px 10px; border-radius: 6px; display: inline-block; width: fit-content;
        }
        .apt-badge.waiting { background: #fef9c3; color: #a16207; }
        .apt-badge.scheduled { background: #dbeafe; color: #1d4ed8; }
        .apt-badge.completed { background: #dcfce7; color: #16a34a; }
        .apt-right { display: flex; align-items: center; gap: 8px; }
        .call-btn {
          display: flex; align-items: center; gap: 4px; padding: 8px 14px; border-radius: 10px;
          background: var(--blue); color: white; font-size: 12px; font-weight: 600;
        }
        .cancel-btn {
          padding: 8px; border-radius: 10px; background: #fff5f5; color: #dc2626;
          border: 1px solid #ffe0e0; cursor: pointer;
        }
        .cancel-btn:hover { background: #dc2626; color: white; }
        .done-badge { font-size: 13px; color: #16a34a; font-weight: 600; }

        @media (max-width: 900px) {
          .appointments-page { padding: 20px; }
          .apt-layout { grid-template-columns: 1fr; }
        }
      `}</style>
        </div>
    );
}
