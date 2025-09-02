
import React, { useState, useRef } from 'react';
import { PhotoIcon } from './icons/PhotoIcon';
import { UserIcon } from './icons/UserIcon';

interface ThumbnailFormProps {
  onSubmit: (title: string, file: File, explanation: string) => void;
  loading: boolean;
  aspectRatio: string;
  onAspectRatioChange: (ratio: string) => void;
  titlePosition: string;
  onTitlePositionChange: (position: string) => void;
  headshotPosition: string;
  onHeadshotPositionChange: (position: string) => void;
}

const aspectRatios = [
  { value: '16:9', label: 'Landscape' },
  { value: '1:1', label: 'Square' },
  { value: '9:16', label: 'Portrait' },
];

const titlePositions = [
  { value: 'Top' },
  { value: 'Left' },
  { value: 'Right' },
  { value: 'Bottom' },
  { value: 'Bottom Left' },
  { value: 'Bottom Right' },
];

const headshotPositions = [
  { value: 'Left' },
  { value: 'Center' },
  { value: 'Right' },
];

const ThumbnailForm: React.FC<ThumbnailFormProps> = ({ 
  onSubmit, 
  loading, 
  aspectRatio, 
  onAspectRatioChange,
  titlePosition,
  onTitlePositionChange,
  headshotPosition,
  onHeadshotPositionChange,
}) => {
  const [title, setTitle] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [explanation, setExplanation] = useState('');
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      if (selectedFile.size > 4 * 1024 * 1024) { // 4MB limit
        setError('File is too large. Please select an image under 4MB.');
        return;
      }
      setError(null);
      setFile(selectedFile);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(selectedFile);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !file) {
      setError('Please provide both a video title and a headshot.');
      return;
    }
    setError(null);
    onSubmit(title, file, explanation);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-6">
        <div>
          <label htmlFor="video-title" className="block text-sm font-medium text-brand-text-secondary mb-2">
            Video Title
          </label>
          <input
            id="video-title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., My Trip to the Swiss Alps"
            className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-brand-text focus:ring-2 focus:ring-brand-primary focus:border-brand-primary outline-none transition-all"
            disabled={loading}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-brand-text-secondary mb-2">
            Your Headshot
          </label>
          <div 
            onClick={() => fileInputRef.current?.click()}
            className="mt-1 flex justify-center items-center w-full h-48 px-6 pt-5 pb-6 border-2 border-gray-600 border-dashed rounded-lg cursor-pointer hover:border-brand-primary transition-colors"
          >
            {preview ? (
              <img src={preview} alt="Headshot preview" className="max-h-full max-w-full object-contain rounded-md" />
            ) : (
              <div className="space-y-1 text-center">
                 <UserIcon className="mx-auto h-12 w-12 text-gray-500" />
                <div className="flex text-sm text-gray-400">
                  <p className="pl-1">Upload a file or drag and drop</p>
                </div>
                <p className="text-xs text-gray-500">PNG, JPG, WEBP up to 4MB</p>
              </div>
            )}
          </div>
          <input
            id="file-upload"
            ref={fileInputRef}
            name="file-upload"
            type="file"
            className="sr-only"
            accept="image/png, image/jpeg, image/webp"
            onChange={handleFileChange}
            disabled={loading}
          />
        </div>

        <div>
          <label htmlFor="thumbnail-explanation" className="block text-sm font-medium text-brand-text-secondary mb-2">
            Explain Your Thumbnail <span className="text-xs">(Optional)</span>
          </label>
           <p className="text-xs text-gray-400 mb-2">
              Describe the vibe, key elements, or style you're aiming for to guide the AI.
            </p>
          <textarea
            id="thumbnail-explanation"
            rows={3}
            value={explanation}
            onChange={(e) => setExplanation(e.target.value)}
            placeholder="e.g., A dramatic, high-energy vibe with neon colors. Make my expression look excited."
            className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-brand-text focus:ring-2 focus:ring-brand-primary focus:border-brand-primary outline-none transition-all resize-none"
            disabled={loading}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-brand-text-secondary mb-2">
            Aspect Ratio
          </label>
          <div className="grid grid-cols-3 gap-2 rounded-lg bg-gray-700 p-1">
            {aspectRatios.map((ratio) => (
              <button
                key={ratio.value}
                type="button"
                onClick={() => onAspectRatioChange(ratio.value)}
                disabled={loading}
                className={`w-full px-3 py-2 text-sm font-medium rounded-md transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary focus-visible:ring-offset-2 focus-visible:ring-offset-gray-700 ${
                  aspectRatio === ratio.value
                    ? 'bg-brand-primary text-white shadow'
                    : 'text-brand-text-secondary hover:bg-gray-600'
                }`}
                aria-pressed={aspectRatio === ratio.value}
              >
                <span className="block">{ratio.value}</span>
                <span className="block text-xs opacity-80">{ratio.label}</span>
              </button>
            ))}
          </div>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-brand-text-secondary mb-2">
            Title Position
          </label>
          <div className="grid grid-cols-3 gap-2 rounded-lg bg-gray-700 p-1">
            {titlePositions.map((pos) => (
              <button
                key={pos.value}
                type="button"
                onClick={() => onTitlePositionChange(pos.value)}
                disabled={loading}
                className={`w-full px-3 py-2 text-sm font-medium rounded-md transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary focus-visible:ring-offset-2 focus-visible:ring-offset-gray-700 ${
                  titlePosition === pos.value
                    ? 'bg-brand-primary text-white shadow'
                    : 'text-brand-text-secondary hover:bg-gray-600'
                }`}
                aria-pressed={titlePosition === pos.value}
              >
                {pos.value}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-brand-text-secondary mb-2">
            Headshot Position
          </label>
          <div className="grid grid-cols-3 gap-2 rounded-lg bg-gray-700 p-1">
            {headshotPositions.map((pos) => (
              <button
                key={pos.value}
                type="button"
                onClick={() => onHeadshotPositionChange(pos.value)}
                disabled={loading}
                className={`w-full px-3 py-2 text-sm font-medium rounded-md transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary focus-visible:ring-offset-2 focus-visible:ring-offset-gray-700 ${
                  headshotPosition === pos.value
                    ? 'bg-brand-primary text-white shadow'
                    : 'text-brand-text-secondary hover:bg-gray-600'
                }`}
                aria-pressed={headshotPosition === pos.value}
              >
                {pos.value}
              </button>
            ))}
          </div>
        </div>
      </div>
      
      {error && <p className="text-sm text-red-400">{error}</p>}
      
      <button
        type="submit"
        disabled={loading || !title || !file}
        className="w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-base font-medium text-white bg-brand-primary hover:bg-brand-primary-hover focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-brand-surface focus:ring-brand-primary disabled:bg-gray-500 disabled:cursor-not-allowed transition-all"
      >
        {loading ? 'Generating...' : 'Generate Thumbnail'}
      </button>
    </form>
  );
};

export default ThumbnailForm;
