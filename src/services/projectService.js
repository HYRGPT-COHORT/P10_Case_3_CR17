import api from './api';

const isOwnerRole = (role) => role === 'Admin' || role === 'Manager' || role === 'PROJECTOWNER';

const normalizeProject = (project) => ({
    ...project,
    id: project?.id ?? project?.projectId,
    name: project?.name ?? project?.projectName,
    ownerId: project?.ownerId ?? project?.projectOwnerId,
});

export const getProjects = async () => {
    const response = await api.get('/projects');
    return (response.data || []).map(normalizeProject);
};

export const createProject = async (data, role) => {
    if (!isOwnerRole(role)) {
        throw new Error('Only PROJECTOWNER can create projects.');
    }

    try {
        const payload = {
            ...data,
            projectOwnerId: data.projectOwnerId ? Number(data.projectOwnerId) : data.projectOwnerId,
            ownerId: data.ownerId ? Number(data.ownerId) : data.ownerId,
        };
        const response = await api.post('/projects', payload);
        return normalizeProject(response.data || payload);
    } catch (requestError) {
        throw new Error(requestError.response?.data?.message || 'Unable to create project.');
    }
};

export const deleteProject = async (projectId, role) => {
    if (!isOwnerRole(role)) {
        throw new Error('Only PROJECTOWNER can delete projects.');
    }

    const normalizedProjectId = Number(projectId);
    if (!Number.isFinite(normalizedProjectId)) {
        throw new Error('Invalid project id.');
    }

    try {
        await api.delete(`/projects/${normalizedProjectId}`);
        return true;
    } catch (requestError) {
        throw new Error(requestError.response?.data?.message || 'Unable to delete project.');
    }
};
