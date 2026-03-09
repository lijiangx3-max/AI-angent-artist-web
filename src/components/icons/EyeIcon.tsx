import React from 'react';

interface IconProps {
    className?: string;
    style?: React.CSSProperties;
}

const EyeIcon: React.FC<IconProps> = ({ className = '', style }) => {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={className}
            style={style}
        >
            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
            <circle cx="12" cy="12" r="3" />
        </svg>
    );
};

export default EyeIcon;
