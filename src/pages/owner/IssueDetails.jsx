import React, { useEffect, useState } from 'react';
import { getIssues } from '../../services/issueService';
import { getUsers } from '../../services/userService';
import { useNavigate, useParams } from 'react-router-dom';

const formatDate = (value) => {
    if (!value) return '-';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value;
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}-${month}-${year}`;
};

export default function IssueDetails() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [issue, setIssue] = useState(null);
    const [users, setUsers] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        setIsLoading(true);
        Promise.all([getIssues(), getUsers()]).then(([issues, dbUsers]) => {
            const found = issues.find((item) => String(item.id) === String(id));
            setIssue(found);
            setUsers(dbUsers || []);
            setIsLoading(false);
        });
    }, [id]);

    if (isLoading) return <div className="p-5 text-center fw-bold">Loading issue...</div>;
    if (!issue) return <div className="p-5 text-center fw-bold">Issue not found.</div>;

    const assignee = users.find((user) => String(user.userId || user.id) === String(issue.assigneeId));

    return (
        <div className="p-4 bg-light min-vh-100">
            <div className="container-fluid" style={{ maxWidth: '1100px' }}>
                <div className="card shadow border-0" style={{ borderRadius: '1rem' }}>
                    <div className="card-header bg-dark text-white d-flex justify-content-between align-items-center p-3">
                        <h2 className="fs-5 fw-bold mb-0">Issue Details</h2>
                        <button
                            type="button"
                            className="btn btn-outline-light btn-sm"
                            onClick={() => navigate(`/owner/edit-issue/${issue.id}`)}
                        >
                            Edit Issue
                        </button>
                    </div>

                    <div className="card-body p-4">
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
                                    <div className="col-6 col-md-6 col-lg-12">
                                        <label className="form-label text-uppercase fw-bold small text-muted">Priority</label>
                                        <div className="form-control bg-light">{issue.priority || '-'}</div>
                                    </div>
                                    <div className="col-6 col-md-6 col-lg-12">
                                        <label className="form-label text-uppercase fw-bold small text-muted">Status</label>
                                        <div className="form-control bg-light">{issue.status || '-'}</div>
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

                        <div className="d-flex justify-content-end">
                            <button type="button" className="btn btn-outline-dark" onClick={() => navigate('/owner/dashboard')}>
                                Back to Dashboard
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
