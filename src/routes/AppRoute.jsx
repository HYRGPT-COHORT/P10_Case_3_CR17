import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Login from '../pages/auth/Login/Login';
import Signup from '../pages/auth/Signup/Signup';
import HomePage from '../pages/home/HomePage';
import MainLayout from '../components/layout/Sidebar/MainLayout';
import OwnerDashboard from '../pages/owner/Dashboard';
import AssigneeDashboard from '../pages/assignee/Dashboard';
import CreateIssue from '../pages/owner/CreateIssue';
import OwnerIssueDetails from '../pages/owner/IssueDetails';
import OwnerEditIssue from '../pages/owner/EditIssue';
import AssigneeIssueDetails from '../pages/assignee/IssueDetails';
import CreateProject from '../pages/owner/CreateProject';

const ProtectedRoute = ({ children, allowedRoles }) => {
    const { currentUser } = useAuth();

    if (!currentUser) return <Navigate to="/login" replace />;
    if (allowedRoles && !allowedRoles.includes(currentUser.role)) {
        return <Navigate to="/" replace />;
    }
    return children;
};

export default function AppRoutes() {
    const { currentUser } = useAuth();
    const dashboardPath = currentUser?.role === 'Admin' || currentUser?.role === 'Manager'
        ? '/owner/dashboard'
        : '/assignee/dashboard';

    return (
        <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/login" element={!currentUser ? <Login /> : <Navigate to={dashboardPath} replace />} />
            <Route path="/signup" element={!currentUser ? <Signup /> : <Navigate to={dashboardPath} replace />} />

            <Route element={<ProtectedRoute><MainLayout /></ProtectedRoute>}>
                <Route path="/owner/dashboard" element={
                    <ProtectedRoute allowedRoles={['Admin', 'Manager']}>
                        <OwnerDashboard />
                    </ProtectedRoute>
                } />

                <Route path="/owner/create-issue" element={
                    <ProtectedRoute allowedRoles={['Admin', 'Manager']}>
                        <CreateIssue />
                    </ProtectedRoute>
                } />

                <Route path="/owner/issue/:id" element={
                    <ProtectedRoute allowedRoles={['Admin', 'Manager']}>
                        <OwnerIssueDetails />
                    </ProtectedRoute>
                } />

                <Route path="/owner/edit-issue/:id" element={
                    <ProtectedRoute allowedRoles={['Admin', 'Manager']}>
                        <OwnerEditIssue />
                    </ProtectedRoute>
                } />

                <Route path="/owner/create-project" element={
                    <ProtectedRoute allowedRoles={['Admin', 'Manager']}>
                        <CreateProject />
                    </ProtectedRoute>
                } />

                <Route path="/assignee/dashboard" element={
                    <ProtectedRoute allowedRoles={['Developer', 'Tester']}>
                        <AssigneeDashboard />
                    </ProtectedRoute>
                } />

                <Route path="/assignee/issue/:id" element={
                    <ProtectedRoute allowedRoles={['Developer', 'Tester']}>
                        <AssigneeIssueDetails />
                    </ProtectedRoute>
                } />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
    );
}
