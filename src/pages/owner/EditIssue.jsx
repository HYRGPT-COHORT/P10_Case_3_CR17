import React, { useEffect, useState } from 'react';
import IssueForm from '../../components/issue/IssueForm/IssueForm';
import { getIssues, updateIssue } from '../../services/issueService';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function EditIssue() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { currentUser } = useAuth();
    const [issue, setIssue] = useState(null);
    const [error, setError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        getIssues().then((issues) => {
            const found = issues.find((item) => String(item.id) === String(id));
            setIssue(found || null);
        });
    }, [id]);

    if (!issue) return <div className="p-5 text-center fw-bold">Loading issue...</div>;

    const handleUpdate = async (updatedData) => {
        try {
            setError('');
            setIsSubmitting(true);
            await updateIssue(id, { ...updatedData, createdById: issue.createdById || currentUser?.id }, currentUser?.role);
            navigate(`/owner/issue/${id}`);
        } catch (serviceError) {
            setError(serviceError.message || 'Unable to update issue.');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="p-4 bg-light min-vh-100">
            <div className="container-fluid" style={{ maxWidth: '800px' }}>
                {error && <div className="alert alert-danger">{error}</div>}
                <IssueForm
                    mode="edit"
                    initialData={issue}
                    onSubmit={handleUpdate}
                    onCancel={() => navigate(`/owner/issue/${id}`)}
                    isSubmitting={isSubmitting}
                    currentUser={currentUser}
                />
            </div>
        </div>
    );
}
