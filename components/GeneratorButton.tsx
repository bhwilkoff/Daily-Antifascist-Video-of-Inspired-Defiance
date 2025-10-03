
import React from 'react';

interface GeneratorButtonProps {
    onClick: () => void;
    isLoading: boolean;
}

const GeneratorButton: React.FC<GeneratorButtonProps> = ({ onClick, isLoading }) => {
    return (
        <div className="text-center my-8">
            <button
                onClick={onClick}
                disabled={isLoading}
                className="bg-red-600 hover:bg-red-700 disabled:bg-red-800 disabled:cursor-not-allowed text-white font-bold py-3 px-8 rounded-lg shadow-lg transform transition-transform duration-200 ease-in-out hover:scale-105 disabled:scale-100 disabled:shadow-none"
            >
                {isLoading ? 'Generating...' : "Generate Today's D.A.V.I.D. Briefing"}
            </button>
        </div>
    );
};

export default GeneratorButton;
