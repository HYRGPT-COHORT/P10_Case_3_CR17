import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Input, Button, Select } from '../../../components/common/Common';

const createRandomAvatarUrl = (identity = '') => {
    const seed = identity || `its-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    return `https://robohash.org/${encodeURIComponent(seed)}?set=set4`;
};

export default function Signup() {
    const initialAvatarUrl = createRandomAvatarUrl();
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [avatarPreviewUrl, setAvatarPreviewUrl] = useState(initialAvatarUrl);
    const [role, setRole] = useState('ASSIGNEE');
    const [error, setError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const { signup } = useAuth();
    const navigate = useNavigate();

    const startsWithNumber = (value) => /^\d/.test(String(value || '').trim());

    const handleChangeAvatar = () => {
        const identity = `${username.trim()}-${email.trim()}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
        const nextAvatarUrl = createRandomAvatarUrl(identity);
        setAvatarPreviewUrl(nextAvatarUrl);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const trimmedUsername = username.trim();
        const trimmedEmail = email.trim();

        if (startsWithNumber(trimmedUsername)) {
            setError('Name should not start with a number.');
            return;
        }

        if (startsWithNumber(trimmedEmail)) {
            setError('Email should not start with a number.');
            return;
        }

        try {
            setError('');
            setIsSubmitting(true);
            await signup({ username: trimmedUsername, email: trimmedEmail, password, role, avatarUrl: avatarPreviewUrl });
            navigate('/login');
        } catch (serviceError) {
            setError(serviceError.message || 'Unable to complete signup.');
        } finally {
            setIsSubmitting(false);
        }
    };

    const roleOptions = [
        { value: 'ASSIGNEE', label: 'ASSIGNEE' },
        { value: 'PROJECTOWNER', label: 'PROJECTOWNER' },
    ];

    return (
        <div className="min-vh-100 d-flex flex-column" style={{ backgroundColor: '#ecfeff' }}>
            <header className="px-4 py-3 shadow-sm" style={{ backgroundColor: '#0f766e' }}>
                <div className="d-flex align-items-center justify-content-between">
                    <h1 className="fs-5 fw-bolder mb-0 italic" style={{ letterSpacing: '-0.025em' }}>
                        <span style={{ color: '#ffffff' }}>.</span> Issue Tracking System
                    </h1>
                    <button
                        type="button"
                        className="btn btn-sm"
                        onClick={() => navigate('/')}
                        style={{ backgroundColor: '#ecfeff', borderColor: '#ecfeff', color: '#0f766e' }}
                    >
                        Home
                    </button>
                </div>
            </header>

            <div className="flex-grow-1 d-flex align-items-center justify-content-center px-3">
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="card border-0 shadow-lg"
                    style={{ width: '100%', maxWidth: '400px', borderRadius: '1rem' }}
                >
                    <div className="card-body p-4 text-center">
                        <h2 className="fw-bolder mb-1">Create Account</h2>
                        <p className="text-muted small mb-4">Sign up</p>

                        {error && <div className="alert alert-danger text-start py-2">{error}</div>}

                        <form onSubmit={handleSubmit} className="text-start">
                            <div className="mb-3">
                                <label className="form-label text-uppercase fw-bold small text-muted">Profile Avatar</label>
                                <div className="d-flex flex-column align-items-center gap-2">
                                    <div
                                        className="rounded-circle d-flex align-items-center justify-content-center overflow-hidden"
                                        style={{
                                            width: '96px',
                                            height: '96px',
                                            border: '2px dashed #0f766e',
                                            backgroundColor: '#ecfeff',
                                        }}
                                        title="Selected avatar"
                                    >
                                        <img
                                            src={avatarPreviewUrl}
                                            alt="Selected avatar"
                                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                        />
                                    </div>
                                    <button
                                        type="button"
                                        className="btn btn-sm"
                                        onClick={handleChangeAvatar}
                                        style={{ backgroundColor: '#0f766e', borderColor: '#0f766e', color: '#ecfeff' }}
                                    >
                                        Change Avatar
                                    </button>
                                    <div className="small text-muted text-center">
                                        Pick Your Avatar
                                    </div>
                                </div>
                            </div>
                            <Input
                                label="Name *"
                                type="text"
                                required
                                value={username}
                                onChange={e => setUsername(e.target.value)}
                                placeholder="Enter your username"
                                pattern="^[^0-9].*"
                                title="Name should not start with a number."
                            />
                            <Input
                                label="Email Address *"
                                type="email"
                                required
                                value={email}
                                onChange={e => setEmail(e.target.value)}
                                placeholder="engineering@deloitte.com"
                                pattern="^[^0-9].*"
                                title="Email should not start with a number."
                            />
                            <Input
                                label="Password *"
                                type="password"
                                required
                                value={password}
                                onChange={e => setPassword(e.target.value)}
                                placeholder="••••••••"
                            />
                            <Select
                                label="Role *"
                                required
                                value={role}
                                onChange={e => setRole(e.target.value)}
                                options={roleOptions}
                            />
                            <Button
                                type="submit"
                                disabled={isSubmitting}
                                className="w-100 py-2 fw-bold text-uppercase mt-2 shadow-sm"
                                style={{ backgroundColor: '#0f766e', borderColor: '#0f766e', color: '#ecfeff' }}
                            >
                                {isSubmitting ? 'Submitting...' : 'Complete Registration'}
                            </Button>
                        </form>

                        <div className="mt-4 pt-3 border-top">
                            <p className="small text-muted mb-0">
                                Already have an account?
                                <button type="button" onClick={() => navigate('/login')} className="btn btn-link btn-sm fw-bold text-decoration-none" style={{ color: '#0f766e' }}>
                                    Login here
                                </button>
                            </p>
                        </div>
                    </div>
                </motion.div>
            </div>
        </div>
    );
}
