import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';
import { API_URL } from '../constants/apiConstants';

const AuthContext = createContext();

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within AuthProvider');
    }
    return context;
};

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [csrfToken, setCsrfToken] = useState(null);
    const [sessionToken, setSessionToken] = useState(null);

    // Fetch CSRF token on mount
    useEffect(() => {
        fetchCSRFToken();
    }, []);

    // Setup axios interceptors
    useEffect(() => {
        const requestInterceptor = axios.interceptors.request.use(
            (config) => {
                // Add CSRF tokens to state-changing requests
                if (['post', 'put', 'delete', 'patch'].includes(config.method?.toLowerCase())) {
                    if (csrfToken && sessionToken) {
                        config.headers['X-CSRF-Token'] = csrfToken;
                        config.headers['X-Session-Token'] = sessionToken;
                    }
                }
                return config;
            },
            (error) => {
                return Promise.reject(error);
            }
        );

        const responseInterceptor = axios.interceptors.response.use(
            (response) => response,
            (error) => {
                // Suppress console logging for expected 401 errors on profile fetch
                if (error.config?.url?.includes('/users/profile') && error.response?.status === 401) {
                    // Silently reject - this is expected when not logged in
                    return Promise.reject(error);
                }
                return Promise.reject(error);
            }
        );

        // Cleanup interceptors on unmount
        return () => {
            axios.interceptors.request.eject(requestInterceptor);
            axios.interceptors.response.eject(responseInterceptor);
        };
    }, [csrfToken, sessionToken]);

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (token) {
            axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
            fetchProfile();
        } else {
            setLoading(false);
        }
    }, []);

    const fetchCSRFToken = async () => {
        try {
            const response = await axios.get(`${API_URL}/csrf-token`);
            const { csrfToken: newCsrfToken, sessionToken: newSessionToken } = response.data;
            setCsrfToken(newCsrfToken);
            setSessionToken(newSessionToken);
            return { csrfToken: newCsrfToken, sessionToken: newSessionToken };
        } catch (error) {
            console.error('Failed to fetch CSRF token:', error);
            return null;
        }
    };

    const fetchProfile = async () => {
        try {
            const response = await axios.get(`${API_URL}/users/profile`);
            setUser(response.data);
        } catch (error) {
            // 401 is expected when not logged in, so don't log it
            if (error.response?.status !== 401) {
                console.error('Failed to fetch profile:', error);
            }
            localStorage.removeItem('token');
            delete axios.defaults.headers.common['Authorization'];
        } finally {
            setLoading(false);
        }
    };

    const login = async (email, password) => {
        try {
            // Ensure we have fresh CSRF tokens
            if (!csrfToken || !sessionToken) {
                await fetchCSRFToken();
            }

            const response = await axios.post(`${API_URL}/users/login`, {
                email,
                password
            });

            const { user, token } = response.data;

            localStorage.setItem('token', token);
            axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
            setUser(user);

            return { success: true };
        } catch (error) {
            return {
                success: false,
                message: error.response?.data?.message || 'Login failed'
            };
        }
    };

    const register = async (userData) => {
        try {
            // Ensure we have fresh CSRF tokens
            if (!csrfToken || !sessionToken) {
                await fetchCSRFToken();
            }

            const response = await axios.post(`${API_URL}/users/register`, userData);

            const { user, token } = response.data;

            localStorage.setItem('token', token);
            axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
            setUser(user);

            return { success: true };
        } catch (error) {
            const errorData = error.response?.data;
            return {
                success: false,
                message: errorData?.message || 'Registration failed',
                errors: errorData?.errors || null
            };
        }
    };

    const logout = () => {
        localStorage.removeItem('token');
        delete axios.defaults.headers.common['Authorization'];
        setUser(null);
    };

    const updateUser = (updatedUser) => {
        setUser(updatedUser);
    };

    const value = {
        user,
        login,
        register,
        logout,
        loading,
        updateUser
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};