
import React from 'react';

interface LoadingSpinnerProps {
    message?: string;
}

const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({ message }) => {
    const defaultMessage = "Scanning the handheld doom machine for signs of collapse...";
    return (
        <div className="text-center py-12 flex flex-col items-center">
            <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-red-400"></div>
            <p className="text-gray-400 mt-4 text-lg">{message || defaultMessage}</p>
        </div>
    );
};

export default LoadingSpinner;
