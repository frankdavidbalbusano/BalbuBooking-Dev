import bcrypt from "bcryptjs";

// Simple in-memory storage for production start
interface User {
  id: string;
  nombre: string;
  email: string;
  passwordHash: string;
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
  direccion?: string; // Opcional para servicios a domicilio
  descripcion?: string;
  phone?: string;
  duennoId: string;
  logoUrl?: string;
  imagen?: string; // Business image
  tipoServicio: "fisico" | "domicilio";
  ofreceServicioDomicilio?: boolean; // Whether offers home services
  latitude?: number;
  longitude?: number;
  radioCobertura?: number; // km para servicios a domicilio
}

interface Comment {
  id: string;
  postId: string;
  userId: string;
  userName: string;
  content: string;
  createdAt: Date;
}

interface Follow {
  followerId: string;
  followingId: string;
  createdAt: Date;
}

interface BlockedUser {
  blockerId: string;
  blockedId: string;
  createdAt: Date;
}

interface Notification {
  id: string;
  userId: string;
  type: 'like' | 'comment' | 'follow' | 'appointment' | 'system';
  title: string;
  message: string;
  isRead: boolean;
  createdAt: Date;
  relatedId?: string;
  fromUserId?: string;
}

export interface IStorage {
  // Users
  getAllUsers(): Promise<User[]>;
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: Partial<User>): Promise<User>;
  updateUser(id: string, updates: Partial<User>): Promise<User>;
  authenticateUser(email: string, password: string): Promise<User | null>;
  changePassword(userId: string, currentPassword: string, newPassword: string): Promise<boolean>;
  
  // Posts
  createPost(post: any): Promise<Post>;
  getPost(id: string): Promise<Post | undefined>;
  getFeedPosts(limit: number, userId?: string): Promise<Post[]>;
  getPostsByBarber(barberId: string, userId?: string): Promise<Post[]>;
  updatePost(id: string, updates: any): Promise<Post>;
  deletePost(id: string): Promise<void>;
  toggleLike(postId: string, userId: string): Promise<{isLiked: boolean}>;
  
  // Comments
  addComment(postId: string, userId: string, content: string): Promise<Comment>;
  getCommentsByPost(postId: string): Promise<Comment[]>;
  deleteComment(commentId: string): Promise<void>;
  
  // Follow system
  followUser(followerId: string, followingId: string): Promise<void>;
  unfollowUser(followerId: string, followingId: string): Promise<void>;
  isFollowing(followerId: string, followingId: string): Promise<boolean>;
  getFollowers(userId: string): Promise<User[]>;
  getFollowing(userId: string): Promise<User[]>;
  
  // Block system
  blockUser(blockerId: string, blockedId: string): Promise<void>;
  unblockUser(blockerId: string, blockedId: string): Promise<void>;
  isBlocked(blockerId: string, blockedId: string): Promise<boolean>;
  getBlockedUsers(userId: string): Promise<User[]>;
  
  // Businesses
  createBusiness(business: any): Promise<Business>;
  getBusiness(id: string): Promise<Business | undefined>;
  getBusinessesByOwner(duennoId: string): Promise<Business[]>;
  updateBusiness(id: string, updates: any): Promise<Business>;
  getAllBusinesses(lat?: number, lng?: number, tipoServicio?: 'fisico' | 'domicilio'): Promise<any[]>;
  
  // Services
  createService(service: any): Promise<any>;
  getServicesByBusiness(businessId: string): Promise<any[]>;
  updateService(id: string, updates: any): Promise<any>;
  deleteService(id: string): Promise<void>;
  
  // Search
  searchBusinessesAndBarbers(query: string, lat?: number, lng?: number, type?: string, tipoServicio?: 'fisico' | 'domicilio'): Promise<any[]>;

  // Notifications
  createNotification(notificationData: Partial<Notification>): Promise<Notification>;
  getNotifications(userId: string): Promise<Notification[]>;
  markNotificationAsRead(notificationId: string): Promise<void>;
  markAllNotificationsAsRead(userId: string): Promise<void>;

  // Business-barber relationship
  getBusinessesByBarber?(userId: string): Promise<Business[]>;
}

export class MemStorage implements IStorage {
  private users: User[] = [];
  private posts: Post[] = [];
  private businesses: Business[] = [];
  private services: any[] = [];
  private comments: Comment[] = [];
  private follows: Follow[] = [];
  private blockedUsers: BlockedUser[] = [];
  private likes: Set<string> = new Set(); // postId:userId
  private notifications: Notification[] = [];

  async getAllUsers(): Promise<User[]> {
    return this.users;
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.find(u => u.id === id);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return this.users.find(u => u.email === email);
  }

  async createUser(userData: Partial<User> & { password?: string }): Promise<User> {
    // Hash password if provided
    let passwordHash = "";
    if (userData.password) {
      passwordHash = await bcrypt.hash(userData.password, 10);
    }

    const newUser: User = {
      id: `user-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      nombre: userData.nombre || "",
      email: userData.email || "",
      passwordHash,
      telefono: userData.telefono,
      rol: userData.rol || "cliente",
      profileImageUrl: userData.profileImageUrl,
      followersCount: userData.followersCount || 0,
      followingCount: userData.followingCount || 0,
    };
    
    this.users.push(newUser);
    return newUser;
  }

  async authenticateUser(email: string, password: string): Promise<User | null> {
    const user = this.users.find(u => u.email === email);
    if (!user || !user.passwordHash) {
      return null;
    }
    
    const isValidPassword = await bcrypt.compare(password, user.passwordHash);
    return isValidPassword ? user : null;
  }

  async changePassword(userId: string, currentPassword: string, newPassword: string): Promise<boolean> {
    const user = this.users.find(u => u.id === userId);
    if (!user || !user.passwordHash) {
      return false;
    }
    
    // Verify current password
    const isCurrentPasswordValid = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!isCurrentPasswordValid) {
      return false;
    }
    
    // Hash and set new password
    user.passwordHash = await bcrypt.hash(newPassword, 10);
    return true;
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User> {
    const user = this.users.find(u => u.id === id);
    if (!user) throw new Error("User not found");
    
    // Persist profile image URL and other fields correctly
    Object.assign(user, {
      ...updates,
      // Ensure profileImageUrl is properly updated if provided
      profileImageUrl: updates.profileImageUrl !== undefined ? updates.profileImageUrl : user.profileImageUrl
    });
    
    return user;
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
      userAvatar: user?.profileImageUrl, // Include profile image when creating post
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
      .map(post => {
        // Get updated user info for current profile image
        const user = this.users.find(u => u.id === post.userId);
        return {
          ...post,
          isLiked: userId ? this.likes.has(`${post.id}:${userId}`) : false,
          userAvatar: user?.profileImageUrl // Include current profile image
        };
      });
  }

  async getPostsByBarber(barberId: string, userId?: string): Promise<Post[]> {
    return this.posts
      .filter(p => p.userId === barberId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .map(post => {
        // Get updated user info for current profile image
        const user = this.users.find(u => u.id === post.userId);
        return {
          ...post,
          isLiked: userId ? this.likes.has(`${post.id}:${userId}`) : false,
          userAvatar: user?.profileImageUrl // Include current profile image
        };
      });
  }

  async toggleLike(postId: string, userId: string): Promise<{isLiked: boolean}> {
    const key = `${postId}:${userId}`;
    const post = this.posts.find(p => p.id === postId);
    if (!post) throw new Error("Post not found");

    if (this.likes.has(key)) {
      this.likes.delete(key);
      post.likesCount = Math.max(0, post.likesCount - 1);
      return { isLiked: false };
    } else {
      this.likes.add(key);
      post.likesCount++;
      
      // Create notification for the post owner (only if it's not self-like)
      if (post.userId !== userId) {
        const liker = this.users.find(u => u.id === userId);
        if (liker) {
          await this.createNotification({
            userId: post.userId,
            type: 'like',
            title: 'Nuevo me gusta',
            message: `A ${liker.nombre} le gustó tu publicación`,
            relatedId: postId,
            fromUserId: userId
          });
        }
      }
      
      return { isLiked: true };
    }
  }

  async updatePost(id: string, updates: any): Promise<Post> {
    const post = this.posts.find(p => p.id === id);
    if (!post) throw new Error("Post not found");
    
    Object.assign(post, updates);
    return post;
  }

  async deletePost(id: string): Promise<void> {
    const index = this.posts.findIndex(p => p.id === id);
    if (index === -1) throw new Error("Post not found");
    
    this.posts.splice(index, 1);
    
    // Remove all likes for this post
    const likesToRemove = Array.from(this.likes).filter(like => like.startsWith(`${id}:`));
    likesToRemove.forEach(like => this.likes.delete(like));
    
    // Remove all comments for this post
    this.comments = this.comments.filter(c => c.postId !== id);
  }

  // Comments
  async addComment(postId: string, userId: string, content: string): Promise<Comment> {
    const user = await this.getUser(userId);
    const post = this.posts.find(p => p.id === postId);
    if (!post) throw new Error("Post not found");
    
    const newComment: Comment = {
      id: `comment-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      postId,
      userId,
      userName: user?.nombre || "Usuario",
      content,
      createdAt: new Date()
    };
    
    this.comments.push(newComment);
    post.commentsCount++;
    
    return newComment;
  }

  async getCommentsByPost(postId: string): Promise<Comment[]> {
    return this.comments
      .filter(c => c.postId === postId)
      .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
  }

  async deleteComment(commentId: string): Promise<void> {
    const comment = this.comments.find(c => c.id === commentId);
    if (!comment) throw new Error("Comment not found");
    
    const post = this.posts.find(p => p.id === comment.postId);
    if (post) {
      post.commentsCount = Math.max(0, post.commentsCount - 1);
    }
    
    this.comments = this.comments.filter(c => c.id !== commentId);
  }

  // Follow system
  async followUser(followerId: string, followingId: string): Promise<void> {
    const existing = this.follows.find(f => f.followerId === followerId && f.followingId === followingId);
    if (existing) return;
    
    this.follows.push({
      followerId,
      followingId,
      createdAt: new Date()
    });
    
    // Update counts
    const follower = this.users.find(u => u.id === followerId);
    const following = this.users.find(u => u.id === followingId);
    if (follower) follower.followingCount++;
    if (following) following.followersCount++;
  }

  async unfollowUser(followerId: string, followingId: string): Promise<void> {
    const index = this.follows.findIndex(f => f.followerId === followerId && f.followingId === followingId);
    if (index === -1) return;
    
    this.follows.splice(index, 1);
    
    // Update counts
    const follower = this.users.find(u => u.id === followerId);
    const following = this.users.find(u => u.id === followingId);
    if (follower) follower.followingCount = Math.max(0, follower.followingCount - 1);
    if (following) following.followersCount = Math.max(0, following.followersCount - 1);
  }

  async isFollowing(followerId: string, followingId: string): Promise<boolean> {
    return this.follows.some(f => f.followerId === followerId && f.followingId === followingId);
  }

  async getFollowers(userId: string): Promise<User[]> {
    const followerIds = this.follows
      .filter(f => f.followingId === userId)
      .map(f => f.followerId);
    
    return this.users.filter(u => followerIds.includes(u.id));
  }

  async getFollowing(userId: string): Promise<User[]> {
    const followingIds = this.follows
      .filter(f => f.followerId === userId)
      .map(f => f.followingId);
    
    return this.users.filter(u => followingIds.includes(u.id));
  }

  // Block system
  async blockUser(blockerId: string, blockedId: string): Promise<void> {
    const existing = this.blockedUsers.find(b => b.blockerId === blockerId && b.blockedId === blockedId);
    if (existing) return;
    
    this.blockedUsers.push({
      blockerId,
      blockedId,
      createdAt: new Date()
    });
    
    // Automatically unfollow if following
    await this.unfollowUser(blockerId, blockedId);
    await this.unfollowUser(blockedId, blockerId);
  }

  async unblockUser(blockerId: string, blockedId: string): Promise<void> {
    this.blockedUsers = this.blockedUsers.filter(
      b => !(b.blockerId === blockerId && b.blockedId === blockedId)
    );
  }

  async isBlocked(blockerId: string, blockedId: string): Promise<boolean> {
    return this.blockedUsers.some(b => b.blockerId === blockerId && b.blockedId === blockedId);
  }

  async getBlockedUsers(userId: string): Promise<User[]> {
    const blockedIds = this.blockedUsers
      .filter(b => b.blockerId === userId)
      .map(b => b.blockedId);
    
    return this.users.filter(u => blockedIds.includes(u.id));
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
      logoUrl: businessData.logoUrl,
      imagen: businessData.imagen,
      tipoServicio: businessData.tipoServicio || "fisico",
      ofreceServicioDomicilio: businessData.ofreceServicioDomicilio || false,
      latitude: businessData.latitude,
      longitude: businessData.longitude,
      radioCobertura: businessData.radioCobertura || 5
    };
    
    this.businesses.push(newBusiness);
    return newBusiness;
  }

  async updateBusinessProfile(userId: string, profileData: { 
    businessName: string; 
    physicalAddress: string; 
    businessImage: string;
    offersHomeServices: boolean;
  }): Promise<Business> {
    // Find existing business owned by this user
    const existingBusiness = this.businesses.find(b => b.duennoId === userId);
    
    if (existingBusiness) {
      // Update existing business
      existingBusiness.nombre = profileData.businessName;
      existingBusiness.direccion = profileData.physicalAddress;
      existingBusiness.imagen = profileData.businessImage;
      existingBusiness.ofreceServicioDomicilio = profileData.offersHomeServices;
      
      return existingBusiness;
    } else {
      // Create new business if none exists
      const newBusiness: Business = {
        id: `business-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        nombre: profileData.businessName,
        direccion: profileData.physicalAddress,
        descripcion: "",
        phone: "",
        duennoId: userId,
        logoUrl: profileData.businessImage,
        imagen: profileData.businessImage,
        tipoServicio: "fisico",
        ofreceServicioDomicilio: profileData.offersHomeServices,
        latitude: 0,
        longitude: 0,
        radioCobertura: 5
      };
      
      this.businesses.push(newBusiness);
      return newBusiness;
    }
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

  async updateService(id: string, updates: any): Promise<any> {
    const service = this.services.find(s => s.id === id);
    if (!service) throw new Error("Service not found");
    
    Object.assign(service, updates);
    return service;
  }

  async deleteService(id: string): Promise<void> {
    const index = this.services.findIndex(s => s.id === id);
    if (index === -1) throw new Error("Service not found");
    
    this.services.splice(index, 1);
  }

  // Search and get all businesses
  async getAllBusinesses(lat?: number, lng?: number, tipoServicio?: 'fisico' | 'domicilio'): Promise<any[]> {
    let results = [...this.businesses];
    
    // Filter by service type if specified
    if (tipoServicio) {
      if (tipoServicio === 'fisico') {
        // Show businesses that offer physical service (fisico or fisico_y_domicilio)
        results = results.filter(b => 
          b.tipoServicio === 'fisico' || 
          b.tipoServicio === 'fisico_y_domicilio' ||
          (b.direccion && b.direccion.trim().length > 0) // Has physical location
        );
      } else if (tipoServicio === 'domicilio') {
        // Show businesses that offer home service
        results = results.filter(b => 
          b.ofreceServicioDomicilio === true ||
          b.tipoServicio === 'domicilio' ||
          b.tipoServicio === 'fisico_y_domicilio'
        );
      }
    }
    
    // Calculate distance and sort if user location provided
    if (lat && lng) {
      results = results.map(business => {
        const distance = this.calculateDistance(lat, lng, business.latitude || 0, business.longitude || 0);
        return { ...business, distance, type: 'business' };
      }).sort((a, b) => (a.distance || 0) - (b.distance || 0));
    } else {
      results = results.map(b => ({ ...b, type: 'business' }));
    }
    
    return results;
  }

  async searchBusinessesAndBarbers(query: string, lat?: number, lng?: number, type?: string, tipoServicio?: 'fisico' | 'domicilio'): Promise<any[]> {
    const results: any[] = [];
    
    // Search businesses
    if (!type || type === 'all' || type === 'businesses') {
      let businessResults = this.businesses
        .filter(b => {
          const matchesQuery = !query || b.nombre.toLowerCase().includes(query.toLowerCase());
          
          // Filter by service type if specified
          let matchesType = true;
          if (tipoServicio) {
            if (tipoServicio === 'fisico') {
              // Show businesses that offer physical service (fisico or fisico_y_domicilio)
              matchesType = b.tipoServicio === 'fisico' || 
                          b.tipoServicio === 'fisico_y_domicilio' ||
                          (b.direccion && b.direccion.trim().length > 0); // Has physical location
            } else if (tipoServicio === 'domicilio') {
              // Show businesses that offer home service
              matchesType = b.ofreceServicioDomicilio === true ||
                          b.tipoServicio === 'domicilio' ||
                          b.tipoServicio === 'fisico_y_domicilio';
            }
          }
          
          return matchesQuery && matchesType;
        });
      
      // Calculate distance and sort if user location provided
      if (lat && lng) {
        businessResults = businessResults.map(business => {
          const distance = this.calculateDistance(lat, lng, business.latitude || 0, business.longitude || 0);
          return { ...business, distance };
        }).sort((a, b) => (a.distance || 0) - (b.distance || 0));
      }
      
      results.push(...businessResults.map(b => ({ ...b, type: 'business' })));
    }
    
    // Search barbers
    if (!type || type === 'all' || type === 'barbers') {
      const barberResults = this.users
        .filter(u => {
          const isBarber = u.rol === 'barbero';
          const matchesQuery = !query || u.nombre.toLowerCase().includes(query.toLowerCase());
          return isBarber && matchesQuery;
        })
        .map(u => ({ ...u, type: 'barber' }));
      results.push(...barberResults);
    }
    
    return results;
  }

  // Calculate distance between two points in kilometers
  private calculateDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
    const R = 6371; // Earth's radius in kilometers
    const dLat = this.toRadians(lat2 - lat1);
    const dLng = this.toRadians(lng2 - lng1);
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(this.toRadians(lat1)) * Math.cos(this.toRadians(lat2)) * 
      Math.sin(dLng/2) * Math.sin(dLng/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  }

  private toRadians(degrees: number): number {
    return degrees * (Math.PI/180);
  }

  // Notifications
  async createNotification(notificationData: Partial<Notification>): Promise<Notification> {
    const newNotification: Notification = {
      id: `notification-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      userId: notificationData.userId || "",
      type: notificationData.type || "system",
      title: notificationData.title || "",
      message: notificationData.message || "",
      isRead: false,
      createdAt: new Date(),
      relatedId: notificationData.relatedId,
      fromUserId: notificationData.fromUserId
    };
    
    this.notifications.push(newNotification);
    return newNotification;
  }

  async getNotifications(userId: string): Promise<Notification[]> {
    return this.notifications
      .filter(n => n.userId === userId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .map(notification => {
        // Get fromUser info if available
        let fromUser;
        if (notification.fromUserId) {
          const user = this.users.find(u => u.id === notification.fromUserId);
          if (user) {
            fromUser = {
              id: user.id,
              nombre: user.nombre,
              profileImageUrl: user.profileImageUrl,
              rol: user.rol
            };
          }
        }
        return { ...notification, fromUser };
      });
  }

  async markNotificationAsRead(notificationId: string): Promise<void> {
    const notification = this.notifications.find(n => n.id === notificationId);
    if (notification) {
      notification.isRead = true;
    }
  }

  async markAllNotificationsAsRead(userId: string): Promise<void> {
    this.notifications
      .filter(n => n.userId === userId)
      .forEach(n => n.isRead = true);
  }

  // Business-barber relationship (for future implementation)
  async getBusinessesByBarber(userId: string): Promise<Business[]> {
    // For now, return businesses where this user might be associated
    // In a real implementation, this would check a barber-business relationship table
    return this.businesses.filter(b => 
      b.duennoId === userId || 
      // Could also check if barber is invited/associated with business
      false
    );
  }
}

export const storage = new MemStorage();