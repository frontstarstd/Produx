import React, { useRef, useState } from 'react';

interface ImageUploaderProps {
  currentImage: string | null;
  onImageSelected: (base64: string) => void;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({ currentImage, onImageSelected }) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFile = (file: File) => {
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onloadend = () => {
        onImageSelected(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  return (
    <div className="bg-white p-2 rounded-[2.5rem] shadow-sm border border-gray-100 h-96">
      <div 
        className={`h-full w-full rounded-[2rem] border-2 transition-all duration-300 relative group cursor-pointer overflow-hidden flex flex-col items-center justify-center
          ${isDragging 
            ? 'border-orange-400 bg-orange-50' 
            : 'border-dashed border-gray-200 hover:border-orange-300 hover:bg-gray-50'
          }
          ${currentImage ? 'border-solid border-transparent bg-gray-50' : ''}
        `}
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
      >
        <input 
          type="file" 
          ref={inputRef} 
          className="hidden" 
          accept="image/*" 
          onChange={handleChange} 
        />

        {currentImage ? (
          <div className="w-full h-full relative group">
            <img 
              src={currentImage} 
              alt="Product" 
              className="w-full h-full object-contain p-6" 
            />
            <div className="absolute inset-0 bg-[#18181b]/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-sm">
              <span className="bg-white text-black px-6 py-3 rounded-full font-bold shadow-2xl transform scale-90 group-hover:scale-100 transition-all flex items-center gap-2 hover:bg-orange-50">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 4.992l9.19-9.19M16.756 16.756l-9.191-9.19V2.984M16.023 9.348l9.19-9.19m0 0l-9.191 9.19" />
                </svg>
                Replace Image
              </span>
            </div>
          </div>
        ) : (
          <div className="text-center p-6">
            <div className="w-20 h-20 bg-orange-50 rounded-full flex items-center justify-center mb-6 mx-auto group-hover:scale-110 transition-transform">
               <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-10 h-10 text-[#FF6B4A]">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
              </svg>
            </div>
            <h3 className="text-xl font-extrabold text-gray-900 mb-2">Upload Product</h3>
            <p className="text-gray-400 font-medium text-sm max-w-[200px] mx-auto leading-relaxed">
              Drag & drop your photo here<br/>or click to browse
            </p>
          </div>
        )}
      </div>
    </div>
  );
};