import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import IssueList from '../../components/issue/IssueList/IssueList';
import { getIssues } from '../../services/issueService';
import { getProjects } from '../../services/projectService';
import { getUsers } from '../../services/userService';
import { useNavigate, useOutletContext } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function Dashboard() {
    const [issues, setIssues] = useState([]);
    const [projects, setProjects] = useState([]);
    const [users, setUsers] = useState([]);
    const { searchQuery } = useOutletContext();
    const navigate = useNavigate();
    const { currentUser } = useAuth();

    useEffect(() => {
        let isMounted = true;

        const loadIssues = async () => {
            try {
                const [issueData, userData, projectData] = await Promise.all([getIssues(), getUsers(), getProjects()]);
                if (isMounted) {
                    setIssues(issueData || []);
                    setUsers(userData || []);
                    setProjects(projectData || []);
                }
            } catch {
                if (isMounted) {
                    setIssues([]);
                    setUsers([]);
                    setProjects([]);
                }
            }
        };

        loadIssues();
        const intervalId = setInterval(loadIssues, 10000);
        window.addEventListener('focus', loadIssues);

        return () => {
            isMounted = false;
            clearInterval(intervalId);
            window.removeEventListener('focus', loadIssues);
        };
    }, []);

    const projectNameById = projects.reduce((accumulator, project) => {
        accumulator[String(project.id ?? project.projectId)] = project.name || project.projectName || '-';
        return accumulator;
    }, {});

    const assignedIssues = issues
        .filter((issue) => String(issue.assigneeId) === String(currentUser?.id))
        .map((issue) => ({
            ...issue,
            projectName: projectNameById[String(issue.projectId)] || '-',
        }));

    const normalizedSearch = (searchQuery || '').toLowerCase();
    const filteredIssues = assignedIssues.filter((issue) => {
        const title = String(issue.title || issue.summary || '').toLowerCase();
        const issueId = String(issue.id || '').toLowerCase();
        return title.includes(normalizedSearch) || issueId.includes(normalizedSearch);
    });

    const todoCount = filteredIssues.filter(i => i.status === 'TO DO').length;
    const developmentCount = filteredIssues.filter(i => i.status === 'DEVELOPMENT').length;
    const testingCount = filteredIssues.filter(i => i.status === 'TESTING').length;

    return (
        <div className="p-4 bg-light min-vh-100">
            <div className="mb-4">
                <h2 className="fw-bolder mb-1">Assignee Dashboard</h2>
                <p className="text-muted mb-0 small">Welcome {currentUser?.name || 'Assignee'} · Track your assigned work</p>
            </div>

            <div className="row g-3 mb-4">
                <div className="col-12 col-md-4">
                    <div className="card border-0 shadow-sm h-100">
                        <div className="card-body">
                            <p className="text-muted small text-uppercase mb-1">My To Do</p>
                            <h3 className="fw-bolder mb-0">{todoCount}</h3>
                        </div>
                    </div>
                </div>
                <div className="col-12 col-md-4">
                    <div className="card border-0 shadow-sm h-100">
                        <div className="card-body">
                            <p className="text-muted small text-uppercase mb-1">My Development</p>
                            <h3 className="fw-bolder mb-0">{developmentCount}</h3>
                        </div>
                    </div>
                </div>
                <div className="col-12 col-md-4">
                    <div className="card border-0 shadow-sm h-100">
                        <div className="card-body">
                            <p className="text-muted small text-uppercase mb-1">My Testing</p>
                            <h3 className="fw-bolder mb-0">{testingCount}</h3>
                        </div>
                    </div>
                </div>
            </div>

            {filteredIssues.length === 0 && (
                <div className="alert alert-info border-0 shadow-sm mb-4" role="alert">
                    No assigned issues found for your account.
                </div>
            )}

            <AnimatePresence mode="wait">
                <motion.div
                    key="dashboard-view"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                >
                    <IssueList
                        issues={filteredIssues}
                        users={users}
                        displayUserBy="owner"
                        onEditIssue={(issue) => navigate(`/assignee/issue/${issue.id}`)}
                    />
                </motion.div>
            </AnimatePresence>
        </div>
    );
}
