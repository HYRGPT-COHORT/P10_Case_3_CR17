import React from 'react';
import { Badge } from '../../common/Common';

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

export default function IssueCard({ issue, onClick, users = [], displayUserBy = 'assignee' }) {
    const resolveUserId = (user) => String(user?.userId ?? user?.id ?? '');
    const targetUserId =
        displayUserBy === 'owner'
            ? String(issue.createdById ?? issue.createdByUserId ?? '')
            : String(issue.assigneeId ?? issue.assigneeUserId ?? '');

    const displayUser = users.find((user) => resolveUserId(user) === targetUserId) || null;
    const displayName = displayUser?.name || (displayUserBy === 'owner' ? 'Project Owner' : 'Assignee');
    const displayImage = displayUser?.profileImageUrl || displayUser?.profile || 'https://i.pravatar.cc/100?img=22';
    const userLabel = displayUserBy === 'owner' ? 'Project Owner' : 'Assignee';

    const getStatusColor = (status) => {
        switch (status) {
            case 'TO DO': return '#ef4444';
            case 'DEVELOPMENT': return '#eab308';
            case 'TESTING': return '#3b82f6';
            case 'COMPLETED': return '#10b981';
            default: return '#6b7280';
        }
    };

    const priorityColors = {
        High: 'danger',
        Medium: 'warning',
        Low: 'success',
    };

    return (
        <div
            className="card border-0 shadow-sm mb-3 position-relative overflow-hidden cursor-pointer h-100"
            onClick={onClick}
            style={{ transition: 'all 0.2s', cursor: 'pointer' }}
        >
            <div
                className="position-absolute top-0 start-0 w-100"
                style={{ height: '6px', backgroundColor: getStatusColor(issue.status) }}
            />

            <div className="card-body pt-3">
                <div className="d-flex justify-content-between align-items-start mb-2">
                    <Badge bg={priorityColors[issue.priority]} className="text-uppercase" style={{ fontSize: '10px' }}>
                        {issue.priority}
                    </Badge>
                </div>

                <div className="d-flex flex-column gap-2 mb-2">
                    <p className="small mb-0" style={{ fontSize: '10px' }}>
                        <span className="fw-bold">Summary:</span> {issue.title || issue.summary || '-'}
                    </p>
                    {issue.projectName && (
                        <p className="small text-muted mb-0" style={{ fontSize: '10px' }}>
                            <span className="fw-bold">Project:</span> {issue.projectName}
                        </p>
                    )}
                    <p className="small mb-0 text-muted text-truncate-2" style={{ fontSize: '10px', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                        <span className="fw-bold text-dark">Description:</span> {issue.description || '-'}
                    </p>
                    <p className="small mb-0 text-muted" style={{ fontSize: '10px' }}>
                        <span className="fw-bold text-dark">Created On:</span> {formatDate(issue.createdAt)}
                    </p>
                </div>

                <div className="d-flex align-items-center gap-2 pt-2 border-top">
                    <img src={displayImage} alt={displayName} className="rounded-circle" style={{ width: '24px', height: '24px' }} />
                    <span className="fw-bold text-dark small" style={{ fontSize: '10px' }}>
                        {userLabel}: {displayName}
                    </span>
                </div>
            </div>
        </div>
    );
}
