export const MOCK_USERS = [
    {
        id: 'u1',
        name: 'Ava Manager',
        email: 'manager@deloitte.com',
        role: 'Manager',
        profileImageUrl: 'https://i.pravatar.cc/100?img=11',
    },
    {
        id: 'u2',
        name: 'Noah Developer',
        email: 'developer@deloitte.com',
        role: 'Developer',
        profileImageUrl: 'https://i.pravatar.cc/100?img=12',
    },
    {
        id: 'u3',
        name: 'Mia Tester',
        email: 'tester@deloitte.com',
        role: 'Tester',
        profileImageUrl: 'https://i.pravatar.cc/100?img=13',
    },
    {
        id: 'u4',
        name: 'Liam Admin',
        email: 'admin@deloitte.com',
        role: 'Admin',
        profileImageUrl: 'https://i.pravatar.cc/100?img=14',
    },
];

export const MOCK_PROJECTS = [
    {
        id: 'p1',
        name: 'ITS Core Platform',
        ownerId: 'u1',
        startDate: '2026-01-10',
        endDate: '2026-07-30',
    },
    {
        id: 'p2',
        name: 'Client Portal Upgrade',
        ownerId: 'u4',
        startDate: '2026-02-01',
        endDate: '2026-09-15',
    },
];

export const MOCK_ISSUES = [
    {
        id: 'ISS-1001',
        title: 'Login form validation issue',
        description: 'Email field allows invalid domain formats and does not show inline errors.',
        status: 'TO DO',
        priority: 'High',
        assigneeId: 'u2',
        projectId: 'p1',
        createdAt: '2026-03-12',
    },
    {
        id: 'ISS-1002',
        title: 'Dashboard card alignment',
        description: 'Issue cards overlap on medium screens when the sidebar is expanded.',
        status: 'DEVELOPMENT',
        priority: 'Medium',
        assigneeId: 'u3',
        projectId: 'p1',
        createdAt: '2026-03-14',
    },
    {
        id: 'ISS-1003',
        title: 'Owner route auth check',
        description: 'Route guard should redirect non-owner roles to assignee dashboard.',
        status: 'TESTING',
        priority: 'Low',
        assigneeId: 'u2',
        projectId: 'p2',
        createdAt: '2026-03-16',
    },
    {
        id: 'ISS-1004',
        title: 'Issue creation payload cleanup',
        description: 'Trim title and description before submit and ensure consistent priority casing.',
        status: 'COMPLETED',
        priority: 'Medium',
        assigneeId: 'u1',
        projectId: 'p1',
        createdAt: '2026-03-18',
    },
];
