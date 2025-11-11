import React, { useState, useEffect, useRef } from 'react';
import type { EbookConcept, Chapter } from '../types';
import Button from './ui/Button';
import Card from './ui/Card';
import DownloadIcon from './icons/DownloadIcon';
import ChevronLeftIcon from './icons/ChevronLeftIcon';
import ChevronRightIcon from './icons/ChevronRightIcon';
import BoldIcon from './icons/BoldIcon';
import ItalicIcon from './icons/ItalicIcon';
import UnderlineIcon from './icons/UnderlineIcon';
import AlignLeftIcon from './icons/AlignLeftIcon';
import AlignCenterIcon from './icons/AlignCenterIcon';
import AlignRightIcon from './icons/AlignRightIcon';
import ImageIcon from './icons/ImageIcon';
import SquareIcon from './icons/SquareIcon';

// Declare global libraries loaded from CDN
declare var marked: { parse(markdown: string): string; };
declare var jspdf: { jsPDF: any; };
declare var html2canvas: any;

interface Step4ReviewProps {
  concept: EbookConcept;
  chapters: Chapter[];
  onReset: () => void;
}

const ToolbarButton: React.FC<{onClick: () => void; children: React.ReactNode, title: string}> = ({ onClick, children, title }) => (
    <button type="button" onClick={onClick} title={title} className="p-2 rounded-md hover:bg-slate-600 text-slate-300 hover:text-white transition-colors">
        {children}
    </button>
);

const Step4Review: React.FC<Step4ReviewProps> = ({ concept, chapters, onReset }) => {
    const [currentChapterIndex, setCurrentChapterIndex] = useState(0);
    const [chaptersContent, setChaptersContent] = useState<string[]>([]);
    const [isDownloading, setIsDownloading] = useState(false);
    const editorRef = useRef<HTMLDivElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    
    useEffect(() => {
        // Initialize editor content by converting markdown to HTML
        const initialContent = chapters.map(ch => marked.parse(ch.content || ''));
        setChaptersContent(initialContent);
    }, [chapters]);

    const handleContentChange = (e: React.FormEvent<HTMLDivElement>) => {
        const newContent = e.currentTarget.innerHTML;
        setChaptersContent(prev => {
            const updated = [...prev];
            updated[currentChapterIndex] = newContent;
            return updated;
        });
    };
    
    const applyFormat = (command: string, value: string | null = null) => {
        document.execCommand(command, false, value);
        editorRef.current?.focus();
    };

    const handleImageInsert = () => {
        fileInputRef.current?.click();
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (event) => {
                applyFormat('insertImage', event.target?.result as string);
            };
            reader.readAsDataURL(file);
        }
    };
    
    const insertShape = () => {
      const shapeHtml = `<div contenteditable="false" style="width: 100px; height: 50px; background-color: #3b82f6; border: 1px solid #60a5fa; display: inline-block; user-select: none;"></div>&nbsp;`;
      applyFormat('insertHTML', shapeHtml);
    }

    const downloadPdf = async () => {
        setIsDownloading(true);
        const { jsPDF } = jspdf;
        const doc = new jsPDF({ orientation: 'p', unit: 'pt', format: 'a4' });

        const tempContainer = document.createElement('div');
        tempContainer.className = 'prose';
        tempContainer.style.position = 'absolute';
        tempContainer.style.left = '-9999px';
        tempContainer.style.width = '595pt'; // A4 width
        tempContainer.style.padding = '40pt';

        document.body.appendChild(tempContainer);

        let fullHtml = `<style> h1,h2,h3 { font-family: 'Times New Roman', serif; } p,li,span {font-family: 'Georgia', serif;} body {font-family: 'Georgia', serif;}</style>`;
        fullHtml += `<h1>${concept.title}</h1>`;
        chaptersContent.forEach((content, index) => {
            fullHtml += `<h2 style="page-break-before: always;">Chapter ${index + 1}: ${chapters[index].title}</h2>`;
            fullHtml += `<div>${content}</div>`;
        });
        
        tempContainer.innerHTML = fullHtml;

        await doc.html(tempContainer, {
            callback: function (doc: any) {
                doc.save(`${concept.title.toLowerCase().replace(/\s+/g, '-')}.pdf`);
                document.body.removeChild(tempContainer);
                setIsDownloading(false);
            },
            x: 0,
            y: 0,
            html2canvas: { scale: 0.70 }, // Adjust scale to fit content
        });
    };

    const currentContent = chaptersContent[currentChapterIndex] || '';

  return (
    <Card>
      <div className="flex items-center mb-6">
        <DownloadIcon className="text-indigo-400 mr-3 h-8 w-8" />
        <h2 className="text-3xl font-bold text-slate-100">Design & Export Your Ebook</h2>
      </div>
      <p className="text-slate-400 mb-4">
        Use the tools below to style your chapter content. Your masterpiece is almost ready!
      </p>

      {/* Toolbar */}
      <div className="bg-slate-800 border border-slate-700 rounded-t-lg p-2 flex flex-wrap items-center gap-2">
        <select onChange={(e) => applyFormat('fontName', e.target.value)} className="bg-slate-700 text-slate-200 text-sm rounded-md p-2 border-slate-600 focus:ring-indigo-500 focus:border-indigo-500">
            <option>Arial</option><option>Verdana</option><option>Georgia</option><option>Times New Roman</option><option>Courier New</option>
        </select>
        <select onChange={(e) => applyFormat('fontSize', e.target.value)} className="bg-slate-700 text-slate-200 text-sm rounded-md p-2 border-slate-600 focus:ring-indigo-500 focus:border-indigo-500">
            <option value="3">Normal</option><option value="5">Large</option><option value="6">Heading</option><option value="2">Small</option>
        </select>
        <div className="w-px h-6 bg-slate-600"></div>
        <ToolbarButton onClick={() => applyFormat('bold')} title="Bold"><BoldIcon className="h-5 w-5"/></ToolbarButton>
        <ToolbarButton onClick={() => applyFormat('italic')} title="Italic"><ItalicIcon className="h-5 w-5"/></ToolbarButton>
        <ToolbarButton onClick={() => applyFormat('underline')} title="Underline"><UnderlineIcon className="h-5 w-5"/></ToolbarButton>
        <div className="w-px h-6 bg-slate-600"></div>
        <ToolbarButton onClick={() => applyFormat('justifyLeft')} title="Align Left"><AlignLeftIcon className="h-5 w-5"/></ToolbarButton>
        <ToolbarButton onClick={() => applyFormat('justifyCenter')} title="Align Center"><AlignCenterIcon className="h-5 w-5"/></ToolbarButton>
        <ToolbarButton onClick={() => applyFormat('justifyRight')} title="Align Right"><AlignRightIcon className="h-5 w-5"/></ToolbarButton>
        <div className="w-px h-6 bg-slate-600"></div>
        <ToolbarButton onClick={handleImageInsert} title="Insert Image"><ImageIcon className="h-5 w-5"/></ToolbarButton>
        <ToolbarButton onClick={insertShape} title="Insert Shape"><SquareIcon className="h-5 w-5"/></ToolbarButton>
        <input type="file" accept="image/*" ref={fileInputRef} onChange={handleFileChange} style={{ display: 'none' }} />
      </div>

      {/* Editor Canvas */}
      <div
        ref={editorRef}
        key={currentChapterIndex}
        contentEditable
        onInput={handleContentChange}
        dangerouslySetInnerHTML={{ __html: currentContent }}
        className="bg-white text-slate-900 p-6 h-96 overflow-y-auto focus:outline-none border-x border-b border-slate-700 rounded-b-lg prose max-w-none"
      />
      
      {/* Navigation */}
      <div className="flex justify-between items-center mt-4">
        <Button size="sm" variant="secondary" onClick={() => setCurrentChapterIndex(p => p - 1)} disabled={currentChapterIndex === 0}>
            <ChevronLeftIcon className="mr-2 h-4 w-4"/> Previous
        </Button>
        <span className="text-slate-400 text-sm font-medium">Chapter {currentChapterIndex + 1} of {chapters.length}: {chapters[currentChapterIndex].title}</span>
        <Button size="sm" variant="secondary" onClick={() => setCurrentChapterIndex(p => p + 1)} disabled={currentChapterIndex === chapters.length - 1}>
            Next <ChevronRightIcon className="ml-2 h-4 w-4"/>
        </Button>
      </div>

      {/* Actions */}
      <div className="flex justify-between items-center mt-8 pt-6 border-t border-slate-700">
         <Button onClick={onReset} variant="secondary">
          Create Another Ebook
        </Button>
        <Button onClick={downloadPdf} disabled={isDownloading}>
          {isDownloading ? 'Generating PDF...' : <><DownloadIcon className="mr-2 h-5 w-5" /> Download as PDF</>}
        </Button>
      </div>
    </Card>
  );
};

export default Step4Review;