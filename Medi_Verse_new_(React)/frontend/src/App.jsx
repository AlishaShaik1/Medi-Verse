import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';
import LoadingScreen from './components/LoadingScreen';
import Layout from './layouts/Layout';

// Pages
import Home from './pages/Home.jsx';
import Login from './pages/Login.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Appointments from './pages/Appointments.jsx';
import MediAI from './pages/MediAI.jsx';
import OrganDonation from './pages/OrganDonation.jsx';
import DietPlanner from './pages/DietPlanner.jsx';
import MedicineScheduler from './pages/MedicineScheduler.jsx';
import Prescriptions from './pages/Prescriptions.jsx';
import DoctorDirectory from './pages/DoctorDirectory.jsx';
import FirstAid from './pages/FirstAid.jsx';

function ProtectedRoute({ children }) {
    const { isAuthenticated, loading } = useAuth();
    if (loading) return null;
    return isAuthenticated ? children : <Navigate to="/login" replace />;
}

function AppContent() {
    const [loaded, setLoaded] = useState(false);

    return (
        <>
            <LoadingScreen onComplete={() => setLoaded(true)} />

            {loaded && (
                <Router>
                    <Routes>
                        <Route path="/" element={<Layout />}>
                            <Route index element={<Home />} />
                            <Route path="index.html" element={<Navigate to="/" replace />} />

                            {/* Private Dashboard */}
                            <Route path="dashboard" element={
                                <ProtectedRoute>
                                    <Dashboard />
                                </ProtectedRoute>
                            } />

                            {/* Feature Pages */}
                            <Route path="appointments" element={<Appointments />} />
                            <Route path="ai-assistant" element={<MediAI />} />
                            <Route path="organ-donation" element={<OrganDonation />} />
                            <Route path="diet-planner" element={<DietPlanner />} />
                            <Route path="medicine-schedule" element={<MedicineScheduler />} />
                            <Route path="prescriptions" element={<Prescriptions />} />
                            <Route path="doctors" element={<DoctorDirectory />} />
                            <Route path="first-aid" element={<FirstAid />} />
                        </Route>
                        <Route path="login" element={<Login />} />
                        <Route path="signup" element={<Login isSignup />} />
                    </Routes>
                </Router>
            )}
        </>
    );
}

export default function App() {
    return (
        <AuthProvider>
            <AppContent />
        </AuthProvider>
    );
}
