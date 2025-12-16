export interface BlogPost {
  id: string;
  title: string;
  excerpt: string;
  content: string;
  author: string;
  date: string;
  readTime: string;
  imageUrl?: string;
  category: string;
}

export type ViewState = 'HOME' | 'CREATE' | 'READ';

export interface AIResponse {
  content: string;
  error?: string;
}