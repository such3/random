import React, { createContext, useState, useEffect, useContext } from 'react';
import { axiosPrivate, axiosPublic } from '../api/axiosConfig';

const AuthContext = createContext({});

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    const login = async (email, password) => {
        try {
            const response = await axiosPublic.post('/users/login', { email, password });
            const userData = response.data.data.user;

            // Extract from headers if available, or assume backend sets httpOnly cookie
            // For web, we usually rely on cookies, but the mobile app stores accessToken in SecureStore.
            // If the backend returns it in the body/headers, we store it in localStorage for web.
            const accessToken = response.data.data.accessToken || response.headers['authorization']?.split(' ')[1];

            if (accessToken) {
                localStorage.setItem('accessToken', accessToken);
            }

            localStorage.setItem('user', JSON.stringify(userData));
            setUser(userData);
            return userData;
        } catch (error) {
            console.error("Login failed:", error.response?.data || error.message);
            throw error;
        }
    };

    const logout = async () => {
        try {
            await axiosPrivate.post('/users/logout');
        } catch (err) {
            console.log('Logout API error', err);
        } finally {
            localStorage.removeItem('accessToken');
            localStorage.removeItem('user');
            setUser(null);
        }
    };

    const restoreSession = async () => {
        try {
            const storedUser = localStorage.getItem('user');
            const token = localStorage.getItem('accessToken');

            if (token && storedUser) {
                // Verify with backend
                const res = await axiosPrivate.get("/users/me");
                setUser(res.data.data.user);
            }
        } catch (err) {
            console.log("Session restore failed", err);
            localStorage.removeItem('accessToken');
            localStorage.removeItem('user');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        restoreSession();
    }, []);

    return (
        <AuthContext.Provider value={{ user, loading, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
