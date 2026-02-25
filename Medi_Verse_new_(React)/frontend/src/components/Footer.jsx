import React from 'react';

const FOOTER_LINKS = {
    Platform: ['Appointments', 'Medi AI Chat', 'Organ Network', 'Diet Planner', 'Prescriptions'],
    Company: ['About Us', 'Careers', 'Press Kit', 'Partnerships', 'Blog'],
    Support: ['Help Center', 'Contact Us', 'Privacy Policy', 'Terms of Service', 'HIPAA Info'],
};

const SOCIAL_ICONS = [
    { label: 'Twitter/X', icon: '🐦' },
    { label: 'LinkedIn', icon: '💼' },
    { label: 'GitHub', icon: '⚙️' },
    { label: 'Instagram', icon: '📸' },
];

export default function Footer() {
    return (
        <footer className="footer" role="contentinfo" aria-label="MediVerse Footer">
            <div className="footer-inner">
                <div className="footer-top">
                    {/* Brand */}
                    <div className="footer-brand">
                        <div className="footer-logo">⚕️ MediVerse</div>
                        <p className="footer-brand-desc">
                            Reimagining healthcare with intelligent AI. Smart, secure, and always available for you and your loved ones.
                        </p>
                        <div className="footer-socials" role="list" aria-label="Social media links">
                            {SOCIAL_ICONS.map(s => (
                                <a
                                    key={s.label}
                                    href="#"
                                    className="social-icon"
                                    aria-label={s.label}
                                    role="listitem"
                                    title={s.label}
                                >
                                    {s.icon}
                                </a>
                            ))}
                        </div>
                    </div>

                    {/* Link columns */}
                    {Object.entries(FOOTER_LINKS).map(([col, links]) => (
                        <div key={col}>
                            <div className="footer-col-title">{col}</div>
                            <ul className="footer-links" role="list">
                                {links.map(link => (
                                    <li key={link}>
                                        <a href="#" className="footer-link">{link}</a>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>

                <div className="footer-bottom">
                    <p className="footer-copy">
                        © 2026 MediVerse. Built with ❤️ for better healthcare.
                    </p>
                    <div className="footer-badge">⚕️ AI-Powered Healthcare</div>
                </div>
            </div>
        </footer>
    );
}
