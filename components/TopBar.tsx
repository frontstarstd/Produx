import React from 'react';

interface TopBarProps {
  tokenUsage?: number;
}

export const TopBar: React.FC<TopBarProps> = ({ tokenUsage }) => {
  return (
    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Hello, Creator!</h1>
        <p className="text-gray-500 font-medium">
          You've got <span className="text-black font-bold">{tokenUsage ?? 0}</span> credits available today 
          <span className="inline-block ml-2">⚡️</span>
        </p>
      </div>

      <div className="flex items-center gap-4">
        {/* Search Bar */}
        <div className="hidden md:flex items-center bg-white rounded-2xl px-4 py-3 shadow-sm border border-transparent focus-within:border-yellow-400 w-64 transition-all">
          <svg className="w-5 h-5 text-gray-400 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
          </svg>
          <input 
            type="text" 
            placeholder="Search assets..." 
            className="bg-transparent border-none outline-none text-sm font-medium text-gray-700 placeholder-gray-400 w-full"
          />
        </div>

        {/* Notification */}
        <button className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-sm text-gray-600 hover:text-black hover:shadow-md transition-all relative">
          <span className="absolute top-3 right-3 w-2 h-2 bg-yellow-400 rounded-full border-2 border-white"></span>
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
             <path strokeLinecap="round" strokeLinejoin="round" d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75v-.7V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0" />
          </svg>
        </button>
      </div>
    </div>
  );
};