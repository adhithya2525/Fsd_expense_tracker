import React, { createContext, useState, useEffect } from 'react';
import { axiosPublic } from '../services/api';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [accessToken, setAccessToken] = useState(null);
    const [loading, setLoading] = useState(true);

    // Initial check: if we have a refresh token (HttpOnly wrapper), try to get an access token
    useEffect(() => {
        let isMounted = true;

        const verifyRefreshToken = async () => {
            try {
                const res = await axiosPublic.get('/auth/refresh');
                if (isMounted) {
                    setAccessToken(res.data.accessToken);
                    // With access token from refresh, we fetch user profile
                    const userRes = await axiosPublic.get('/auth/me', {
                        headers: { Authorization: `Bearer ${res.data.accessToken}` }
                    });
                    setUser(userRes.data.data.user);
                }
            } catch (err) {
                // No valid session, which is fine
                if (isMounted) {
                    setUser(null);
                    setAccessToken(null);
                }
            } finally {
                if (isMounted) setLoading(false);
            }
        };

        verifyRefreshToken();

        return () => { isMounted = false; };
    }, []);

    const login = async (email, password) => {
        const res = await axiosPublic.post('/auth/login', { email, password });
        setAccessToken(res.data.accessToken);
        setUser(res.data.data.user);
    };

    const register = async (name, email, password) => {
        const res = await axiosPublic.post('/auth/register', { name, email, password });
        setAccessToken(res.data.accessToken);
        setUser(res.data.data.user);
    };

    const logout = async () => {
        try {
            await axiosPublic.post('/auth/logout');
        } catch (err) {
            console.error(err);
        } finally {
            setUser(null);
            setAccessToken(null);
        }
    };

    return (
        <AuthContext.Provider value={{ user, accessToken, setAccessToken, loading, login, register, logout }}>
            {children}
        </AuthContext.Provider>
    );
};
