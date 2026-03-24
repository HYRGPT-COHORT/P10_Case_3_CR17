import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Input, Button, Select } from '../../../components/common/Common';

export default function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [role, setRole] = useState('ASSIGNEE');
    const [error, setError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();
//     this function will handle the submit
    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            setError('');
            setIsSubmitting(true);
            const loggedInUser = await login(email, password, role);
            const redirectPath = loggedInUser?.role === 'Manager'
                ? '/owner/dashboard'
                : '/assignee/dashboard';
            navigate(redirectPath, { replace: true });
        } catch (serviceError) {
            setError(serviceError.message || 'Unable to login.');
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
                        <span style={{ color: '#ffffff' }}></span> Issue Tracking System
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
                        <div
                            className="mx-auto rounded-circle d-flex align-items-center justify-content-center mb-4 shadow"
                            style={{ width: '64px', height: '64px', backgroundColor: '#0f766e', color: '#ecfeff' }}
                        >
                            <span className="fw-bold">ITS</span>
                        </div>
                        <h2 className="fw-bolder mb-1">Welcome Back</h2>
                        <p className="text-muted small mb-4">Login</p>

                        {error && <div className="alert alert-danger text-start py-2">{error}</div>}

                        <form onSubmit={handleSubmit} className="text-start">
                            <Input
                                label="Email Address *"
                                type="email"
                                required
                                value={email}
                                onChange={e => setEmail(e.target.value)}
                                placeholder="engineering@deloitte.com"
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
                                {isSubmitting ? 'Logging in...' : 'Login to Dashboard'}
                            </Button>
                        </form>

                        <div className="mt-4 pt-3 border-top">
                            <p className="small text-muted mb-0">
                                Don't have an account?
                                <button type="button" onClick={() => navigate('/signup')} className="btn btn-link btn-sm fw-bold text-decoration-none" style={{ color: '#0f766e' }}>
                                    Register here
                                </button>
                            </p>
                        </div>
                    </div>
                </motion.div>
            </div>
        </div>
    );
}
