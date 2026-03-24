import React, { useEffect, useMemo, useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import Avatar from 'react-avatar';
import { useAuth } from '../../../context/AuthContext';
import { getProjects } from '../../../services/projectService';
import { getIssues } from '../../../services/issueService';

export default function Sidebar({ isSidebarOpen, setIsSidebarOpen }) {
    const { currentUser, logout } = useAuth();
    const navigate = useNavigate();
    const [projects, setProjects] = useState([]);
    const [issues, setIssues] = useState([]);

    const isOwner = currentUser?.role === 'Admin' || currentUser?.role === 'Manager';
    const links = isOwner
        ? [
            { to: '/owner/dashboard', label: 'Project Dashboard' },
            { to: '/owner/create-issue', label: 'Create Issue' },
            { to: '/owner/create-project', label: 'Create Project' },
        ]
        : [
            { to: '/assignee/dashboard', label: 'Dashboard' },
        ];

    useEffect(() => {
        if (!currentUser) {
            return;
        }

        getProjects().then(setProjects);
        getIssues().then(setIssues);
    }, [currentUser]);

    const profileStats = useMemo(() => {
        const ownedProjects = projects.filter((project) =>
            project.ownerId === currentUser?.id ||
            project.ownerEmail === currentUser?.email ||
            project.createdById === currentUser?.id ||
            project.createdByEmail === currentUser?.email
        );
        const createdIssues = issues.filter((issue) =>
            issue.createdById === currentUser?.id || issue.reporterId === currentUser?.id
        );

        return {
            projectsCount: ownedProjects.length,
            issuesCount: createdIssues.length,
        };
    }, [projects, issues, currentUser]);

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <aside
            className={`border-end d-flex flex-column ${isSidebarOpen ? 'p-3' : 'p-2'}`}
            style={{ width: isSidebarOpen ? '240px' : '72px', transition: 'width 0.2s ease', backgroundColor: '#134e4a', borderColor: '#0f766e' }}
        >
            <button
                type="button"
                className="btn btn-sm mb-3"
                onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                style={{ backgroundColor: '#0f766e', borderColor: '#14b8a6', color: '#ecfeff' }}
            >
                {isSidebarOpen ? 'Collapse' : 'Menu'}
            </button>

            {isSidebarOpen && currentUser && (
                <div className="rounded-3 p-2 mb-3" style={{ backgroundColor: '#0f766e' }}>
                    <div className="d-flex align-items-center gap-2 mb-2">
                        <Avatar
                            name={`${currentUser.name || ''} ${currentUser.email || ''}`.trim() || 'User'}
                            src={currentUser.profileImageUrl || undefined}
                            round
                            size="36"
                            textSizeRatio={2.4}
                            className="rounded-circle"
                        />
                        <div className="text-truncate">
                            <div className="small fw-bold text-white text-truncate">{currentUser.name}</div>
                            <div className="small text-white-50 text-truncate" style={{ fontSize: '11px' }}>{currentUser.email}</div>
                        </div>
                    </div>
                    <div className="small" style={{ color: '#ccfbf1' }}>Projects: {profileStats.projectsCount}</div>
                    <div className="small" style={{ color: '#ccfbf1' }}>Issues: {profileStats.issuesCount}</div>
                </div>
            )}

            <nav className="d-flex flex-column gap-2 flex-grow-1">
                {links.map((link) => (
                    <NavLink
                        key={link.to}
                        to={link.to}
                        className={`btn text-start fw-semibold ${isSidebarOpen ? '' : 'px-2'}`}
                        style={({ isActive }) => ({
                            backgroundColor: isActive ? '#14b8a6' : 'transparent',
                            border: `1px solid ${isActive ? '#2dd4bf' : '#0f766e'}`,
                            color: isActive ? '#042f2e' : '#ccfbf1',
                        })}
                    >
                        {isSidebarOpen ? link.label : link.label.charAt(0)}
                    </NavLink>
                ))}
            </nav>

            <div className="small mb-2 text-uppercase" style={{ color: '#99f6e4' }}>
                {isSidebarOpen ? currentUser?.role || 'User' : currentUser?.role?.charAt(0) || 'U'}
            </div>
            <button type="button" className="btn btn-sm" onClick={handleLogout} style={{ backgroundColor: 'transparent', borderColor: '#f87171', color: '#fee2e2' }}>
                {isSidebarOpen ? 'Logout' : 'Out'}
            </button>
        </aside>
    );
}
