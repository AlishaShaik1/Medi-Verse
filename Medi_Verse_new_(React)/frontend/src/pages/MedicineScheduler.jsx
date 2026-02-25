import React, { useEffect, useState, useRef } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { apiFetch } from '../utils/api.js';
import { Pill, Clock, Trash2, Plus, Bell, BellOff, X } from 'lucide-react';

export default function MedicineScheduler() {
    const { user } = useAuth();
    const [medicines, setMedicines] = useState([]);
    const [activeTab, setActiveTab] = useState('schedule');
    const [countdown, setCountdown] = useState('--:--:--');
    const [nextMedName, setNextMedName] = useState('');
    const [msg, setMsg] = useState('');
    const [alarm, setAlarm] = useState(null); // medicine object triggering alarm
    const alarmAudio = useRef(null);
    const [form, setForm] = useState({ name: '', dosage: '', time: '', days: [] });

    const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

    useEffect(() => {
        if (user?._id) loadMedicines();
    }, [user]);

    // Countdown & alarm check every second
    useEffect(() => {
        const interval = setInterval(() => {
            if (medicines.length === 0) return;
            const now = new Date();
            const currentTime = now.toTimeString().substring(0, 5);
            const currentDay = now.toLocaleDateString('en-US', { weekday: 'short' });

            let nextMed = null;
            let minDiff = Infinity;

            medicines.forEach(med => {
                const [h, m] = (med.time || '00:00').split(':');
                const medTime = new Date();
                medTime.setHours(h, m, 0, 0);
                if (medTime < now) medTime.setDate(medTime.getDate() + 1);
                const diff = medTime - now;
                if (diff < minDiff) { minDiff = diff; nextMed = med; }

                // Alarm check
                const takenToday = med.history && med.history.some(h => new Date(h.date).toDateString() === now.toDateString());
                if (!takenToday && !alarm) {
                    if (med.days?.includes('Daily') || med.days?.includes(currentDay)) {
                        if (med.time === currentTime) {
                            setAlarm(med);
                            try { alarmAudio.current?.play(); } catch (e) { }
                        }
                    }
                }
            });

            if (nextMed) {
                const hrs = Math.floor(minDiff / 3600000);
                const mins = Math.floor((minDiff % 3600000) / 60000);
                const secs = Math.floor((minDiff % 60000) / 1000);
                setCountdown(`${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`);
                setNextMedName(`Next: ${nextMed.name} (${nextMed.dosage})`);
            }
        }, 1000);
        return () => clearInterval(interval);
    }, [medicines, alarm]);

    async function loadMedicines() {
        try {
            const data = await apiFetch(`/medicine/${user._id}`);
            setMedicines(data);
        } catch (e) { console.error(e); }
    }

    async function handleAdd(e) {
        e.preventDefault();
        try {
            await apiFetch('/medicine', {
                method: 'POST',
                body: JSON.stringify({
                    userId: user._id,
                    name: form.name,
                    dosage: form.dosage,
                    time: form.time,
                    days: form.days.length > 0 ? form.days : ['Daily']
                })
            });
            setForm({ name: '', dosage: '', time: '', days: [] });
            loadMedicines();
            setMsg('✅ Reminder set!');
        } catch (e) { setMsg('❌ ' + e.message); }
        setTimeout(() => setMsg(''), 3000);
    }

    async function handleDelete(id) {
        if (!confirm('Delete this reminder?')) return;
        try {
            await apiFetch(`/medicine/${id}`, { method: 'DELETE' });
            loadMedicines();
        } catch (e) { console.error(e); }
    }

    async function markTaken() {
        if (!alarm) return;
        try {
            await apiFetch(`/medicine/${alarm._id}/log`, {
                method: 'POST',
                body: JSON.stringify({ status: 'Taken' })
            });
            setMsg('✅ Marked as taken!');
            dismissAlarm();
            loadMedicines();
        } catch (e) { console.error(e); }
        setTimeout(() => setMsg(''), 3000);
    }

    function snoozeAlarm() {
        dismissAlarm();
        setMsg('💤 Snoozed for 5 minutes');
        setTimeout(() => setMsg(''), 3000);
    }

    function dismissAlarm() {
        alarmAudio.current?.pause();
        if (alarmAudio.current) alarmAudio.current.currentTime = 0;
        setAlarm(null);
    }

    function toggleDay(day) {
        setForm(prev => ({
            ...prev,
            days: prev.days.includes(day) ? prev.days.filter(d => d !== day) : [...prev.days, day]
        }));
    }

    const todayStr = new Date().toDateString();
    const todayHistory = medicines.filter(m =>
        m.history && m.history.some(h => new Date(h.date).toDateString() === todayStr)
    );

    return (
        <div className="medicine-page">
            <audio ref={alarmAudio} src="https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3" loop />

            {/* Alarm Modal */}
            {alarm && (
                <div className="alarm-overlay">
                    <div className="alarm-modal">
                        <div className="alarm-icon">⏰</div>
                        <h2>Time to take your medicine!</h2>
                        <h3>{alarm.name}</h3>
                        <p>{alarm.dosage}</p>
                        <div className="alarm-actions">
                            <button className="snooze-btn" onClick={snoozeAlarm}><BellOff size={16} /> Snooze (5m)</button>
                            <button className="taken-btn" onClick={markTaken}><Bell size={16} /> Taken</button>
                        </div>
                    </div>
                </div>
            )}

            <div className="page-header">
                <h1><Pill size={28} /> <span className="gradient-text">Medicine Schedule</span></h1>
                <p>Set reminders and track your daily medicine intake</p>
            </div>

            {msg && <div className="toast-msg">{msg}</div>}

            {/* Countdown Banner */}
            <div className="countdown-banner">
                <Clock size={24} />
                <div>
                    <h2>Next Dose In</h2>
                    <div className="countdown-time">{countdown}</div>
                    <p>{nextMedName}</p>
                </div>
            </div>

            <div className="med-layout">
                {/* Add Form */}
                <div className="med-form-card">
                    <h2>Add New Reminder</h2>
                    <form onSubmit={handleAdd}>
                        <div className="ff">
                            <input type="text" placeholder="Medicine Name" required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
                        </div>
                        <div className="ff">
                            <input type="text" placeholder="Dosage (e.g. 1 Tablet)" required value={form.dosage} onChange={e => setForm({ ...form, dosage: e.target.value })} />
                        </div>
                        <div className="ff">
                            <input type="time" required value={form.time} onChange={e => setForm({ ...form, time: e.target.value })} />
                        </div>
                        <div className="days-picker">
                            <label>Select Days:</label>
                            <div className="days-grid">
                                {DAYS.map(d => (
                                    <button key={d} type="button"
                                        className={`day-btn ${form.days.includes(d) ? 'active' : ''}`}
                                        onClick={() => toggleDay(d)}
                                    >{d}</button>
                                ))}
                            </div>
                        </div>
                        <button type="submit" className="submit-btn"><Plus size={16} /> Set Reminder</button>
                    </form>
                </div>

                {/* Schedule & History */}
                <div className="med-list-card">
                    <div className="tab-bar">
                        <button className={activeTab === 'schedule' ? 'tab active' : 'tab'} onClick={() => setActiveTab('schedule')}>📅 Schedule</button>
                        <button className={activeTab === 'history' ? 'tab active' : 'tab'} onClick={() => setActiveTab('history')}>✅ History (Today)</button>
                    </div>

                    {activeTab === 'schedule' && (
                        <div className="med-list">
                            {medicines.length === 0 ? (
                                <p className="empty-state">No medicines. Add your first reminder!</p>
                            ) : medicines.map((med, i) => (
                                <div key={med._id || i} className="med-item">
                                    <div className="med-info">
                                        <strong>{med.name}</strong>
                                        <span>💊 {med.dosage} | 🕒 {med.time}</span>
                                        <span>📅 {med.days?.join(', ') || 'Daily'}</span>
                                    </div>
                                    <button className="del-btn" onClick={() => handleDelete(med._id)}>
                                        <Trash2 size={16} />
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}

                    {activeTab === 'history' && (
                        <div className="med-list">
                            {todayHistory.length === 0 ? (
                                <p className="empty-state">No medicines taken today yet.</p>
                            ) : todayHistory.map((med, i) => {
                                const entry = [...(med.history || [])].reverse().find(h => new Date(h.date).toDateString() === todayStr);
                                return (
                                    <div key={med._id || i} className="med-item taken">
                                        <div className="med-info">
                                            <strong>{med.name}</strong>
                                            <span>({med.dosage})</span>
                                        </div>
                                        <span className="taken-badge">✅ Taken at {entry ? new Date(entry.date).toLocaleTimeString() : '—'}</span>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>

            <style jsx>{`
        .medicine-page { padding: 40px 60px; max-width: 1400px; margin: 0 auto; }
        .page-header { margin-bottom: 24px; }
        .page-header h1 { font-family: var(--font-display); font-size: 2rem; font-weight: 800; display: flex; align-items: center; gap: 12px; }
        .page-header p { color: var(--text-secondary); margin-top: 4px; }
        .toast-msg {
          padding: 14px 20px; border-radius: 14px; margin-bottom: 20px; background: #f0fdf4;
          color: #16a34a; border: 1px solid #dcfce7; font-weight: 600;
        }

        .countdown-banner {
          display: flex; align-items: center; gap: 20px; padding: 24px 30px;
          background: linear-gradient(135deg, var(--blue), var(--teal));
          color: white; border-radius: 20px; margin-bottom: 30px;
        }
        .countdown-banner h2 { font-size: 14px; font-weight: 600; text-transform: uppercase; letter-spacing: 1px; opacity: 0.8; }
        .countdown-time { font-size: 2.5rem; font-weight: 800; }
        .countdown-banner p { font-size: 14px; opacity: 0.8; }

        .med-layout { display: grid; grid-template-columns: 1fr 1.5fr; gap: 30px; }
        .med-form-card, .med-list-card {
          background: white; border-radius: 20px; padding: 30px;
          border: 1px solid #f0f4f8; box-shadow: 0 4px 20px rgba(0,0,0,0.03);
        }
        .med-form-card h2, .med-list-card h2 {
          font-size: 1.1rem; font-weight: 700; margin-bottom: 20px;
        }
        .ff { margin-bottom: 14px; }
        .ff input {
          width: 100%; padding: 14px; border-radius: 12px; border: 1px solid #e2e8f0;
          background: #fcfdfe; font-size: 14px;
        }
        .ff input:focus { border-color: var(--blue); outline: none; }
        .days-picker { margin-bottom: 16px; }
        .days-picker label { font-size: 13px; font-weight: 600; color: var(--text-secondary); display: block; margin-bottom: 8px; }
        .days-grid { display: flex; gap: 6px; flex-wrap: wrap; }
        .day-btn {
          padding: 8px 14px; border-radius: 10px; border: 1px solid #e2e8f0;
          background: #f9fbfd; font-size: 13px; cursor: pointer; transition: all 0.2s;
        }
        .day-btn.active { background: var(--blue); color: white; border-color: var(--blue); }
        .submit-btn {
          width: 100%; padding: 16px; border-radius: 14px;
          background: linear-gradient(135deg, var(--blue), var(--teal));
          color: white; font-weight: 700; display: flex; align-items: center; justify-content: center; gap: 8px;
        }

        .tab-bar { display: flex; gap: 0; margin-bottom: 20px; border-bottom: 2px solid #f0f4f8; }
        .tab {
          padding: 12px 20px; font-size: 14px; font-weight: 600;
          background: none; border: none; cursor: pointer; color: var(--text-secondary);
          border-bottom: 2px solid transparent; margin-bottom: -2px;
        }
        .tab.active { color: var(--blue); border-bottom-color: var(--blue); }

        .med-list { display: flex; flex-direction: column; gap: 10px; }
        .med-item {
          display: flex; justify-content: space-between; align-items: center;
          padding: 16px; border-radius: 14px; background: #f9fbfd; border: 1px solid #f0f4f8;
        }
        .med-item.taken { background: #f0fdf4; border-color: #dcfce7; }
        .med-info { display: flex; flex-direction: column; gap: 2px; }
        .med-info strong { font-size: 15px; color: var(--blue); }
        .med-info span { font-size: 13px; color: var(--text-secondary); }
        .del-btn {
          padding: 8px; border-radius: 10px; background: #fff5f5; color: #dc2626;
          border: 1px solid #ffe0e0; cursor: pointer;
        }
        .del-btn:hover { background: #dc2626; color: white; }
        .taken-badge { font-size: 13px; color: #16a34a; font-weight: 600; }
        .empty-state { text-align: center; padding: 40px; color: var(--text-secondary); }

        .alarm-overlay {
          position: fixed; inset: 0; background: rgba(0,0,0,0.8); z-index: 9999;
          display: flex; align-items: center; justify-content: center;
        }
        .alarm-modal {
          background: white; padding: 40px; border-radius: 24px; text-align: center;
          max-width: 400px; animation: pulse 1s infinite;
        }
        .alarm-icon { font-size: 60px; margin-bottom: 12px; }
        .alarm-modal h2 { font-size: 1.3rem; margin-bottom: 8px; }
        .alarm-modal h3 { color: var(--blue); font-size: 1.5rem; font-weight: 800; }
        .alarm-modal p { color: var(--text-secondary); margin-bottom: 20px; }
        .alarm-actions { display: flex; gap: 12px; justify-content: center; }
        .snooze-btn, .taken-btn {
          padding: 12px 24px; border-radius: 12px; font-weight: 700; display: flex; align-items: center; gap: 8px;
        }
        .snooze-btn { background: #fef9c3; color: #a16207; border: 1px solid #fde68a; }
        .taken-btn { background: #22c55e; color: white; }
        @keyframes pulse { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.02); } }

        @media (max-width: 900px) {
          .medicine-page { padding: 20px; }
          .med-layout { grid-template-columns: 1fr; }
        }
      `}</style>
        </div>
    );
}
