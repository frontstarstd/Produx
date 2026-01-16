import React, { useState, useEffect, useRef, useCallback } from 'react';
import { GeneratedImage } from '../types';

interface GalleryProps {
  images: GeneratedImage[];
  isGenerating: boolean;
}

interface TransformState {
  scale: number;
  x: number;
  y: number;
}

export const Gallery: React.FC<GalleryProps> = ({ images, isGenerating }) => {
  const [selectedImage, setSelectedImage] = useState<GeneratedImage | null>(null);
  
  // Transform State
  const [transform, setTransform] = useState<TransformState>({ scale: 1, x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  
  // Refs for state access in event handlers without re-binding
  const transformRef = useRef<TransformState>({ scale: 1, x: 0, y: 0 });
  const imageRef = useRef<HTMLImageElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const interactionRef = useRef({
    startX: 0,
    startY: 0,
    startPinchDist: 0,
    startScale: 1,
    initialTransform: { x: 0, y: 0 }
  });

  // Sync ref with state
  useEffect(() => {
    transformRef.current = transform;
  }, [transform]);

  const updateTransform = (newTransform: TransformState | ((prev: TransformState) => TransformState)) => {
    setTransform(prev => {
      const next = typeof newTransform === 'function' ? newTransform(prev) : newTransform;
      
      // Basic boundary constraints (can be enhanced based on image size)
      // For now, prevent panning too far if zoomed out, but allow free movement if zoomed in
      if (next.scale <= 1) {
         next.x = 0;
         next.y = 0;
         next.scale = 1;
      } else {
         const maxScale = 5;
         next.scale = Math.min(next.scale, maxScale);
         
         // Calculate boundaries could go here, for now we allow free pan when zoomed
      }
      return next;
    });
  };

  useEffect(() => {
    setTransform({ scale: 1, x: 0, y: 0 });
    setIsDragging(false);
  }, [selectedImage]);

  // Keyboard Controls
  useEffect(() => {
    if (!selectedImage) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      const PAN_STEP = 50;
      const ZOOM_STEP = 0.5;
      const current = transformRef.current;

      switch (e.key) {
        case 'Escape': 
          setSelectedImage(null); 
          break;
        case '+': 
        case '=': 
          e.preventDefault(); 
          updateTransform(prev => ({ ...prev, scale: Math.min(prev.scale + ZOOM_STEP, 5) })); 
          break;
        case '-': 
        case '_': 
          e.preventDefault(); 
          updateTransform(prev => ({ ...prev, scale: Math.max(prev.scale - ZOOM_STEP, 1) })); 
          break;
        case 'ArrowUp': 
          e.preventDefault(); 
          if (current.scale > 1) updateTransform(prev => ({ ...prev, y: prev.y + PAN_STEP })); 
          break;
        case 'ArrowDown': 
          e.preventDefault(); 
          if (current.scale > 1) updateTransform(prev => ({ ...prev, y: prev.y - PAN_STEP })); 
          break;
        case 'ArrowLeft': 
          e.preventDefault(); 
          if (current.scale > 1) updateTransform(prev => ({ ...prev, x: prev.x + PAN_STEP })); 
          break;
        case 'ArrowRight': 
          e.preventDefault(); 
          if (current.scale > 1) updateTransform(prev => ({ ...prev, x: prev.x - PAN_STEP })); 
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedImage]);

  const handleWheel = (e: React.WheelEvent) => {
    e.stopPropagation();
    // e.preventDefault() is handled by passive: false in native listeners if needed, 
    // but React synthetic events don't support it easily for wheel. 
    // Usually browser zoom is ctrl+wheel, we capture plain wheel for our zoom? 
    // Or just let it be. Let's stick to standard behavior or just scale.
    
    const delta = -e.deltaY * 0.005;
    updateTransform(prev => ({ 
      ...prev, 
      scale: Math.min(Math.max(1, prev.scale + delta), 5) 
    }));
  };

  const handlePointerDown = (e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault(); // Prevent text selection etc
    const isTouch = 'touches' in e;
    
    // Get client coordinates
    const clientX = isTouch ? (e as React.TouchEvent).touches[0].clientX : (e as React.MouseEvent).clientX;
    const clientY = isTouch ? (e as React.TouchEvent).touches[0].clientY : (e as React.MouseEvent).clientY;

    if (isTouch && (e as React.TouchEvent).touches.length === 2) {
      // Pinch Start
      const touch1 = (e as React.TouchEvent).touches[0];
      const touch2 = (e as React.TouchEvent).touches[1];
      const dist = Math.hypot(touch1.clientX - touch2.clientX, touch1.clientY - touch2.clientY);
      
      interactionRef.current.startPinchDist = dist;
      interactionRef.current.startScale = transformRef.current.scale;
      setIsDragging(true);
      return;
    }

    // Pan Start
    if (transformRef.current.scale > 1) {
      interactionRef.current.startX = clientX;
      interactionRef.current.startY = clientY;
      interactionRef.current.initialTransform = { x: transformRef.current.x, y: transformRef.current.y };
      setIsDragging(true);
    }
  };

  const handlePointerMove = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDragging) return;
    e.preventDefault();
    
    const isTouch = 'touches' in e;

    if (isTouch && (e as React.TouchEvent).touches.length === 2) {
      // Pinch Move
      const touch1 = (e as React.TouchEvent).touches[0];
      const touch2 = (e as React.TouchEvent).touches[1];
      const dist = Math.hypot(touch1.clientX - touch2.clientX, touch1.clientY - touch2.clientY);
      
      const scaleChange = dist / interactionRef.current.startPinchDist;
      updateTransform(prev => ({
        ...prev,
        scale: Math.min(Math.max(1, interactionRef.current.startScale * scaleChange), 5)
      }));
      return;
    }

    if (transformRef.current.scale > 1) {
      // Pan Move
      const clientX = isTouch ? (e as React.TouchEvent).touches[0].clientX : (e as React.MouseEvent).clientX;
      const clientY = isTouch ? (e as React.TouchEvent).touches[0].clientY : (e as React.MouseEvent).clientY;
      
      const deltaX = clientX - interactionRef.current.startX;
      const deltaY = clientY - interactionRef.current.startY;
      
      updateTransform(prev => ({
        ...prev,
        x: interactionRef.current.initialTransform.x + deltaX,
        y: interactionRef.current.initialTransform.y + deltaY
      }));
    }
  };

  const handlePointerUp = () => {
    setIsDragging(false);
  };
  
  const handleDoubleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (transform.scale > 1) {
      updateTransform({ scale: 1, x: 0, y: 0 });
    } else {
      updateTransform({ scale: 2.5, x: 0, y: 0 });
    }
  };

  const handleDownload = (e: React.MouseEvent, img: GeneratedImage) => {
    e.stopPropagation();
    const link = document.createElement('a');
    link.href = img.url;
    link.download = `produx-${img.timestamp}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (isGenerating) {
    return (
      <div className="grid grid-cols-2 gap-6 h-full content-start">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="aspect-square rounded-[2rem] bg-white border border-gray-100 p-2 shadow-sm relative overflow-hidden">
            <div className="w-full h-full bg-gray-50 rounded-[1.5rem] relative overflow-hidden">
               <div className="absolute inset-0 animate-pulse bg-gray-200"></div>
               <div className="absolute inset-0 flex flex-col items-center justify-center text-gray-300">
                  <span className="font-bold text-sm tracking-widest uppercase">Creating...</span>
               </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (images.length === 0) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-gray-400 p-10 border border-gray-100 rounded-[2.5rem] bg-white shadow-sm min-h-[400px]">
        <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mb-6">
           <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1} stroke="currentColor" className="w-10 h-10 text-gray-300">
            <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H3.75A1.5 1.5 0 002.25 6v12a1.5 1.5 0 001.5 1.5zm10.5-11.25h.008v.008h-.008V8.25zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />
          </svg>
        </div>
        <p className="text-center font-bold text-gray-900 text-lg">No Results Yet</p>
        <p className="text-center text-gray-400 text-sm mt-1">Generated images will appear here</p>
      </div>
    );
  }

  return (
    <>
      <div className="bg-white rounded-[2.5rem] p-6 shadow-sm border border-gray-100">
        <div className="flex items-center justify-between mb-6 px-2">
            <h3 className="font-bold text-xl text-gray-900">Your Results</h3>
            <span className="bg-orange-100 text-[#FF6B4A] px-3 py-1 rounded-full text-xs font-bold">{images.length} items</span>
        </div>
        <div className="grid grid-cols-2 gap-4">
            {images.map((img) => (
            <div 
                key={img.id} 
                className="group relative aspect-square rounded-[2rem] overflow-hidden cursor-zoom-in bg-gray-50 border border-gray-100 shadow-sm hover:shadow-xl hover:shadow-orange-500/10 hover:scale-[1.02] transition-all duration-300 ease-out"
                onClick={() => setSelectedImage(img)}
            >
                <img src={img.url} alt="Generated Result" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                    <button 
                        onClick={(e) => handleDownload(e, img)}
                        className="bg-white text-black w-10 h-10 flex items-center justify-center rounded-full hover:bg-orange-400 hover:text-white transition-colors shadow-lg transform translate-y-4 group-hover:translate-y-0"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M12 12.75l-3.25-3.25m0 0L5.25 12M12 12.75V3" /></svg>
                    </button>
                </div>
            </div>
            ))}
        </div>
      </div>

      {selectedImage && (
        <div className="fixed inset-0 z-[100] bg-[#18181b]/90 backdrop-blur-md flex items-center justify-center animate-in fade-in duration-200" onClick={() => setSelectedImage(null)}>
          <div 
            ref={containerRef} 
            className="w-full h-full flex items-center justify-center overflow-hidden touch-none"
            onWheel={handleWheel} 
            onMouseDown={handlePointerDown} 
            onMouseMove={handlePointerMove} 
            onMouseUp={handlePointerUp} 
            onMouseLeave={handlePointerUp} 
            onTouchStart={handlePointerDown} 
            onTouchMove={handlePointerMove} 
            onTouchEnd={handlePointerUp}
          >
            <img 
              ref={imageRef} 
              src={selectedImage.url} 
              alt="Full size" 
              onDoubleClick={handleDoubleClick} 
              style={{ 
                transform: `translate(${transform.x}px, ${transform.y}px) scale(${transform.scale})`, 
                transition: isDragging ? 'none' : 'transform 0.2s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
                cursor: transform.scale > 1 ? (isDragging ? 'grabbing' : 'grab') : 'zoom-in'
              }} 
              className="max-w-full max-h-[80vh] object-contain rounded-xl shadow-2xl bg-black select-none" 
              onClick={(e) => e.stopPropagation()} 
              draggable={false}
            />
            
            {/* Controls Info Tooltip (Fade out after interaction?) - Optional, for now just the buttons */}
            <div className="absolute bottom-10 flex gap-4 pointer-events-none z-50">
                <div className="pointer-events-auto flex gap-3 bg-white/90 backdrop-blur-sm p-2 rounded-full shadow-2xl border border-white/20">
                    <button 
                      onClick={() => updateTransform(prev => ({ ...prev, scale: Math.max(prev.scale - 0.5, 1) }))} 
                      className="w-10 h-10 flex items-center justify-center rounded-full bg-gray-100 hover:bg-gray-200 text-gray-800 transition-colors"
                      title="Zoom Out (-)"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5"><path fillRule="evenodd" d="M3 10a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" /></svg>
                    </button>
                    
                    <button 
                      onClick={() => updateTransform(prev => ({ ...prev, scale: Math.min(prev.scale + 0.5, 5) }))} 
                      className="w-10 h-10 flex items-center justify-center rounded-full bg-gray-100 hover:bg-gray-200 text-gray-800 transition-colors"
                      title="Zoom In (+)"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5"><path d="M10.75 4.75a.75.75 0 00-1.5 0v4.5h-4.5a.75.75 0 000 1.5h4.5v4.5a.75.75 0 001.5 0v-4.5h4.5a.75.75 0 000-1.5h-4.5v-4.5z" /></svg>
                    </button>

                    <div className="w-px h-6 bg-gray-300 my-auto mx-1"></div>

                    <button onClick={() => setSelectedImage(null)} className="px-5 py-2 rounded-full font-bold text-sm bg-gray-100 hover:bg-gray-200 text-gray-900 transition-colors">Close</button>
                    <button onClick={(e) => handleDownload(e, selectedImage)} className="px-5 py-2 rounded-full font-bold text-sm bg-[#FF6B4A] hover:bg-[#ff5530] text-white transition-colors shadow-lg shadow-orange-500/20">Download</button>
                </div>
            </div>
            
            {/* Hints for Desktop */}
            <div className="absolute top-6 left-6 text-white/50 text-xs font-mono hidden md:block select-none pointer-events-none">
              <p>Scroll to zoom • Drag to pan</p>
              <p>Arrow keys to move • +/- to zoom</p>
            </div>
          </div>
        </div>
      )}
    </>
  );
};