import React from 'react';
import { useInView } from 'react-intersection-observer';

export default function CTASection() {
    const { ref, inView } = useInView({ triggerOnce: true, threshold: 0.2 });

    return (
        <section
            className="cta-section"
            id="cta-section"
            ref={ref}
            aria-label="Call to Action"
        >
            <div
                className="section-container"
                style={{
                    opacity: inView ? 1 : 0,
                    transform: inView ? 'translateY(0)' : 'translateY(30px)',
                    transition: 'opacity 0.8s ease, transform 0.8s ease'
                }}
            >
                <div className="section-label" style={{ margin: '0 auto 20px' }}>
                    <span className="dot" aria-hidden="true" /> Get Started Today
                </div>

                <h2 className="cta-title">
                    Ready to Transform{' '}
                    <span className="gradient-text">Your Healthcare?</span>
                </h2>

                <p className="cta-sub">
                    Join thousands of patients and healthcare providers already using MediVerse to make healthcare smarter, faster, and more human.
                </p>

                <div className="cta-buttons">
                    <button
                        id="cta-primary-btn"
                        className="btn-primary"
                        aria-label="Create your free MediVerse account"
                    >
                        ⚕️ Create Free Account
                    </button>
                    <button
                        id="cta-demo-btn"
                        className="btn-secondary"
                        aria-label="Schedule a demo"
                    >
                        Schedule a Demo →
                    </button>
                </div>

                {/* Trust badges */}
                <div style={{ display: 'flex', gap: 32, justifyContent: 'center', marginTop: 48, flexWrap: 'wrap' }}>
                    {[
                        { icon: '🔒', label: 'HIPAA Compliant' },
                        { icon: '🛡️', label: 'End-to-End Encrypted' },
                        { icon: '🌍', label: 'Available Worldwide' },
                        { icon: '⚡', label: '99.9% Uptime SLA' },
                    ].map(b => (
                        <div
                            key={b.label}
                            style={{
                                display: 'flex', alignItems: 'center', gap: 8,
                                fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)'
                            }}
                        >
                            <span style={{ fontSize: 18 }}>{b.icon}</span>
                            {b.label}
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
