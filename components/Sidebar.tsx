import React from 'react';
import BookOpenIcon from './icons/BookOpenIcon';
import ListIcon from './icons/ListIcon';
import FeatherIcon from './icons/FeatherIcon';
import DownloadIcon from './icons/DownloadIcon';

interface SidebarProps {
  currentStep: number;
}

const Sidebar: React.FC<SidebarProps> = ({ currentStep }) => {
  const steps = [
    { number: 1, title: 'Concept', icon: <BookOpenIcon /> },
    { number: 2, title: 'Outline', icon: <ListIcon /> },
    { number: 3, title: 'Content', icon: <FeatherIcon /> },
    { number: 4, title: 'Design & Export', icon: <DownloadIcon /> },
  ];

  const getStepClass = (stepNumber: number) => {
    if (stepNumber < currentStep) {
      return 'border-indigo-500 text-indigo-400'; // Completed
    }
    if (stepNumber === currentStep) {
      return 'border-sky-500 text-sky-400 bg-slate-800'; // Active
    }
    return 'border-slate-700 text-slate-500'; // Pending
  };
  
  const getIconClass = (stepNumber: number) => {
     if (stepNumber < currentStep) {
      return 'text-indigo-500'; // Completed
    }
    if (stepNumber === currentStep) {
      return 'text-sky-500'; // Active
    }
    return 'text-slate-600'; // Pending
  }

  return (
    <aside className="w-64 bg-slate-900/70 backdrop-blur-sm border-r border-slate-800 p-6 hidden md:block">
      <h1 className="text-2xl font-bold text-slate-200 mb-12">AI Ebook Creator</h1>
      <nav>
        <ul>
          {steps.map((step) => (
            <li key={step.number} className="mb-4">
              <div
                className={`flex items-center p-3 rounded-lg border-l-4 transition-all duration-300 ${getStepClass(step.number)}`}
              >
                <div className={`mr-4 ${getIconClass(step.number)}`}>
                    {step.icon}
                </div>
                <span className="font-medium">{step.title}</span>
              </div>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  );
};

export default Sidebar;