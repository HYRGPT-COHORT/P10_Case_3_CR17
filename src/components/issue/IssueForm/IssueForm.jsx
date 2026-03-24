import React, { useEffect, useMemo, useState } from 'react';
import { ISSUE_PRIORITY, ISSUE_TYPE } from '../../../utils/constants';
import { getProjects } from '../../../services/projectService';
import { getUsers } from '../../../services/userService';
import { Input, Select, Textarea, Button } from '../../common/Common';

const createEmptyForm = () => ({
    summary: '',
    type: '',
    projectId: '',
    description: '',
    priority: ISSUE_PRIORITY.MEDIUM,
    assigneeId: '',
    tags: '',
    storyPoint: '',
    sprint: '',
    status: 'TO DO',
});

const issueTypeOptions = [
    { value: '', label: 'Select issue type' },
    { value: ISSUE_TYPE.BUG, label: ISSUE_TYPE.BUG },
    { value: ISSUE_TYPE.STORY, label: ISSUE_TYPE.STORY },
    { value: ISSUE_TYPE.TASK, label: ISSUE_TYPE.TASK },
    { value: ISSUE_TYPE.SPIKE, label: ISSUE_TYPE.SPIKE },
];

const priorityOptions = [
    { value: ISSUE_PRIORITY.HIGH, label: ISSUE_PRIORITY.HIGH },
    { value: ISSUE_PRIORITY.MEDIUM, label: ISSUE_PRIORITY.MEDIUM },
    { value: ISSUE_PRIORITY.LOW, label: ISSUE_PRIORITY.LOW },
];

const statusOptions = [
    { value: 'TO DO', label: 'TO DO' },
    { value: 'DEVELOPMENT', label: 'DEVELOPMENT' },
    { value: 'TESTING', label: 'TESTING' },
    { value: 'COMPLETED', label: 'COMPLETED' },
];

const isPrimeNumber = (value) => {
    if (!Number.isInteger(value) || value < 2) {
        return false;
    }
    for (let index = 2; index <= Math.sqrt(value); index += 1) {
        if (value % index === 0) {
            return false;
        }
    }
    return true;
};

const validateIssueForm = (data) => {
    const errors = {};

    const summary = data.summary.trim();
    if (!summary) {
        errors.summary = 'Summary is required.';
    } else if (summary.length > 150) {
        errors.summary = 'Summary cannot exceed 150 characters.';
    } else if (!/^[A-Za-z0-9\s\-\/|.]+$/.test(summary)) {
        errors.summary = 'Only letters, numbers, spaces, and -, /, |, . are allowed.';
    }

    if (!data.type) {
        errors.type = 'Type is required.';
    }

    if (!data.projectId) {
        errors.projectId = 'Project is required.';
    }

    const description = data.description.trim();
    if (!description) {
        errors.description = 'Description is required.';
    } else if (description.length > 500) {
        errors.description = 'Description cannot exceed 500 characters.';
    }

    if (!data.priority) {
        errors.priority = 'Priority is required.';
    }

    if (!data.assigneeId) {
        errors.assigneeId = 'Assignee is required.';
    }

    const tags = data.tags.trim();
    if (!tags) {
        errors.tags = 'Tags are required.';
    } else if (tags.length > 100) {
        errors.tags = 'Tags cannot exceed 100 characters.';
    }

    if (!data.storyPoint) {
        errors.storyPoint = 'Story Point is required.';
    } else if (!/^\d+$/.test(data.storyPoint)) {
        errors.storyPoint = 'Story Point must be a numeric value.';
    } else if (!isPrimeNumber(Number(data.storyPoint))) {
        errors.storyPoint = 'Story Point must be a prime number.';
    }

    if (!data.sprint) {
        errors.sprint = 'Sprint is required.';
    } else if (!/^\d+$/.test(data.sprint) || Number(data.sprint) < 1) {
        errors.sprint = 'Sprint must be a positive number (1, 2, 3...).';
    }

    return errors;
};

export default function IssueForm({ mode, initialData, onSubmit, onCancel, isSubmitting = false, currentUser = null }) {
    const [formData, setFormData] = useState(createEmptyForm());
    const [errors, setErrors] = useState({});
    const [touched, setTouched] = useState({});
    const [assigneeOptions, setAssigneeOptions] = useState([{ value: '', label: 'Select assignee' }]);
    const [projectOptions, setProjectOptions] = useState([{ value: '', label: 'Select project' }]);
    const [isOptionsLoading, setIsOptionsLoading] = useState(mode === 'create');
    const [loadError, setLoadError] = useState('');

    useEffect(() => {
        if (mode !== 'edit') {
            setFormData(createEmptyForm());
            return;
        }

        setFormData({
            summary: initialData?.summary || initialData?.title || '',
            type: initialData?.type || '',
            projectId: initialData?.projectId || '',
            description: initialData?.description || '',
            priority: initialData?.priority || ISSUE_PRIORITY.MEDIUM,
            assigneeId: initialData?.assigneeId || '',
            tags: initialData?.tags || '',
            storyPoint: initialData?.storyPoint ? String(initialData.storyPoint) : '',
            sprint: initialData?.sprint ? String(initialData.sprint) : '',
            status: initialData?.status || 'TO DO',
        });
    }, [initialData, mode]);

    useEffect(() => {
        const loadFormOptions = async () => {
            setIsOptionsLoading(true);
            setLoadError('');
            try {
                const [projects, users] = await Promise.all([getProjects(), getUsers()]);

                const ownerProjects = (projects || []).filter((project) =>
                    String(project.ownerId ?? project.projectOwnerId ?? project.createdById) === String(currentUser?.id)
                );
                const mappedProjects = ownerProjects.map((project) => ({
                    value: String(project.id ?? project.projectId),
                    label: project.name,
                }));

                const assigneeUsers = (users || []).filter((user) =>
                    ['ASSIGNEE', 'Developer', 'Tester'].includes(user.role)
                );
                const mappedUsers = assigneeUsers.map((user) => ({
                    value: String(user.userId ?? user.id),
                    label: `${user.name} (${user.role})`,
                }));

                setProjectOptions([{ value: '', label: 'Select project' }, ...mappedProjects]);
                setAssigneeOptions([{ value: '', label: 'Select assignee' }, ...mappedUsers]);
            } catch (serviceError) {
                setLoadError(serviceError.message || 'Unable to load dropdown values.');
            } finally {
                setIsOptionsLoading(false);
            }
        };

        loadFormOptions();
    }, [currentUser]);

    useEffect(() => {
        setErrors(validateIssueForm(formData));
    }, [formData]);

    const isFormValid = useMemo(() => Object.keys(validateIssueForm(formData)).length === 0, [formData]);

    const handleChange = (field, value) => {
        setFormData((previous) => ({ ...previous, [field]: value }));
    };

    const handleBlur = (field) => {
        setTouched((previous) => ({ ...previous, [field]: true }));
    };

    const handleSubmit = (event) => {
        event.preventDefault();

        const allTouched = {
            summary: true,
            type: true,
            projectId: true,
            description: true,
            priority: true,
            assigneeId: true,
            tags: true,
            storyPoint: true,
            sprint: true,
        };

        setTouched(allTouched);

        const currentErrors = validateIssueForm(formData);
        setErrors(currentErrors);
        if (Object.keys(currentErrors).length > 0) {
            return;
        }

        onSubmit({
            title: formData.summary.trim(),
            summary: formData.summary.trim(),
            type: formData.type,
            projectId: formData.projectId,
            description: formData.description.trim(),
            priority: formData.priority,
            assigneeId: formData.assigneeId,
            tags: formData.tags.trim(),
            storyPoint: Number(formData.storyPoint),
            sprint: Number(formData.sprint),
            status: formData.status || 'TO DO',
        });
    };

    const handleReset = () => {
        setFormData(createEmptyForm());
        setTouched({});
        setErrors({});
    };

    const getFieldError = (field) => (touched[field] ? errors[field] : '');

    return (
        <div className="card shadow border-0 overflow-hidden" style={{ borderRadius: '1rem' }}>
            <div className="card-header bg-dark p-4 border-0 d-flex align-items-center justify-content-between">
                <h2 className="fs-5 fw-bold text-white mb-0">
                    {mode === 'create' ? 'Create New Issue' : `Edit Issue: ${initialData?.id || ''}`}
                </h2>
                <button type="button" onClick={onCancel} className="btn btn-link p-1 text-white text-decoration-none opacity-50 hover-opacity-100">
                    <span style={{ fontSize: '24px', lineHeight: '24px' }}>×</span>
                </button>
            </div>

            <form onSubmit={handleSubmit} className="card-body p-4">
                {loadError && <div className="alert alert-danger">{loadError}</div>}

                <Input
                    label="Summary *"
                    required
                    value={formData.summary}
                    onChange={(e) => handleChange('summary', e.target.value)}
                    onBlur={() => handleBlur('summary')}
                    placeholder="Brief summary of the issue"
                    maxLength={150}
                />
                {getFieldError('summary') && <div className="text-danger small mt-n2 mb-3">{getFieldError('summary')}</div>}

                <div className="row g-3">
                    <div className="col-md-6">
                        <Select
                            label="Type *"
                            required
                            value={formData.type}
                            onChange={(e) => handleChange('type', e.target.value)}
                            onBlur={() => handleBlur('type')}
                            options={issueTypeOptions}
                            disabled={isOptionsLoading}
                        />
                        {getFieldError('type') && <div className="text-danger small mt-n2 mb-3">{getFieldError('type')}</div>}
                    </div>
                    <div className="col-md-6">
                        <Select
                            label="Project *"
                            required
                            value={formData.projectId}
                            onChange={(e) => handleChange('projectId', e.target.value)}
                            onBlur={() => handleBlur('projectId')}
                            options={projectOptions}
                            disabled={isOptionsLoading}
                        />
                        {getFieldError('projectId') && <div className="text-danger small mt-n2 mb-3">{getFieldError('projectId')}</div>}
                    </div>
                </div>

                <Textarea
                    label="Description *"
                    required
                    rows={5}
                    value={formData.description}
                    onChange={(e) => handleChange('description', e.target.value)}
                    onBlur={() => handleBlur('description')}
                    placeholder="Detailed explanation of the problem or task..."
                    maxLength={500}
                />
                {getFieldError('description') && <div className="text-danger small mt-n2 mb-3">{getFieldError('description')}</div>}

                <div className="row g-3">
                    <div className="col-md-6">
                        <Select
                            label="Priority *"
                            required
                            value={formData.priority}
                            onChange={(e) => handleChange('priority', e.target.value)}
                            onBlur={() => handleBlur('priority')}
                            options={priorityOptions}
                        />
                        {getFieldError('priority') && <div className="text-danger small mt-n2 mb-3">{getFieldError('priority')}</div>}
                    </div>
                    <div className="col-md-6">
                        <Select
                            label="Assignee *"
                            required
                            value={formData.assigneeId}
                            onChange={(e) => handleChange('assigneeId', e.target.value)}
                            onBlur={() => handleBlur('assigneeId')}
                            options={assigneeOptions}
                            disabled={isOptionsLoading}
                        />
                        {getFieldError('assigneeId') && <div className="text-danger small mt-n2 mb-3">{getFieldError('assigneeId')}</div>}
                    </div>
                </div>

                {mode === 'edit' && (
                    <div className="row g-3">
                        <div className="col-md-6">
                            <Select
                                label="Status"
                                required
                                value={formData.status}
                                onChange={(e) => handleChange('status', e.target.value)}
                                options={statusOptions}
                            />
                        </div>
                    </div>
                )}

                <div className="row g-3">
                    <div className="col-md-6">
                        <Input
                            label="Tags *"
                            required
                            value={formData.tags}
                            onChange={(e) => handleChange('tags', e.target.value)}
                            onBlur={() => handleBlur('tags')}
                            placeholder="Add tags"
                            maxLength={100}
                        />
                        {getFieldError('tags') && <div className="text-danger small mt-n2 mb-3">{getFieldError('tags')}</div>}
                    </div>
                    <div className="col-md-6">
                        <Input
                            label="Story Point *"
                            required
                            type="number"
                            min="2"
                            step="1"
                            value={formData.storyPoint}
                            onChange={(e) => handleChange('storyPoint', e.target.value)}
                            onBlur={() => handleBlur('storyPoint')}
                            placeholder="Prime number only"
                        />
                        {getFieldError('storyPoint') && <div className="text-danger small mt-n2 mb-3">{getFieldError('storyPoint')}</div>}
                    </div>
                </div>

                <Input
                    label="Sprint *"
                    required
                    type="number"
                    min="1"
                    step="1"
                    value={formData.sprint}
                    onChange={(e) => handleChange('sprint', e.target.value)}
                    onBlur={() => handleBlur('sprint')}
                    placeholder="Sprint number (1, 2, 3...)"
                />
                {getFieldError('sprint') && <div className="text-danger small mt-n2 mb-3">{getFieldError('sprint')}</div>}

                <div className="mt-5 d-flex gap-3 justify-content-end pt-4 border-top">
                    {mode === 'create' ? (
                        <>
                            <Button type="button" variant="outline-dark" onClick={handleReset} disabled={isSubmitting}>
                                Reset
                            </Button>
                            <Button type="submit" variant="dark" disabled={!isFormValid || isSubmitting || isOptionsLoading}>
                                {isSubmitting ? 'Creating...' : 'Submit'}
                            </Button>
                        </>
                    ) : (
                        <>
                            <Button variant="outline-dark" onClick={onCancel} disabled={isSubmitting}>
                                Cancel
                            </Button>
                            <Button type="submit" variant="dark" disabled={!isFormValid || isSubmitting || isOptionsLoading}>
                                {isSubmitting ? 'Saving...' : 'Save Updates'}
                            </Button>
                        </>
                    )}
                </div>
            </form>
        </div>
    );
}
