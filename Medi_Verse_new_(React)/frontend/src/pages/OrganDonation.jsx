import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { apiFetch } from '../utils/api.js';
import { Heart, Search, RefreshCw, X } from 'lucide-react';

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];
const ORGAN_LIST = ['Heart', 'Kidney', 'Lungs', 'Liver', 'Eyes', 'Pancreas', 'Blood'];

export default function OrganDonation() {
    const { user } = useAuth();
    const [availability, setAvailability] = useState({});
    const [matches, setMatches] = useState([]);
    const [showMatches, setShowMatches] = useState(false);
    const [msg, setMsg] = useState({ text: '', type: '' });

    const [donorForm, setDonorForm] = useState({ fullName: '', age: '', bloodGroup: '', organ: '', contactNumber: '' });
    const [reqForm, setReqForm] = useState({ fullName: '', bloodGroup: '', organ: '', urgency: 'Medium', contactNumber: '' });

    useEffect(() => {
        fetchAvailability();
        const interval = setInterval(fetchAvailability, 10000);
        return () => clearInterval(interval);
    }, []);

    async function fetchAvailability() {
        try {
            const data = await apiFetch('/organ/availability');
            setAvailability(data);
        } catch (e) { console.error(e); }
    }

    async function handleDonorRegister(e) {
        e.preventDefault();
        if (!user?._id) return;
        try {
            await apiFetch('/organ/donate', {
                method: 'POST',
                body: JSON.stringify({ userId: user._id, ...donorForm })
            });
            setMsg({ text: '❤️ Thank you for registering as a donor!', type: 'success' });
            setDonorForm({ fullName: '', age: '', bloodGroup: '', organ: '', contactNumber: '' });
            fetchAvailability();
        } catch (e) {
            setMsg({ text: '❌ ' + e.message, type: 'error' });
        }
        setTimeout(() => setMsg({ text: '', type: '' }), 5000);
    }

    async function handleRequest(e) {
        e.preventDefault();
        if (!user?._id) return;
        try {
            await apiFetch('/organ/request', {
                method: 'POST',
                body: JSON.stringify({
                    userId: user._id,
                    fullName: reqForm.fullName,
                    age: 0,
                    bloodGroup: reqForm.bloodGroup,
                    organRequired: reqForm.organ,
                    medicalUrgency: reqForm.urgency,
                    contactNumber: reqForm.contactNumber
                })
            });
            setMsg({ text: '📝 Checking for matches…', type: 'success' });
            checkMatches(reqForm.bloodGroup, reqForm.organ);
        } catch (e) {
            setMsg({ text: '❌ ' + e.message, type: 'error' });
        }
        setTimeout(() => setMsg({ text: '', type: '' }), 5000);
    }

    async function checkMatches(blood, organ) {
        try {
            const data = await apiFetch(`/organ/matches?bloodGroup=${encodeURIComponent(blood)}&organ=${encodeURIComponent(organ)}`);
            setMatches(data.matches || []);
            setShowMatches(true);
            if (data.count > 0) {
                setMsg({ text: `✅ Found ${data.count} potential donor(s)!`, type: 'success' });
            }
        } catch (e) { console.error(e); }
    }

    function prefillOrgan(organName) {
        setReqForm({ ...reqForm, organ: organName });
        setMsg({ text: `👇 Fill the form to request a ${organName}`, type: 'success' });
        document.getElementById('request-section')?.scrollIntoView({ behavior: 'smooth' });
        setTimeout(() => setMsg({ text: '', type: '' }), 4000);
    }

    return (
        <div className="organ-page">
            <div className="page-header">
                <h1><Heart size={28} /> <span className="gradient-text">Organ Donation – Give Life</span></h1>
                <p>Register as a donor or find an organ match in real-time</p>
            </div>

            {msg.text && (
                <div className={`toast-msg ${msg.type}`}>
                    {msg.text}
                    <button onClick={() => setMsg({ text: '', type: '' })}><X size={14} /></button>
                </div>
            )}

            {/* Live Availability Grid */}
            <div className="section-label">🔴 Live Organ Availability</div>
            <div className="organ-grid">
                {ORGAN_LIST.map(organ => {
                    const count = availability[organ] || 0;
                    return (
                        <div key={organ} className="organ-card">
                            <div className="organ-emoji">
                                {organ === 'Heart' && '❤️'}
                                {organ === 'Kidney' && '🫘'}
                                {organ === 'Lungs' && '🫁'}
                                {organ === 'Liver' && '🟤'}
                                {organ === 'Eyes' && '👁️'}
                                {organ === 'Pancreas' && '🟡'}
                                {organ === 'Blood' && '🩸'}
                            </div>
                            <h3>{organ}</h3>
                            <span className={`avail-badge ${count > 0 ? 'available' : 'none'}`}>
                                {count > 0 ? `${count} Available` : 'None Available'}
                            </span>
                            <button className="request-btn" onClick={() => prefillOrgan(organ)}>Request</button>
                        </div>
                    );
                })}
            </div>

            {/* Eligibility Tables */}
            <div className="criteria-section">
                <div className="criteria-card">
                    <h3>🫀 Organ Donation Criteria</h3>
                    <table>
                        <thead><tr><th>Criteria</th><th>Details</th></tr></thead>
                        <tbody>
                            <tr><td>Age</td><td>18 – 65 years</td></tr>
                            <tr><td>Health</td><td>No major infections</td></tr>
                            <tr><td>Consent</td><td>Mandatory</td></tr>
                        </tbody>
                    </table>
                </div>
                <div className="criteria-card">
                    <h3>🩸 Blood Donation Criteria</h3>
                    <table>
                        <thead><tr><th>Criteria</th><th>Details</th></tr></thead>
                        <tbody>
                            <tr><td>Age</td><td>18 – 60 years</td></tr>
                            <tr><td>Weight</td><td>Above 50kg</td></tr>
                            <tr><td>Hemoglobin</td><td>12.5 g/dL+</td></tr>
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Forms */}
            <div className="forms-section" id="request-section">
                {/* Donor Form */}
                <div className="form-card donor-card">
                    <h2>🩸 Register as Donor</h2>
                    <form onSubmit={handleDonorRegister}>
                        <input type="text" placeholder="Full Name" required value={donorForm.fullName} onChange={e => setDonorForm({ ...donorForm, fullName: e.target.value })} />
                        <input type="number" placeholder="Age" required value={donorForm.age} onChange={e => setDonorForm({ ...donorForm, age: e.target.value })} />
                        <select required value={donorForm.bloodGroup} onChange={e => setDonorForm({ ...donorForm, bloodGroup: e.target.value })}>
                            <option value="">Select Blood Group</option>
                            {BLOOD_GROUPS.map(bg => <option key={bg} value={bg}>{bg}</option>)}
                        </select>
                        <select required value={donorForm.organ} onChange={e => setDonorForm({ ...donorForm, organ: e.target.value })}>
                            <option value="">Select Organ to Donate</option>
                            {ORGAN_LIST.map(o => <option key={o} value={o}>{o}</option>)}
                        </select>
                        <input type="text" placeholder="Contact Number" required value={donorForm.contactNumber} onChange={e => setDonorForm({ ...donorForm, contactNumber: e.target.value })} />
                        <button type="submit" className="submit-btn donor-submit">Register as Donor</button>
                    </form>
                </div>

                {/* Request Form */}
                <div className="form-card request-card">
                    <h2>🔍 Request an Organ</h2>
                    <form onSubmit={handleRequest}>
                        <input type="text" placeholder="Patient Name" required value={reqForm.fullName} onChange={e => setReqForm({ ...reqForm, fullName: e.target.value })} />
                        <select required value={reqForm.bloodGroup} onChange={e => setReqForm({ ...reqForm, bloodGroup: e.target.value })}>
                            <option value="">Select Blood Group</option>
                            {BLOOD_GROUPS.map(bg => <option key={bg} value={bg}>{bg}</option>)}
                        </select>
                        <select required value={reqForm.organ} onChange={e => setReqForm({ ...reqForm, organ: e.target.value })}>
                            <option value="">Select Organ Needed</option>
                            {ORGAN_LIST.map(o => <option key={o} value={o}>{o}</option>)}
                        </select>
                        <select value={reqForm.urgency} onChange={e => setReqForm({ ...reqForm, urgency: e.target.value })}>
                            <option value="Medium">Urgency: Medium</option>
                            <option value="High">Urgency: High</option>
                            <option value="Critical">Urgency: Critical</option>
                        </select>
                        <input type="text" placeholder="Contact Number" required value={reqForm.contactNumber} onChange={e => setReqForm({ ...reqForm, contactNumber: e.target.value })} />
                        <button type="submit" className="submit-btn request-submit"><Search size={16} /> Find Availability</button>
                    </form>
                </div>
            </div>

            {/* Match Results */}
            {showMatches && (
                <div className="match-results">
                    <h3>🔍 Available Donors Found:</h3>
                    {matches.length > 0 ? (
                        <ul>
                            {matches.map((d, i) => (
                                <li key={i} className="match-item match-found">
                                    <strong>{d.fullName}</strong> matches! (Contact: {d.contactNumber})
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p className="no-match">No direct matches found yet. We will notify you when a donor is available.</p>
                    )}
                </div>
            )}

            <style jsx>{`
        .organ-page { padding: 40px 60px; max-width: 1400px; margin: 0 auto; }
        .page-header { margin-bottom: 30px; }
        .page-header h1 { font-family: var(--font-display); font-size: 2rem; font-weight: 800; display: flex; align-items: center; gap: 12px; }
        .page-header p { color: var(--text-secondary); margin-top: 4px; }

        .toast-msg {
          padding: 14px 20px; border-radius: 14px; margin-bottom: 20px;
          display: flex; justify-content: space-between; align-items: center; font-weight: 600;
        }
        .toast-msg.success { background: #f0fdf4; color: #16a34a; border: 1px solid #dcfce7; }
        .toast-msg.error { background: #fff5f5; color: #dc2626; border: 1px solid #ffe0e0; }
        .toast-msg button { background: none; border: none; cursor: pointer; color: inherit; }

        .section-label { font-size: 1.1rem; font-weight: 700; margin-bottom: 16px; }

        .organ-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(180px, 1fr)); gap: 16px; margin-bottom: 40px; }
        .organ-card {
          background: white; border: 1px solid #f0f4f8; border-radius: 18px; padding: 24px;
          text-align: center; box-shadow: 0 4px 10px rgba(0,0,0,0.03); transition: transform 0.2s;
        }
        .organ-card:hover { transform: translateY(-4px); }
        .organ-emoji { font-size: 40px; margin-bottom: 10px; }
        .organ-card h3 { font-size: 16px; color: var(--blue); margin-bottom: 8px; }
        .avail-badge {
          display: inline-block; padding: 4px 14px; border-radius: 20px;
          font-size: 12px; font-weight: 700; margin-bottom: 12px;
        }
        .avail-badge.available { background: #dcfce7; color: #16a34a; }
        .avail-badge.none { background: #f3f4f6; color: #6b7280; }
        .request-btn {
          padding: 8px 20px; border-radius: 10px; background: #eff6ff; color: var(--blue);
          border: 1px solid #dbeafe; font-size: 13px; font-weight: 600; cursor: pointer;
        }
        .request-btn:hover { background: var(--blue); color: white; }

        .criteria-section { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 40px; }
        .criteria-card {
          background: white; border: 1px solid #f0f4f8; border-radius: 18px; padding: 24px;
        }
        .criteria-card h3 { font-size: 1rem; margin-bottom: 14px; }
        .criteria-card table { width: 100%; border-collapse: collapse; }
        .criteria-card th, .criteria-card td { padding: 10px 14px; border: 1px solid #e2e8f0; font-size: 14px; text-align: center; }
        .criteria-card th { background: #eff6ff; color: var(--blue); font-weight: 700; }

        .forms-section { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; margin-bottom: 30px; }
        .form-card {
          background: white; border-radius: 18px; padding: 30px;
          border: 1px solid #f0f4f8; box-shadow: 0 4px 20px rgba(0,0,0,0.03);
        }
        .donor-card { border-left: 5px solid #dc2626; }
        .request-card { border-left: 5px solid var(--blue); }
        .form-card h2 { font-size: 1.1rem; font-weight: 700; margin-bottom: 20px; }
        .form-card input, .form-card select {
          width: 100%; padding: 14px; border-radius: 12px; border: 1px solid #e2e8f0;
          background: #fcfdfe; font-size: 14px; margin-bottom: 12px;
        }
        .form-card input:focus, .form-card select:focus { border-color: var(--blue); outline: none; }
        .submit-btn {
          width: 100%; padding: 16px; border-radius: 14px; font-weight: 700; font-size: 15px;
          display: flex; align-items: center; justify-content: center; gap: 8px; color: white;
        }
        .donor-submit { background: #dc2626; }
        .request-submit { background: linear-gradient(135deg, var(--blue), var(--teal)); }

        .match-results {
          background: #f0fdf4; border: 1px solid #dcfce7; border-radius: 18px; padding: 24px;
        }
        .match-results h3 { margin-bottom: 12px; }
        .match-results ul { padding-left: 20px; }
        .match-item { margin-bottom: 8px; }
        .match-found { color: #16a34a; }
        .no-match { color: #dc2626; }

        @media (max-width: 900px) {
          .organ-page { padding: 20px; }
          .criteria-section, .forms-section { grid-template-columns: 1fr; }
        }
      `}</style>
        </div>
    );
}
