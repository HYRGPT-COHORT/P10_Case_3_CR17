import React from 'react';
import IssueCard from '../IssueCard/IssueCard';

export default function IssueList({ issues, onEditIssue, users = [], displayUserBy = 'assignee' }) {
    const columns = ['TO DO', 'DEVELOPMENT', 'TESTING', 'COMPLETED'];

    return (
        <div className="row g-4 overflow-auto pb-4" style={{ minWidth: '1000px' }}>
            {columns.map(status => (
                <div key={status} className="col">
                    <div className="d-flex flex-column h-100" style={{ minHeight: '500px' }}>
                        <div className="d-flex align-items-center justify-content-between mb-3 px-2">
                            <div className="d-flex align-items-center gap-2">
                                <div
                                    className="rounded-circle"
                                    style={{
                                        width: '12px',
                                        height: '12px',
                                        backgroundColor:
                                            status === 'TO DO' ? '#ef4444' :
                                                status === 'DEVELOPMENT' ? '#eab308' :
                                                    status === 'TESTING' ? '#3b82f6' : '#10b981'
                                    }}
                                />
                                <h2 className="fw-bolder fs-6 text-uppercase mb-0 tracking-widest">{status}</h2>
                            </div>
                            <span className="badge bg-white text-dark shadow-sm border fw-bold px-2 py-1">
                                {issues.filter(i => i.status === status).length}
                            </span>
                        </div>

                        <div className="flex-grow-1 bg-light bg-opacity-75 rounded-3 p-3 d-flex flex-column gap-3">
                            {issues.filter(i => i.status === status).map(issue => (
                                <IssueCard
                                    key={issue.id}
                                    issue={issue}
                                    users={users}
                                    displayUserBy={displayUserBy}
                                    onClick={() => onEditIssue(issue)}
                                />
                            ))}
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
}
