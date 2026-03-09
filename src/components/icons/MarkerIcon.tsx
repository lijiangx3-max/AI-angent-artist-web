import React from 'react';

interface IconProps {
    className?: string;
    style?: React.CSSProperties;
}

const MarkerIcon: React.FC<IconProps> = ({ className = '', style }) => {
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
            <path d="M9 2v6" />
            <path d="M15 2v6" />
            <path d="M12 17v5" />
            <path d="M5 8h14v4a6 6 0 0 1-6 6h-2a6 6 0 0 1-6-6V8z" />
        </svg>
    );
};

export default MarkerIcon;
