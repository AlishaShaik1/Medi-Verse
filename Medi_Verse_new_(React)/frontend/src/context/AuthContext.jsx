import React, { createContext, useContext, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const AuthContext = createContext();

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const saved = localStorage.getItem('mediverse_user');
        if (saved) {
            try { setUser(JSON.parse(saved)); } catch { /* corrupt */ }
        }
        setLoading(false);
    }, []);

    /** Call after backend returns { _id, name, email, role, token } */
    const login = (userData) => {
        setUser(userData);
        localStorage.setItem('mediverse_user', JSON.stringify(userData));
    };

    const logout = () => {
        setUser(null);
        localStorage.removeItem('mediverse_user');
    };

    return (
        <AuthContext.Provider value={{ user, login, logout, isAuthenticated: !!user, loading }}>
            {children}
        </AuthContext.Provider>
    );
}

export const useAuth = () => useContext(AuthContext);
