
import React, { useState, useCallback } from 'react';
import Header from './components/Header';
import ThumbnailForm from './components/ThumbnailForm';
import ThumbnailDisplay from './components/ThumbnailDisplay';
import { generateThumbnail, editThumbnail } from './services/geminiService';
import { toBase64 } from './utils/fileUtils';

const App: React.FC = () => {
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState<number>(-1);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  
  // Customization State
  const [aspectRatio, setAspectRatio] = useState<string>('16:9');
  const [titlePosition, setTitlePosition] = useState<string>('Bottom');
  const [headshotPosition, setHeadshotPosition] = useState<string>('Right');
  const [originalHeadshot, setOriginalHeadshot] = useState<{base64: string; mimeType: string} | null>(null);

  const generatedImage = history[historyIndex] ?? null;

  const handleGenerate = useCallback(async (title: string, file: File, explanation: string) => {
    setIsLoading(true);
    setError(null);
    setHistory([]);
    setHistoryIndex(-1);
    setOriginalHeadshot(null);

    try {
      const headshotBase64 = await toBase64(file);
      const headshotMimeType = file.type;
      
      setOriginalHeadshot({ base64: headshotBase64, mimeType: headshotMimeType });

      const getDimensions = (ratio: string): string => {
        switch (ratio) {
          case '16:9':
            return '1920x1080 pixels';
          case '1:1':
            return '1080x1080 pixels';
          case '9:16':
            return '1080x1920 pixels';
          default:
            return '1920x1080 pixels';
        }
      };

      const dimensions = getDimensions(aspectRatio);
      
      let prompt = `Create a visually stunning and click-worthy YouTube thumbnail for a video titled "${title}".
      - Main Subject: Use the provided image of the person as the main subject. Position this person on the "${headshotPosition}" side of the thumbnail, ensuring they are prominently featured and look engaging.
      - Text: Overlay the video title "${title}". The text must be large, easily readable, and visually appealing.
      - Text Placement: Position the title text at the "${titlePosition}" of the thumbnail.
      - Background: The background should be dynamic and relevant to the video title.
      - Composition: The overall style should be energetic, professional, and designed to maximize viewer engagement and clicks.
      - Aspect Ratio: The final image must have a ${aspectRatio} aspect ratio.
      - Output Dimensions: The final image must be exactly ${dimensions}.`;
      
      if (explanation.trim()) {
        prompt += `\n- Additional Creative Direction: ${explanation.trim()}`;
      }

      const imageB64 = await generateThumbnail(prompt, headshotBase64, headshotMimeType);
      
      if (imageB64) {
        const newImage = `data:image/png;base64,${imageB64}`;
        setHistory([newImage]);
        setHistoryIndex(0);
      } else {
        throw new Error("The AI did not return an image. Please try a different prompt or image.");
      }
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : "An unknown error occurred.");
    } finally {
      setIsLoading(false);
    }
  }, [aspectRatio, titlePosition, headshotPosition]);

  const handleEdit = useCallback(async (editPrompt: string) => {
    if (!generatedImage || !originalHeadshot) return;

    setIsEditing(true);
    setError(null);

    try {
      const currentImageBase64 = generatedImage.split(',')[1];
      const currentImageMimeType = generatedImage.match(/:(.*?);/)?.[1] || 'image/png';
      
      const fullEditPrompt = `You are editing a YouTube thumbnail. You are given two images: the current thumbnail and the original high-quality headshot.
      Your task is to apply this edit instruction: "${editPrompt}".
      IMPORTANT: When creating the new image, you MUST use the original high-quality headshot to represent the person to avoid any quality loss of the face and body.
      Integrate the high-quality headshot seamlessly into the edited thumbnail.
      Preserve the overall style and aspect ratio of the current thumbnail.
      Output only the final, edited image.`;

      const imageB64 = await editThumbnail(
        fullEditPrompt, 
        currentImageBase64, 
        currentImageMimeType,
        originalHeadshot.base64,
        originalHeadshot.mimeType
      );
      
      if (imageB64) {
        const newImage = `data:image/png;base64,${imageB64}`;
        const newHistory = history.slice(0, historyIndex + 1);
        newHistory.push(newImage);
        setHistory(newHistory);
        setHistoryIndex(newHistory.length - 1);
      } else {
        throw new Error("The AI did not return an edited image. Please try a different prompt.");
      }
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : "An unknown error occurred during editing.");
    } finally {
      setIsEditing(false);
    }
  }, [generatedImage, originalHeadshot, history, historyIndex]);

  const handleUndo = useCallback(() => {
    if (historyIndex > 0) {
      setHistoryIndex(historyIndex - 1);
    }
  }, [historyIndex]);

  const handleRedo = useCallback(() => {
    if (historyIndex < history.length - 1) {
      setHistoryIndex(historyIndex + 1);
    }
  }, [historyIndex, history.length]);

  const canUndo = historyIndex > 0;
  const canRedo = historyIndex < history.length - 1;


  return (
    <div className="min-h-screen bg-brand-bg text-brand-text font-sans flex flex-col items-center p-4 sm:p-6 lg:p-8">
      <div className="w-full max-w-5xl mx-auto">
        <Header />
        <main className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-brand-surface p-6 rounded-2xl shadow-lg">
            <ThumbnailForm 
              onSubmit={handleGenerate} 
              loading={isLoading}
              aspectRatio={aspectRatio}
              onAspectRatioChange={setAspectRatio}
              titlePosition={titlePosition}
              onTitlePositionChange={setTitlePosition}
              headshotPosition={headshotPosition}
              onHeadshotPositionChange={setHeadshotPosition}
            />
          </div>
          <div className="bg-brand-surface p-6 rounded-2xl shadow-lg flex items-center justify-center min-h-[360px]">
            <ThumbnailDisplay 
              imageSrc={generatedImage} 
              loading={isLoading} 
              error={error} 
              initialState={!generatedImage && !isLoading && !error}
              aspectRatio={aspectRatio}
              onEdit={handleEdit}
              isEditing={isEditing}
              onUndo={handleUndo}
              onRedo={handleRedo}
              canUndo={canUndo}
              canRedo={canRedo}
            />
          </div>
        </main>
      </div>
       <footer className="w-full max-w-5xl mx-auto text-center py-6 mt-8 text-brand-text-secondary text-sm">
          <p>Powered by Google Gemini. Designed for creativity.</p>
        </footer>
    </div>
  );
};

export default App;
