import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { LogOut, Layout } from 'lucide-react';

export default function Navbar() {
    const [scrolled, setScrolled] = useState(false);
    const location = useLocation();
    const navigate = useNavigate();
    const { user, logout, isAuthenticated } = useAuth();

    const isDoctor = user?.role === 'doctor';

    useEffect(() => {
        const handler = () => setScrolled(window.scrollY > 40);
        window.addEventListener('scroll', handler, { passive: true });
        return () => window.removeEventListener('scroll', handler);
    }, []);

    const handleNavClick = (id) => {
        if (location.pathname === '/') {
            const el = document.getElementById(id);
            if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } else {
            navigate('/#' + id);
        }
    };

    // Build greeting text
    const greetName = isDoctor
        ? `Dr. ${(user?.name || 'Doctor').split(' ')[0]}`
        : (user?.name || user?.fullName || 'Patient').split(' ')[0];

    return (
        <nav className={`navbar${scrolled || location.pathname !== '/' ? ' scrolled' : ''}`} role="navigation">
            <div className="nav-inner">
                <Link to="/" className="nav-logo">
                    <span className="nav-logo-icon">⚕️</span>
                    MediVerse
                </Link>

                <ul className="nav-links">
                    {/* Home / Features — visible to everyone */}
                    <li>
                        <button className="nav-link" onClick={() => handleNavClick('features')}>Features</button>
                    </li>

                    {/* Dashboard — visible when logged in */}
                    {isAuthenticated && (
                        <li>
                            <Link to="/dashboard" className="nav-link" style={{ color: 'var(--blue)', fontWeight: '700' }}>Dashboard</Link>
                        </li>
                    )}

                    {/* PATIENT-ONLY NAV — doctors don't need these */}
                    {!isDoctor && (
                        <>
                            <li>
                                <Link to="/ai-assistant" className="nav-link">Medi AI</Link>
                            </li>
                            <li>
                                <Link to="/doctors" className="nav-link">Doctors</Link>
                            </li>
                            <li>
                                <Link to="/appointments" className="nav-link">Appointments</Link>
                            </li>
                            <li>
                                <div className="dropdown">
                                    <span className="nav-link" style={{ cursor: 'pointer' }}>Health Tools ▾</span>
                                    <div className="dropdown-content">
                                        <Link to="/diet-planner" className="dropdown-item">Diet Planner</Link>
                                        <Link to="/medicine-schedule" className="dropdown-item">Medicine Schedule</Link>
                                        <Link to="/organ-donation" className="dropdown-item">Organ Donation</Link>
                                        <Link to="/prescriptions" className="dropdown-item">Prescriptions</Link>
                                        <Link to="/first-aid" className="dropdown-item">🚑 First Aid</Link>
                                    </div>
                                </div>
                            </li>
                        </>
                    )}

                    {/* DOCTOR-ONLY NAV */}
                    {isDoctor && isAuthenticated && (
                        <li>
                            <Link to="/ai-assistant" className="nav-link">Medi AI</Link>
                        </li>
                    )}
                </ul>

                <div className="nav-actions">
                    {!isAuthenticated ? (
                        <>
                            <Link to="/login" className="nav-cta" style={{ background: 'transparent', color: 'var(--blue)', border: '1px solid var(--blue)', boxShadow: 'none' }}>
                                Login
                            </Link>
                            <Link to="/signup" className="nav-cta" style={{ marginLeft: '12px' }}>
                                Get Started
                            </Link>
                        </>
                    ) : (
                        <div className="user-nav-group">
                            <span className="user-name">
                                {isDoctor ? '🩺' : '👋'} Hello, {greetName}
                            </span>
                            <span className="role-badge">{isDoctor ? 'Doctor' : 'Patient'}</span>
                            <button onClick={() => { logout(); navigate('/login'); }} className="logout-btn" title="Logout">
                                <LogOut size={18} />
                            </button>
                        </div>
                    )}
                </div>
            </div>

            <style jsx>{`
        .dropdown { position: relative; display: inline-block; }
        .dropdown-content {
          display: none; position: absolute; background: white;
          min-width: 180px; box-shadow: 0 8px 32px rgba(0,0,0,0.1);
          border-radius: 12px; padding: 12px; z-index: 1001; top: 100%;
          border: 1px solid var(--glass-border); backdrop-filter: blur(10px);
        }
        .dropdown:hover .dropdown-content { display: block; }
        .dropdown-item {
          display: block; padding: 10px 16px; border-radius: 8px;
          color: var(--text-secondary); font-size: 14px; font-weight: 500;
          transition: all 0.2s;
        }
        .dropdown-item:hover { background: var(--sky); color: var(--blue); }
        .nav-actions { display: flex; align-items: center; }
        
        .user-nav-group { display: flex; align-items: center; gap: 12px; }
        .user-name { font-size: 14px; font-weight: 700; color: var(--text-primary); }
        .role-badge {
          font-size: 11px; font-weight: 700; padding: 3px 10px; border-radius: 8px;
          text-transform: uppercase; letter-spacing: 0.5px;
        }
        .role-badge { background: #eff6ff; color: var(--blue); }
        .logout-btn { 
          width: 38px; height: 38px; border-radius: 12px; 
          background: #fff5f5; color: #ff4d4d; border: 1px solid #ffe3e3;
          display: flex; align-items: center; justify-content: center;
          transition: all 0.2s; cursor: pointer;
        }
        .logout-btn:hover { background: #ff4d4d; color: white; transform: scale(1.05); }
      `}</style>
        </nav>
    );
}
