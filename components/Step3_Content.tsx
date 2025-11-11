
import React, { useState, useCallback } from 'react';
import type { EbookConcept, Chapter } from '../types';
import { generateChapterContent } from '../services/geminiService';
import Button from './ui/Button';
import Card from './ui/Card';
import Loader from './ui/Loader';
import FeatherIcon from './icons/FeatherIcon';

interface Step3ContentProps {
  concept: EbookConcept;
  chapters: Chapter[];
  onContentGenerated: (chapters: Chapter[]) => void;
}

const Step3Content: React.FC<Step3ContentProps> = ({ concept, chapters, onContentGenerated }) => {
  const [localChapters, setLocalChapters] = useState<Chapter[]>(chapters);

  const handleGenerateChapter = useCallback(async (chapterIndex: number) => {
    setLocalChapters(prev => prev.map((ch, i) => i === chapterIndex ? { ...ch, status: 'generating' } : ch));

    try {
      const content = await generateChapterContent(concept, localChapters[chapterIndex].title);
      setLocalChapters(prev => prev.map((ch, i) => i === chapterIndex ? { ...ch, content, status: 'completed' } : ch));
    } catch (error) {
      console.error(error);
      setLocalChapters(prev => prev.map((ch, i) => i === chapterIndex ? { ...ch, status: 'error' } : ch));
    }
  }, [concept, localChapters]);

  const handleGenerateAll = async () => {
    for (let i = 0; i < localChapters.length; i++) {
        if (localChapters[i].status === 'pending' || localChapters[i].status === 'error') {
            await handleGenerateChapter(i);
        }
    }
  };

  const allChaptersDone = localChapters.every(ch => ch.status === 'completed');

  return (
    <Card>
      <div className="flex items-center mb-6">
        <FeatherIcon className="text-indigo-400 mr-3 h-8 w-8" />
        <h2 className="text-3xl font-bold text-slate-100">Generate Chapter Content</h2>
      </div>
      <p className="text-slate-400 mb-6">
        Generate content for each chapter one by one, or generate all at once.
      </p>
      <div className="flex justify-end mb-6">
        <Button onClick={handleGenerateAll} disabled={localChapters.every(ch => ch.status === 'generating' || ch.status === 'completed')}>
            Generate All Chapters
        </Button>
      </div>
      <div className="space-y-4">
        {localChapters.map((chapter, index) => (
          <div key={index} className="bg-slate-800/50 p-4 rounded-lg border border-slate-700">
            <div className="flex justify-between items-center">
              <h3 className="font-semibold text-slate-200">{index + 1}. {chapter.title}</h3>
              {chapter.status === 'pending' && <Button size="sm" onClick={() => handleGenerateChapter(index)}>Generate</Button>}
              {chapter.status === 'generating' && <div className="flex items-center text-sky-400"><Loader size="sm" /><span className="ml-2 text-sm">Generating...</span></div>}
              {chapter.status === 'completed' && <span className="text-sm font-medium text-green-400">Completed</span>}
              {chapter.status === 'error' && <Button size="sm" variant="danger" onClick={() => handleGenerateChapter(index)}>Retry</Button>}
            </div>
             {chapter.content && (
              <div className="mt-4 p-4 bg-slate-900 rounded prose prose-invert prose-sm max-w-none text-slate-300">
                <p>{chapter.content.substring(0, 150)}...</p>
              </div>
            )}
          </div>
        ))}
      </div>
      <div className="flex justify-end mt-8">
        <Button onClick={() => onContentGenerated(localChapters)} disabled={!allChaptersDone}>
          Review Ebook
        </Button>
      </div>
    </Card>
  );
};

export default Step3Content;
