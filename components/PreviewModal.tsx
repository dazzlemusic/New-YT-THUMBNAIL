import React, { useEffect } from 'react';
import { XMarkIcon } from './icons/XMarkIcon';

interface PreviewModalProps {
  imageSrc: string;
  onClose: () => void;
}

export const PreviewModal: React.FC<PreviewModalProps> = ({ imageSrc, onClose }) => {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4 animate-fade-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Thumbnail Preview"
    >
      <div
        className="relative max-w-4xl max-h-[90vh] bg-brand-surface rounded-lg shadow-2xl p-2"
        onClick={(e) => e.stopPropagation()} // Prevent closing when clicking on the image container
      >
        <button
          onClick={onClose}
          className="absolute -top-3 -right-3 z-10 p-1.5 bg-gray-200 hover:bg-gray-300 rounded-full text-gray-800 transition-colors"
          aria-label="Close preview"
        >
          <XMarkIcon className="w-6 h-6" />
        </button>
        <img
          src={imageSrc}
          alt="Thumbnail preview"
          className="w-full h-full object-contain max-h-[calc(90vh-1rem)] rounded-md"
        />
      </div>
      <style>{`
        @keyframes fade-in {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        .animate-fade-in {
          animation: fade-in 0.2s ease-out;
        }
      `}</style>
    </div>
  );
};