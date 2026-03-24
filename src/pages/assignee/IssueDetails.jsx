import React, { useEffect, useState } from 'react';
import { getIssues, updateIssueStatus } from '../../services/issueService';
import { getProjects } from '../../services/projectService';
import { getUsers } from '../../services/userService';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const statusOptions = [
    { value: 'TO DO', label: 'TO DO' },
    { value: 'DEVELOPMENT', label: 'DEVELOPMENT' },
    { value: 'TESTING', label: 'TESTING' },
    { value: 'COMPLETED', label: 'COMPLETED' },
];

const formatDate = (value) => {
    if (!value) return '-';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value;
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}-${month}-${year}`;
};

export default function AssigneeIssueDetails() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { currentUser } = useAuth();
    const [issue, setIssue] = useState(null);
    const [projects, setProjects] = useState([]);
    const [users, setUsers] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [status, setStatus] = useState('TO DO');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        setIsLoading(true);
        Promise.all([getIssues(), getUsers(), getProjects()]).then(([issues, dbUsers, dbProjects]) => {
            const found = issues.find((item) => String(item.id) === String(id));
            setIssue(found);
            setStatus(found?.status || 'TO DO');
            setUsers(dbUsers || []);
            setProjects(dbProjects || []);
            setIsLoading(false);
        });
    }, [id]);

    const handleStatusUpdate = async () => {
        if (!issue) return;

        try {
            setError('');
            setIsSubmitting(true);
            await updateIssueStatus(id, status, issue);
            navigate('/assignee/dashboard', { replace: true });
        } catch (serviceError) {
            setError(serviceError.message || 'Unable to update issue status.');
        } finally {
            setIsSubmitting(false);
        }
    };

    if (isLoading) return <div className="p-5 text-center fw-bold">Loading issue...</div>;
    if (!issue) return <div className="p-5 text-center fw-bold">Issue not found.</div>;
    if (String(issue.assigneeId) !== String(currentUser?.id)) {
        return <div className="p-5 text-center fw-bold">You can only view issues assigned to you.</div>;
    }

    const assignee = users.find((user) => String(user.userId || user.id) === String(issue.assigneeId));
    const project = projects.find((item) => String(item.id) === String(issue.projectId));

    return (
        <div className="p-4 bg-light min-vh-100">
            <div className="container-fluid" style={{ maxWidth: '1100px' }}>
                <div className="card shadow border-0" style={{ borderRadius: '1rem' }}>
                    <div className="card-header bg-dark text-white d-flex justify-content-between align-items-center p-3">
                        <h2 className="fs-5 fw-bold mb-0">Issue Details</h2>
                    </div>

                    <div className="card-body p-4">
                        {error && <div className="alert alert-danger">{error}</div>}

                        <div className="row g-4">
                            <div className="col-12 col-lg-7">
                                <div className="mb-3">
                                    <label className="form-label text-uppercase fw-bold small text-muted">Summary</label>
                                    <div className="form-control bg-light">{issue.summary || issue.title || '-'}</div>
                                </div>

                                <div className="mb-3">
                                    <label className="form-label text-uppercase fw-bold small text-muted">Description</label>
                                    <div className="form-control bg-light" style={{ minHeight: '180px' }}>{issue.description || '-'}</div>
                                </div>

                                <div className="mb-3">
                                    <label className="form-label text-uppercase fw-bold small text-muted">Tags</label>
                                    <div className="form-control bg-light">{issue.tags || '-'}</div>
                                </div>
                            </div>

                            <div className="col-12 col-lg-5">
                                <div className="row g-3">
                                    <div className="col-12">
                                        <label className="form-label text-uppercase fw-bold small text-muted">Type</label>
                                        <div className="form-control bg-light">{issue.type || '-'}</div>
                                    </div>
                                    <div className="col-12 col-md-6 col-lg-12">
                                        <label className="form-label text-uppercase fw-bold small text-muted">Story Points</label>
                                        <div className="form-control bg-light">{issue.storyPoint ?? '-'}</div>
                                    </div>
                                    <div className="col-12">
                                        <label className="form-label text-uppercase fw-bold small text-muted">Project</label>
                                        <div className="form-control bg-light">{project?.name || issue.projectId || '-'}</div>
                                    </div>
                                    <div className="col-6 col-md-6 col-lg-12">
                                        <label className="form-label text-uppercase fw-bold small text-muted">Priority</label>
                                        <div className="form-control bg-light">{issue.priority || '-'}</div>
                                    </div>
                                    <div className="col-6 col-md-6 col-lg-12">
                                        <label htmlFor="status" className="form-label text-uppercase fw-bold small text-muted">Status</label>
                                        <select
                                            id="status"
                                            className="form-select"
                                            value={status}
                                            onChange={(event) => setStatus(event.target.value)}
                                            disabled={isSubmitting}
                                        >
                                            {statusOptions.map((option) => (
                                                <option key={option.value} value={option.value}>
                                                    {option.label}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className="col-12">
                                        <label className="form-label text-uppercase fw-bold small text-muted">Assignee</label>
                                        <div className="form-control bg-light">{assignee ? assignee.name : issue.assigneeId || '-'}</div>
                                    </div>
                                    <div className="col-12 col-md-6 col-lg-12">
                                        <label className="form-label text-uppercase fw-bold small text-muted">Created On</label>
                                        <div className="form-control bg-light">{formatDate(issue.createdAt)}</div>
                                    </div>
                                    <div className="col-12 col-md-6 col-lg-12">
                                        <label className="form-label text-uppercase fw-bold small text-muted">Last Updated On</label>
                                        <div className="form-control bg-light">{formatDate(issue.lastUpdated)}</div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="d-flex justify-content-end gap-2">
                            <button
                                type="button"
                                className="btn btn-dark"
                                onClick={handleStatusUpdate}
                                disabled={isSubmitting || status === (issue.status || 'TO DO')}
                            >
                                {isSubmitting ? 'Updating...' : 'Update Status'}
                            </button>
                            <button type="button" className="btn btn-outline-dark" onClick={() => navigate('/assignee/dashboard')}>
                                Back to Dashboard
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
