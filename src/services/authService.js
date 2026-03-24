import axios from 'axios';

const BASE_URL = 'http://localhost:8080/api';
const JSON_HEADERS = {
    headers: {
        'Content-Type': 'application/json',
    },
};

const postWithFallback = async (paths, data) => {
    let lastError;

    for (const path of paths) {
        try {
            return await axios.post(`${BASE_URL}${path}`, data, JSON_HEADERS);
        } catch (error) {
            const status = error?.response?.status;
            if (status === 404 || status === 405) {
                lastError = error;
                continue;
            }
            throw error;
        }
    }

    throw lastError || new Error('No supported backend endpoint found.');
};

const getAllowedMethods = async (path) => {
    try {
        const response = await axios.options(`${BASE_URL}${path}`);
        return response.headers?.allow || '';
    } catch {
        return '';
    }
};

export const loginUser = (data) => {
    return postWithFallback(['/users/login', '/auth/login'], data);
};

export const signupUser = (data) => {
    return postWithFallback(['/users/Signup', '/users/signup', '/users', '/auth/signup', '/auth/register'], data).catch(async (error) => {
        const usersAllow = await getAllowedMethods('/users');
        const signupAllow = await getAllowedMethods('/users/signup');
        const signupAllowUpper = await getAllowedMethods('/users/Signup');

        if (
            (usersAllow && !usersAllow.includes('POST')) &&
            (signupAllow && !signupAllow.includes('POST')) &&
            (signupAllowUpper && !signupAllowUpper.includes('POST'))
        ) {
            throw new Error('Backend signup API is not enabled. POST is not allowed on /api/users or /api/users/signup.');
        }

        throw error;
    });
};
