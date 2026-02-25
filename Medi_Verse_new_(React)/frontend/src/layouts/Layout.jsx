import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import CursorRipple from '../components/CursorRipple';

export default function Layout() {
    const location = useLocation();
    const isHome = location.pathname === '/';

    return (
        <div className="app-layout">
            <CursorRipple />
            <Navbar />
            <main id="main-content" style={isHome ? undefined : { paddingTop: '80px' }}>
                <Outlet />
            </main>
            <Footer />
        </div>
    );
}
