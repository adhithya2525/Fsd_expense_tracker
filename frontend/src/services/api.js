import axios from 'axios';

const BASE_URL = 'http://localhost:5000/api';

// Instance for public requests (login, register)
export const axiosPublic = axios.create({
    baseURL: BASE_URL,
    headers: { 'Content-Type': 'application/json' },
    withCredentials: true // Sends cookies
});

// Instance for private/protected requests
export const axiosPrivate = axios.create({
    baseURL: BASE_URL,
    headers: { 'Content-Type': 'application/json' },
    withCredentials: true // Important for refresh token cookie
});
