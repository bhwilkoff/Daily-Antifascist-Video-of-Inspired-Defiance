
import React from 'react';

interface CompletionMessageProps {
    message: string;
}

const CompletionMessage: React.FC<CompletionMessageProps> = ({ message }) => {
    return (
        <div className="text-center my-4 p-3 bg-gray-800 border border-gray-700 rounded-lg max-w-2xl mx-auto">
            <p className="text-gray-400 text-sm italic">{message}</p>
        </div>
    );
};

export default CompletionMessage;