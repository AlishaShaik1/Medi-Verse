import React, { useEffect, useState, useCallback } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { apiFetch } from '../utils/api.js';
import { Video, FileText, RefreshCw, X, Clock, CheckCircle, Users, Calendar, ToggleLeft, ToggleRight, AlertTriangle, Thermometer, Heart as HeartIcon, Activity } from 'lucide-react';

export default function DoctorDashboard() {
    const { user } = useAuth();
    const [doctor, setDoctor] = useState(null);
    const [appointments, setAppointments] = useState([]);
    const [isOnline, setIsOnline] = useState(false);
    const [loading, setLoading] = useState(true);
    const [msg, setMsg] = useState({ text: '', type: '' });

    // Prescription modal
    const [rxModal, setRxModal] = useState(false);
    const [rxData, setRxData] = useState({ patientId: '', appointmentId: '', patientName: '', diagnosis: '', medicines: '', bp: '', sugar: '', temperature: '', notes: '' });

    const fetchDashboard = useCallback(async () => {
        if (!user?._id) return;
        try {
            const data = await apiFetch(`/doctor/dashboard/${user._id}`);
            setDoctor(data.doctor);
            setAppointments(data.appointments || []);
            setIsOnline(data.doctor?.isAvailable || false);
        } catch (e) {
            console.error('Dashboard fetch error:', e);
        } finally {
            setLoading(false);
        }
    }, [user]);

    useEffect(() => {
        fetchDashboard();
        const interval = setInterval(fetchDashboard, 15000);
        return () => clearInterval(interval);
    }, [fetchDashboard]);

    async function toggleAvailability() {
        const newStatus = !isOnline;
        setIsOnline(newStatus);
        try {
            await apiFetch('/doctor/availability', {
                method: 'PUT',
                body: JSON.stringify({ userId: user._id, isAvailable: newStatus })
            });
            setMsg({ text: newStatus ? '🟢 You are now Online — patients can see you!' : '🔴 You are now Offline', type: 'success' });
        } catch (e) {
            setIsOnline(!newStatus); // revert
            setMsg({ text: '❌ Failed to update status', type: 'error' });
        }
        setTimeout(() => setMsg({ text: '', type: '' }), 3000);
    }

    function openPrescribe(appointment) {
        const patientName = appointment.patient?.name || 'Unknown Patient';
        const patientId = appointment.patient?._id || '';
        setRxData({
            patientId,
            appointmentId: appointment._id,
            patientName,
            diagnosis: '',
            medicines: '',
            bp: '',
            sugar: '',
            temperature: '',
            notes: ''
        });
        setRxModal(true);
    }

    async function savePrescription() {
        if (!rxData.diagnosis.trim() || !rxData.medicines.trim()) {
            setMsg({ text: '⚠️ Please fill in diagnosis and medicines', type: 'error' });
            setTimeout(() => setMsg({ text: '', type: '' }), 3000);
            return;
        }

        const meds = rxData.medicines.split('\n').filter(l => l.trim()).map(line => ({
            name: line.trim(),
            dosage: '-',
            frequency: '-',
            duration: '-'
        }));

        // Build vitals notes string
        const vitalsNotes = [
            rxData.bp ? `BP: ${rxData.bp}` : '',
            rxData.sugar ? `Blood Sugar: ${rxData.sugar}` : '',
            rxData.temperature ? `Temperature: ${rxData.temperature}°F` : '',
            rxData.notes ? rxData.notes : ''
        ].filter(Boolean).join(' | ');

        try {
            // 1. Save prescription to patient's account
            const savedRx = await apiFetch('/prescriptions', {
                method: 'POST',
                body: JSON.stringify({
                    userId: rxData.patientId,
                    doctorName: user.name || 'Doctor',
                    diagnosis: rxData.diagnosis,
                    medicines: meds,
                    notes: vitalsNotes || undefined
                })
            });

            // 2. Mark appointment as Completed
            await apiFetch(`/appointments/${rxData.appointmentId}/complete`, {
                method: 'PUT',
                body: JSON.stringify({ prescriptionId: savedRx._id })
            });

            setMsg({ text: '✅ Prescription saved & appointment completed!', type: 'success' });
            setRxModal(false);
            fetchDashboard();
        } catch (e) {
            setMsg({ text: '❌ ' + e.message, type: 'error' });
        }
        setTimeout(() => setMsg({ text: '', type: '' }), 4000);
    }

    function openVideoCall(appointmentId) {
        window.open(`https://meet.jit.si/MediVerse-${appointmentId}`, '_blank');
    }

    function openMeetingRoom() {
        window.open(`https://meet.jit.si/MediVerse-Dr-${user._id}`, '_blank');
    }

    const pending = appointments.filter(a => a.status !== 'Completed');
    const completed = appointments.filter(a => a.status === 'Completed');

    if (loading) {
        return (
            <div className="doc-dash">
                <div className="doc-loading">Loading Doctor Dashboard...</div>
                <style jsx>{docStyles}</style>
            </div>
        );
    }

    return (
        <div className="doc-dash">
            {/* Header */}
            <div className="doc-header">
                <div className="doc-header-info">
                    <h1>👨‍⚕️ <span className="gradient-text">Dr. {user?.name || 'Doctor'}</span></h1>
                    <p>{doctor?.specialty || 'General Physician'} · MediVerse Dashboard</p>
                </div>
                <div className="doc-header-actions">
                    {/* Online/Offline Toggle */}
                    <button className={`avail-toggle ${isOnline ? 'online' : 'offline'}`} onClick={toggleAvailability}>
                        {isOnline ? <ToggleRight size={24} /> : <ToggleLeft size={24} />}
                        <span>{isOnline ? 'Online 🟢' : 'Offline 🔴'}</span>
                    </button>
                    <button className="refresh-btn" onClick={fetchDashboard}><RefreshCw size={16} /> Refresh</button>
                </div>
            </div>

            {/* Toast */}
            {msg.text && (
                <div className={`toast-msg ${msg.type}`}>
                    {msg.text}
                    <button onClick={() => setMsg({ text: '', type: '' })}><X size={14} /></button>
                </div>
            )}

            {/* Stats Cards */}
            <div className="doc-stats">
                <div className="doc-stat-card">
                    <div className="stat-icon-wrap blue"><Calendar size={24} /></div>
                    <div>
                        <h2>{appointments.length}</h2>
                        <span>Total Appointments</span>
                    </div>
                </div>
                <div className="doc-stat-card">
                    <div className="stat-icon-wrap orange"><Clock size={24} /></div>
                    <div>
                        <h2>{pending.length}</h2>
                        <span>Pending Patients</span>
                    </div>
                </div>
                <div className="doc-stat-card">
                    <div className="stat-icon-wrap green"><CheckCircle size={24} /></div>
                    <div>
                        <h2>{completed.length}</h2>
                        <span>Completed Today</span>
                    </div>
                </div>
                <div className="doc-stat-card meeting-card" onClick={openMeetingRoom}>
                    <div className="stat-icon-wrap purple"><Video size={24} /></div>
                    <div>
                        <h2 style={{ fontSize: '1rem' }}>📹 Instant Meeting</h2>
                        <span>Open Consultation Room</span>
                    </div>
                </div>
            </div>

            {/* Pending Appointments */}
            <div className="doc-section">
                <h3>⏳ Pending Patients</h3>
                {pending.length === 0 ? (
                    <div className="doc-empty">No pending appointments. All caught up! 🎉</div>
                ) : (
                    <div className="appt-list">
                        {pending.map(appt => {
                            const patientName = appt.patient?.name || 'Unknown Patient';
                            const patientId = appt.patient?._id || '';
                            return (
                                <div key={appt._id} className={`appt-card pending ${(appt.reason?.startsWith('🚨') || appt.isEmergency) ? 'emergency' : ''}`}>
                                    <div className="appt-left">
                                        <div className={`appt-token ${(appt.reason?.startsWith('🚨') || appt.isEmergency) ? 'emg' : ''}`}>#{appt.tokenNumber || '—'}</div>
                                        <div className="appt-info">
                                            <h4>
                                                {(appt.reason?.startsWith('🚨') || appt.isEmergency) && <span className="emg-badge">🚨 EMERGENCY</span>}
                                                {patientName}
                                            </h4>
                                            <div className="appt-meta">
                                                <span className={`status-badge ${appt.status?.toLowerCase()}`}>{appt.status}</span>
                                                <span className="appt-time"><Clock size={12} /> {appt.time || '—'}</span>
                                            </div>
                                            <p className="appt-reason">{appt.reason || 'No reason specified'}</p>
                                        </div>
                                    </div>
                                    <div className="appt-actions">
                                        <button className="action-btn video" onClick={() => openVideoCall(appt._id)}>
                                            <Video size={16} /> Video Call
                                        </button>
                                        {patientId ? (
                                            <button className="action-btn prescribe" onClick={() => openPrescribe(appt)}>
                                                <FileText size={16} /> Prescribe
                                            </button>
                                        ) : (
                                            <button className="action-btn disabled" disabled>Guest User</button>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* Completed Appointments */}
            <div className="doc-section">
                <h3>✅ Completed Checks</h3>
                {completed.length === 0 ? (
                    <div className="doc-empty">No completed appointments yet.</div>
                ) : (
                    <div className="appt-list">
                        {completed.map(appt => {
                            const patientName = appt.patient?.name || 'Unknown Patient';
                            return (
                                <div key={appt._id} className="appt-card completed">
                                    <div className="appt-left">
                                        <div className="appt-token done">#{appt.tokenNumber || '—'}</div>
                                        <div className="appt-info">
                                            <h4>{patientName}</h4>
                                            <div className="appt-meta">
                                                <span className="status-badge completed">Completed</span>
                                                <span className="appt-time"><Clock size={12} /> {appt.time || '—'}</span>
                                            </div>
                                            <p className="appt-reason">{appt.reason || 'No reason specified'}</p>
                                        </div>
                                    </div>
                                    <div className="appt-actions">
                                        <span className="completed-label">✅ Done</span>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* Prescription Modal */}
            {rxModal && (
                <div className="rx-overlay" onClick={e => { if (e.target === e.currentTarget) setRxModal(false); }}>
                    <div className="rx-modal">
                        <div className="rx-header">
                            <h2><FileText size={22} /> Write Prescription</h2>
                            <button onClick={() => setRxModal(false)}><X size={20} /></button>
                        </div>
                        <div className="rx-patient">
                            Patient: <strong>{rxData.patientName}</strong>
                        </div>
                        <div className="rx-body">
                            <label>Diagnosis</label>
                            <input
                                type="text"
                                placeholder="e.g. Flu, Viral Fever"
                                value={rxData.diagnosis}
                                onChange={e => setRxData({ ...rxData, diagnosis: e.target.value })}
                            />

                            {/* Vitals Section */}
                            <div className="vitals-section">
                                <h4><Activity size={16} /> Patient Vitals</h4>
                                <div className="vitals-grid">
                                    <div className="vital-field">
                                        <label><HeartIcon size={14} /> Blood Pressure</label>
                                        <input
                                            type="text"
                                            placeholder="e.g. 120/80 mmHg"
                                            value={rxData.bp}
                                            onChange={e => setRxData({ ...rxData, bp: e.target.value })}
                                        />
                                    </div>
                                    <div className="vital-field">
                                        <label>🩸 Blood Sugar</label>
                                        <input
                                            type="text"
                                            placeholder="e.g. 110 mg/dL"
                                            value={rxData.sugar}
                                            onChange={e => setRxData({ ...rxData, sugar: e.target.value })}
                                        />
                                    </div>
                                    <div className="vital-field">
                                        <label><Thermometer size={14} /> Temperature</label>
                                        <input
                                            type="text"
                                            placeholder="e.g. 98.6"
                                            value={rxData.temperature}
                                            onChange={e => setRxData({ ...rxData, temperature: e.target.value })}
                                        />
                                    </div>
                                </div>
                            </div>

                            <label>Medicines <span className="rx-hint">(one per line: Name Dosage Frequency)</span></label>
                            <textarea
                                rows={5}
                                placeholder={"Paracetamol 500mg 1-0-1\nCetirizine 10mg 0-0-1\nVitamin C 500mg 1-1-1"}
                                value={rxData.medicines}
                                onChange={e => setRxData({ ...rxData, medicines: e.target.value })}
                            />

                            <label>Notes <span className="rx-hint">(additional instructions for the patient)</span></label>
                            <textarea
                                rows={2}
                                placeholder="Rest for 3 days, drink plenty of fluids..."
                                value={rxData.notes}
                                onChange={e => setRxData({ ...rxData, notes: e.target.value })}
                            />

                            <button className="rx-save-btn" onClick={savePrescription}>
                                Save Prescription & Complete Appointment
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <style jsx>{docStyles}</style>
        </div>
    );
}

const docStyles = `
    .doc-dash { padding: 40px 60px; max-width: 1400px; margin: 0 auto; }
    .doc-loading { text-align: center; padding: 80px; font-size: 18px; color: var(--text-secondary); }

    .doc-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; flex-wrap: wrap; gap: 16px; }
    .doc-header h1 { font-family: var(--font-display); font-size: 2rem; font-weight: 800; display: flex; align-items: center; gap: 12px; }
    .doc-header p { color: var(--text-secondary); margin-top: 4px; }
    .doc-header-actions { display: flex; align-items: center; gap: 12px; }

    .avail-toggle {
        display: flex; align-items: center; gap: 10px; padding: 12px 24px;
        border-radius: 14px; font-weight: 700; font-size: 15px; cursor: pointer;
        border: 2px solid; transition: all 0.3s;
    }
    .avail-toggle.online { background: #f0fdf4; color: #16a34a; border-color: #86efac; }
    .avail-toggle.offline { background: #fef2f2; color: #dc2626; border-color: #fecaca; }
    .avail-toggle:hover { transform: scale(1.02); }

    .refresh-btn {
        display: flex; align-items: center; gap: 6px; padding: 12px 20px;
        border-radius: 12px; background: #eff6ff; color: var(--blue);
        border: 1px solid #dbeafe; font-weight: 600; cursor: pointer;
        font-size: 14px; transition: all 0.2s;
    }
    .refresh-btn:hover { background: var(--blue); color: white; }

    .toast-msg {
        padding: 14px 20px; border-radius: 14px; margin-bottom: 20px;
        display: flex; justify-content: space-between; align-items: center; font-weight: 600;
    }
    .toast-msg.success { background: #f0fdf4; color: #16a34a; border: 1px solid #dcfce7; }
    .toast-msg.error { background: #fef2f2; color: #dc2626; border: 1px solid #fecaca; }
    .toast-msg button { background: none; border: none; cursor: pointer; color: inherit; }

    .doc-stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 18px; margin-bottom: 36px; }
    .doc-stat-card {
        background: white; border: 1px solid #f0f4f8; border-radius: 18px; padding: 24px;
        display: flex; align-items: center; gap: 18px; box-shadow: 0 4px 12px rgba(0,0,0,0.03);
        transition: transform 0.2s;
    }
    .doc-stat-card:hover { transform: translateY(-3px); }
    .meeting-card { cursor: pointer; background: linear-gradient(135deg, #f5f3ff, #ede9fe); border-color: #ddd6fe; }
    .meeting-card:hover { transform: translateY(-3px); box-shadow: 0 8px 24px rgba(124,58,237,0.12); }
    .stat-icon-wrap {
        width: 52px; height: 52px; border-radius: 14px; display: flex;
        align-items: center; justify-content: center; flex-shrink: 0;
    }
    .stat-icon-wrap.blue { background: #eff6ff; color: var(--blue); }
    .stat-icon-wrap.orange { background: #fff7ed; color: #ea580c; }
    .stat-icon-wrap.green { background: #f0fdf4; color: #16a34a; }
    .stat-icon-wrap.purple { background: #f5f3ff; color: #7c3aed; }
    .doc-stat-card h2 { font-size: 1.8rem; font-weight: 800; line-height: 1; }
    .doc-stat-card span { font-size: 13px; color: var(--text-secondary); }

    .doc-section { margin-bottom: 36px; }
    .doc-section h3 { font-size: 1.2rem; font-weight: 700; margin-bottom: 16px; }
    .doc-empty { padding: 30px; text-align: center; color: var(--text-secondary); background: #f9fafb; border-radius: 14px; }

    .appt-list { display: flex; flex-direction: column; gap: 14px; }
    .appt-card {
        background: white; border: 1px solid #f0f4f8; border-radius: 16px; padding: 20px 24px;
        display: flex; justify-content: space-between; align-items: center;
        box-shadow: 0 2px 8px rgba(0,0,0,0.02); transition: all 0.2s; flex-wrap: wrap; gap: 14px;
    }
    .appt-card.pending { border-left: 5px solid var(--blue); }
    .appt-card.pending.emergency { border-left: 5px solid #dc2626; background: #fffbfb; }
    .appt-card.completed { border-left: 5px solid #22c55e; opacity: 0.75; }
    .appt-card:hover { transform: translateY(-2px); box-shadow: 0 6px 20px rgba(0,0,0,0.05); }
    .appt-token.emg { background: #dc2626; }
    .emg-badge {
        background: #dc2626; color: white; padding: 2px 8px; border-radius: 6px;
        font-size: 11px; font-weight: 700; margin-right: 6px;
    }

    .appt-left { display: flex; align-items: center; gap: 16px; }
    .appt-token {
        min-width: 52px; height: 52px; border-radius: 14px; background: var(--blue); color: white;
        display: flex; align-items: center; justify-content: center;
        font-weight: 800; font-size: 16px;
    }
    .appt-token.done { background: #22c55e; }
    .appt-info h4 { font-size: 16px; font-weight: 700; margin-bottom: 4px; }
    .appt-meta { display: flex; align-items: center; gap: 10px; margin-bottom: 4px; }
    .status-badge {
        padding: 3px 10px; border-radius: 8px; font-size: 11px; font-weight: 700;
        text-transform: uppercase; letter-spacing: 0.3px;
    }
    .status-badge.scheduled { background: #eff6ff; color: var(--blue); }
    .status-badge.waiting { background: #fff7ed; color: #ea580c; }
    .status-badge.completed { background: #f0fdf4; color: #16a34a; }
    .appt-time { display: flex; align-items: center; gap: 4px; font-size: 12px; color: var(--text-muted); }
    .appt-reason { font-size: 13px; color: var(--text-secondary); }

    .appt-actions { display: flex; gap: 10px; align-items: center; }
    .action-btn {
        display: flex; align-items: center; gap: 6px; padding: 10px 18px;
        border-radius: 12px; font-size: 13px; font-weight: 600;
        cursor: pointer; border: none; transition: all 0.2s;
    }
    .action-btn.video { background: #eff6ff; color: #0369a1; }
    .action-btn.video:hover { background: #0369a1; color: white; }
    .action-btn.prescribe { background: linear-gradient(135deg, var(--blue), var(--teal)); color: white; }
    .action-btn.prescribe:hover { transform: scale(1.03); }
    .action-btn.disabled { background: #f3f4f6; color: #9ca3af; cursor: not-allowed; }
    .completed-label { font-size: 14px; color: #22c55e; font-weight: 700; }

    /* Rx Modal */
    .rx-overlay {
        position: fixed; inset: 0; background: rgba(0,0,0,0.5); z-index: 9999;
        display: flex; align-items: center; justify-content: center; padding: 20px;
        backdrop-filter: blur(4px);
    }
    .rx-modal {
        background: white; border-radius: 24px; max-width: 580px; width: 100%;
        animation: slideUp 0.3s ease-out; overflow: hidden; max-height: 90vh; overflow-y: auto;
    }
    @keyframes slideUp { from { transform: translateY(20px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
    .rx-header {
        padding: 20px 24px; display: flex; justify-content: space-between; align-items: center;
        border-bottom: 1px solid #f0f4f8;
    }
    .rx-header h2 { font-size: 1.2rem; font-weight: 700; display: flex; align-items: center; gap: 8px; }
    .rx-header button { background: none; border: none; cursor: pointer; color: var(--text-muted); }
    .rx-patient {
        padding: 14px 24px; background: #eff6ff; font-size: 14px; color: var(--blue);
    }
    .rx-body { padding: 24px; }
    .rx-body label { display: block; font-size: 14px; font-weight: 700; margin-bottom: 6px; margin-top: 14px; }
    .rx-body label:first-child { margin-top: 0; }
    .rx-hint { font-weight: 400; color: var(--text-muted); font-size: 12px; }
    .rx-body input, .rx-body textarea {
        width: 100%; padding: 14px; border-radius: 12px; border: 1px solid #e2e8f0;
        background: #fcfdfe; font-size: 14px; font-family: inherit; resize: vertical;
    }
    .rx-body input:focus, .rx-body textarea:focus { border-color: var(--blue); outline: none; }
    .rx-save-btn {
        width: 100%; padding: 16px; margin-top: 20px; border-radius: 14px;
        background: linear-gradient(135deg, var(--blue), var(--teal)); color: white;
        font-weight: 700; font-size: 15px; border: none; cursor: pointer;
        transition: all 0.2s;
    }
    .rx-save-btn:hover { transform: translateY(-2px); box-shadow: 0 6px 24px rgba(0,119,255,0.3); }

    .vitals-section {
        margin-top: 16px; padding: 16px; background: #f8fafc;
        border-radius: 14px; border: 1px solid #e2e8f0;
    }
    .vitals-section h4 {
        font-size: 14px; font-weight: 700; margin-bottom: 12px;
        display: flex; align-items: center; gap: 6px; color: var(--text-primary);
    }
    .vitals-grid { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 10px; }
    .vital-field label {
        font-size: 12px !important; font-weight: 600 !important;
        display: flex !important; align-items: center; gap: 4px;
        margin-bottom: 4px !important; margin-top: 0 !important;
    }
    .vital-field input {
        padding: 10px !important; font-size: 13px !important;
    }

    @media (max-width: 900px) {
        .doc-dash { padding: 20px; }
        .doc-header { flex-direction: column; align-items: flex-start; }
        .doc-stats { grid-template-columns: 1fr 1fr; }
        .appt-card { flex-direction: column; align-items: flex-start; }
    }
`;
