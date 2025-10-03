
import React from 'react';
import type { TalkingPoint } from '../types';
import TalkingPointCard from './TalkingPointCard';

interface TalkingPointListProps {
    points: TalkingPoint[];
}

const TalkingPointList: React.FC<TalkingPointListProps> = ({ points }) => {
    return (
        <div className="max-w-4xl mx-auto px-4">
            {points.map((point, index) => (
                <TalkingPointCard key={index} point={point} index={index} />
            ))}
        </div>
    );
};

export default TalkingPointList;
