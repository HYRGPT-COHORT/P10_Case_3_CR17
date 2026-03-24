import React, { useEffect, useState } from 'react';
import IssueForm from '../../components/issue/IssueForm/IssueForm';
import { createIssue } from '../../services/issueService';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function CreateIssue() {
    const navigate = useNavigate();
    const { currentUser } = useAuth();
    const [error, setError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        if (currentUser && !(currentUser.role === 'Admin' || currentUser.role === 'Manager')) {
            navigate('/assignee/dashboard', { replace: true });
        }
    }, [currentUser, navigate]);

    const handleCreate = async (data) => {
        try {
            setError('');
            setIsSubmitting(true);
            await createIssue({ ...data, createdById: currentUser?.id }, currentUser?.role);
            navigate('/owner/dashboard');
        } catch (serviceError) {
            setError(serviceError.message || 'Unable to create issue.');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="p-4 bg-light min-vh-100">
            <div className="container-fluid" style={{ maxWidth: '800px' }}>
                {error && <div className="alert alert-danger">{error}</div>}
                <IssueForm
                    mode="create"
                    onSubmit={handleCreate}
                    onCancel={() => navigate('/owner/dashboard')}
                    isSubmitting={isSubmitting}
                    currentUser={currentUser}
                />
            </div>
        </div>
    );
}
