import React, { useState, useCallback } from 'react';
import { Header } from './components/Header';
import { ImageUploader } from './components/ImageUploader';
import { Controls } from './components/Controls';
import { Gallery } from './components/Gallery';
import { CountdownTimer } from './components/CountdownTimer';
import { LimitPopup } from './components/LimitPopup';
import { AppState, AspectRatio, GeneratedImage, PhotoStyle } from './types';
import { generateProductVariation } from './services/geminiService';

const App: React.FC = () => {
  const [state, setState] = useState<AppState>({
    inputImage: null,
    settings: {
      style: PhotoStyle.SIMPLE,
      aspectRatio: AspectRatio.SQUARE
    },
    results: [],
    isGenerating: false,
    error: null,
    retryCountdown: null,
    totalTokenUsage: 0,
    isLimitReached: false
  });

  const handleImageSelect = (base64: string) => {
    setState(prev => ({ ...prev, inputImage: base64, results: [], error: null, isLimitReached: false }));
  };

  const handleSettingsUpdate = (newSettings: any) => {
    setState(prev => ({ ...prev, settings: newSettings }));
  };

  const handleGenerate = useCallback(async () => {
    if (!state.inputImage) return;

    // Reset states
    setState(prev => ({ 
      ...prev, 
      isGenerating: true, 
      error: null, 
      results: [],
      retryCountdown: null,
      isLimitReached: false
    }));

    try {
      const promises = Array.from({ length: 4 }).map((_, index) => 
        generateProductVariation(
          state.inputImage!, 
          state.settings.style, 
          state.settings.aspectRatio,
          index
        ).then(result => ({
          id: `gen-${Date.now()}-${index}`,
          url: result.imageUrl,
          timestamp: Date.now(),
          tokenUsage: result.usage
        }))
      );

      const outcomes = await Promise.allSettled(promises);
      const newImages: GeneratedImage[] = [];
      let batchTokenUsage = 0;
      let limitErrorFound = false;

      outcomes.forEach(outcome => {
        if (outcome.status === 'fulfilled') {
          newImages.push(outcome.value);
          batchTokenUsage += (outcome.value.tokenUsage || 0);
        } else {
            // Check for quota/limit errors
            const errMsg = outcome.reason?.message || '';
            if (errMsg.includes('429') || errMsg.includes('quota') || errMsg.includes('limit') || errMsg.includes('exhausted')) {
                limitErrorFound = true;
            }
        }
      });

      if (limitErrorFound) {
          setState(prev => ({
              ...prev,
              isGenerating: false,
              isLimitReached: true,
              totalTokenUsage: prev.totalTokenUsage + batchTokenUsage
          }));
          return;
      }

      if (newImages.length === 0) {
        throw new Error("AI is currently busy. Please try again.");
      }

      setState(prev => ({
        ...prev,
        isGenerating: false,
        results: newImages,
        totalTokenUsage: prev.totalTokenUsage + batchTokenUsage
      }));

    } catch (err: any) {
      console.error("Critical Generation Error", err);
      
      const errMsg = err.message || '';
      if (errMsg.includes('429') || errMsg.includes('quota') || errMsg.includes('limit') || errMsg.includes('exhausted')) {
        setState(prev => ({
            ...prev,
            isGenerating: false,
            isLimitReached: true
        }));
      } else {
        setState(prev => ({
            ...prev,
            isGenerating: false,
            error: "System Overload. Auto-retrying...",
            retryCountdown: 15
        }));
      }
    }
  }, [state.inputImage, state.settings]);

  const handleRetryComplete = () => {
    setState(prev => ({ ...prev, retryCountdown: null, error: null }));
    handleGenerate();
  };
  
  const closeLimitPopup = () => {
      setState(prev => ({ ...prev, isLimitReached: false }));
  };

  return (
    <div className="min-h-screen bg-[#F3F4F6] font-sans pb-20 selection:bg-orange-200 selection:text-orange-900">
      <Header tokenUsage={state.totalTokenUsage} />
      
      <LimitPopup isOpen={!!state.isLimitReached} onClose={closeLimitPopup} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Error Banner (only if not limit reached) */}
        {state.error && !state.isLimitReached && (
          <div className="mb-8 p-4 bg-red-50 border border-red-100 rounded-2xl flex items-center justify-between shadow-sm">
            <span className="text-red-600 font-bold flex items-center gap-2">
              <div className="bg-red-100 p-1.5 rounded-full">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              </div>
              {state.error}
            </span>
            {state.retryCountdown !== null ? (
              <CountdownTimer seconds={state.retryCountdown} onComplete={handleRetryComplete} />
            ) : (
              <button onClick={handleGenerate} className="text-sm font-bold text-red-600 bg-white px-4 py-2 rounded-xl shadow-sm hover:shadow-md transition-all">Try Now</button>
            )}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* 1. Uploader (Top on mobile, Left Top on Desktop) */}
          <div className="lg:col-span-8">
            <ImageUploader 
                currentImage={state.inputImage} 
                onImageSelected={handleImageSelect} 
            />
          </div>

          {/* 2. Controls (Middle on mobile, Right Sidebar on Desktop) */}
          {/* row-span-2 ensures it spans the height of both Uploader and Gallery on desktop */}
          <div className="lg:col-span-4 lg:row-span-2 sticky top-28 z-10">
             <Controls 
                settings={state.settings}
                onUpdate={handleSettingsUpdate}
                onGenerate={handleGenerate}
                isGenerating={state.isGenerating}
                hasImage={!!state.inputImage}
              />
          </div>

          {/* 3. Gallery/Result (Bottom on mobile, Left Bottom on Desktop) */}
          <div className="lg:col-span-8 min-h-[400px]">
            <Gallery images={state.results} isGenerating={state.isGenerating} />
          </div>

        </div>
      </main>
    </div>
  );
};

export default App;