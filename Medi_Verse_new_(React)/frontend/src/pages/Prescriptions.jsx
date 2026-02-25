import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { apiFetch } from '../utils/api.js';
import { FileText, Plus, X } from 'lucide-react';

export default function Prescriptions() {
    const { user } = useAuth();
    const [prescriptions, setPrescriptions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [msg, setMsg] = useState('');
    const [medRows, setMedRows] = useState([{ name: '', dosage: '', frequency: '' }]);
    const [form, setForm] = useState({ doctorName: '', hospitalName: '', diagnosis: '', date: '', notes: '' });

    useEffect(() => {
        if (user?._id) loadPrescriptions();
    }, [user]);

    async function loadPrescriptions() {
        setLoading(true);
        try {
            const data = await apiFetch(`/prescriptions/${user._id}`);
            setPrescriptions(data);
        } catch (e) { console.error(e); }
        setLoading(false);
    }

    function addMedRow() {
        setMedRows([...medRows, { name: '', dosage: '', frequency: '' }]);
    }

    function updateMedRow(idx, field, value) {
        const rows = [...medRows];
        rows[idx][field] = value;
        setMedRows(rows);
    }

    function removeMedRow(idx) {
        if (medRows.length <= 1) return;
        setMedRows(medRows.filter((_, i) => i !== idx));
    }

    async function handleSubmit(e) {
        e.preventDefault();
        if (!user?._id) return;
        try {
            await apiFetch('/prescriptions', {
                method: 'POST',
                body: JSON.stringify({
                    userId: user._id,
                    doctorName: form.doctorName,
                    hospitalName: form.hospitalName,
                    diagnosis: form.diagnosis,
                    date: form.date,
                    notes: form.notes,
                    medicines: medRows.map(m => ({ name: m.name, dosage: m.dosage, frequency: m.frequency, duration: 'N/A' }))
                })
            });
            setMsg('✅ Prescription Saved!');
            setForm({ doctorName: '', hospitalName: '', diagnosis: '', date: '', notes: '' });
            setMedRows([{ name: '', dosage: '', frequency: '' }]);
            loadPrescriptions();
        } catch (err) {
            setMsg('❌ ' + err.message);
        }
        setTimeout(() => setMsg(''), 4000);
    }

    return (
        <div className="prescriptions-page">
            <div className="page-header">
                <h1><FileText size={28} /> <span className="gradient-text">My Digital Prescriptions</span></h1>
                <p>Add and view your medical records digitally</p>
            </div>

            {msg && <div className="toast-msg">{msg}</div>}

            <div className="rx-layout">
                {/* Add Form */}
                <div className="rx-form-card">
                    <h2>➕ Add New Record</h2>
                    <form onSubmit={handleSubmit}>
                        <div className="ff">
                            <label>Doctor Name</label>
                            <input type="text" placeholder="Dr. Smith" required value={form.doctorName} onChange={e => setForm({ ...form, doctorName: e.target.value })} />
                        </div>
                        <div className="ff">
                            <label>Hospital / Clinic</label>
                            <input type="text" placeholder="City Clinic" value={form.hospitalName} onChange={e => setForm({ ...form, hospitalName: e.target.value })} />
                        </div>
                        <div className="ff">
                            <label>Diagnosis</label>
                            <input type="text" placeholder="Viral Fever" required value={form.diagnosis} onChange={e => setForm({ ...form, diagnosis: e.target.value })} />
                        </div>
                        <div className="ff">
                            <label>Date</label>
                            <input type="date" required value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} />
                        </div>

                        <h3 className="meds-heading">💊 Medicines</h3>
                        {medRows.map((row, i) => (
                            <div key={i} className="med-row-input">
                                <input type="text" placeholder="Medicine Name" required value={row.name} onChange={e => updateMedRow(i, 'name', e.target.value)} />
                                <div className="med-row-sub">
                                    <input type="text" placeholder="Dosage (500mg)" required value={row.dosage} onChange={e => updateMedRow(i, 'dosage', e.target.value)} />
                                    <input type="text" placeholder="Freq (1-0-1)" required value={row.frequency} onChange={e => updateMedRow(i, 'frequency', e.target.value)} />
                                    {medRows.length > 1 && (
                                        <button type="button" className="remove-med-btn" onClick={() => removeMedRow(i)}><X size={14} /></button>
                                    )}
                                </div>
                            </div>
                        ))}
                        <button type="button" className="add-med-btn" onClick={addMedRow}><Plus size={14} /> Add Another</button>

                        <div className="ff">
                            <label>Doctor's Notes</label>
                            <textarea rows={3} placeholder="Drink plenty of water..." value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} />
                        </div>

                        <button type="submit" className="submit-btn">Save Record</button>
                    </form>
                </div>

                {/* History */}
                <div className="rx-history-card">
                    <h2>📜 Prescription History</h2>
                    {loading ? (
                        <p className="loading-state">Loading…</p>
                    ) : prescriptions.length === 0 ? (
                        <p className="empty-state">No prescriptions found. Add your first digital record!</p>
                    ) : (
                        <div className="rx-list">
                            {prescriptions.map((p, i) => (
                                <div key={p._id || i} className="rx-card">
                                    <div className="rx-card-header">
                                        <h4>{p.hospitalName || 'Clinic'}</h4>
                                        <span>{new Date(p.date).toDateString()}</span>
                                    </div>
                                    <div className="rx-doctor">👨‍⚕️ {p.doctorName} <span className="rx-diag-badge">{p.diagnosis}</span></div>
                                    <div className="rx-meds-section">
                                        <h5>Prescribed Medicines:</h5>
                                        <ul>
                                            {(p.medicines || []).map((m, j) => (
                                                <li key={j}><strong>{m.name}</strong> – {m.dosage} ({m.frequency})</li>
                                            ))}
                                        </ul>
                                    </div>
                                    {p.notes && <div className="rx-notes">📝 Note: {p.notes}</div>}
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            <style jsx>{`
        .prescriptions-page { padding: 40px 60px; max-width: 1400px; margin: 0 auto; }
        .page-header { margin-bottom: 30px; }
        .page-header h1 { font-family: var(--font-display); font-size: 2rem; font-weight: 800; display: flex; align-items: center; gap: 12px; }
        .page-header p { color: var(--text-secondary); margin-top: 4px; }
        .toast-msg {
          padding: 14px 20px; border-radius: 14px; margin-bottom: 20px; background: #f0fdf4;
          color: #16a34a; border: 1px solid #dcfce7; font-weight: 600;
        }

        .rx-layout { display: grid; grid-template-columns: 1fr 1.5fr; gap: 30px; }

        .rx-form-card, .rx-history-card {
          background: white; border-radius: 20px; padding: 30px;
          border: 1px solid #f0f4f8; box-shadow: 0 4px 20px rgba(0,0,0,0.03);
        }
        .rx-form-card h2, .rx-history-card h2 {
          font-size: 1.1rem; font-weight: 700; margin-bottom: 20px;
          padding-bottom: 14px; border-bottom: 1px solid #f0f4f8;
        }
        .ff { margin-bottom: 16px; }
        .ff label { display: block; font-size: 13px; font-weight: 600; color: var(--text-secondary); margin-bottom: 6px; }
        .ff input, .ff textarea {
          width: 100%; padding: 12px; border-radius: 12px; border: 1px solid #e2e8f0;
          background: #fcfdfe; font-size: 14px;
        }
        .ff input:focus, .ff textarea:focus { border-color: var(--blue); outline: none; }

        .meds-heading { font-size: 15px; font-weight: 700; margin: 16px 0 10px; color: var(--blue); }
        .med-row-input { margin-bottom: 10px; }
        .med-row-input input {
          width: 100%; padding: 10px; border-radius: 10px; border: 1px solid #e2e8f0;
          font-size: 13px; margin-bottom: 6px;
        }
        .med-row-sub { display: flex; gap: 8px; align-items: center; }
        .remove-med-btn {
          padding: 6px; border-radius: 8px; background: #fff5f5; color: #dc2626;
          border: 1px solid #ffe0e0; cursor: pointer;
        }
        .add-med-btn {
          display: flex; align-items: center; gap: 6px; padding: 8px 14px; border-radius: 10px;
          background: #f0f4f8; border: 1px solid #e2e8f0; font-size: 13px; cursor: pointer;
          margin-bottom: 16px; font-weight: 600;
        }
        .submit-btn {
          width: 100%; padding: 16px; border-radius: 14px;
          background: linear-gradient(135deg, var(--blue), var(--teal));
          color: white; font-weight: 700; font-size: 15px;
          box-shadow: 0 6px 20px rgba(0,119,255,0.2);
        }

        .loading-state, .empty-state { text-align: center; padding: 40px; color: var(--text-secondary); }
        .rx-list { display: flex; flex-direction: column; gap: 16px; }
        .rx-card {
          background: #f9fbfd; border: 1px solid #f0f4f8; border-left: 5px solid var(--blue);
          padding: 20px; border-radius: 14px;
        }
        .rx-card-header { display: flex; justify-content: space-between; margin-bottom: 8px; }
        .rx-card-header h4 { font-size: 16px; color: var(--blue); }
        .rx-card-header span { font-size: 13px; color: var(--text-secondary); }
        .rx-doctor { font-size: 15px; margin-bottom: 12px; }
        .rx-diag-badge {
          display: inline-block; padding: 3px 10px; border-radius: 8px;
          background: #dbeafe; color: #1d4ed8; font-size: 12px; font-weight: 600; margin-left: 8px;
        }
        .rx-meds-section h5 { font-size: 13px; color: var(--text-secondary); margin-bottom: 6px; }
        .rx-meds-section ul { padding-left: 18px; }
        .rx-meds-section li { margin-bottom: 3px; font-size: 14px; }
        .rx-notes {
          margin-top: 12px; padding: 10px; background: #fffbeb; border-radius: 10px;
          font-style: italic; font-size: 13px; color: #92400e;
        }

        @media (max-width: 900px) {
          .prescriptions-page { padding: 20px; }
          .rx-layout { grid-template-columns: 1fr; }
        }
      `}</style>
        </div>
    );
}
