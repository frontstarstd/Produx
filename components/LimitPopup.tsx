import React from 'react';

interface LimitPopupProps {
  isOpen: boolean;
  onClose: () => void;
}

export const LimitPopup: React.FC<LimitPopupProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#18181b]/60 backdrop-blur-md p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-[2rem] p-8 max-w-sm w-full shadow-2xl text-center transform scale-100 animate-in zoom-in-95 duration-200 border border-gray-100">
        <div className="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-10 h-10 text-red-500">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
          </svg>
        </div>
        
        <h3 className="text-2xl font-black text-gray-900 mb-3 tracking-tight">Limit Reached</h3>
        <p className="text-gray-500 font-medium leading-relaxed mb-8">
          Token anda sudah mencapai limit, gunakan lagi besok.
        </p>

        <button 
          onClick={onClose}
          className="w-full py-4 rounded-xl font-bold text-white bg-[#18181b] hover:bg-black transition-all shadow-xl shadow-gray-200 transform active:scale-95"
        >
          Okay, Understood
        </button>
      </div>
    </div>
  );
};