
import React, { useState, useEffect } from 'react';
import type { EbookConcept } from '../types';
import { generateOutline } from '../services/geminiService';
import Button from './ui/Button';
import Card from './ui/Card';
import Loader from './ui/Loader';
import ListIcon from './icons/ListIcon';

interface Step2OutlineProps {
  concept: EbookConcept;
  onOutlineGenerated: (outline: string[]) => void;
}

const Step2Outline: React.FC<Step2OutlineProps> = ({ concept, onOutlineGenerated }) => {
  const [outline, setOutline] = useState<string[] | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchOutline = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const generatedOutline = await generateOutline(concept);
        setOutline(generatedOutline);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An unknown error occurred.');
      } finally {
        setIsLoading(false);
      }
    };
    fetchOutline();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [concept]);

  const handleProceed = () => {
    if (outline) {
      onOutlineGenerated(outline);
    }
  };

  return (
    <Card>
      <div className="flex items-center mb-6">
        <ListIcon className="text-indigo-400 mr-3 h-8 w-8" />
        <h2 className="text-3xl font-bold text-slate-100">Generated Outline</h2>
      </div>
      {isLoading && (
        <div className="flex flex-col items-center justify-center h-64">
          <Loader />
          <p className="text-slate-400 mt-4">AI is crafting your chapter outline...</p>
        </div>
      )}
      {error && (
        <div className="bg-red-900/50 border border-red-700 text-red-300 p-4 rounded-lg">
          <p className="font-bold">Error Generating Outline</p>
          <p>{error}</p>
        </div>
      )}
      {outline && (
        <div>
          <p className="text-slate-400 mb-6">
            Here's the chapter outline generated for your ebook. Review it and proceed to generate the content.
          </p>
          <ul className="space-y-3 bg-slate-800/50 p-4 rounded-lg border border-slate-700">
            {outline.map((title, index) => (
              <li key={index} className="flex items-center">
                <span className="text-sky-400 font-mono text-sm mr-4">{index + 1}.</span>
                <span className="text-slate-300">{title}</span>
              </li>
            ))}
          </ul>
          <div className="flex justify-end mt-8">
            <Button onClick={handleProceed}>
              Write Chapters
            </Button>
          </div>
        </div>
      )}
    </Card>
  );
};

export default Step2Outline;
