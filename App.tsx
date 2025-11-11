
import React, { useState } from 'react';
import type { EbookConcept, Chapter } from './types';
import Sidebar from './components/Sidebar';
import Step1Concept from './components/Step1_Concept';
import Step2Outline from './components/Step2_Outline';
import Step3Content from './components/Step3_Content';
import Step4Review from './components/Step4_Review';

const App: React.FC = () => {
  const [currentStep, setCurrentStep] = useState(1);
  const [ebookConcept, setEbookConcept] = useState<EbookConcept | null>(null);
  const [chapters, setChapters] = useState<Chapter[]>([]);

  const handleConceptSubmit = (concept: EbookConcept) => {
    setEbookConcept(concept);
    setCurrentStep(2);
  };

  const handleOutlineGenerated = (outline: string[]) => {
    setChapters(outline.map(title => ({ title, content: null, status: 'pending' })));
    setCurrentStep(3);
  };
  
  const handleContentGenerated = (updatedChapters: Chapter[]) => {
    setChapters(updatedChapters);
    if(updatedChapters.every(ch => ch.status === 'completed')) {
        setCurrentStep(4);
    }
  };

  const handleReset = () => {
    setCurrentStep(1);
    setEbookConcept(null);
    setChapters([]);
  };

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return <Step1Concept onSubmit={handleConceptSubmit} />;
      case 2:
        if (!ebookConcept) return null;
        return <Step2Outline concept={ebookConcept} onOutlineGenerated={handleOutlineGenerated} />;
      case 3:
        if (!ebookConcept || chapters.length === 0) return null;
        return <Step3Content concept={ebookConcept} chapters={chapters} onContentGenerated={handleContentGenerated} />;
      case 4:
        if (!ebookConcept || chapters.length === 0) return null;
        return <Step4Review concept={ebookConcept} chapters={chapters} onReset={handleReset} />;
      default:
        return <Step1Concept onSubmit={handleConceptSubmit} />;
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-900 text-slate-100 font-sans">
      <Sidebar currentStep={currentStep} />
      <main className="flex-1 p-4 sm:p-8 md:p-12 overflow-y-auto">
        <div className="max-w-4xl mx-auto">
          {renderStep()}
        </div>
      </main>
    </div>
  );
};

export default App;
