export interface FileData {
  name: string;
  url: string;
  extension: string;
}

export enum ViewerMode {
  ORBIT = 'ORBIT',
  FPS = 'FPS'
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  image?: string;
  timestamp: number;
}
