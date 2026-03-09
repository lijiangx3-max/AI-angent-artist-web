import React from 'react';

interface IconProps {
    className?: string;
    style?: React.CSSProperties;
}

const EraserIcon: React.FC<IconProps> = ({ className = '', style }) => {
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
            <path d="M20 20H7L2.5 15.5a2 2 0 0 1 0-2.828L11.086 4.086a2 2 0 0 1 2.828 0L20 10.172a2 2 0 0 1 0 2.828L15.5 17.5" />
            <path d="M7 20l5-5" />
        </svg>
    );
};

export default EraserIcon;
