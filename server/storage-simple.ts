// Simple in-memory storage for production start
interface User {
  id: string;
  nombre: string;
  email: string;
  telefono?: string;
  rol: "cliente" | "barbero" | "duenno";
  profileImageUrl?: string;
  followersCount: number;
  followingCount: number;
}

interface Post {
  id: string;
  userId: string;
  content: string;
  imageUrls?: string[];
  likesCount: number;
  commentsCount: number;
  sharesCount: number;
  createdAt: Date;
  userName?: string;
  userRole?: string;
  businessName?: string;
  isLiked?: boolean;
}

interface Business {
  id: string;
  nombre: string;
  direccion: string;
  descripcion?: string;
  phone?: string;
  duennoId: string;
  logoUrl?: string;
}

export interface IStorage {
  // Users
  getAllUsers(): Promise<User[]>;
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: Partial<User>): Promise<User>;
  
  // Posts
  createPost(post: any): Promise<Post>;
  getPost(id: string): Promise<Post | undefined>;
  getFeedPosts(limit: number, userId?: string): Promise<Post[]>;
  getPostsByBarber(barberId: string, userId?: string): Promise<Post[]>;
  likePost(postId: string, userId: string): Promise<void>;
  unlikePost(postId: string, userId: string): Promise<void>;
  
  // Businesses
  createBusiness(business: any): Promise<Business>;
  getBusiness(id: string): Promise<Business | undefined>;
  getBusinessesByOwner(duennoId: string): Promise<Business[]>;
  updateBusiness(id: string, updates: any): Promise<Business>;
  
  // Services
  createService(service: any): Promise<any>;
  getServicesByBusiness(businessId: string): Promise<any[]>;
  
  // Search
  searchBusinessesAndBarbers(query: string, lat?: number, lng?: number, type?: string): Promise<any[]>;
}

export class MemStorage implements IStorage {
  private users: User[] = [];
  private posts: Post[] = [];
  private businesses: Business[] = [];
  private services: any[] = [];
  private likes: Set<string> = new Set(); // postId:userId

  async getAllUsers(): Promise<User[]> {
    return this.users;
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.find(u => u.id === id);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return this.users.find(u => u.email === email);
  }

  async createUser(userData: Partial<User>): Promise<User> {
    const newUser: User = {
      id: `user-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      nombre: userData.nombre || "",
      email: userData.email || "",
      telefono: userData.telefono,
      rol: userData.rol || "cliente",
      profileImageUrl: userData.profileImageUrl,
      followersCount: userData.followersCount || 0,
      followingCount: userData.followingCount || 0,
    };
    
    this.users.push(newUser);
    return newUser;
  }

  // Posts
  async createPost(postData: any): Promise<Post> {
    const user = await this.getUser(postData.userId);
    const newPost: Post = {
      id: `post-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      userId: postData.userId,
      content: postData.content,
      imageUrls: postData.imageUrls || [],
      likesCount: 0,
      commentsCount: 0,
      sharesCount: 0,
      createdAt: new Date(),
      userName: user?.nombre,
      userRole: user?.rol,
      businessName: user?.rol === "duenno" ? "Mi Negocio" : undefined,
      isLiked: false
    };
    
    this.posts.push(newPost);
    return newPost;
  }

  async getPost(id: string): Promise<Post | undefined> {
    return this.posts.find(p => p.id === id);
  }

  async getFeedPosts(limit: number, userId?: string): Promise<Post[]> {
    return this.posts
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .slice(0, limit)
      .map(post => ({
        ...post,
        isLiked: userId ? this.likes.has(`${post.id}:${userId}`) : false
      }));
  }

  async getPostsByBarber(barberId: string, userId?: string): Promise<Post[]> {
    return this.posts
      .filter(p => p.userId === barberId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .map(post => ({
        ...post,
        isLiked: userId ? this.likes.has(`${post.id}:${userId}`) : false
      }));
  }

  async likePost(postId: string, userId: string): Promise<void> {
    const key = `${postId}:${userId}`;
    if (this.likes.has(key)) {
      this.likes.delete(key);
      const post = this.posts.find(p => p.id === postId);
      if (post) post.likesCount = Math.max(0, post.likesCount - 1);
    } else {
      this.likes.add(key);
      const post = this.posts.find(p => p.id === postId);
      if (post) post.likesCount++;
    }
  }

  async unlikePost(postId: string, userId: string): Promise<void> {
    const key = `${postId}:${userId}`;
    this.likes.delete(key);
    const post = this.posts.find(p => p.id === postId);
    if (post) post.likesCount = Math.max(0, post.likesCount - 1);
  }

  // Businesses
  async createBusiness(businessData: any): Promise<Business> {
    const newBusiness: Business = {
      id: `business-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      nombre: businessData.nombre,
      direccion: businessData.direccion,
      descripcion: businessData.descripcion,
      phone: businessData.phone,
      duennoId: businessData.duennoId,
      logoUrl: businessData.logoUrl
    };
    
    this.businesses.push(newBusiness);
    return newBusiness;
  }

  async getBusiness(id: string): Promise<Business | undefined> {
    return this.businesses.find(b => b.id === id);
  }

  async getBusinessesByOwner(duennoId: string): Promise<Business[]> {
    return this.businesses.filter(b => b.duennoId === duennoId);
  }

  async updateBusiness(id: string, updates: any): Promise<Business> {
    const business = this.businesses.find(b => b.id === id);
    if (!business) throw new Error("Business not found");
    
    Object.assign(business, updates);
    return business;
  }

  // Services
  async createService(serviceData: any): Promise<any> {
    const newService = {
      id: `service-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      businessId: serviceData.businessId,
      nombre: serviceData.nombre,
      descripcion: serviceData.descripcion,
      precio: serviceData.precio,
      duracionMin: serviceData.duracionMin,
      isActive: serviceData.isActive !== false
    };
    
    this.services.push(newService);
    return newService;
  }

  async getServicesByBusiness(businessId: string): Promise<any[]> {
    return this.services.filter(s => s.businessId === businessId);
  }

  // Search
  async searchBusinessesAndBarbers(query: string, lat?: number, lng?: number, type?: string): Promise<any[]> {
    const results: any[] = [];
    
    // Search businesses
    if (!type || type === 'all' || type === 'businesses') {
      const businessResults = this.businesses
        .filter(b => b.nombre.toLowerCase().includes(query.toLowerCase()))
        .map(b => ({ ...b, type: 'business' }));
      results.push(...businessResults);
    }
    
    // Search barbers
    if (!type || type === 'all' || type === 'barbers') {
      const barberResults = this.users
        .filter(u => u.rol === 'barbero' && u.nombre.toLowerCase().includes(query.toLowerCase()))
        .map(u => ({ ...u, type: 'barber' }));
      results.push(...barberResults);
    }
    
    return results;
  }
}

export const storage = new MemStorage();