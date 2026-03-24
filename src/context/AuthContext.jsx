import React, { createContext, useState, useContext } from 'react';
import { MOCK_USERS } from '../mockData';
import { loginUser, signupUser } from '../services/authService';

const AuthContext = createContext(null);
const AVATAR_CACHE_KEY = 'its_user_avatar_cache';

const getAvatarCache = () => {
    try {
        const raw = localStorage.getItem(AVATAR_CACHE_KEY);
        const parsed = raw ? JSON.parse(raw) : {};
        return parsed && typeof parsed === 'object' ? parsed : {};
    } catch {
        return {};
    }
};

const saveAvatarToCache = (email, avatarUrl) => {
    const normalizedEmail = String(email || '').trim().toLowerCase();
    if (!normalizedEmail || !avatarUrl) return;

    try {
        const cache = getAvatarCache();
        cache[normalizedEmail] = avatarUrl;
        localStorage.setItem(AVATAR_CACHE_KEY, JSON.stringify(cache));
    } catch {
        return;
    }
};

const getAvatarFromCache = (email) => {
    const normalizedEmail = String(email || '').trim().toLowerCase();
    if (!normalizedEmail) return '';

    const cache = getAvatarCache();
    return cache[normalizedEmail] || '';
};

const mapRoleForApp = (role) => {
    if (role === 'PROJECTOWNER' || role === 'Manager' || role === 'Admin') {
        return 'Manager';
    }
    if (role === 'ASSIGNEE' || role === 'Developer' || role === 'Tester') {
        return 'Developer';
    }
    return 'Developer';
};

const mapRoleFromLoginResponse = (role) => {
    if (
        role === 1 ||
        role === '1' ||
        role === 'PROJECTOWNER' ||
        role === 'Manager' ||
        role === 'Admin'
    ) {
        return 'Manager';
    }
    return 'Developer';
};

export const AuthProvider = ({ children }) => {
    const [currentUser, setCurrentUser] = useState(null);

    const login = async (email, password, selectedRole) => {
        try {
            const response = await loginUser({ email, password });
            const serverUser = response?.data || {};

            const dbRole = mapRoleFromLoginResponse(serverUser.role);
            const selectedAppRole = mapRoleForApp(selectedRole);

            if (selectedRole && dbRole !== selectedAppRole) {
                throw new Error('Selected role does not match your account role in database.');
            }

            const matchedUser = MOCK_USERS.find((user) => user.email === (serverUser.email || email));
            const cachedAvatar = getAvatarFromCache(serverUser.email || email);

            const user = {
                id: serverUser.userId || matchedUser?.id || `u-${Date.now()}`,
                name: serverUser.name || matchedUser?.name || email?.split('@')[0] || 'User',
                email: serverUser.email || email,
                role: dbRole,
                profileImageUrl:
                    cachedAvatar ||
                    serverUser.profile ||
                    matchedUser?.profileImageUrl ||
                    '',
            };

            setCurrentUser(user);
            return user;
        } catch (error) {
            const message = error.response?.data?.message || error.message || 'Login failed.';
            throw new Error(message);
        }
    };

    const logout = () => {
        setCurrentUser(null);
    };

    const signup = async ({ username, email, password, role, avatarUrl }) => {
        try {
            const normalizedAvatarUrl = avatarUrl?.trim();
            const payload = {
                name: username,
                email,
                password,
                role,
                profile_url: normalizedAvatarUrl || undefined,
            };

            const response = await signupUser(payload);
            const serverUser = response?.data?.user || response?.data || {};

            saveAvatarToCache(serverUser.email || email, normalizedAvatarUrl);

            const newUser = {
                id: serverUser.userId || serverUser.id || `u-${Date.now()}`,
                name: serverUser.name || serverUser.username || username,
                email: serverUser.email || email,
                role: mapRoleForApp(serverUser.role || role),
                profileImageUrl:
                    serverUser.profileImageUrl ||
                    serverUser.profile_url ||
                    serverUser.profileUrl ||
                    serverUser.profile ||
                    normalizedAvatarUrl ||
                    '',
            };
            return newUser;
        } catch (error) {
            const message = error.response?.data?.message || error.message || 'Signup failed.';
            throw new Error(`Signup failed: ${message}`);
        }
    };

    return (
        <AuthContext.Provider value={{ currentUser, login, signup, logout }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
