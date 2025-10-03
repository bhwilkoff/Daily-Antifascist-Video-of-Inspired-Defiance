
import React from 'react';
import type { TalkingPoint } from '../types';

interface TalkingPointCardProps {
    point: TalkingPoint;
    index: number;
}

const TalkingPointCard: React.FC<TalkingPointCardProps> = ({ point, index }) => {
    return (
        <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-6 mb-6 shadow-md transition-shadow duration-300 hover:shadow-red-900/50">
            <h2 className="text-2xl font-bold text-red-400 mb-3">
                <span className="text-gray-500 mr-2">{index + 1}.</span>{point.headline}
            </h2>
            
            <div className="mb-4">
                <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-2">The Story</h3>
                <p className="text-gray-300">{point.storySummary}
                    <a 
                        href={point.storyUrl} 
                        target="_blank" 
                        rel="noopener noreferrer" 
                        className="text-blue-400 hover:text-blue-300 ml-2 inline-block"
                    >
                        [Source]
                    </a>
                </p>
            </div>
            
            <div>
                <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-2">The D.A.V.I.D. Take</h3>
                <ul className="list-disc list-inside text-gray-200 italic space-y-2 pl-2">
                    {point.davidTake.map((take, i) => (
                        <li key={i}>{take}</li>
                    ))}
                </ul>
            </div>
        </div>
    );
};

export default TalkingPointCard;