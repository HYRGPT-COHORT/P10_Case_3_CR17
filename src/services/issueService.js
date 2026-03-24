import api from './api';

const isOwnerRole = (role) => role === 'Admin' || role === 'Manager' || role === 'PROJECTOWNER';
const ISSUE_STATUS_OVERRIDES_KEY = 'its_issue_status_overrides';

const getStatusOverrides = () => {
    try {
        const raw = localStorage.getItem(ISSUE_STATUS_OVERRIDES_KEY);
        const parsed = raw ? JSON.parse(raw) : {};
        return parsed && typeof parsed === 'object' ? parsed : {};
    } catch {
        return {};
    }
};

const setStatusOverride = (issueId, uiStatus) => {
    try {
        const existing = getStatusOverrides();
        existing[String(issueId)] = uiStatus;
        localStorage.setItem(ISSUE_STATUS_OVERRIDES_KEY, JSON.stringify(existing));
    } catch {
        return;
    }
};

const mapStatusToUi = (status) => {
    const normalized = String(status || '').toUpperCase();
    if (normalized === 'TODO') return 'TO DO';
    if (normalized === 'IN_PROGRESS' || normalized === 'DEVELOPMENT') return 'DEVELOPMENT';
    if (normalized === 'TESTING') return 'TESTING';
    if (normalized === 'DONE' || normalized === 'COMPLETED') return 'COMPLETED';
    return status || 'TO DO';
};

const mapPriorityToUi = (priority) => {
    const normalized = String(priority || '').toUpperCase();
    if (normalized === 'HIGH') return 'High';
    if (normalized === 'MEDIUM') return 'Medium';
    if (normalized === 'LOW') return 'Low';
    return priority || 'Medium';
};

const mapPriorityToApi = (priority) => String(priority || '').toUpperCase();
const mapTypeToApi = (type) => String(type || '').toUpperCase();

const mapTypeToUi = (type) => {
    const normalized = String(type || '').toUpperCase();
    if (!normalized) return '';
    return normalized.charAt(0) + normalized.slice(1).toLowerCase();
};

const mapStatusToApi = (status) => {
    const normalized = String(status || '').toUpperCase();
    if (normalized === 'TO DO' || normalized === 'TODO') return 'TODO';
    if (normalized === 'DEVELOPMENT' || normalized === 'IN_PROGRESS') return 'IN_PROGRESS';
    if (normalized === 'TESTING') return 'IN_PROGRESS';
    if (normalized === 'COMPLETED' || normalized === 'DONE') return 'DONE';
    return 'TODO';
};

const normalizeIssue = (issue) => {
    const issueId = issue?.id ?? issue?.issueId;
    const statusOverrides = getStatusOverrides();
    const overrideStatus = statusOverrides[String(issueId)];

    return {
        ...issue,
        id: issueId,
        title: issue?.title || issue?.summary,
        summary: issue?.summary || issue?.title,
        projectId: issue?.projectId,
        assigneeId: issue?.assigneeId ?? issue?.assigneeUserId,
        createdById: issue?.createdById ?? issue?.createdByUserId,
        createdAt: issue?.createdAt || issue?.createdOn,
        lastUpdated: issue?.lastUpdated || issue?.lastUpdatedOn,
        type: mapTypeToUi(issue?.type),
        tags: issue?.tags || '',
        storyPoint: issue?.storyPoint,
        sprint: issue?.sprint,
        priority: mapPriorityToUi(issue?.priority),
        status: overrideStatus || mapStatusToUi(issue?.status),
    };
};

const toIssueApiPayload = (data) => ({
    summary: data.summary || data.title,
    description: data.description || '',
    type: mapTypeToApi(data.type),
    projectId: Number(data.projectId),
    assigneeUserId: Number(data.assigneeId),
    createdByUserId: Number(data.createdById),
    priority: mapPriorityToApi(data.priority),
    status: mapStatusToApi(data.status),
    tags: data.tags || '',
    storyPoint: Number(data.storyPoint),
    sprint: String(data.sprint),
});

export const getIssues = async () => {
    const response = await api.get('/issues');
    return (response.data || []).map(normalizeIssue);
};

export const createIssue = async (data, role) => {
    if (!isOwnerRole(role)) {
        throw new Error('Only PROJECTOWNER can create issues.');
    }

    try {
        const projectId = Number(data.projectId);
        const assigneeUserId = Number(data.assigneeId);
        const createdByUserId = Number(data.createdById);

        if (!Number.isFinite(projectId) || !Number.isFinite(assigneeUserId) || !Number.isFinite(createdByUserId)) {
            throw new Error('Invalid user/project mapping for issue creation. Please re-login and try again.');
        }

        const payload = toIssueApiPayload({ ...data, projectId, assigneeId: assigneeUserId, createdById: createdByUserId });

        const response = await api.post('/issues', payload);
        return normalizeIssue(response.data);
    } catch (requestError) {
        throw new Error(requestError.response?.data?.message || 'Unable to create issue.');
    }
};

export const updateIssue = async (id, data, role) => {
    if (!isOwnerRole(role)) {
        throw new Error('Only PROJECTOWNER can update issues.');
    }

    try {
        const projectId = Number(data.projectId);
        const assigneeUserId = Number(data.assigneeId);
        const createdByUserId = Number(data.createdById);

        const payload = {
            summary: data.summary || data.title,
            description: data.description || '',
            type: mapTypeToApi(data.type),
            priority: mapPriorityToApi(data.priority),
            status: mapStatusToApi(data.status),
            tags: data.tags || '',
            storyPoint: Number(data.storyPoint),
            sprint: String(data.sprint),
        };

        if (Number.isFinite(projectId)) {
            payload.projectId = projectId;
        }
        if (Number.isFinite(assigneeUserId)) {
            payload.assigneeUserId = assigneeUserId;
        }
        if (Number.isFinite(createdByUserId)) {
            payload.createdByUserId = createdByUserId;
        }

        const response = await api.put(`/issues/${id}`, payload);
        if (data.status) {
            setStatusOverride(id, data.status);
        }
        return normalizeIssue(response.data);
    } catch (requestError) {
        throw new Error(requestError.response?.data?.message || 'Unable to update issue.');
    }
};

export const updateIssueStatus = async (id, status, existingIssue) => {
    const projectId = Number(existingIssue?.projectId);
    const assigneeUserId = Number(existingIssue?.assigneeId ?? existingIssue?.assigneeUserId);
    const createdByUserId = Number(existingIssue?.createdById ?? existingIssue?.createdByUserId);

    if (!Number.isFinite(projectId) || !Number.isFinite(assigneeUserId) || !Number.isFinite(createdByUserId)) {
        throw new Error('Issue mapping is invalid for status update. Please refresh and try again.');
    }

    try {
        const payload = {
            summary: existingIssue?.summary || existingIssue?.title || '',
            description: existingIssue?.description || '',
            type: mapTypeToApi(existingIssue?.type),
            projectId,
            assigneeUserId,
            createdByUserId,
            priority: mapPriorityToApi(existingIssue?.priority),
            status: mapStatusToApi(status),
            tags: existingIssue?.tags || '',
            storyPoint: Number(existingIssue?.storyPoint),
            sprint: String(existingIssue?.sprint || ''),
        };

        const response = await api.put(`/issues/${id}`, payload);
        if (status) {
            setStatusOverride(id, status);
        }
        return normalizeIssue(response.data);
    } catch (requestError) {
        throw new Error(requestError.response?.data?.message || 'Unable to update issue status.');
    }
};

export const deleteIssue = async (id, role, projectId) => {
    if (!isOwnerRole(role)) {
        throw new Error('Only PROJECTOWNER can delete issues.');
    }

    const normalizedProjectId = Number(projectId);
    if (!Number.isFinite(normalizedProjectId)) {
        throw new Error('Project ID is required to delete issues for this project.');
    }

    try {
        await api.delete(`/issues/project/${normalizedProjectId}/delete`);
    } catch (requestError) {
        const backendMessage = requestError.response?.data?.message || '';
        throw new Error(backendMessage || 'Unable to delete issues in database for this project.');
    }
};

export const canDeleteIssue = async (projectId) => {
    const normalizedProjectId = Number(projectId);
    if (!Number.isFinite(normalizedProjectId)) {
        return false;
    }

    try {
        const response = await api.options(`/issues/project/${normalizedProjectId}/delete`);
        const allowHeader = response.headers?.allow || response.headers?.Allow || '';
        return String(allowHeader).toUpperCase().includes('DELETE');
    } catch {
        return false;
    }
};
