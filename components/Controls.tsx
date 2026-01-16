
import React, { useState, useRef, useEffect } from 'react';
import { AspectRatio, PhotoStyle, GenerationSettings } from '../types';

interface ControlsProps {
  settings: GenerationSettings;
  onUpdate: (newSettings: GenerationSettings) => void;
  onGenerate: () => void;
  isGenerating: boolean;
  hasImage: boolean;
}

// Representative images for each style (using Unsplash source for demo)
const stylePreviews: Record<PhotoStyle, string> = {
  [PhotoStyle.WHITE_BG]: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=100&q=80",
  [PhotoStyle.FLAT_LAY]: "https://images.unsplash.com/photo-1511556820780-d912e42b4980?auto=format&fit=crop&w=100&q=80",
  [PhotoStyle.PACKAGING]: "https://images.unsplash.com/photo-1627483262769-04d0a1401487?auto=format&fit=crop&w=100&q=80",
  [PhotoStyle.SIMPLE]: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=100&q=80",
  [PhotoStyle.FLOATING]: "https://images.unsplash.com/photo-1515378791036-0648a3ef77b2?auto=format&fit=crop&w=100&q=80", // Nike floating shoe concept
  [PhotoStyle.LIFESTYLE]: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=100&q=80",
  [PhotoStyle.IN_USE]: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=100&q=80", // Phone in use
  [PhotoStyle.STORYTELLING]: "https://images.unsplash.com/photo-1556228453-efd6c1ff04f6?auto=format&fit=crop&w=100&q=80",
  [PhotoStyle.HUMAN]: "https://images.unsplash.com/photo-1595341888016-a392ef81b7de?auto=format&fit=crop&w=100&q=80", // Hand holding
  [PhotoStyle.OUTDOOR]: "https://images.unsplash.com/photo-1518531933037-9a847253b94f?auto=format&fit=crop&w=100&q=80",
  [PhotoStyle.MINIMALIST]: "https://images.unsplash.com/photo-1491553895911-0055eca6402d?auto=format&fit=crop&w=100&q=80",
  [PhotoStyle.LUXURY]: "https://images.unsplash.com/photo-1583394838336-acd977736f90?auto=format&fit=crop&w=100&q=80", // Luxury perfume
  [PhotoStyle.MOODY]: "https://images.unsplash.com/photo-1579546929518-9e396f3cc809?auto=format&fit=crop&w=100&q=80",
  [PhotoStyle.COLORFUL]: "https://images.unsplash.com/photo-1502691876148-a84978e59af8?auto=format&fit=crop&w=100&q=80",
  [PhotoStyle.ARTISTIC]: "https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&w=100&q=80",
  [PhotoStyle.MACRO]: "https://images.unsplash.com/photo-1550684848-fac1c5b4e853?auto=format&fit=crop&w=100&q=80",
  [PhotoStyle.TEXTURE]: "https://images.unsplash.com/photo-1618331835717-801e976710b2?auto=format&fit=crop&w=100&q=80",
  [PhotoStyle.MOTION]: "https://images.unsplash.com/photo-1516961642265-531546e84af2?auto=format&fit=crop&w=100&q=80", // Splash
  [PhotoStyle.COMPARISON]: "https://images.unsplash.com/photo-1550989460-0adf9ea622e2?auto=format&fit=crop&w=100&q=80", // Conceptual
  [PhotoStyle.CREATIVE]: "https://images.unsplash.com/photo-1560343090-f0409e92791a?auto=format&fit=crop&w=100&q=80"
};

export const Controls: React.FC<ControlsProps> = ({ 
  settings, 
  onUpdate, 
  onGenerate, 
  isGenerating,
  hasImage 
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  
  const updateStyle = (style: PhotoStyle) => {
    onUpdate({ ...settings, style });
    setIsOpen(false);
  };
  
  const updateRatio = (aspectRatio: AspectRatio) => onUpdate({ ...settings, aspectRatio });

  return (
    <div className="bg-[#18181b] rounded-[2.5rem] p-8 shadow-2xl text-white relative overflow-visible">
      {/* Background Decorative Blob */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-gray-800 rounded-full blur-3xl opacity-20 -mr-32 -mt-32 pointer-events-none overflow-hidden"></div>

      {/* Header */}
      <div className="mb-8 relative z-10">
        <div className="inline-block px-4 py-1.5 bg-yellow-400/20 text-yellow-300 rounded-full text-xs font-bold tracking-wide uppercase mb-3">
          Configuration
        </div>
        <h2 className="text-2xl font-bold text-white leading-tight">
          Customize your<br/>Product Shot
        </h2>
      </div>

      <div className="space-y-8 relative z-20">
        {/* Visual Style Dropdown */}
        <div className="relative" ref={dropdownRef}>
          <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">
            Aesthetic Style
          </label>
          
          {/* Custom Trigger */}
          <button 
            onClick={() => setIsOpen(!isOpen)}
            className="w-full bg-[#27272a] hover:bg-[#3f3f46] text-left rounded-2xl border border-gray-700/50 flex items-center p-3 gap-3 transition-all focus:outline-none focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10"
          >
            <img 
              src={stylePreviews[settings.style]} 
              alt={settings.style}
              className="w-12 h-12 rounded-xl object-cover border border-gray-600"
            />
            <div className="flex-1">
              <span className="block text-white font-bold text-sm truncate">{settings.style}</span>
              <span className="block text-gray-400 text-xs">Tap to change</span>
            </div>
            <div className="px-2 text-gray-400">
               <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
              </svg>
            </div>
          </button>

          {/* Dropdown Menu */}
          {isOpen && (
            <>
              {/* Backdrop to close on outside click */}
              <div 
                className="fixed inset-0 z-30 bg-transparent"
                onClick={() => setIsOpen(false)}
              ></div>
              
              <div className="absolute top-full left-0 right-0 mt-2 bg-[#27272a] border border-gray-700/50 rounded-2xl shadow-2xl z-40 max-h-80 overflow-y-auto overflow-x-hidden custom-scrollbar">
                <div className="p-2 space-y-1">
                  {Object.values(PhotoStyle).map((style) => (
                    <button
                      key={style}
                      onClick={() => updateStyle(style)}
                      className={`w-full flex items-center gap-3 p-2 rounded-xl transition-all group
                        ${settings.style === style 
                          ? 'bg-orange-500/20 border border-orange-500/50' 
                          : 'hover:bg-white/5 border border-transparent'
                        }
                      `}
                    >
                      <img 
                        src={stylePreviews[style]} 
                        alt={style}
                        className={`w-10 h-10 rounded-lg object-cover transition-transform group-hover:scale-110 shrink-0 ${settings.style === style ? 'ring-2 ring-orange-500' : ''}`}
                      />
                      <span className={`text-sm font-medium text-left ${settings.style === style ? 'text-orange-400' : 'text-gray-300 group-hover:text-white'}`}>
                        {style}
                      </span>
                      {settings.style === style && (
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor" className="w-4 h-4 text-orange-500 ml-auto shrink-0">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                        </svg>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>

        {/* Aspect Ratio */}
        <div>
          <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">
            Format
          </label>
          <div className="flex gap-3">
            {Object.values(AspectRatio).map((ratio) => (
              <button
                key={ratio}
                onClick={() => updateRatio(ratio)}
                className={`flex-1 py-3 px-2 rounded-2xl border-2 transition-all flex flex-col items-center justify-center gap-1
                  ${settings.aspectRatio === ratio 
                    ? 'border-yellow-400 bg-yellow-400 text-black font-bold shadow-[0_0_20px_rgba(250,204,21,0.3)]' 
                    : 'border-[#3f3f46] bg-transparent text-gray-400 hover:border-gray-500 hover:text-white'
                  }`}
              >
                <span className="text-lg leading-none">
                  {ratio === AspectRatio.SQUARE && '▢'}
                  {ratio === AspectRatio.PORTRAIT && '▯'}
                  {ratio === AspectRatio.LANDSCAPE && '▭'}
                </span>
                <span className="text-[10px] uppercase tracking-wide">{ratio}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Generate Button */}
        <div className="pt-4">
          <button
            onClick={onGenerate}
            disabled={!hasImage || isGenerating}
            className={`w-full py-5 px-6 rounded-2xl font-bold text-lg shadow-xl flex items-center justify-center gap-3 transition-all transform active:scale-95
              ${!hasImage 
                ? 'bg-gray-800 text-gray-500 cursor-not-allowed' 
                : 'bg-[#FF6B4A] text-white hover:bg-[#ff5530] shadow-[#ff6b4a]/30'
              }
            `}
          >
            {isGenerating ? (
              <>
                <svg className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Processing...
              </>
            ) : (
              <>
                Generate Assets
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-5 h-5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                </svg>
              </>
            )}
          </button>
        </div>

        {/* Footer Info */}
        <div className="flex items-center gap-3 pt-6 border-t border-gray-800">
           <div className="flex -space-x-2">
             <div className="w-8 h-8 rounded-full bg-gray-700 border-2 border-[#18181b] flex items-center justify-center text-[10px]">✨</div>
             <div className="w-8 h-8 rounded-full bg-gray-600 border-2 border-[#18181b] flex items-center justify-center text-[10px]">🎨</div>
             <div className="w-8 h-8 rounded-full bg-yellow-400 text-black font-bold border-2 border-[#18181b] flex items-center justify-center text-[10px]">+9</div>
           </div>
           <p className="text-xs text-gray-500 font-medium">Used by 10k+ creators</p>
        </div>
      </div>
    </div>
  );
};
