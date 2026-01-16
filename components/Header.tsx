import React from 'react';

interface HeaderProps {
  tokenUsage?: number;
}

export const Header: React.FC<HeaderProps> = ({ 
  tokenUsage 
}) => {
  return (
    <header className="bg-white py-4 px-6 sticky top-0 z-50 border-b border-gray-100/50 shadow-sm backdrop-blur-xl bg-white/80">
      <div className="max-w-7xl mx-auto flex justify-between items-center">
        {/* Logo Section */}
        <div className="flex items-center gap-3">
          <div className="bg-gray-900 text-yellow-400 font-black text-xl w-10 h-10 flex items-center justify-center rounded-2xl shadow-lg">
            P
          </div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Produx<span className="text-gray-400">.ai</span></h1>
        </div>

        {/* Credits / Badge */}
        <div className="flex items-center gap-4">
          {tokenUsage !== undefined && tokenUsage > 0 && (
             <div className="hidden sm:flex items-center gap-2 bg-yellow-100 px-3 py-1.5 rounded-full border border-yellow-200">
                <span className="w-2 h-2 rounded-full bg-yellow-500 animate-pulse"></span>
                <span className="text-yellow-700 font-bold text-xs font-mono">
                  {tokenUsage} TOKENS
                </span>
             </div>
          )}
          
          <div className="h-8 w-px bg-gray-200 mx-2 hidden sm:block"></div>

          {/* Pro Certified Badge */}
          <div className="flex items-center gap-2 bg-black text-white px-4 py-2 rounded-full shadow-lg shadow-gray-200 hover:shadow-xl transition-all cursor-default">
            <div className="bg-yellow-400 rounded-full p-0.5">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-3 h-3 text-black">
                <path fillRule="evenodd" d="M16.704 4.153a.75.75 0 01.143 1.052l-8 10.5a.75.75 0 01-1.127.075l-4.5-4.5a.75.75 0 011.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 011.05-.143z" clipRule="evenodd" />
              </svg>
            </div>
            <span className="text-xs font-bold tracking-wide">PRO CERTIFIED</span>
          </div>
        </div>
      </div>
    </header>
  );
};