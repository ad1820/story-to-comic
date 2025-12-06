import React, { createContext, useState, useEffect, useContext } from 'react';
import axios from 'axios';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(localStorage.getItem('token') || null);
    const [loading, setLoading] = useState(true);

    const api = axios.create({
        baseURL: 'http://localhost:5000',
        withCredentials: true,
    });

    // Attach token to requests
    api.interceptors.request.use((config) => {
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    });

    // Handle token refresh on 403/401
    api.interceptors.response.use(
        (response) => response,
        async (error) => {
            const originalRequest = error.config;
            if (error.response?.status === 403 && !originalRequest._retry) {
                originalRequest._retry = true;
                try {
                    const { data } = await axios.post('http://localhost:5000/auth/refresh', {}, { withCredentials: true });
                    setToken(data.accessToken);
                    localStorage.setItem('token', data.accessToken);
                    originalRequest.headers.Authorization = `Bearer ${data.accessToken}`;
                    return api(originalRequest);
                } catch (refreshError) {
                    logout();
                    return Promise.reject(refreshError);
                }
            }
            return Promise.reject(error);
        }
    );

    useEffect(() => {
        // Ideally verify token or load user profile here
        if (token) {
            // Decode token or fetch user me
            // For now just assume logged in if token exists
            setLoading(false);
        } else {
            setLoading(false);
        }
    }, [token]);

    const login = async (email, password) => {
        const { data } = await api.post('/auth/login', { email, password });
        setUser({ email: data.email, _id: data._id });
        setToken(data.accessToken);
        localStorage.setItem('token', data.accessToken);
    };

    const register = async (email, password) => {
        const { data } = await api.post('/auth/register', { email, password });
        setUser({ email: data.email, _id: data._id });
        setToken(data.accessToken);
        localStorage.setItem('token', data.accessToken);
    };

    const logout = async () => {
        try {
            await api.post('/auth/logout');
        } catch (e) {
            console.error(e);
        }
        setUser(null);
        setToken(null);
        localStorage.removeItem('token');
    };

    return (
        <AuthContext.Provider value={{ user, token, login, register, logout, loading, api }}>
            {!loading && children}
        </AuthContext.Provider>
    );
};
