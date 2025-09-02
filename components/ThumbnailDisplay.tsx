
import React, { useState } from 'react';
import { Spinner } from './Spinner';
import { PhotoIcon } from './icons/PhotoIcon';
import { DownloadIcon } from './icons/DownloadIcon';
import { EyeIcon } from './icons/EyeIcon';
import { PreviewModal } from './PreviewModal';
import { PencilIcon } from './icons/PencilIcon';
import { UndoIcon } from './icons/UndoIcon';
import { RedoIcon } from './icons/RedoIcon';

interface ThumbnailDisplayProps {
  imageSrc: string | null;
  loading: boolean;
  error: string | null;
  initialState: boolean;
  aspectRatio: string;
  onEdit: (prompt: string) => void;
  isEditing: boolean;
  onUndo: () => void;
  onRedo: () => void;
  canUndo: boolean;
  canRedo: boolean;
}

const getAspectRatioClass = (ratio: string): string => {
  switch (ratio) {
    case '1:1':
      return 'aspect-square';
    case '9:16':
      return 'aspect-[9/16]';
    case '16:9':
    default:
      return 'aspect-video';
  }
};


const ThumbnailDisplay: React.FC<ThumbnailDisplayProps> = ({ 
  imageSrc, 
  loading, 
  error, 
  initialState, 
  aspectRatio,
  onEdit,
  isEditing,
  onUndo,
  onRedo,
  canUndo,
  canRedo,
}) => {
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [editPrompt, setEditPrompt] = useState('');
  
  const handleDownload = () => {
    if (!imageSrc) return;
    const link = document.createElement('a');
    link.href = imageSrc;
    link.download = 'youtube-thumbnail.png';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleEditSubmit = () => {
    if (editPrompt.trim()) {
      onEdit(editPrompt);
    }
  };

  if (loading) {
    return (
      <div className="text-center">
        <Spinner />
        <p className="mt-4 text-brand-text-secondary">AI is creating your thumbnail...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center text-red-400">
        <p className="font-semibold">Operation Failed</p>
        <p className="text-sm mt-2">{error}</p>
      </div>
    );
  }

  if (imageSrc) {
    const aspectRatioClass = getAspectRatioClass(aspectRatio);
    return (
      <>
        <div className="w-full flex flex-col items-center gap-4">
          <div className={`w-full ${aspectRatioClass} bg-black rounded-lg overflow-hidden shadow-2xl transition-all duration-300 ease-in-out`}>
              <img 
                src={imageSrc} 
                alt="Generated YouTube Thumbnail" 
                className="w-full h-full object-cover" 
               />
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={onUndo}
              disabled={!canUndo}
              className="inline-flex items-center justify-center p-2 border border-gray-600 rounded-lg shadow-sm text-brand-text bg-brand-surface hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-brand-surface focus:ring-brand-primary transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              aria-label="Undo"
            >
              <UndoIcon className="w-5 h-5" />
            </button>
            <button
              onClick={onRedo}
              disabled={!canRedo}
              className="inline-flex items-center justify-center p-2 border border-gray-600 rounded-lg shadow-sm text-brand-text bg-brand-surface hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-brand-surface focus:ring-brand-primary transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              aria-label="Redo"
            >
              <RedoIcon className="w-5 h-5" />
            </button>
            <button
              onClick={() => setIsPreviewOpen(true)}
              className="inline-flex items-center gap-2 py-2 px-4 border border-gray-600 rounded-lg shadow-sm text-sm font-medium text-brand-text bg-brand-surface hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-brand-surface focus:ring-brand-primary transition-all"
            >
              <EyeIcon className="w-5 h-5" />
              Preview
            </button>
            <button
              onClick={handleDownload}
              className="inline-flex items-center gap-2 py-2 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-brand-primary hover:bg-brand-primary-hover focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-brand-surface focus:ring-brand-primary transition-all"
            >
              <DownloadIcon className="w-5 h-5" />
              Download Thumbnail
            </button>
          </div>
           <div className="w-full mt-2 border-t border-gray-700 pt-4">
            <label htmlFor="edit-prompt" className="block text-sm font-medium text-brand-text-secondary mb-2">
              Refine with a Prompt
            </label>
            <div className="flex items-center gap-2">
              <input
                id="edit-prompt"
                type="text"
                value={editPrompt}
                onChange={(e) => setEditPrompt(e.target.value)}
                placeholder="e.g., Make the background more vibrant"
                className="flex-grow w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-brand-text focus:ring-2 focus:ring-brand-primary focus:border-brand-primary outline-none transition-all disabled:opacity-50"
                disabled={isEditing}
                onKeyDown={(e) => e.key === 'Enter' && handleEditSubmit()}
              />
              <button
                onClick={handleEditSubmit}
                disabled={isEditing || !editPrompt.trim()}
                className="inline-flex items-center gap-2 py-2 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-brand-surface focus:ring-indigo-500 disabled:bg-gray-500 disabled:cursor-not-allowed transition-all"
              >
                <PencilIcon className="w-5 h-5" />
                {isEditing ? 'Applying...' : 'Refine'}
              </button>
            </div>
          </div>
        </div>
        {isPreviewOpen && (
          <PreviewModal imageSrc={imageSrc} onClose={() => setIsPreviewOpen(false)} />
        )}
      </>
    );
  }

  if (initialState) {
    return (
      <div className="text-center text-brand-text-secondary">
        <PhotoIcon className="mx-auto h-16 w-16 text-gray-600" />
        <p className="mt-4">Your generated thumbnail will appear here.</p>
      </div>
    );
  }

  return null;
};

export default ThumbnailDisplay;
