import React from 'react';

export default function Header({ searchQuery, setSearchQuery, headerTitle, showSearch = true }) {
    return (
        <header className="d-flex align-items-center justify-content-between px-4 py-2 shadow-sm sticky-top" style={{ backgroundColor: '#0f766e', height: '64px', zIndex: 10 }}>
            {showSearch ? (
                <div className="position-relative w-50" style={{ maxWidth: '400px' }}>
                    <span className="position-absolute translate-middle-y translate-middle-x" style={{ top: '50%', left: '20px', color: 'rgba(6, 78, 59, 0.55)' }}>🔎</span>
                    <input
                        type="text"
                        placeholder="Search issues by summary/description..."
                        className="form-control rounded-pill border-0 ps-5 py-2 shadow-sm text-sm"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        style={{ fontSize: '0.875rem', backgroundColor: '#ccfbf1', color: '#134e4a' }}
                    />
                </div>
            ) : (
                <div />
            )}
            <div className="d-flex align-items-center gap-3">
                <h1 className="fw-bolder fs-5 mb-0 text-uppercase d-none d-md-block text-white" style={{ letterSpacing: '-0.025em' }}>
                    {headerTitle || 'Issue Tracking System'}
                </h1>
                <div className="vr d-none d-md-block" style={{ height: '32px', color: '#99f6e4' }} />
                <div className="text-end d-none d-sm-block">
                    <p className="mb-0 fw-bold text-uppercase" style={{ fontSize: '10px', color: '#a7f3d0' }}></p>
                    <p className="mb-0 fw-bolder" style={{ fontSize: '12px', color: '#ffffff' }}></p>
                </div>
            </div>
        </header>
    );
}
