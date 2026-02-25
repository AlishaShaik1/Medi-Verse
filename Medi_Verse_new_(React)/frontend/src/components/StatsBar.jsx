import React from 'react';
import { useInView } from 'react-intersection-observer';

function StatItem({ number, label, delay }) {
    const { ref, inView } = useInView({ triggerOnce: true, threshold: 0.5 });
    return (
        <div
            ref={ref}
            className="stat-item animate-on-scroll"
            style={{
                opacity: inView ? 1 : 0,
                transform: inView ? 'translateY(0)' : 'translateY(32px)',
                transition: `opacity 0.6s ${delay}ms ease, transform 0.6s ${delay}ms ease`
            }}
        >
            <div className="stat-number">{number}</div>
            <div className="stat-label">{label}</div>
        </div>
    );
}

const STATS = [
    { number: '50K+', label: 'Active Patients' },
    { number: '98%', label: 'AI Accuracy Rate' },
    { number: '24/7', label: 'Medi AI Available' },
    { number: '200+', label: 'Verified Doctors' },
];

export default function StatsBar() {
    return (
        <div className="stats-bar" role="region" aria-label="Platform Statistics">
            <div className="stats-bar-inner">
                {STATS.map((s, i) => (
                    <StatItem key={s.label} number={s.number} label={s.label} delay={i * 80} />
                ))}
            </div>
        </div>
    );
}
