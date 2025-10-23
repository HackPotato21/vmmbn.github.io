export interface Message {
  author: 'user' | 'ai';
  text: string;
  timestamp?: Date;
}

export interface Source {
  uri: string;
  title: string;
}