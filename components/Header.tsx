import React from 'react';
import Icon from './Icon';

const Header: React.FC = () => {
  return (
    <header className="bg-gray-800/50 backdrop-blur-sm border-b border-gray-700 p-4 sticky top-0 z-20">
      <div className="container mx-auto flex items-center gap-3">
        <Icon name="sparkles" className="w-8 h-8 text-indigo-400" />
        <h1 className="text-xl font-bold text-white">ColorLab- Prof Rafael Alves</h1>
      </div>
    </header>
  );
};

export default Header;