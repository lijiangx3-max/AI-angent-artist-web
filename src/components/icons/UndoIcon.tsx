import React from 'react';

interface IconProps {
    className?: string;
    style?: React.CSSProperties;
}

const UndoIcon: React.FC<IconProps> = ({ className = '', style }) => {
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
            <path d="M3 7v6h6" />
            <path d="M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13" />
        </svg>
    );
};

export default UndoIcon;
