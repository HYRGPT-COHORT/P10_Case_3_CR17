import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../../components/common/Common';
import { createProject } from '../../services/projectService';

const todayDateString = () => new Date().toISOString().split('T')[0];

export default function CreateProject() {
    const navigate = useNavigate();
    const { currentUser } = useAuth();
    const formRef = useRef(null);
    const projectNameRef = useRef(null);
    const startDateRef = useRef(null);
    const endDateRef = useRef(null);

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isFormValid, setIsFormValid] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        if (currentUser && !(currentUser.role === 'Admin' || currentUser.role === 'Manager')) {
            navigate('/assignee/dashboard', { replace: true });
        }
    }, [currentUser, navigate]);

    const updateFormValidity = () => {
        if (!formRef.current) {
            setIsFormValid(false);
            return;
        }
        setIsFormValid(formRef.current.checkValidity());
    };

    const validateField = (field) => {
        if (!field || !field.name) {
            return;
        }

        const value = field.value?.trim?.() ?? field.value;

        if (field.name === 'projectName') {
            if (!value) {
                field.setCustomValidity('Project Name is required.');
            } else if (/^\d/.test(value)) {
                field.setCustomValidity('Project Name should not start with a number.');
            } else if (value.length > 150) {
                field.setCustomValidity('Project Name cannot exceed 150 characters.');
            } else if (!/^[A-Za-z0-9\s\-\/|.]+$/.test(value)) {
                field.setCustomValidity('Only letters, numbers, spaces, and -, /, |, . are allowed.');
            } else {
                field.setCustomValidity('');
            }
            return;
        }

        if (field.name === 'startDate' && !value) {
            field.setCustomValidity('Project Start Date is required.');
            return;
        }

        if (field.name === 'startDate') {
            const today = todayDateString();
            if (value < today) {
                field.setCustomValidity('Project Start Date cannot be earlier than today.');
            } else {
                field.setCustomValidity('');
            }
            return;
        }

        if (field.name === 'endDate') {
            const startValue = startDateRef.current?.value;
            if (!value) {
                field.setCustomValidity('Project End Date is required.');
            } else if (startValue && value < startValue) {
                field.setCustomValidity('End Date cannot be earlier than Start Date.');
            } else {
                field.setCustomValidity('');
            }
            return;
        }

        field.setCustomValidity('');
    };

    const handleFieldChange = (event) => {
        const field = event.target;
        if (field.name === 'startDate' && endDateRef.current) {
            endDateRef.current.min = field.value || '';
            validateField(endDateRef.current);
        }
        validateField(field);
        updateFormValidity();
    };

    const handleCreateProject = async (e) => {
        e.preventDefault();

        if (!formRef.current) {
            return;
        }

        const fields = Array.from(formRef.current.elements).filter((element) => element.willValidate);
        fields.forEach((field) => validateField(field));

        if (!formRef.current.checkValidity()) {
            formRef.current.reportValidity();
            setIsFormValid(false);
            return;
        }

        try {
            setError('');
            setIsSubmitting(true);
            await createProject(
                {
                    projectName: projectNameRef.current?.value?.trim(),
                    name: projectNameRef.current?.value?.trim(),
                    projectOwnerId: currentUser?.id,
                    ownerId: currentUser?.id,
                    ownerEmail: currentUser?.email || '',
                    startDate: startDateRef.current?.value,
                    endDate: endDateRef.current?.value,
                    createdById: currentUser?.id,
                    createdByEmail: currentUser?.email,
                },
                currentUser?.role
            );
            navigate('/owner/dashboard');
        } catch (serviceError) {
            setError(serviceError.message || 'Unable to create project.');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleReset = () => {
        if (!formRef.current) {
            return;
        }

        formRef.current.reset();
        const fields = Array.from(formRef.current.elements).filter((element) => element.willValidate);
        fields.forEach((field) => field.setCustomValidity(''));
        if (endDateRef.current) {
            endDateRef.current.min = '';
        }
        setError('');
        setIsFormValid(false);
    };

    return (
        <div className="p-4 bg-light min-vh-100">
            <div className="card shadow border-0 p-4" style={{ borderRadius: '1rem' }}>
                <h2 className="fw-bolder mb-3">Create Project</h2>
                <p className="mb-4 text-muted">Only project owners can create projects.</p>

                {error && <div className="alert alert-danger">{error}</div>}

                <form ref={formRef} onSubmit={handleCreateProject} onChange={handleFieldChange} noValidate>
                    <div className="mb-3">
                        <label htmlFor="projectName" className="form-label text-uppercase fw-bold small text-muted">
                            Project Name *
                        </label>
                        <input
                            id="projectName"
                            ref={projectNameRef}
                            name="projectName"
                            type="text"
                            className="form-control px-3 py-2"
                            placeholder="Enter project name"
                            maxLength={150}
                            pattern="^[^0-9].*"
                            title="Project Name should not start with a number."
                            required
                        />
                        <small className="text-muted">Max 150 characters.</small>
                    </div>

                    <div className="mb-3">
                        <label htmlFor="projectOwner" className="form-label text-uppercase fw-bold small text-muted">
                            Project Owner *
                        </label>
                        <input
                            id="projectOwner"
                            name="projectOwner"
                            type="text"
                            className="form-control px-3 py-2 bg-light"
                            value={currentUser?.name || ''}
                            readOnly
                        />
                    </div>

                    <div className="row g-3 mb-3">
                        <div className="col-12 col-md-6">
                            <label htmlFor="startDate" className="form-label text-uppercase fw-bold small text-muted">
                                Project Start Date *
                            </label>
                            <input
                                id="startDate"
                                ref={startDateRef}
                                name="startDate"
                                type="date"
                                className="form-control px-3 py-2"
                                min={todayDateString()}
                                required
                            />
                        </div>
                        <div className="col-12 col-md-6">
                            <label htmlFor="endDate" className="form-label text-uppercase fw-bold small text-muted">
                                Project End Date *
                            </label>
                            <input
                                id="endDate"
                                ref={endDateRef}
                                name="endDate"
                                type="date"
                                className="form-control px-3 py-2"
                                min={startDateRef.current?.value || todayDateString()}
                                required
                            />
                        </div>
                    </div>

                    <div className="d-flex gap-2">
                        <Button type="button" variant="outline-dark" onClick={handleReset} disabled={isSubmitting}>
                            Reset
                        </Button>
                        <Button
                            type="submit"
                            variant="dark"
                            disabled={isSubmitting}
                        >
                            {isSubmitting ? 'Submitting...' : 'Submit'}
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
}
