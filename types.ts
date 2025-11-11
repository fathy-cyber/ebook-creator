
export interface EbookConcept {
  title: string;
  audience: string;
  tone: string;
}

export interface Chapter {
  title: string;
  content: string | null;
  status: 'pending' | 'generating' | 'completed' | 'error';
}
