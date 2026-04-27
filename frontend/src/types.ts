export interface TCCProject {
  title: string;
  theme: string;
  area: string;
  objectives: string[];
  outline: OutlineSection[];
}

export interface OutlineSection {
  title: string;
  description: string;
  status: 'pending' | 'in-progress' | 'completed';
}

export interface BrainstormResult {
  topic: string;
  justification: string;
  problem: string;
}

export enum AppTab {
  Home       = 'home',
  Dashboard  = 'dashboard',
  Community  = 'community',
  AILab      = 'ailab',
  Profile    = 'profile',
  Brainstorm = 'brainstorm',
  Outline    = 'outline',
  Writing    = 'writing',
  Citations  = 'citations',
  Notes      = 'notes',
}

export interface User {
  id: number;
  name: string;
  email: string;
  avatar: string;
  institution: string;
  role: string;
  course?: string;
  studyArea?: string;
}

export interface FeedItem {
  id: string;
  title: string;
  author: string;
  avatar: string;
  image?: string;
  area: string;
  views: string;
  description: string;
  color: string;
  tags: string[];
}

export interface Comment {
  id: string;
  author: string;
  avatar: string;
  content: string;
  timestamp: string;
  likes: number;
  likedByMe?: boolean;
  replies?: Reply[];
  showReplyInput?: boolean;
}

export interface Reply {
  id: string;
  author: string;
  avatar: string;
  content: string;
  timestamp: string;
}
