import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import IssueList from '../../components/issue/IssueList/IssueList';
import { getIssues } from '../../services/issueService';
import { deleteProject, getProjects } from '../../services/projectService';
import { getUsers } from '../../services/userService';
import { useNavigate, useOutletContext } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const formatDate = (value) => {
    if (!value) {
        return '-';
    }
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
        return value;
    }
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}-${month}-${year}`;
};

const hasValidDateRange = (startDate, endDate) => {
    if (!startDate || !endDate) {
        return true;
    }
    return new Date(endDate) >= new Date(startDate);
};

const matchesRegex = (searchText, issue) => {
    if (!searchText) {
        return true;
    }

    const summary = issue.summary || issue.title || '';
    const description = issue.description || '';

    try {
        const regex = new RegExp(searchText, 'i');
        return regex.test(summary) || regex.test(description);
    } catch {
        return false;
    }
};

const matchesText = (searchText, value) => {
    if (!searchText) {
        return true;
    }

    const source = String(value || '');
    try {
        return new RegExp(searchText, 'i').test(source);
    } catch {
        return source.toLowerCase().includes(searchText.toLowerCase());
    }
};

const issueMatchesSearch = (searchText, issue) => {
    if (!searchText) {
        return true;
    }

    const summary = issue.summary || issue.title || '';
    const description = issue.description || '';
    return matchesText(searchText, summary) || matchesText(searchText, description);
};

const createRegex = (searchText) => {
    if (!searchText) {
        return null;
    }

    try {
        return new RegExp(searchText, 'i');
    } catch {
        return null;
    }
};

export default function Dashboard() {
    const [projects, setProjects] = useState([]);
    const [issues, setIssues] = useState([]);
    const [users, setUsers] = useState([]);
    const [selectedProjectId, setSelectedProjectId] = useState('');
    const [selectedAssignee, setSelectedAssignee] = useState('');
    const [selectedPriority, setSelectedPriority] = useState('');
    const [isDeletingProject, setIsDeletingProject] = useState(false);
    const [actionError, setActionError] = useState('');

    const { searchQuery, setHeaderTitle } = useOutletContext();
    const navigate = useNavigate();
    const { currentUser } = useAuth();

    useEffect(() => {
        setHeaderTitle('Issue Tracking System');
        return () => setHeaderTitle('Issue Tracking System');
    }, [setHeaderTitle]);

    useEffect(() => {
        let isMounted = true;

        const loadAllData = async () => {
            const [projectData, issueData, userData] = await Promise.all([getProjects(), getIssues(), getUsers()]);
            if (!isMounted) {
                return;
            }

            const ownerProjects = (projectData || []).filter((project) =>
                String(project.ownerId ?? project.projectOwnerId) === String(currentUser?.id) ||
                project.ownerEmail === currentUser?.email ||
                String(project.createdById) === String(currentUser?.id) ||
                project.createdByEmail === currentUser?.email
            );

            setProjects(ownerProjects);
            setIssues(issueData || []);
            setUsers(userData || []);

            if (ownerProjects.length > 0) {
                setSelectedProjectId((prev) => prev || String(ownerProjects[0].id));
            }
        };

        const refreshIssuesOnly = async () => {
            try {
                const issueData = await getIssues();
                if (isMounted) {
                    setIssues(issueData || []);
                }
            } catch {
                if (isMounted) {
                    setIssues([]);
                }
            }
        };

        loadAllData();
        const intervalId = setInterval(refreshIssuesOnly, 10000);
        window.addEventListener('focus', refreshIssuesOnly);

        return () => {
            isMounted = false;
            clearInterval(intervalId);
            window.removeEventListener('focus', refreshIssuesOnly);
        };
    }, [currentUser, setHeaderTitle]);

    const matchedProjects = useMemo(() => {
        if (!searchQuery) {
            return [];
        }
        return projects.filter((project) => matchesText(searchQuery, project.name));
    }, [projects, searchQuery]);

    const effectiveProjectId = matchedProjects.length > 0 ? String(matchedProjects[0].id) : String(selectedProjectId);
    const selectedProject = projects.find((project) => String(project.id) === effectiveProjectId);

    const projectIssues = issues.filter((issue) => String(issue.projectId) === effectiveProjectId);
    const ownerCreatedIssues = projectIssues.filter((issue) => String(issue.createdById) === String(currentUser?.id));

    const assigneeOptions = users
        .filter((user) => {
            const userId = String(user.userId || user.id);
            return ownerCreatedIssues.some((issue) => String(issue.assigneeId) === userId);
        })
        .map((user) => ({ value: String(user.userId || user.id), label: user.name }));

    const filteredIssues = projectIssues
        .filter((issue) => matchedProjects.length > 0 || issueMatchesSearch(searchQuery, issue))
        .filter((issue) => !selectedAssignee || String(issue.assigneeId) === String(selectedAssignee))
        .filter((issue) => !selectedPriority || issue.priority === selectedPriority);

    useEffect(() => {
        if (!selectedAssignee) {
            return;
        }
        const existsInOptions = assigneeOptions.some((option) => String(option.value) === String(selectedAssignee));
        if (!existsInOptions) {
            setSelectedAssignee('');
        }
    }, [assigneeOptions, selectedAssignee]);

    const noProjects = projects.length === 0;
    const dateRangeValid = hasValidDateRange(selectedProject?.startDate, selectedProject?.endDate);

    const ownerName = users.find((user) => String(user.userId || user.id) === String(selectedProject?.ownerId || selectedProject?.projectOwnerId))?.name || currentUser?.name || 'Project Owner';

    const handleDeleteProject = async () => {
        if (!selectedProject) {
            return;
        }

        const shouldDelete = window.confirm(
            `Are you sure you want to delete project "${selectedProject.name}"? This will also delete all issues in this project.`
        );
        if (!shouldDelete) {
            return;
        }

        try {
            setActionError('');
            setIsDeletingProject(true);
            await deleteProject(selectedProject.id, currentUser?.role);

            const [projectData, issueData, userData] = await Promise.all([getProjects(), getIssues(), getUsers()]);
            const ownerProjects = (projectData || []).filter((project) =>
                String(project.ownerId ?? project.projectOwnerId) === String(currentUser?.id) ||
                project.ownerEmail === currentUser?.email ||
                String(project.createdById) === String(currentUser?.id) ||
                project.createdByEmail === currentUser?.email
            );

            setProjects(ownerProjects);
            setIssues(issueData || []);
            setUsers(userData || []);
            setSelectedAssignee('');
            setSelectedPriority('');

            if (ownerProjects.length > 0) {
                setSelectedProjectId(String(ownerProjects[0].id));
            } else {
                setSelectedProjectId('');
            }
        } catch (serviceError) {
            setActionError(serviceError.message || 'Unable to delete project.');
        } finally {
            setIsDeletingProject(false);
        }
    };

    return (
        <div className="p-4 bg-light min-vh-100">
            {noProjects ? (
                <div className="card border-0 shadow-sm p-4">
                    <h3 className="fw-bolder mb-2">No projects Available</h3>
                    <p className="text-muted mb-3">Create a project to start tracking issues.</p>
                    <button
                        type="button"
                        className="btn btn-dark fw-bold align-self-start"
                        onClick={() => navigate('/owner/create-project')}
                    >
                        Create Project
                    </button>
                </div>
            ) : (
                <>
                    <div className="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-3">
                        <div>
                            <h2 className="fw-bolder mb-1">Project Owner Dashboard</h2>
                            <p className="text-muted mb-0 small">Welcome {currentUser?.name || 'Owner'} · Manage all project issues</p>
                        </div>
                        <div className="d-flex gap-2">
                            <button
                                type="button"
                                className="btn btn-outline-danger fw-bold"
                                onClick={handleDeleteProject}
                                disabled={isDeletingProject || !selectedProject}
                            >
                                {isDeletingProject ? 'Deleting...' : 'Delete Project'}
                            </button>
                            <button
                                type="button"
                                className="btn btn-dark fw-bold"
                                onClick={() => navigate('/owner/create-issue')}
                            >
                                + Create Issue
                            </button>
                        </div>
                    </div>

                    {actionError && <div className="alert alert-danger mb-3">{actionError}</div>}

                    <div className="card border-0 shadow-sm mb-4">
                        <div className="card-body">
                            <div className="row g-3 align-items-end">
                                <div className="col-12 col-md-4">
                                    <label className="form-label text-uppercase fw-bold small text-muted">Project Names</label>
                                    <select
                                        className="form-select"
                                        value={selectedProjectId}
                                        onChange={(event) => setSelectedProjectId(event.target.value)}
                                    >
                                        {projects.map((project) => (
                                            <option key={project.id} value={String(project.id)}>
                                                {project.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="col-12 col-md-2">
                                    <label className="form-label text-uppercase fw-bold small text-muted">Project Owner</label>
                                    <div className="form-control bg-light">{ownerName}</div>
                                </div>

                                <div className="col-12 col-md-3">
                                    <label className="form-label text-uppercase fw-bold small text-muted">Start Date</label>
                                    <div className="form-control bg-light">{formatDate(selectedProject?.startDate)}</div>
                                </div>

                                <div className="col-12 col-md-3">
                                    <label className="form-label text-uppercase fw-bold small text-muted">End Date</label>
                                    <div className="form-control bg-light">{formatDate(selectedProject?.endDate)}</div>
                                </div>
                            </div>

                            {!dateRangeValid && (
                                <div className="text-danger small mt-2">
                                    End Date should not be lesser than Start Date.
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="card border-0 shadow-sm mb-4">
                        <div className="card-body">
                            <div className="row g-3">
                                <div className="col-12 col-md-6">
                                    <label className="form-label text-uppercase fw-bold small text-muted">Filter by assignee</label>
                                    <select
                                        className="form-select"
                                        value={selectedAssignee}
                                        onChange={(event) => setSelectedAssignee(event.target.value)}
                                    >
                                        <option value="">All assignees</option>
                                        {assigneeOptions.map((assignee) => (
                                            <option key={assignee.value} value={assignee.value}>
                                                {assignee.label}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div className="col-12 col-md-6">
                                    <label className="form-label text-uppercase fw-bold small text-muted">Filter by priority</label>
                                    <select
                                        className="form-select"
                                        value={selectedPriority}
                                        onChange={(event) => setSelectedPriority(event.target.value)}
                                    >
                                        <option value="">All priorities</option>
                                        <option value="High">High</option>
                                        <option value="Medium">Medium</option>
                                        <option value="Low">Low</option>
                                    </select>
                                </div>
                            </div>
                        </div>
                    </div>

                    <AnimatePresence mode="wait">
                        <motion.div
                            key="dashboard-view"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                        >
                            {filteredIssues.length === 0 && (
                                <div className="alert alert-info border-0 shadow-sm mb-3">
                                    No issues found for the selected project and filters.
                                </div>
                            )}
                            <IssueList
                                issues={filteredIssues}
                                users={users}
                                displayUserBy="assignee"
                                onEditIssue={(issue) => navigate(`/owner/issue/${issue.id}`)}
                            />
                        </motion.div>
                    </AnimatePresence>
                </>
            )}
        </div>
    );
}
