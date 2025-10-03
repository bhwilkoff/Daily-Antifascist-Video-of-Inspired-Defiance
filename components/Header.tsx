
import React from 'react';

const Header: React.FC = () => {
    return (
        <header className="text-center py-8 border-b-2 border-red-500/50 mb-8">
            <h1 className="text-4xl md:text-5xl font-bold tracking-wider text-red-400">D.A.V.I.D.</h1>
            <p className="text-lg text-gray-400 mt-2">Daily Antifascist Video of Inspired Defiance</p>
        </header>
    );
};

export default Header;
