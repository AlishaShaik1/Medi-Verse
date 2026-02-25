import React, { useEffect, useState } from 'react';

const ECG_PATH = `M0,30 L20,30 L25,10 L32,50 L39,10 L46,50 L52,30 L80,30 
                  L85,30 L90,10 L97,50 L104,10 L111,50 L117,30 L200,30 
                  L205,30 L210,10 L217,50 L224,10 L231,50 L237,30 L340,30`;

export default function LoadingScreen({ onComplete }) {
    const [progress, setProgress] = useState(0);
    const [hidden, setHidden] = useState(false);

    useEffect(() => {
        const timer = setInterval(() => {
            setProgress(p => {
                if (p >= 100) { clearInterval(timer); return 100; }
                return p + 2;
            });
        }, 36);
        return () => clearInterval(timer);
    }, []);

    useEffect(() => {
        if (progress >= 100) {
            setTimeout(() => {
                setHidden(true);
                onComplete?.();
            }, 400);
        }
    }, [progress, onComplete]);

    return (
        <div className={`loading-screen${hidden ? ' hidden' : ''}`} aria-label="Loading MediVerse">
            <div className="loading-logo">🏥 MediVerse</div>

            <div className="ecg-container">
                <svg className="ecg-line" viewBox="0 0 340 60" preserveAspectRatio="none">
                    <defs>
                        <linearGradient id="ecgGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                            <stop offset="0%" stopColor="#0077FF" />
                            <stop offset="100%" stopColor="#00C2B8" />
                        </linearGradient>
                        <filter id="glow">
                            <feGaussianBlur stdDeviation="2" result="coloredBlur" />
                            <feMerge><feMergeNode in="coloredBlur" /><feMergeNode in="SourceGraphic" /></feMerge>
                        </filter>
                    </defs>
                    <path
                        d={ECG_PATH}
                        fill="none"
                        stroke="url(#ecgGrad)"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        filter="url(#glow)"
                        style={{
                            strokeDasharray: 900,
                            strokeDashoffset: 900 - (progress / 100) * 900,
                            transition: 'stroke-dashoffset 0.1s linear'
                        }}
                    />
                </svg>
            </div>

            <div className="ecg-progress-bar">
                <div
                    className="ecg-progress-fill"
                    style={{ width: `${progress}%`, transition: 'width 0.1s linear' }}
                />
            </div>

            <div className="loading-text">
                {progress < 40 ? 'Initializing AI Systems...' :
                    progress < 75 ? 'Loading Health Modules...' :
                        'Welcome to MediVerse'}
            </div>
        </div>
    );
}
