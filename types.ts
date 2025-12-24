
export interface User {
  id: string;
  username: string;
  email: string;
  avatar: string;
  bio: string;
  followers: string[]; 
  following: string[]; 
  savedPosts: string[]; // IDs of posts saved
  joinedAt: string;
  passwordHash?: string; // Simulated auth
}

export interface Comment {
  id: string;
  userId: string;
  username: string;
  content: string;
  timestamp: string;
}

export interface Message {
  id: string;
  senderId: string;
  receiverId: string;
  text: string;
  timestamp: string;
  isAi?: boolean;
}

export interface Post {
  id: string;
  userId: string;
  username: string;
  userAvatar: string;
  content: string;
  timestamp: string;
  likes: string[]; 
  comments: Comment[];
  image?: string;
  video?: string; // Support for Veo video clips
  isAiGenerated?: boolean;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
}
