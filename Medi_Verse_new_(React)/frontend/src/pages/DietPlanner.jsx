import React, { useState } from 'react';
import { apiFetch } from '../utils/api.js';
import { Apple, Activity, Scale, ArrowRight } from 'lucide-react';

export default function DietPlanner() {
    const [form, setForm] = useState({ height: '', weight: '', gender: 'Male', goal: 'Maintain Weight' });
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    async function handleGenerate(e) {
        e.preventDefault();
        setLoading(true);
        setError('');
        setResult(null);
        try {
            const data = await apiFetch('/diet', {
                method: 'POST',
                body: JSON.stringify(form)
            });
            setResult(data);
        } catch (err) {
            setError(err.message || 'Failed to generate diet plan');
        }
        setLoading(false);
    }

    function bmiCategory(bmi) {
        if (bmi < 18.5) return { label: 'Underweight', color: '#facc15' };
        if (bmi < 25) return { label: 'Normal', color: '#22c55e' };
        if (bmi < 30) return { label: 'Overweight', color: '#f97316' };
        return { label: 'Obese', color: '#ef4444' };
    }

    const bmi = result?.bmi || result?.plan?.bmi;
    const bmr = result?.bmr || result?.plan?.bmr;
    const calories = result?.caloriesBurn || result?.plan?.caloriesBurn || result?.calories;
    const plan = result?.plan || result;
    const bmiInfo = bmi ? bmiCategory(parseFloat(bmi)) : null;

    return (
        <div className="diet-page">
            <div className="page-header">
                <h1><Apple size={28} /> <span className="gradient-text">AI Diet & Nutrition Planner</span></h1>
                <p>Get a personalized meal plan based on your body metrics and health goals</p>
            </div>

            <div className="diet-layout">
                {/* Input Form */}
                <div className="diet-form-card">
                    <h2>📋 Your Information</h2>
                    <form onSubmit={handleGenerate}>
                        <div className="ff">
                            <label>Height (cm)</label>
                            <input type="number" placeholder="170" required min="100" max="250"
                                value={form.height} onChange={e => setForm({ ...form, height: e.target.value })} />
                        </div>
                        <div className="ff">
                            <label>Weight (kg)</label>
                            <input type="number" placeholder="70" required min="30" max="300"
                                value={form.weight} onChange={e => setForm({ ...form, weight: e.target.value })} />
                        </div>
                        <div className="ff">
                            <label>Gender</label>
                            <select value={form.gender} onChange={e => setForm({ ...form, gender: e.target.value })}>
                                <option>Male</option>
                                <option>Female</option>
                            </select>
                        </div>
                        <div className="ff">
                            <label>Goal</label>
                            <select value={form.goal} onChange={e => setForm({ ...form, goal: e.target.value })}>
                                <option>Maintain Weight</option>
                                <option>Lose Weight</option>
                                <option>Gain Muscle</option>
                            </select>
                        </div>
                        <button type="submit" className="submit-btn" disabled={loading}>
                            {loading ? 'Generating…' : 'Generate My Diet Plan'}
                            {!loading && <ArrowRight size={16} />}
                        </button>
                    </form>
                </div>

                {/* Results */}
                <div className="diet-results-card">
                    {!result && !loading && !error && (
                        <div className="empty-state">
                            <div className="empty-icon">🥗</div>
                            <h3>Enter your details</h3>
                            <p>Fill out the form to get a custom AI-generated diet plan</p>
                        </div>
                    )}

                    {loading && (
                        <div className="loading-state">
                            <div className="spinner" />
                            <p>Generating your personalized plan…</p>
                        </div>
                    )}

                    {error && (
                        <div className="error-state">
                            <p>⚠️ {error}</p>
                            <p>Make sure the backend server is running and the diet API is configured.</p>
                        </div>
                    )}

                    {result && (
                        <div className="plan-results">
                            {/* Health Metrics */}
                            <div className="metrics-row">
                                {bmi && (
                                    <div className="metric-card">
                                        <Scale size={24} />
                                        <div>
                                            <h4>BMI</h4>
                                            <p className="metric-value">{parseFloat(bmi).toFixed(1)}</p>
                                            <span className="metric-badge" style={{ background: bmiInfo.color + '20', color: bmiInfo.color }}>
                                                {bmiInfo.label}
                                            </span>
                                        </div>
                                    </div>
                                )}
                                {bmr && (
                                    <div className="metric-card">
                                        <Activity size={24} />
                                        <div>
                                            <h4>BMR</h4>
                                            <p className="metric-value">{parseFloat(bmr).toFixed(0)}</p>
                                            <span className="metric-sub">cal/day</span>
                                        </div>
                                    </div>
                                )}
                                {calories && (
                                    <div className="metric-card">
                                        <Apple size={24} />
                                        <div>
                                            <h4>Target</h4>
                                            <p className="metric-value">{calories}</p>
                                            <span className="metric-sub">cal/day</span>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Meal Cards */}
                            {['breakfast', 'lunch', 'dinner'].map(meal => {
                                const items = plan?.[meal];
                                if (!items) return null;
                                const emoji = meal === 'breakfast' ? '🌅' : meal === 'lunch' ? '☀️' : '🌙';
                                return (
                                    <div key={meal} className="meal-card">
                                        <h3>{emoji} {meal.charAt(0).toUpperCase() + meal.slice(1)}</h3>
                                        {typeof items === 'string' ? (
                                            <p>{items}</p>
                                        ) : Array.isArray(items) ? (
                                            <ul>
                                                {items.map((item, i) => <li key={i}>{typeof item === 'string' ? item : item.name || JSON.stringify(item)}</li>)}
                                            </ul>
                                        ) : (
                                            <p>{JSON.stringify(items)}</p>
                                        )}
                                    </div>
                                );
                            })}

                            {/* Snack, if present */}
                            {plan?.snack && (
                                <div className="meal-card">
                                    <h3>🍏 Snack</h3>
                                    {typeof plan.snack === 'string' ? <p>{plan.snack}</p> : Array.isArray(plan.snack) ? (
                                        <ul>{plan.snack.map((s, i) => <li key={i}>{typeof s === 'string' ? s : s.name}</li>)}</ul>
                                    ) : <p>{JSON.stringify(plan.snack)}</p>}
                                </div>
                            )}

                            {/* Status text */}
                            {plan?.status && <div className="status-text">{plan.status}</div>}
                        </div>
                    )}
                </div>
            </div>

            <style jsx>{`
        .diet-page { padding: 40px 60px; max-width: 1400px; margin: 0 auto; }
        .page-header { margin-bottom: 30px; }
        .page-header h1 { font-family: var(--font-display); font-size: 2rem; font-weight: 800; display: flex; align-items: center; gap: 12px; }
        .page-header p { color: var(--text-secondary); margin-top: 4px; }

        .diet-layout { display: grid; grid-template-columns: 380px 1fr; gap: 30px; }

        .diet-form-card, .diet-results-card {
          background: white; border-radius: 20px; padding: 30px;
          border: 1px solid #f0f4f8; box-shadow: 0 4px 20px rgba(0,0,0,0.03);
        }
        .diet-form-card h2 { font-size: 1.1rem; font-weight: 700; margin-bottom: 20px; }
        .ff { margin-bottom: 16px; }
        .ff label { display: block; font-size: 13px; font-weight: 600; color: var(--text-secondary); margin-bottom: 6px; }
        .ff input, .ff select {
          width: 100%; padding: 14px; border-radius: 12px; border: 1px solid #e2e8f0;
          background: #fcfdfe; font-size: 14px;
        }
        .ff input:focus, .ff select:focus { border-color: var(--blue); outline: none; }
        .submit-btn {
          width: 100%; padding: 16px; border-radius: 14px;
          background: linear-gradient(135deg, var(--blue), var(--teal));
          color: white; font-weight: 700; display: flex; align-items: center; justify-content: center; gap: 8px;
          box-shadow: 0 6px 20px rgba(0,119,255,0.2);
        }
        .submit-btn:disabled { opacity: 0.7; cursor: wait; }

        .empty-state { text-align: center; padding: 60px 20px; color: var(--text-secondary); }
        .empty-icon { font-size: 60px; margin-bottom: 20px; }
        .empty-state h3 { font-size: 1.3rem; margin-bottom: 8px; }

        .loading-state { text-align: center; padding: 60px; }
        .spinner {
          width: 40px; height: 40px; border: 3px solid #e2e8f0; border-top-color: var(--blue);
          border-radius: 50%; animation: spin 0.8s linear infinite; margin: 0 auto 16px;
        }
        @keyframes spin { to { transform: rotate(360deg); } }

        .error-state { text-align: center; padding: 40px; color: #dc2626; background: #fff5f5; border-radius: 14px; }

        .metrics-row { display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 16px; margin-bottom: 24px; }
        .metric-card {
          display: flex; align-items: center; gap: 14px; padding: 20px;
          background: #f9fbfd; border-radius: 14px; border: 1px solid #f0f4f8;
        }
        .metric-card svg { color: var(--blue); }
        .metric-card h4 { font-size: 13px; color: var(--text-secondary); }
        .metric-value { font-size: 1.8rem; font-weight: 800; color: var(--text-primary); }
        .metric-badge {
          display: inline-block; padding: 3px 10px; border-radius: 8px;
          font-size: 12px; font-weight: 700;
        }
        .metric-sub { font-size: 12px; color: var(--text-secondary); }

        .meal-card {
          background: #f9fbfd; border-radius: 14px; padding: 20px; margin-bottom: 14px;
          border: 1px solid #f0f4f8; border-left: 4px solid var(--teal);
        }
        .meal-card h3 { font-size: 1rem; font-weight: 700; margin-bottom: 10px; color: var(--blue); }
        .meal-card ul { padding-left: 20px; }
        .meal-card li { margin-bottom: 4px; font-size: 14px; }
        .meal-card p { font-size: 14px; }

        .status-text {
          margin-top: 16px; padding: 14px 20px; background: #eff6ff; border-radius: 14px;
          color: var(--blue); font-weight: 600; text-align: center;
        }

        @media (max-width: 900px) {
          .diet-page { padding: 20px; }
          .diet-layout { grid-template-columns: 1fr; }
        }
      `}</style>
        </div>
    );
}
