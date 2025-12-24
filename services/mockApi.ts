
import { User, Post, Comment, Message } from '../types';

const USERS_KEY = 'fb_users';
const POSTS_KEY = 'fb_posts';
const MESSAGES_KEY = 'fb_messages';
const AUTH_TOKEN_KEY = 'fb_auth_token';

// Simple simulated hash function
const simpleHash = (str: string) => {
  return btoa(str).split('').reverse().join('');
};

export const mockApi = {
  // --- AUTHENTICATION ---
  
  register: (userData: Partial<User> & { password?: string }) => {
    const users = mockApi.getUsers();
    if (users.find(u => u.email === userData.email)) throw new Error("Email already exists");
    
    const newUser: User = {
      id: Math.random().toString(36).substr(2, 9),
      username: userData.username || 'User',
      email: userData.email || '',
      avatar: userData.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${userData.username}`,
      bio: userData.bio || "Hello, I'm new here!",
      followers: [],
      following: [],
      savedPosts: [],
      joinedAt: new Date().toISOString(),
      // In a real app, we'd store a salted hash
      passwordHash: userData.password ? simpleHash(userData.password) : undefined
    };

    users.push(newUser);
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
    return mockApi.login(userData.email || '', userData.password || '');
  },

  login: (email: string, password?: string) => {
    const users = mockApi.getUsers();
    const user = users.find(u => u.email === email);
    
    if (!user) throw new Error("User not found");
    if (password && user.passwordHash !== simpleHash(password)) throw new Error("Invalid password");

    const token = btoa(`${user.id}:${Date.now()}`);
    localStorage.setItem(AUTH_TOKEN_KEY, token);
    return { user, token };
  },

  getCurrentUser: (): User | null => {
    const token = localStorage.getItem(AUTH_TOKEN_KEY);
    if (!token) return null;
    
    try {
      const decoded = atob(token);
      const userId = decoded.split(':')[0];
      const users = mockApi.getUsers();
      return users.find(u => u.id === userId) || null;
    } catch {
      return null;
    }
  },

  logout: () => {
    localStorage.removeItem(AUTH_TOKEN_KEY);
  },

  // --- DATA METHODS ---

  getUsers: (): User[] => {
    const data = localStorage.getItem(USERS_KEY);
    return data ? JSON.parse(data) : [];
  },

  getPosts: (): Post[] => {
    const data = localStorage.getItem(POSTS_KEY);
    return data ? JSON.parse(data) : [];
  },

  getMessages: (userId1: string, userId2: string): Message[] => {
    const data = localStorage.getItem(MESSAGES_KEY);
    const allMessages: Message[] = data ? JSON.parse(data) : [];
    return allMessages.filter(m => 
      (m.senderId === userId1 && m.receiverId === userId2) ||
      (m.senderId === userId2 && m.receiverId === userId1)
    ).sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
  },

  saveMessage: (message: Message) => {
    const data = localStorage.getItem(MESSAGES_KEY);
    const allMessages: Message[] = data ? JSON.parse(data) : [];
    allMessages.push(message);
    localStorage.setItem(MESSAGES_KEY, JSON.stringify(allMessages));
    return message;
  },

  saveUser: (user: User, requesterId: string) => {
    // AUTHORIZATION CHECK
    if (user.id !== requesterId) throw new Error("Unauthorized to edit this profile");
    
    const users = mockApi.getUsers();
    const index = users.findIndex(u => u.id === user.id);
    if (index > -1) users[index] = user;
    else users.push(user);
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  },

  savePost: (post: Post) => {
    const posts = mockApi.getPosts();
    const index = posts.findIndex(p => p.id === post.id);
    if (index > -1) {
      // Logic for editing existing post could go here
      posts[index] = post;
    } else {
      posts.unshift(post);
    }
    localStorage.setItem(POSTS_KEY, JSON.stringify(posts));
  },

  deletePost: (postId: string, requesterId: string) => {
    const posts = mockApi.getPosts();
    const post = posts.find(p => p.id === postId);
    
    // AUTHORIZATION CHECK
    if (!post || post.userId !== requesterId) throw new Error("Unauthorized delete request");
    
    const filtered = posts.filter(p => p.id !== postId);
    localStorage.setItem(POSTS_KEY, JSON.stringify(filtered));
  },

  toggleSavePost: (userId: string, postId: string) => {
    const users = mockApi.getUsers();
    const user = users.find(u => u.id === userId);
    if (!user) return;
    
    if (!user.savedPosts) user.savedPosts = [];
    
    if (user.savedPosts.includes(postId)) {
      user.savedPosts = user.savedPosts.filter(id => id !== postId);
    } else {
      user.savedPosts.push(postId);
    }
    
    const usersData = localStorage.getItem(USERS_KEY);
    const allUsers: User[] = usersData ? JSON.parse(usersData) : [];
    const uIdx = allUsers.findIndex(u => u.id === userId);
    if (uIdx > -1) {
      allUsers[uIdx] = user;
      localStorage.setItem(USERS_KEY, JSON.stringify(allUsers));
    }
    return user;
  },

  toggleFollow: (currentUserId: string, targetUserId: string) => {
    const users = mockApi.getUsers();
    const currentUser = users.find(u => u.id === currentUserId);
    const targetUser = users.find(u => u.id === targetUserId);

    if (!currentUser || !targetUser) return;

    const isFollowing = currentUser.following.includes(targetUserId);

    if (isFollowing) {
      currentUser.following = currentUser.following.filter(id => id !== targetUserId);
      targetUser.followers = targetUser.followers.filter(id => id !== currentUserId);
    } else {
      currentUser.following.push(targetUserId);
      targetUser.followers.push(currentUserId);
    }

    const uIdx1 = users.findIndex(u => u.id === currentUserId);
    const uIdx2 = users.findIndex(u => u.id === targetUserId);
    users[uIdx1] = currentUser;
    users[uIdx2] = targetUser;
    
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
    return currentUser;
  },

  toggleLike: (postId: string, userId: string) => {
    const posts = mockApi.getPosts();
    const post = posts.find(p => p.id === postId);
    if (!post) return;

    if (post.likes.includes(userId)) {
      post.likes = post.likes.filter(id => id !== userId);
    } else {
      post.likes.push(userId);
    }

    mockApi.savePost(post);
    return post;
  },

  addComment: (postId: string, comment: Comment) => {
    const posts = mockApi.getPosts();
    const post = posts.find(p => p.id === postId);
    if (!post) return;

    post.comments.push(comment);
    mockApi.savePost(post);
    return post;
  }
};
