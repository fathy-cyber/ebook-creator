
import React, { useState } from 'react';
import type { EbookConcept } from '../types';
import Button from './ui/Button';
import Card from './ui/Card';
import Input from './ui/Input';
import Textarea from './ui/Textarea';
import SparklesIcon from './icons/SparklesIcon';

interface Step1ConceptProps {
  onSubmit: (concept: EbookConcept) => void;
}

const Step1Concept: React.FC<Step1ConceptProps> = ({ onSubmit }) => {
  const [title, setTitle] = useState('');
  const [audience, setAudience] = useState('');
  const [tone, setTone] = useState('Informative and engaging');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (title && audience && tone) {
      onSubmit({ title, audience, tone });
    }
  };

  const isFormValid = title.trim() !== '' && audience.trim() !== '' && tone.trim() !== '';

  return (
    <Card>
      <div className="flex items-center mb-6">
        <SparklesIcon className="text-indigo-400 mr-3 h-8 w-8" />
        <h2 className="text-3xl font-bold text-slate-100">Define Your Ebook Concept</h2>
      </div>
      <p className="text-slate-400 mb-8">
        Start by telling the AI about your ebook. A clear concept helps generate better content.
      </p>
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label htmlFor="title" className="block text-sm font-medium text-slate-300 mb-2">
            Ebook Title
          </label>
          <Input
            id="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., The Ultimate Guide to React"
            required
          />
        </div>
        <div>
          <label htmlFor="audience" className="block text-sm font-medium text-slate-300 mb-2">
            Target Audience
          </label>
          <Input
            id="audience"
            value={audience}
            onChange={(e) => setAudience(e.target.value)}
            placeholder="e.g., Beginner frontend developers"
            required
          />
        </div>
        <div>
          <label htmlFor="tone" className="block text-sm font-medium text-slate-300 mb-2">
            Desired Tone
          </label>
          <Textarea
            id="tone"
            value={tone}
            onChange={(e) => setTone(e.target.value)}
            rows={3}
            required
          />
        </div>
        <div className="flex justify-end pt-4">
          <Button type="submit" disabled={!isFormValid}>
            Generate Outline
          </Button>
        </div>
      </form>
    </Card>
  );
};

export default Step1Concept;
