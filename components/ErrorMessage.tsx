
import React from 'react';

interface ErrorMessageProps {
    message: string;
}

const ErrorMessage: React.FC<ErrorMessageProps> = ({ message }) => {
    return (
        <div className="text-center my-8 p-4 bg-red-900/50 border border-red-700 rounded-lg max-w-2xl mx-auto">
            <p className="text-red-300 font-semibold">Error</p>
            <p className="text-gray-300">{message}</p>
        </div>
    );
};

export default ErrorMessage;
