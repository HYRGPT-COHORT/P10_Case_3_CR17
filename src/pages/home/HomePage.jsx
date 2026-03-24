import React from 'react';
import {
    CheckCircle2,
    Zap,
    ArrowRight,
    Github,
    Twitter,
    Linkedin,
    Menu,
    X,
    ChevronRight,
    UserCheck,
    Briefcase,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

const theme = {
    primary: '#0f766e',
    primaryDark: '#134e4a',
    pageBg: '#f8fafc',
};

const Navbar = () => {
    const [isOpen, setIsOpen] = React.useState(false);
    const navigate = useNavigate();

    return (
        <nav className="fixed top-0 start-0 end-0 z-3 bg-white border-bottom" style={{ borderColor: '#e2e8f0' }}>
            <div className="container-fluid" style={{ maxWidth: '1200px' }}>
                <div className="d-flex justify-content-between align-items-center" style={{ height: '64px' }}>
                    <div className="d-flex align-items-center gap-2">
                        <div className="p-1 rounded" style={{ backgroundColor: theme.primary }}>
                            <CheckCircle2 className="text-white" size={22} />
                        </div>
                        <span className="fw-bold" style={{ color: '#0f172a', letterSpacing: '-0.02em' }}>
                            Issue Tracking System
                        </span>
                    </div>

                    <div className="d-none d-md-flex align-items-center gap-4">
                        <a href="#roles" className="text-decoration-none fw-semibold" style={{ color: '#475569' }}>Roles</a>
                        <button
                            type="button"
                            className="btn btn-sm"
                            style={{ color: theme.primary }}
                            onClick={() => navigate('/login')}
                        >
                            Login
                        </button>
                        <button
                            type="button"
                            className="btn btn-sm text-white"
                            style={{ backgroundColor: theme.primary, borderColor: theme.primary }}
                            onClick={() => navigate('/signup')}
                        >
                            Signup
                        </button>
                    </div>

                    <button
                        type="button"
                        className="btn d-md-none"
                        onClick={() => setIsOpen((prev) => !prev)}
                        style={{ color: theme.primary }}
                    >
                        {isOpen ? <X /> : <Menu />}
                    </button>
                </div>
            </div>

            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="d-md-none bg-white border-top"
                        style={{ borderColor: '#e2e8f0' }}
                    >
                        <div className="p-3 d-flex flex-column gap-2">
                            <a href="#roles" className="text-decoration-none" style={{ color: '#334155' }}>Roles</a>
                            <button type="button" className="btn btn-outline-secondary" onClick={() => navigate('/login')}>Login</button>
                            <button
                                type="button"
                                className="btn text-white"
                                style={{ backgroundColor: theme.primary, borderColor: theme.primary }}
                                onClick={() => navigate('/signup')}
                            >
                                Signup
                            </button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </nav>
    );
};

const RoleSection = () => (
    <section id="roles" className="py-5" style={{ backgroundColor: theme.primaryDark }}>
        <div className="container-fluid" style={{ maxWidth: '1200px' }}>
            <div className="text-center text-white mb-5">
                <h2 className="fw-bold mb-3">Built for Every Stakeholder</h2>
                <p className="mb-0" style={{ color: '#a7f3d0' }}>
                    Issue Tracking System bridges the gap between those who define vision and those who execute it.
                </p>
            </div>

            <div className="row g-4">
                <div className="col-12 col-lg-6">
                    <div className="p-4 rounded-4 border h-100" style={{ borderColor: '#115e59', backgroundColor: '#0f3f3c' }}>
                        <div className="d-flex align-items-center gap-3 mb-3">
                            <div className="p-2 rounded-3" style={{ backgroundColor: '#134e4a' }}>
                                <Briefcase size={26} style={{ color: '#5eead4' }} />
                            </div>
                            <div>
                                <h4 className="text-white fw-bold mb-0">Project Owner</h4>
                                <small style={{ color: '#99f6e4' }}>The Visionary</small>
                            </div>
                        </div>
                        <ul className="list-unstyled mb-0 d-flex flex-column gap-2">
                            {[
                                'Create projects with owner and start/end dates',
                                'Create and assign issues to team members',
                                'Filter project issues by assignee and priority',
                                'Open issue details and edit owner-controlled fields',
                            ].map((item) => (
                                <li key={item} className="d-flex gap-2" style={{ color: '#ccfbf1' }}>
                                    <CheckCircle2 size={18} className="mt-1" style={{ color: '#5eead4' }} />
                                    <span>{item}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>

                <div className="col-12 col-lg-6">
                    <div className="p-4 rounded-4 border h-100" style={{ borderColor: '#115e59', backgroundColor: '#0f3f3c' }}>
                        <div className="d-flex align-items-center gap-3 mb-3">
                            <div className="p-2 rounded-3" style={{ backgroundColor: '#134e4a' }}>
                                <UserCheck size={26} style={{ color: '#5eead4' }} />
                            </div>
                            <div>
                                <h4 className="text-white fw-bold mb-0">Assignee</h4>
                                <small style={{ color: '#99f6e4' }}>The Builder</small>
                            </div>
                        </div>
                        <ul className="list-unstyled mb-0 d-flex flex-column gap-2">
                            {[
                                'View issues assigned only to your account',
                                'Track work across TO DO / DEVELOPMENT / TESTING',
                                'Open issue details with project name and metadata',
                                'Update status directly from the issue details page',
                            ].map((item) => (
                                <li key={item} className="d-flex gap-2" style={{ color: '#ccfbf1' }}>
                                    <CheckCircle2 size={18} className="mt-1" style={{ color: '#5eead4' }} />
                                    <span>{item}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    </section>
);

export default function HomePage() {
    const navigate = useNavigate();

    return (
        <div style={{ backgroundColor: theme.pageBg }}>
            <Navbar />

            <section className="pt-5 pb-5" style={{ marginTop: '64px' }}>
                <div className="container-fluid" style={{ maxWidth: '1200px' }}>
                    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="text-center py-5">
                        <span className="badge rounded-pill mb-3 px-3 py-2" style={{ backgroundColor: '#ccfbf1', color: theme.primary }}>
                            <Zap size={14} className="me-1" /> v2.0 is now live
                        </span>
                        <h1 className="fw-bold mb-3" style={{ color: '#0f172a', fontSize: 'clamp(2rem, 5vw, 4rem)' }}>
                            Issue Tracking for Project Owners and Assignees
                        </h1>
                        <p className="mx-auto mb-4" style={{ maxWidth: '760px', color: '#475569' }}>
                            Create projects, assign issues, and track status updates in one role-based workflow.
                            Built for practical execution with clear ownership and live dashboard visibility.
                        </p>
                        <div className="d-flex flex-column flex-sm-row justify-content-center gap-3">
                            <button
                                type="button"
                                className="btn text-white fw-bold px-4 py-2"
                                style={{ backgroundColor: theme.primary, borderColor: theme.primary }}
                                onClick={() => navigate('/signup')}
                            >
                                Signup <ArrowRight size={18} className="ms-1" />
                            </button>
                            <button
                                type="button"
                                className="btn btn-outline-secondary fw-bold px-4 py-2"
                                onClick={() => navigate('/login')}
                            >
                                Login
                            </button>
                        </div>
                    </motion.div>
                </div>
            </section>

            <RoleSection />

            <footer className="border-top pt-5 pb-4" style={{ borderColor: '#e2e8f0', backgroundColor: '#f8fafc' }}>
                <div className="container-fluid" style={{ maxWidth: '1200px' }}>
                    <div className="d-flex flex-column flex-lg-row justify-content-between gap-4 mb-4">
                        <div>
                            <div className="d-flex align-items-center gap-2 mb-2">
                                <div className="p-1 rounded" style={{ backgroundColor: theme.primary }}>
                                    <CheckCircle2 className="text-white" size={20} />
                                </div>
                                <span className="fw-bold" style={{ color: '#0f172a' }}>Issue Tracking System</span>
                            </div>
                            <p className="mb-2" style={{ color: '#64748b' }}>Role-based issue tracking for owner-assignee collaboration.</p>
                            <div className="d-flex gap-3">
                                <Twitter size={18} style={{ color: '#64748b' }} />
                                <Github size={18} style={{ color: '#64748b' }} />
                                <Linkedin size={18} style={{ color: '#64748b' }} />
                            </div>
                        </div>
                        <div className="d-flex align-items-end">
                            <div className="d-flex align-items-center gap-1" style={{ color: '#64748b' }}>
                                <span>English (US)</span>
                                <ChevronRight size={14} style={{ transform: 'rotate(90deg)' }} />
                            </div>
                        </div>
                    </div>
                    <div className="border-top pt-3" style={{ borderColor: '#e2e8f0' }}>
                        <p className="mb-0" style={{ color: '#64748b' }}>© 2026 Issue Tracking System Inc. All rights reserved.</p>
                    </div>
                </div>
            </footer>
        </div>
    );
}
