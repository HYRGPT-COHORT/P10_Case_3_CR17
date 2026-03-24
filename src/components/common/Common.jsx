import React from 'react';

/**
 * Common Primary Button
 */
export const Button = ({ children, onClick, type = "button", variant = "primary", className = "", disabled = false, ...props }) => (
    <button
        type={type}
        onClick={onClick}
        className={`btn btn-${variant} ${className}`}
        disabled={disabled}
        {...props}
    >
        {children}
    </button>
);

/**
 * Common Form Input
 */
export const Input = ({ label, type = "text", value, onChange, placeholder, className = "", required = false, ...props }) => (
    <div className={`mb-3 ${className}`}>
        {label && <label className="form-label text-uppercase fw-bold small text-muted">{label}</label>}
        <input
            type={type}
            className="form-control px-3 py-2"
            value={value}
            onChange={onChange}
            placeholder={placeholder}
            required={required}
            {...props}
        />
    </div>
);

/**
 * Common Form Select
 */
export const Select = ({ label, value, onChange, options, className = "", required = false, ...props }) => (
    <div className={`mb-3 ${className}`}>
        {label && <label className="form-label text-uppercase fw-bold small text-muted">{label}</label>}
        <select
            className="form-select px-3 py-2"
            value={value}
            onChange={onChange}
            required={required}
            {...props}
        >
            {options.map(opt => (
                <option key={opt.value} value={opt.value}>
                    {opt.label}
                </option>
            ))}
        </select>
    </div>
);

/**
 * Common Form Textarea
 */
export const Textarea = ({ label, value, onChange, placeholder, rows = 4, className = "", required = false, ...props }) => (
    <div className={`mb-3 ${className}`}>
        {label && <label className="form-label text-uppercase fw-bold small text-muted">{label}</label>}
        <textarea
            rows={rows}
            className="form-control px-3 py-2"
            value={value}
            onChange={onChange}
            placeholder={placeholder}
            required={required}
            style={{ resize: 'none' }}
            {...props}
        />
    </div>
);

/**
 * Common Badge
 */
export const Badge = ({ children, bg = "secondary", className = "" }) => (
    <span className={`badge ${bg.startsWith('bg-') ? bg : `bg-${bg}`} ${className}`}>
        {children}
    </span>
);
