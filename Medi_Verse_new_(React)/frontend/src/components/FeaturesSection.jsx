import React, { useState, useEffect, useRef } from 'react';
import { useInView } from 'react-intersection-observer';

/* ─────────── MINI ANIMATIONS ─────────── */

function QueueAnim() {
    const [active, setActive] = useState(3);
    useEffect(() => {
        const t = setInterval(() => setActive(a => (a % 6) + 1), 1400);
        return () => clearInterval(t);
    }, []);
    return (
        <div className="mini-anim">
            <div className="queue-anim">
                <div className="queue-slots" aria-label="Queue visualization">
                    {[1, 2, 3, 4, 5, 6].map(n => (
                        <div
                            key={n}
                            className={`queue-slot${n < active ? ' done' : n === active ? ' active' : ''}`}
                            aria-label={n < active ? 'Completed' : n === active ? 'Current' : 'Waiting'}
                        >
                            {n < active ? '✓' : `#${n}`}
                        </div>
                    ))}
                </div>
                <div className="queue-token"># {active}</div>
                <div className="queue-token-label">Your Token — {7 - active} ahead</div>
            </div>
        </div>
    );
}

function ChatAnim() {
    const msgs = [
        { type: 'user', text: 'I have a headache and mild fever.' },
        { type: 'ai', text: 'I recommend rest and staying hydrated. If fever exceeds 103°F, please consult a doctor immediately.' },
        { type: 'user', text: 'Can I take ibuprofen?' },
        { type: 'ai', text: 'Ibuprofen can help with mild fever & headache for adults. Always consult your physician for personalized advice.' },
    ];
    const [shown, setShown] = useState(0);
    useEffect(() => {
        if (shown >= msgs.length) return;
        const t = setTimeout(() => setShown(s => s + 1), 1800);
        return () => clearTimeout(t);
    }, [shown]);

    return (
        <div className="mini-anim chat-anim" aria-label="AI Chat Demo">
            {msgs.slice(0, shown).map((m, i) => (
                <div
                    key={i}
                    className={`chat-bubble ${m.type}`}
                    style={{ animation: 'popIn 0.35s cubic-bezier(0.34,1.56,0.64,1) both' }}
                >
                    {m.type === 'ai' && <span style={{ fontSize: 11, fontWeight: 700, color: '#0077FF', display: 'block', marginBottom: 4 }}>🤖 Medi AI</span>}
                    {m.text}
                </div>
            ))}
            {shown < msgs.length && (
                <div className="chat-bubble ai chat-typing">
                    <div className="typing-dot" /><div className="typing-dot" /><div className="typing-dot" />
                </div>
            )}
        </div>
    );
}

function OrganAnim() {
    const [count, setCount] = useState(47);
    useEffect(() => {
        const t = setInterval(() => setCount(c => 47 + Math.floor(Math.random() * 5)), 3000);
        return () => clearInterval(t);
    }, []);
    const organs = [
        { organ: '🫀 Heart', blood: 'O+', matched: true },
        { organ: '🫁 Lung', blood: 'A+', matched: false },
        { organ: '🟤 Liver', blood: 'B+', matched: true },
    ];
    return (
        <div className="mini-anim organ-anim" aria-label="Organ Matching Demo">
            {organs.map((o, i) => (
                <div key={i} className="organ-match-row">
                    <div className="organ-pill">{o.organ} <span style={{ color: '#FF4D6D', fontWeight: 700 }}>{o.blood}</span></div>
                    <div className="organ-connector" style={{ background: o.matched ? 'linear-gradient(90deg,#0077FF,#00C2B8)' : 'linear-gradient(90deg,#E2E8F0,#CBD5E0)' }} />
                    <div className="organ-pill" style={{ background: o.matched ? '#E6F4FF' : '#F7F7F7' }}>
                        {o.matched ? '✓ Matched' : '⏳ Pending'}
                    </div>
                </div>
            ))}
            <div className="organ-count">
                <div className="organ-count-num" aria-live="polite">{count}</div>
                <div className="organ-count-label">Available Donors Live</div>
            </div>
        </div>
    );
}

function DietAnim() {
    const [bmi, setBmi] = useState(0);
    const ref = useRef(null);
    useEffect(() => {
        let v = 0;
        const t = setInterval(() => {
            v += 0.5;
            if (v >= 22.4) { clearInterval(t); }
            setBmi(Math.min(v, 22.4));
        }, 30);
        return () => clearInterval(t);
    }, []);
    const pct = ((bmi - 10) / (35 - 10)) * 100;
    const r = 36, stroke = 6, circ = 2 * Math.PI * r;
    return (
        <div className="mini-anim bmi-anim" aria-label="BMI Calculator Demo">
            <div className="bmi-gauge" role="img" aria-label={`BMI ${bmi.toFixed(1)}`}>
                <svg width="80" height="80" viewBox="0 0 80 80">
                    <circle cx="40" cy="40" r={r} fill="none" stroke="#E6F4FF" strokeWidth={stroke} />
                    <circle
                        cx="40" cy="40" r={r} fill="none"
                        stroke="url(#gaugeGrad)" strokeWidth={stroke}
                        strokeDasharray={circ}
                        strokeDashoffset={circ - (pct / 100) * circ}
                        strokeLinecap="round"
                        transform="rotate(-90 40 40)"
                        style={{ transition: 'stroke-dashoffset 0.1s linear' }}
                    />
                    <defs>
                        <linearGradient id="gaugeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                            <stop offset="0%" stopColor="#0077FF" /><stop offset="100%" stopColor="#00C2B8" />
                        </linearGradient>
                    </defs>
                </svg>
                <div className="bmi-num">{bmi.toFixed(1)}</div>
            </div>
            <div className="bmi-info">
                <div className="bmi-label">BMI Score</div>
                <div className="bmi-status">✅ Healthy Weight</div>
                <div className="bmi-meals">
                    <div className="bmi-meal">🌅 <span>Oatmeal + berries + protein</span></div>
                    <div className="bmi-meal">☀️ <span>Grilled chicken + salad</span></div>
                    <div className="bmi-meal">🌙 <span>Salmon + quinoa</span></div>
                </div>
            </div>
        </div>
    );
}

function PillAnim() {
    const pills = [
        { name: 'Metformin 500mg', time: '8:00 AM — After Breakfast', done: true },
        { name: 'Lisinopril 10mg', time: '1:00 PM — After Lunch', done: false },
        { name: 'Atorvastatin 20mg', time: '9:00 PM — After Dinner', done: false },
    ];
    return (
        <div className="mini-anim pill-anim" aria-label="Medicine Scheduler Demo">
            {pills.map((p, i) => (
                <div key={i} className="pill-row">
                    <span className="pill-capsule" style={{ animationDelay: `${i * 0.3}s` }}>💊</span>
                    <div className="pill-info">
                        <div className="pill-name">{p.name}</div>
                        <div className="pill-time">{p.time}</div>
                    </div>
                    <div className="pill-check" style={{ background: p.done ? '#00C2B8' : '#E6F4FF', color: p.done ? 'white' : '#9BAEC8' }}>
                        {p.done ? '✓' : '○'}
                    </div>
                </div>
            ))}
        </div>
    );
}

function RxAnim() {
    return (
        <div className="mini-anim rx-anim" aria-label="Digital Prescription Demo">
            <div className="rx-header">
                <div className="rx-title">📄 Prescription — Dr. Ahmed</div>
                <span className="rx-lock" aria-label="Secure">🔒</span>
            </div>
            <div className="rx-lines">
                {[90, 70, 85, 55, 75].map((w, i) => (
                    <div key={i} className="rx-line" style={{ width: `${w}%`, animationDelay: `${i * 0.1}s` }} />
                ))}
            </div>
        </div>
    );
}

function DoctorAnim() {
    const docs = [
        { avatar: '👨‍⚕️', name: 'Dr. Khan', spec: 'Cardiologist', tag: 'Top Rated' },
        { avatar: '👩‍⚕️', name: 'Dr. Patel', spec: 'Neurologist', tag: 'Available' },
        { avatar: '🧑‍⚕️', name: 'Dr. Smith', spec: 'Oncologist', tag: '4.9 ⭐' },
    ];
    return (
        <div className="mini-anim doctor-anim" aria-label="Doctor Directory Demo">
            {docs.map((d, i) => (
                <div key={i} className="doc-card" tabIndex={0}>
                    <div className="doc-avatar">{d.avatar}</div>
                    <div className="doc-name">{d.name}</div>
                    <div className="doc-spec">{d.spec}</div>
                    <div className="doc-tag">{d.tag}</div>
                </div>
            ))}
        </div>
    );
}

/* ─────────── FEATURE CARD ─────────── */
function FeatureCard({ icon, name, desc, tag, children, featured, delay }) {
    const { ref, inView } = useInView({ triggerOnce: true, threshold: 0.12 });
    return (
        <article
            ref={ref}
            className={`feature-card${featured ? ' featured' : ''}`}
            style={{
                opacity: inView ? 1 : 0,
                transform: inView ? 'translateY(0)' : 'translateY(40px)',
                transition: `opacity 0.7s ${delay}ms ease, transform 0.7s ${delay}ms ease, box-shadow 0.4s ease`
            }}
            aria-label={name}
        >
            <div className="feature-icon-wrap" aria-hidden="true">{icon}</div>
            <h3 className="feature-name">{name}</h3>
            <p className="feature-desc">{desc}</p>
            <span className="feature-tag"><span>●</span> {tag}</span>
            {children}
        </article>
    );
}

/* ─────────── FEATURES SECTION ─────────── */
const FEATURES = [
    {
        icon: '📅',
        name: 'Smart Appointment & Queue',
        desc: 'Book appointments with an AI-powered smart queue system. Get a real-time token number, see your position in the queue, and receive instant status updates.',
        tag: 'Smart Queue',
        anim: <QueueAnim />,
        featured: false,
    },
    {
        icon: '🤖',
        name: 'Medi AI – 24/7 Assistant',
        desc: 'Ask any health question and receive instant evidence-based guidance from our AI assistant powered by Google Gemini. Always available, always safe.',
        tag: 'Gemini Powered',
        anim: <ChatAnim />,
        featured: true,
    },
    {
        icon: '🫀',
        name: 'Organ Donation Network',
        desc: 'Register as an organ donor or find matching donors by blood group and organ type. Real-time availability dashboards connect lives that need saving.',
        tag: 'Life-Saving',
        anim: <OrganAnim />,
        featured: false,
    },
    {
        icon: '🥗',
        name: 'Diet & BMI Planner',
        desc: 'Enter your vitals and goals. Get an instant BMI analysis and a personalized full-day meal plan tailored for weight loss, gain, or balanced living.',
        tag: 'Personalized Plans',
        anim: <DietAnim />,
        featured: false,
    },
    {
        icon: '💊',
        name: 'Medicine Scheduler',
        desc: 'Never miss a dose. Add your prescriptions with dosage and timing, and get a clear daily schedule of all your medications organized at a glance.',
        tag: 'Smart Reminders',
        anim: <PillAnim />,
        featured: false,
    },
    {
        icon: '📋',
        name: 'Digital Prescriptions',
        desc: 'All your prescriptions digitally stored and securely locked. Review your full medical history and share encrypted records with any doctor instantly.',
        tag: 'Secure & Encrypted',
        anim: <RxAnim />,
        featured: false,
    },
    {
        icon: '🏥',
        name: 'Doctor Directory',
        desc: 'Browse 200+ verified specialists across all disciplines. View ratings, specializations, and book directly from the directory in seconds.',
        tag: '200+ Verified Doctors',
        anim: <DoctorAnim />,
        featured: true,
    },
];

export default function FeaturesSection() {
    const { ref: headerRef, inView: headerInView } = useInView({ triggerOnce: true, threshold: 0.2 });

    return (
        <section className="features-section" id="features" aria-label="Features">
            <div className="section-container">
                <div
                    ref={headerRef}
                    className="features-header"
                    style={{
                        opacity: headerInView ? 1 : 0,
                        transform: headerInView ? 'translateY(0)' : 'translateY(30px)',
                        transition: 'opacity 0.8s ease, transform 0.8s ease'
                    }}
                >
                    <div className="section-label"><span className="dot" aria-hidden="true" /> Platform Features</div>
                    <h2 className="features-title">
                        Everything You Need for{' '}
                        <span className="gradient-text">Complete Healthcare</span>
                    </h2>
                    <p className="features-sub">
                        Seven intelligent modules working together seamlessly to give you and your patients the best healthcare experience possible.
                    </p>
                </div>

                <div className="features-grid">
                    {FEATURES.map((f, i) => (
                        <FeatureCard
                            key={f.name}
                            icon={f.icon}
                            name={f.name}
                            desc={f.desc}
                            tag={f.tag}
                            featured={f.featured}
                            delay={i * 80}
                        >
                            {f.anim}
                        </FeatureCard>
                    ))}
                </div>
            </div>
        </section>
    );
}
