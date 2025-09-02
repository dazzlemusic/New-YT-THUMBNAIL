
import React from 'react';
import { SparklesIcon } from './icons/SparklesIcon';

const Header: React.FC = () => {
  return (
    <header className="text-center">
      <div className="flex items-center justify-center gap-3">
        <SparklesIcon className="w-10 h-10 text-brand-primary" />
        <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-white">
          AI Thumbnail Generator
        </h1>
      </div>
      <p className="mt-4 max-w-2xl mx-auto text-lg text-brand-text-secondary">
        Craft the perfect YouTube thumbnail in seconds. Just provide a title and your headshot, and let our AI do the rest.
      </p>
    </header>
  );
};

export default Header;
