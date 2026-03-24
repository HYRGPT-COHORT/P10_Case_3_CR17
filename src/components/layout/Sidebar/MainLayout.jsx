import React, { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from '../Header/Header';

export default function MainLayout() {
    const location = useLocation();
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [headerTitle, setHeaderTitle] = useState('Issue Tracking System');

    const hideSearchOnRoutes = ['/owner/create-issue', '/owner/create-project'];
    const showHeaderSearch = !hideSearchOnRoutes.includes(location.pathname);

    return (
        <div className="d-flex min-vh-100 bg-light overflow-hidden">
            <Sidebar isSidebarOpen={isSidebarOpen} setIsSidebarOpen={setIsSidebarOpen} />
            <main className="flex-grow-1 d-flex flex-column" style={{ overflow: 'hidden' }}>
                <Header
                    searchQuery={searchQuery}
                    setSearchQuery={setSearchQuery}
                    headerTitle={headerTitle}
                    showSearch={showHeaderSearch}
                />
                <div className="flex-grow-1 overflow-auto bg-light">
                    <Outlet context={{ searchQuery, setHeaderTitle }} />
                </div>
            </main>
        </div>
    );
}
