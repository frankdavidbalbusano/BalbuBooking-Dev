import {
  users,
  businesses,
  services,
  barbers,
  appointments,
  appointmentServices,
  posts,
  postLikes,
  postComments,
  commentLikes,
  reviews,
  follows,
  chatConversations,
  chatMessages,
  chatRelationships,
  achievements,
  userAchievements,
  notifications,
  notificationPreferences,
  pushSubscriptions,
  favoriteBarbers,
  favoriteServices,
  favoriteBusinesses,
  blockedUsers,
  sessions,
  hiddenPosts,
  reports,
  blocks,
  restrictions,
  moderationActions,
  type User,
  type InsertUser,
  type Business,
  type InsertBusiness,
  type Service,
  type InsertService,
  type Barber,
  type InsertBarber,
  type Appointment,
  type InsertAppointment,
  type AppointmentService,
  type InsertAppointmentService,
  type Post,
  type InsertPost,
  type Review,
  type InsertReview,
  type ChatConversation,
  type InsertChatConversation,
  type ChatMessage,
  type InsertChatMessage,
  type ChatRelationship,
  type InsertChatRelationship,
  type Achievement,
  type InsertAchievement,
  type UserAchievement,
  type InsertUserAchievement,
  type Notification,
  type InsertNotification,
  type FavoriteBarber,
  type InsertFavoriteBarber,
  type FavoriteService,
  type InsertFavoriteService,
  type FavoriteBusiness,
  type InsertFavoriteBusiness,
  type Block,
  type InsertBlock,
  type Restriction,
  type InsertRestriction,
  type Report,
  type InsertReport,
  type ModerationAction,
  type InsertModerationAction,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, asc, like, and, gte, lte, sql, or, inArray, isNotNull, ne, gt, lt } from "drizzle-orm";
import bcrypt from "bcryptjs";

export interface IStorage {
  // Users
  getAllUsers(): Promise<User[]>;
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: Partial<User>): Promise<User>;
  updateUser(id: string, user: Partial<InsertUser>): Promise<User>;
  updateUserSettings(id: string, settings: { autoConfirmBookings?: boolean; scheduleType?: string }): Promise<User>;
  authenticateUser(email: string, password: string): Promise<User | null>;
  changePassword(userId: string, currentPassword: string, newPassword: string): Promise<boolean>;

  // Businesses
  getBusiness(id: string): Promise<Business | undefined>;
  getAllBusinesses(userLat?: number, userLng?: number): Promise<any[]>;
  getBusinessesByOwner(ownerId: string): Promise<Business[]>;
  getBusinessesByBarber(barberId: string): Promise<Business[]>;
  createBusiness(business: InsertBusiness): Promise<Business>;
  updateBusiness(id: string, business: Partial<InsertBusiness>): Promise<Business>;
  updateBusinessProfile(userId: string, profileData: { businessName: string; physicalAddress: string; businessImage: string; ofreceServicioDomicilio?: boolean }): Promise<any>;
  updateBarber(id: string, barber: Partial<InsertBarber>): Promise<Barber>;
  searchBusinesses(query: string, userLat?: number, userLng?: number): Promise<any[]>;
  searchBarbers(query: string, userLat?: number, userLng?: number): Promise<any[]>;
  searchBusinessesAndBarbers(query: string, userLat?: number, userLng?: number): Promise<any[]>;
  getNearbyBusinesses(lat: number, lng: number, radiusKm?: number): Promise<any[]>;

  // Services
  getService(id: string): Promise<Service | undefined>;
  getServicesByBusiness(businessId: string): Promise<Service[]>;
  getServicesByUser(userId: string): Promise<Service[]>;
  createService(service: InsertService): Promise<Service>;
  updateService(id: string, service: Partial<InsertService>): Promise<Service>;
  deleteService(id: string): Promise<void>;

  // Barbers
  getBarber(id: string): Promise<Barber | undefined>;
  getBarberByUserId(userId: string): Promise<Barber | undefined>;
  getBarbersByBusiness(businessId: string): Promise<Barber[]>;
  createBarber(barber: InsertBarber): Promise<Barber>;
  updateBarber(id: string, barber: Partial<InsertBarber>): Promise<Barber>;
  searchBarbers(query: string): Promise<Barber[]>;

  // Appointments
  getAppointment(id: string): Promise<Appointment | undefined>;
  getAppointmentsByClient(clientId: string): Promise<Appointment[]>;
  getAppointmentsByBarber(barberId: string): Promise<Appointment[]>;
  getUpcomingAppointments(barberId: string): Promise<Appointment[]>;
  getUserAppointments(userId: string): Promise<Appointment[]>;
  createAppointment(appointment: InsertAppointment): Promise<Appointment>;
  updateAppointment(id: string, appointment: Partial<InsertAppointment>): Promise<Appointment>;

  // Posts
  getPost(id: string): Promise<Post | undefined>;
  getFeedPosts(limit?: number): Promise<Post[]>;
  getPostsByBarber(barberId: string, currentUserId?: string): Promise<any[]>;
  getCommentsByPost(postId: string): Promise<any[]>;
  createPost(post: InsertPost): Promise<Post>;
  updatePost(id: string, post: Partial<InsertPost>): Promise<Post>;
  deletePost(id: string): Promise<void>;
  likePost(postId: string, userId: string): Promise<void>;
  unlikePost(postId: string, userId: string): Promise<void>;
  commentOnPost(postId: string, userId: string, content: string): Promise<void>;
  
  // Comment management
  addComment(postId: string, userId: string, content: string, parentCommentId?: string): Promise<any>;
  deleteComment(commentId: string): Promise<void>;
  likeComment(commentId: string, userId: string): Promise<void>;
  unlikeComment(commentId: string, userId: string): Promise<void>;
  toggleCommentLike(commentId: string, userId: string): Promise<{ isLiked: boolean }>;
  updateComment(commentId: string, content: string): Promise<any>;
  getCommentById(commentId: string): Promise<any>;
  
  // Content moderation
  hidePost(userId: string, postId: string): Promise<void>;
  reportPost(userId: string, postId: string, reason: string): Promise<void>;
  blockUser(blockerId: string, blockedId: string): Promise<void>;
  unblockUser(blockerId: string, blockedId: string): Promise<void>;
  getBlockedUsers(userId: string): Promise<any[]>;
  getHiddenPosts(userId: string): Promise<any[]>;
  getReportedPosts(userId: string): Promise<any[]>;
  unhidePost(userId: string, postId: string): Promise<void>;
  undoReportPost(userId: string, postId: string): Promise<void>;
  
  // User restrictions management
  getHiddenUsers(userId: string): Promise<any[]>;
  getReportedUsers(userId: string): Promise<any[]>;
  unhideUser(userId: string, targetUserId: string): Promise<void>;
  unreportUser(userId: string, targetUserId: string): Promise<void>;

  // Reviews
  getReview(id: string): Promise<Review | undefined>;
  getReviewsByBarber(barberId: string): Promise<Review[]>;
  createReview(review: InsertReview): Promise<Review>;

  // Chat
  getConversation(id: string): Promise<ChatConversation | undefined>;
  getConversationsBetween(userId1: string, userId2: string): Promise<ChatConversation[]>;
  getConversationsByUser(userId: string): Promise<ChatConversation[]>;
  createConversation(conversation: InsertChatConversation): Promise<ChatConversation>;
  updateConversation(id: string, conversation: Partial<InsertChatConversation>): Promise<ChatConversation>;

  getMessages(conversationId: string, limit?: number): Promise<ChatMessage[]>;
  createMessage(message: InsertChatMessage): Promise<ChatMessage>;
  markMessagesAsRead(conversationId: string, userId: string): Promise<void>;
  getUnreadMessageCount(userId: string): Promise<number>;
  getUnreadMessageCountByConversation(userId: string): Promise<{ [conversationId: string]: number }>;
  findOrCreateConversation(senderId: string, receiverId: string): Promise<ChatConversation>;
  
  // Chat requests
  getPendingRequestsByUser(userId: string): Promise<any[]>;
  acceptChatRequest(conversationId: string, userId: string): Promise<ChatConversation | null>;
  rejectChatRequest(conversationId: string, userId: string): Promise<boolean>;
  
  // Chat relationships - persistent direct messaging permissions
  createChatRelationship(user1Id: string, user2Id: string): Promise<ChatRelationship>;
  getChatRelationship(user1Id: string, user2Id: string): Promise<ChatRelationship | null>;
  hasChatRelationship(user1Id: string, user2Id: string): Promise<boolean>;
  
  // Conversation deletion (user-specific)
  deleteConversationForUser(conversationId: string, userId: string): Promise<boolean>;
  
  // Additional chat methods for appointment integration
  getChatConversation(userId1: string, userId2: string): Promise<ChatConversation | null>;
  createChatConversation(data: InsertChatConversation): Promise<ChatConversation>;
  updateChatConversationStatus(conversationId: string, isActive: boolean): Promise<void>;
  sendChatMessage(messageData: InsertChatMessage): Promise<ChatMessage>;

  // Follows
  followUser(followerId: string, followingId: string): Promise<void>;
  unfollowUser(followerId: string, followingId: string): Promise<void>;
  isFollowing(followerId: string, followingId: string): Promise<boolean>;
  getFollowers(userId: string): Promise<User[]>;
  getFollowing(userId: string): Promise<User[]>;
  blockUser(blockerId: string, blockedId: string): Promise<void>;
  unblockUser(blockerId: string, blockedId: string): Promise<void>;

  // Notifications
  createNotification(notification: InsertNotification): Promise<Notification>;
  getNotifications(userId: string): Promise<Notification[]>;
  markNotificationAsRead(notificationId: string): Promise<void>;
  markAllNotificationsAsRead(userId: string): Promise<void>;
  
  // Notification Preferences
  getNotificationPreferences(userId: string): Promise<any>;
  updateNotificationPreferences(userId: string, preferences: any): Promise<any>;
  createDefaultNotificationPreferences(userId: string): Promise<any>;
  
  // Push Subscriptions
  createPushSubscription(subscription: any): Promise<any>;
  getPushSubscriptions(userId: string): Promise<any[]>;
  removePushSubscription(userId: string, endpoint: string): Promise<void>;

  // Achievements
  getAllAchievements(): Promise<Achievement[]>;
  getUserAchievements(userId: string): Promise<(UserAchievement & { achievement: Achievement })[]>;
  unlockAchievement(userId: string, achievementId: string, progress?: number): Promise<UserAchievement>;
  createAchievement(data: InsertAchievement): Promise<Achievement>;
  checkAndUnlockAchievements(userId: string): Promise<UserAchievement[]>;

  // Favorites
  addFavoriteBarber(userId: string, barberId: string): Promise<FavoriteBarber>;
  removeFavoriteBarber(userId: string, barberId: string): Promise<void>;
  getFavoriteBarbers(userId: string): Promise<any[]>;
  isFavoriteBarber(userId: string, barberId: string): Promise<boolean>;
  
  addFavoriteService(userId: string, serviceId: string): Promise<FavoriteService>;
  removeFavoriteService(userId: string, serviceId: string): Promise<void>;
  getFavoriteServices(userId: string): Promise<any[]>;
  isFavoriteService(userId: string, serviceId: string): Promise<boolean>;
  
  addFavoriteBusiness(userId: string, businessId: string): Promise<FavoriteBusiness>;
  removeFavoriteBusiness(userId: string, businessId: string): Promise<void>;
  getFavoriteBusinesses(userId: string): Promise<any[]>;
  isFavoriteBusiness(userId: string, businessId: string): Promise<boolean>;

  // NEW MODERATION SYSTEM - Implementation per technical specs
  // A) BLOCK SYSTEM - Mutual blocking in feed/posts
  createBlock(blockerId: string, blockedId: string): Promise<Block>;
  removeBlock(blockerId: string, blockedId: string): Promise<void>;
  isBlocked(userId1: string, userId2: string): Promise<boolean>;
  getBlockedByUser(userId: string): Promise<User[]>;
  
  // B) RESTRICTION SYSTEM - Owner approval for comments/interactions  
  createRestriction(restrictorId: string, restrictedId: string): Promise<Restriction>;
  removeRestriction(restrictorId: string, restrictedId: string): Promise<void>;
  isRestricted(restrictorId: string, restrictedId: string): Promise<boolean>;
  getRestrictedByUser(userId: string): Promise<User[]>;
  
  // C) REPORTS SYSTEM - Content/user reporting for moderation
  createReport(reportData: InsertReport): Promise<Report>;
  getReports(filters?: { status?: string; targetType?: string }): Promise<Report[]>;
  updateReportStatus(reportId: string, status: string, underReview: boolean): Promise<Report>;
  getReportsByReporter(reporterId: string): Promise<Report[]>;
  
  // D) MODERATION ACTIONS - Admin actions on reports
  createModerationAction(actionData: InsertModerationAction): Promise<ModerationAction>;
  getModerationActions(reportId: string): Promise<ModerationAction[]>;
  
  // COMMENT VISIBILITY MANAGEMENT - For restriction system
  updateCommentVisibility(commentId: string, visibility: string): Promise<void>;
  approveComment(commentId: string): Promise<void>;
  hideCommentByOwner(commentId: string): Promise<void>;
  
  // HELPER FUNCTIONS - Checking restrictions for feed/posts
  getFilteredPosts(currentUserId: string, originalPosts: any[]): Promise<any[]>;
  canInteractWithPost(currentUserId: string, postAuthorId: string): Promise<boolean>;
  shouldNotifyUser(fromUserId: string, toUserId: string, interactionType: string): Promise<boolean>;
}

export class DatabaseStorage implements IStorage {
  // Users
  async getAllUsers(): Promise<User[]> {
    return await db.select().from(users).orderBy(users.nombre);
  }

  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }

  async createUser(user: InsertUser): Promise<User> {
    const [newUser] = await db.insert(users).values(user).returning();
    return newUser;
  }

  async updateUser(id: string, user: Partial<InsertUser>): Promise<User> {
    const [updatedUser] = await db
      .update(users)
      .set(user)
      .where(eq(users.id, id))
      .returning();
    return updatedUser;
  }

  async updateUserSettings(id: string, settings: { autoConfirmBookings?: boolean; scheduleType?: string }): Promise<User> {
    const updateData: any = {};
    
    if (settings.autoConfirmBookings !== undefined) {
      updateData.autoConfirmBookings = settings.autoConfirmBookings;
    }
    
    if (settings.scheduleType !== undefined) {
      updateData.scheduleType = settings.scheduleType;
    }
    
    const [user] = await db.update(users).set(updateData).where(eq(users.id, id)).returning();
    return user;
  }

  async authenticateUser(email: string, password: string): Promise<User | null> {
    const user = await this.getUserByEmail(email);
    if (!user || !user.passwordHash) {
      return null;
    }

    // Check if password is stored as plain text (for compatibility with existing data)
    if (user.passwordHash === password) {
      return user;
    }

    // Check if password is bcrypt hashed
    try {
      const isValid = await bcrypt.compare(password, user.passwordHash);
      if (isValid) {
        return user;
      }
    } catch (error) {
      console.log('Bcrypt comparison failed:', error);
    }

    return null;
  }

  // Businesses
  async getBusiness(id: string): Promise<Business | undefined> {
    const [business] = await db.select().from(businesses).where(eq(businesses.id, id));
    return business;
  }

  async getAllBusinesses(userLat?: number, userLng?: number): Promise<any[]> {
    const allBusinesses = await db
      .select({
        id: businesses.id,
        nombre: businesses.nombre,
        descripcion: businesses.description,
        direccion: businesses.direccion,
        phone: businesses.phone,
        email: businesses.email,
        website: businesses.website,
        logoUrl: businesses.logoUrl,
        rating: businesses.rating,
        totalReviews: businesses.totalReviews,
        workingHours: businesses.workingHours,
        acceptsAppointments: businesses.acceptsAppointments,
        allowsWalkIns: businesses.allowsWalkIns,
        latitude: businesses.latitude,
        longitude: businesses.longitude,
        duennoId: businesses.duennoId,
        tipoServicio: businesses.tipoServicio,
        ofreceServicioDomicilio: businesses.ofreceServicioDomicilio,
        radioCobertura: businesses.radioCobertura,
        creadoEn: businesses.creadoEn,
        type: sql<string>`'business'`
      })
      .from(businesses)
      .orderBy(businesses.creadoEn);

    // Calculate distance if user location is provided
    if (userLat && userLng) {
      return allBusinesses.map(business => ({
        ...business,
        distance: business.latitude && business.longitude ? 
          this.calculateDistance(userLat, userLng, parseFloat(business.latitude), parseFloat(business.longitude)) : null
      })).sort((a, b) => (a.distance || 999) - (b.distance || 999));
    }

    return allBusinesses;
  }

  async getBusinessesByOwner(ownerId: string): Promise<Business[]> {
    return await db.select().from(businesses).where(eq(businesses.duennoId, ownerId));
  }

  async createBusiness(business: InsertBusiness): Promise<Business> {
    const [newBusiness] = await db.insert(businesses).values(business).returning();
    return newBusiness;
  }

  async updateBusiness(id: string, business: Partial<InsertBusiness>): Promise<Business> {
    const [updatedBusiness] = await db
      .update(businesses)
      .set(business)
      .where(eq(businesses.id, id))
      .returning();
    return updatedBusiness;
  }

  async updateBusinessProfile(userId: string, profileData: { 
    businessName: string; 
    physicalAddress: string; 
    businessImage: string;
    description?: string;
    phone?: string;
    email?: string;
    website?: string;
    workingHours?: any;
    acceptsAppointments?: boolean;
    allowsWalkIns?: boolean;
    offersHomeServices?: boolean;
  }): Promise<any> {
    // First, find the business owned by this user
    const userBusinesses = await db
      .select()
      .from(businesses)
      .where(eq(businesses.duennoId, userId))
      .limit(1);

    if (userBusinesses.length === 0) {
      // Create a new business if none exists
      const newBusiness = await this.createBusiness({
        nombre: profileData.businessName,
        direccion: profileData.physicalAddress,
        description: profileData.description || '',
        duennoId: userId,
        latitude: "0", // Will be set properly later with geocoding
        longitude: "0",
        phone: profileData.phone || '',
        logoUrl: profileData.businessImage,
        tipoServicio: 'fisico',
        ofreceServicioDomicilio: profileData.offersHomeServices || false,
        radioCobertura: 5,
        email: profileData.email || '',
        website: profileData.website || '',
        workingHours: profileData.workingHours || {},
        acceptsAppointments: profileData.acceptsAppointments ?? true,
        allowsWalkIns: profileData.allowsWalkIns ?? false
      });
      return newBusiness;
    } else {
      // Update existing business
      const business = userBusinesses[0];
      const [updatedBusiness] = await db
        .update(businesses)
        .set({
          nombre: profileData.businessName,
          direccion: profileData.physicalAddress,
          logoUrl: profileData.businessImage,
          description: profileData.description || business.description || '',
          phone: profileData.phone || business.phone || '',
          email: profileData.email || business.email || '',
          website: profileData.website || business.website || '',
          workingHours: profileData.workingHours || business.workingHours || {},
          ofreceServicioDomicilio: profileData.offersHomeServices ?? business.ofreceServicioDomicilio ?? false,
          acceptsAppointments: profileData.acceptsAppointments ?? business.acceptsAppointments ?? true,
          allowsWalkIns: profileData.allowsWalkIns ?? business.allowsWalkIns ?? false,
        })
        .where(eq(businesses.id, business.id))
        .returning();
      return updatedBusiness;
    }
  }

  async searchBusinesses(query: string, userLat?: number, userLng?: number): Promise<any[]> {
    const businessesQuery = db
      .select({
        id: businesses.id,
        nombre: businesses.nombre,
        descripcion: businesses.description,
        direccion: businesses.direccion,
        phone: businesses.phone,
        latitude: businesses.latitude,
        longitude: businesses.longitude,
        duennoId: businesses.duennoId,
        duennoNombre: users.nombre,
        creadoEn: businesses.creadoEn,
        type: sql<string>`'business'`
      })
      .from(businesses)
      .leftJoin(users, eq(businesses.duennoId, users.id))
      .where(
        or(
          like(businesses.nombre, `%${query}%`),
          like(businesses.direccion, `%${query}%`)
        )
      );

    const results = await businessesQuery;
    
    // Calculate distance if user location is provided
    if (userLat && userLng) {
      return results.map(business => ({
        ...business,
        distance: business.latitude && business.longitude ? 
          this.calculateDistance(userLat, userLng, parseFloat(business.latitude), parseFloat(business.longitude)) : null
      })).sort((a, b) => (a.distance || 999) - (b.distance || 999));
    }

    return results;
  }

  async searchBarbersWithLocation(query: string, userLat?: number, userLng?: number): Promise<any[]> {
    const barbersQuery = db
      .select({
        id: barbers.id,
        userId: barbers.userId,
        businessId: barbers.businessId,
        especialidades: barbers.specialties,
        disponibilidad: barbers.disponibilidad,
        creadoEn: barbers.creadoEn,
        userName: users.nombre,
        userEmail: users.email,
        userPhone: users.phone,
        userProfileImage: users.profileImageUrl,
        businessName: businesses.nombre,
        businessAddress: businesses.direccion,
        businessLatitude: businesses.latitude,
        businessLongitude: businesses.longitude,
        type: sql<string>`'barber'`
      })
      .from(barbers)
      .leftJoin(users, eq(barbers.userId, users.id))
      .leftJoin(businesses, eq(barbers.businessId, businesses.id))
      .where(
        or(
          like(users.nombre, `%${query}%`),
          like(businesses.nombre, `%${query}%`)
        )
      );

    const results = await barbersQuery;
    
    // Calculate distance if user location is provided
    if (userLat && userLng) {
      return results.map(barber => ({
        ...barber,
        distance: barber.businessLatitude && barber.businessLongitude ? 
          this.calculateDistance(userLat, userLng, parseFloat(barber.businessLatitude), parseFloat(barber.businessLongitude)) : null
      })).sort((a, b) => (a.distance || 999) - (b.distance || 999));
    }

    return results;
  }

  async searchBusinessesAndBarbers(query: string, userLat?: number, userLng?: number): Promise<any[]> {
    const [businessResults, barberResults] = await Promise.all([
      this.searchBusinesses(query, userLat, userLng),
      this.searchBarbersWithLocation(query, userLat, userLng)
    ]);

    // Combine and sort by distance if location provided
    const combinedResults = [...businessResults, ...barberResults];
    
    if (userLat && userLng) {
      return combinedResults.sort((a, b) => (a.distance || 999) - (b.distance || 999));
    }
    
    return combinedResults;
  }

  async getNearbyBusinesses(lat: number, lng: number, radiusKm: number = 10): Promise<any[]> {
    // Get all businesses with coordinates
    const allBusinesses = await db
      .select({
        id: businesses.id,
        nombre: businesses.nombre,
        descripcion: businesses.description,
        direccion: businesses.direccion,
        phone: businesses.phone,
        latitude: businesses.latitude,
        longitude: businesses.longitude,

        duennoId: businesses.duennoId,
        duennoNombre: users.nombre,
        creadoEn: businesses.creadoEn,
        type: sql<string>`'business'`
      })
      .from(businesses)
      .leftJoin(users, eq(businesses.duennoId, users.id))
      .where(and(
        isNotNull(businesses.latitude),
        isNotNull(businesses.longitude)
      ));

    // Filter by distance
    return allBusinesses
      .map(business => ({
        ...business,
        distance: this.calculateDistance(lat, lng, parseFloat(business.latitude!), parseFloat(business.longitude!))
      }))
      .filter(business => business.distance <= radiusKm)
      .sort((a, b) => a.distance - b.distance);
  }

  private calculateDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
    const R = 6371; // Earth's radius in kilometers
    const dLat = (lat2 - lat1) * (Math.PI / 180);
    const dLng = (lng2 - lng1) * (Math.PI / 180);
    const a = 
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) *
      Math.sin(dLng / 2) * Math.sin(dLng / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c; // Distance in kilometers
  }

  // Services
  async getService(id: string): Promise<Service | undefined> {
    const [service] = await db.select().from(services).where(eq(services.id, id));
    return service;
  }

  async getServicesByBusiness(businessId: string): Promise<Service[]> {
    return await db
      .select()
      .from(services)
      .where(eq(services.businessId, businessId))
      .orderBy(asc(services.nombre));
  }

  async getServicesByUser(userId: string): Promise<Service[]> {
    // Services are directly associated with the USER (barbero)
    // Business inherits them for display purposes
    return await db
      .select()
      .from(services)
      .where(
        or(
          eq(services.userId, userId),
          // Fallback: if userId is null, check if service belongs to user's business
          and(
            isNotNull(services.businessId),
            eq(services.businessId, 
              db.select({ id: businesses.id })
                .from(businesses)
                .where(eq(businesses.duennoId, userId))
                .limit(1)
            )
          )
        )
      )
      .orderBy(asc(services.nombre));
  }

  async getServicesByBarber(barberId: string): Promise<Service[]> {
    return await db
      .select()
      .from(services)
      .where(eq(services.barberId, barberId))
      .orderBy(asc(services.nombre));
  }

  async createService(service: InsertService): Promise<Service> {
    const [newService] = await db.insert(services).values(service).returning();
    return newService;
  }

  async updateService(id: string, service: Partial<InsertService>): Promise<Service> {
    const [updatedService] = await db
      .update(services)
      .set(service)
      .where(eq(services.id, id))
      .returning();
    return updatedService;
  }

  async deleteService(id: string): Promise<void> {
    await db.delete(services).where(eq(services.id, id));
  }

  // Barbers
  async getBarber(id: string): Promise<Barber | undefined> {
    const [barber] = await db.select().from(barbers).where(eq(barbers.id, id));
    return barber;
  }

  async getBarberByUserId(userId: string): Promise<any> {
    console.log('🔍 Looking for barber with user ID:', userId);
    
    try {
      const result = await db.execute(sql`
        SELECT 
          b.id,
          b.user_id as "userId",
          b.bio,
          b.foto_url as "fotoUrl",
          b.disponibilidad,
          b.schedule_type as "scheduleType",
          b.working_hours as "workingHours",
          b.working_days as "workingDays",
          b.rating,
          b.total_reviews as "totalReviews",
          b.specialties,
          b.business_id as "businessId",
          b.creado_en as "creadoEn",
          u.nombre,
          u.email,
          u.profile_image_url as "profileImageUrl",
          u.phone,
          bus.nombre as "businessName",
          bus.direccion as "businessAddress",
          bus.logo_url as "businessLogoUrl"
        FROM barbers b
        INNER JOIN users u ON b.user_id = u.id
        LEFT JOIN businesses bus ON b.business_id = bus.id
        WHERE b.user_id = ${userId}
        LIMIT 1
      `);
      
      console.log('🔍 SQL result rows:', result.rows.length);
      if (result.rows.length > 0) {
        console.log('✅ Found barber:', result.rows[0].id);
        return result.rows[0];
      } else {
        console.log('❌ No barber found in SQL result');
        return null;
      }
    } catch (error) {
      console.error('❌ Error in getBarberByUserId:', error);
      return null;
    }
  }



  async getBarbersByBusiness(businessId: string): Promise<Barber[]> {
    return await db.select().from(barbers).where(eq(barbers.businessId, businessId));
  }

  async createBarber(barber: InsertBarber): Promise<Barber> {
    const [newBarber] = await db.insert(barbers).values(barber).returning();
    return newBarber;
  }

  async updateBarber(id: string, barber: Partial<InsertBarber>): Promise<Barber> {
    const [updatedBarber] = await db
      .update(barbers)
      .set(barber)
      .where(eq(barbers.id, id))
      .returning();
    return updatedBarber;
  }

  async searchBarbers(query: string): Promise<Barber[]> {
    const results = await db
      .select({
        id: barbers.id,
        creadoEn: barbers.creadoEn,
        userId: barbers.userId,
        businessId: barbers.businessId,
        bio: barbers.bio,
        fotoUrl: barbers.fotoUrl,
        disponibilidad: barbers.disponibilidad,
        scheduleType: barbers.scheduleType,
        workingHours: barbers.workingHours,
        workingDays: barbers.workingDays,
        rating: barbers.rating,
        totalReviews: barbers.totalReviews,
        specialties: barbers.specialties,
      })
      .from(barbers)
      .innerJoin(users, eq(barbers.userId, users.id))
      .where(like(users.nombre, `%${query}%`));
    
    return results;
  }

  // Appointments
  async getAppointment(id: string): Promise<Appointment | undefined> {
    const [appointment] = await db.select().from(appointments).where(eq(appointments.id, id));
    return appointment;
  }

  async getAppointmentsByClient(clientId: string): Promise<any[]> {
    const appointmentsList = await db
      .select({
        id: appointments.id,
        fecha: appointments.fecha,
        estado: appointments.estado,
        notes: appointments.notes,
        totalPrice: appointments.totalPrice,
        clienteId: appointments.clienteId,
        barberId: appointments.barberId,
        serviceId: appointments.serviceId,
        creadoEn: appointments.creadoEn,
        // Service info
        serviceName: services.nombre,
        serviceDuration: services.duracionMin,
        servicePrice: services.precio,
        // Client info
        clientName: sql<string>`client_user.nombre`,
        clientPhone: sql<string>`client_user.phone`,
        clientEmail: sql<string>`client_user.email`,
        // Barber info
        barberName: sql<string>`barber_user.nombre`,
        barberPhone: sql<string>`barber_user.phone`,
        // Business info
        businessName: businesses.nombre,
        businessAddress: businesses.direccion,
      })
      .from(appointments)
      .leftJoin(services, eq(appointments.serviceId, services.id))
      .innerJoin(sql`users AS client_user`, sql`client_user.id = appointments.cliente_id`)
      .innerJoin(barbers, eq(appointments.barberId, barbers.id))
      .innerJoin(sql`users AS barber_user`, sql`barber_user.id = barbers.user_id`)
      .leftJoin(businesses, eq(barbers.businessId, businesses.id))
      .where(eq(appointments.clienteId, clientId))
      .orderBy(desc(appointments.fecha));
    
    return appointmentsList;
  }

  async getAppointmentsByBarber(barberId: string): Promise<any[]> {
    const appointmentsList = await db
      .select({
        id: appointments.id,
        fecha: appointments.fecha,
        estado: appointments.estado,
        notes: appointments.notes,
        totalPrice: appointments.totalPrice,
        totalDuration: appointments.totalDuration,
        clienteId: appointments.clienteId,
        barberId: appointments.barberId,
        serviceId: appointments.serviceId,
        creadoEn: appointments.creadoEn,
        // Service info
        serviceName: services.nombre,
        serviceDuration: services.duracionMin,
        servicePrice: services.precio,
        // Client info
        clientName: sql<string>`client_user.nombre`,
        clientPhone: sql<string>`client_user.phone`,
        clientEmail: sql<string>`client_user.email`,
        // Barber info
        barberName: sql<string>`barber_user.nombre`,
      })
      .from(appointments)
      .leftJoin(services, eq(appointments.serviceId, services.id))
      .innerJoin(sql`users AS client_user`, sql`client_user.id = appointments.cliente_id`)
      .innerJoin(barbers, eq(appointments.barberId, barbers.id))
      .innerJoin(sql`users AS barber_user`, sql`barber_user.id = barbers.user_id`)
      .where(eq(appointments.barberId, barberId))
      .orderBy(desc(appointments.fecha));
    
    return appointmentsList;
  }

  async getUpcomingAppointments(barberId: string): Promise<Appointment[]> {
    const now = new Date();
    return await db
      .select()
      .from(appointments)
      .where(
        and(
          eq(appointments.barberId, barberId),
          gte(appointments.fecha, now),
          or(
            eq(appointments.estado, "pendiente"),
            eq(appointments.estado, "confirmada")
          )
        )
      )
      .orderBy(asc(appointments.fecha));
  }

  async createAppointment(appointmentData: any): Promise<Appointment> {
    // Extract services array if provided
    const { services: servicesArray, ...appointmentDetails } = appointmentData;
    
    // Check for double-booking prevention - consider total duration if multiple services
    const totalDuration = appointmentData.totalDuration || 30; // Default to 30 minutes
    console.log(`🔍 Creating appointment with totalDuration: ${totalDuration} minutes`);
    const appointmentEndTime = new Date(appointmentDetails.fecha.getTime() + totalDuration * 60000);
    
    // Check for any overlapping appointments
    const existingAppointments = await db
      .select()
      .from(appointments)
      .where(
        and(
          eq(appointments.barberId, appointmentDetails.barberId),
          or(
            eq(appointments.estado, "pendiente"),
            eq(appointments.estado, "confirmada"),
            eq(appointments.estado, "próxima")
          )
        )
      );

    // Check for time conflicts manually with detailed logging
    const newStart = appointmentDetails.fecha.getTime();
    const newEnd = newStart + totalDuration * 60000;
    
    console.log(`🔍 NEW APPOINTMENT VALIDATION:`);
    console.log(`🔍 New start: ${new Date(newStart).toLocaleString()}`);
    console.log(`🔍 New end: ${new Date(newEnd).toLocaleString()}`);
    console.log(`🔍 Duration: ${totalDuration} minutes`);
    console.log(`🔍 Checking against ${existingAppointments.length} existing appointments`);
    
    // Check for time conflicts and suggest alternatives
    for (const existing of existingAppointments) {
      const existingStart = new Date(existing.fecha).getTime();
      const existingDuration = existing.totalDuration || 30; // Use camelCase version
      const existingEnd = existingStart + existingDuration * 60000;
      
      console.log(`🔍 Checking existing appointment:`);
      console.log(`🔍 Existing start: ${new Date(existingStart).toLocaleString()}`);
      console.log(`🔍 Existing end: ${new Date(existingEnd).toLocaleString()}`);
      console.log(`🔍 Existing duration: ${existingDuration} minutes`);
      
      // Check if there's any overlap
      const hasOverlap = (newStart < existingEnd && newEnd > existingStart);
      console.log(`🔍 Overlap check: ${hasOverlap}`);
      
      if (hasOverlap) {
        // Find next available slot after this conflict
        const nextAvailableStart = new Date(existingEnd);
        const nextAvailableEnd = new Date(existingEnd + totalDuration * 60000);
        
        const conflictTime = new Date(existing.fecha).toLocaleTimeString('es-ES', { 
          hour: '2-digit', 
          minute: '2-digit' 
        });
        const conflictDate = new Date(existing.fecha).toLocaleDateString('es-ES');
        const suggestedTime = nextAvailableStart.toLocaleTimeString('es-ES', { 
          hour: '2-digit', 
          minute: '2-digit' 
        });
        
        console.log(`❌ CONFLICT DETECTED:`);
        console.log(`❌ New appointment: ${new Date(newStart).toLocaleString()} - ${new Date(newEnd).toLocaleString()} (${totalDuration}min)`);
        console.log(`❌ Existing appointment: ${new Date(existingStart).toLocaleString()} - ${new Date(existingEnd).toLocaleString()} (${existingDuration}min)`);
        throw new Error(`Este horario se solapa con una cita existente el ${conflictDate} a las ${conflictTime} (${existing.notes || 'Sin detalles'}). Intenta después de las ${suggestedTime}.`);
      }
    }

    // Create the appointment with proper field mapping
    const appointmentToInsert = {
      ...appointmentDetails,
      totalDuration: totalDuration // Ensure totalDuration is correctly set
    };
    
    console.log(`🔍 Inserting appointment with data:`, appointmentToInsert);
    const [newAppointment] = await db.insert(appointments).values(appointmentToInsert).returning();
    
    // If services array is provided, create appointment service entries
    if (servicesArray && Array.isArray(servicesArray)) {
      const serviceEntries = servicesArray.map((service: any, index: number) => ({
        appointmentId: newAppointment.id,
        serviceId: service.serviceId,
        serviceName: service.serviceName,
        servicePrice: service.servicePrice,
        serviceDuration: service.serviceDuration,
        orderIndex: index
      }));
      
      await db.insert(appointmentServices).values(serviceEntries);
    }
    
    return newAppointment;
  }

  async updateAppointment(id: string, appointment: Partial<InsertAppointment>): Promise<Appointment> {
    const [updatedAppointment] = await db
      .update(appointments)
      .set(appointment)
      .where(eq(appointments.id, id))
      .returning();
    return updatedAppointment;
  }

  // Intelligent availability status calculator
  async getBarberAvailabilityStatus(barberId: string): Promise<{
    status: string;
    color: string;
    message: string;
    nextAvailable?: string;
    isAvailable: boolean;
  }> {
    try {
      // Get barber details including working hours
      const barber = await this.getBarber(barberId);
      if (!barber) {
        return {
          status: "unavailable",
          color: "gray",
          message: "Barbero no encontrado",
          isAvailable: false
        };
      }

      const now = new Date();
      const currentTime = now.getHours() * 60 + now.getMinutes(); // Minutes since midnight
      const dayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
      const currentDay = dayNames[now.getDay()];

      // Get working hours (default fallback)
      const workingHours = barber.workingHours as { start: string; end: string; break_duration?: number } || 
                          { start: "09:00", end: "18:00", break_duration: 30 };
      
      const workingDays = barber.workingDays || ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'];

      // Parse working hours to minutes
      const [startHour, startMin] = workingHours.start.split(':').map(Number);
      const [endHour, endMin] = workingHours.end.split(':').map(Number);
      const workStartTime = startHour * 60 + startMin;
      const workEndTime = endHour * 60 + endMin;

      // Check if today is a working day
      if (!workingDays.includes(currentDay)) {
        const nextWorkingDay = this.getNextWorkingDay(workingDays, now);
        return {
          status: "closed",
          color: "gray", 
          message: `Cerrado hoy - Abre ${nextWorkingDay}`,
          isAvailable: false
        };
      }

      // Check if currently within working hours
      if (currentTime < workStartTime) {
        const minutesUntilOpen = workStartTime - currentTime;
        if (minutesUntilOpen <= 60) {
          return {
            status: "opening_soon",
            color: "yellow",
            message: `Abre en ${minutesUntilOpen} min`,
            isAvailable: false
          };
        } else {
          return {
            status: "closed",
            color: "gray",
            message: `Abre a las ${workingHours.start}`,
            isAvailable: false
          };
        }
      }

      if (currentTime >= workEndTime) {
        const tomorrow = new Date(now);
        tomorrow.setDate(tomorrow.getDate() + 1);
        const nextWorkingDay = this.getNextWorkingDay(workingDays, tomorrow);
        return {
          status: "closed",
          color: "gray",
          message: `Cerrado - Abre ${nextWorkingDay}`,
          isAvailable: false
        };
      }

      // Within working hours - check appointments
      const todayStart = new Date(now);
      todayStart.setHours(0, 0, 0, 0);
      const todayEnd = new Date(now);
      todayEnd.setHours(23, 59, 59, 999);

      // Get today's appointments
      const todayAppointments = await db
        .select()
        .from(appointments)
        .where(
          and(
            eq(appointments.barberId, barberId),
            gte(appointments.fecha, todayStart),
            lte(appointments.fecha, todayEnd),
            or(
              eq(appointments.estado, "pendiente"),
              eq(appointments.estado, "confirmada"),
              eq(appointments.estado, "próxima")
            )
          )
        )
        .orderBy(asc(appointments.fecha));

      // Find next appointment
      const nextAppointment = todayAppointments.find(apt => 
        new Date(apt.fecha).getTime() > now.getTime()
      );

      // Find current appointment (within 15 minutes)
      const currentAppointment = todayAppointments.find(apt => {
        const aptTime = new Date(apt.fecha);
        const timeDiff = aptTime.getTime() - now.getTime();
        return timeDiff >= -15 * 60 * 1000 && timeDiff <= 15 * 60 * 1000;
      });

      if (currentAppointment) {
        return {
          status: "busy",
          color: "red",
          message: "En cita ahora",
          isAvailable: false
        };
      }

      // Check if next slot is available (next 30 minutes)
      const next30Min = new Date(now.getTime() + 30 * 60 * 1000);
      const hasAppointmentSoon = todayAppointments.some(apt => {
        const aptTime = new Date(apt.fecha);
        return aptTime >= now && aptTime <= next30Min;
      });

      if (hasAppointmentSoon) {
        const minutesUntilNext = Math.floor((new Date(nextAppointment!.fecha).getTime() - now.getTime()) / (60 * 1000));
        return {
          status: "busy_soon",
          color: "yellow",
          message: `Disponible por ${minutesUntilNext} min`,
          nextAvailable: nextAppointment!.fecha.toISOString(),
          isAvailable: true
        };
      }

      // Check how much time left in workday
      const minutesUntilClose = workEndTime - currentTime;
      
      if (minutesUntilClose <= 60) {
        return {
          status: "closing_soon",
          color: "yellow",
          message: `Booking hasta las ${workingHours.end}`,
          isAvailable: true
        };
      }

      // Check if fully booked today
      const workingMinutes = workEndTime - workStartTime;
      const bookedMinutes = todayAppointments.reduce((total, apt) => {
        // For now using default 60 min duration - in future could join with services table
        return total + 60;
      }, 0);

      if (bookedMinutes >= workingMinutes * 0.9) {
        const tomorrow = new Date(now);
        tomorrow.setDate(tomorrow.getDate() + 1);
        return {
          status: "fully_booked",
          color: "red",
          message: "Booking completo hoy",
          isAvailable: false
        };
      }

      // Available now
      return {
        status: "available",
        color: "green",
        message: "Disponible ahora",
        isAvailable: true
      };

    } catch (error) {
      console.error('Error calculating availability status:', error);
      return {
        status: "error",
        color: "gray",
        message: "Estado no disponible",
        isAvailable: false
      };
    }
  }

  private getNextWorkingDay(workingDays: string[], fromDate: Date): string {
    const dayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
    const spanishDays = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
    
    for (let i = 1; i <= 7; i++) {
      const checkDate = new Date(fromDate);
      checkDate.setDate(checkDate.getDate() + i);
      const dayName = dayNames[checkDate.getDay()];
      
      if (workingDays.includes(dayName)) {
        if (i === 1) return 'mañana';
        if (i === 2) return 'pasado mañana';
        return `el ${spanishDays[checkDate.getDay()]}`;
      }
    }
    
    return 'pronto';
  }

  // Posts
  async getPost(id: string): Promise<Post | undefined> {
    const [post] = await db.select().from(posts).where(eq(posts.id, id));
    return post;
  }

  async getFeedPosts(limit: number = 20, currentUserId?: string, offset: number = 0): Promise<any[]> {
    const results = await db
      .select({
        id: posts.id,
        userId: posts.userId,
        userName: users.nombre,
        userAvatar: users.profileImageUrl,
        userRole: users.rol,
        content: posts.content,
        imageUrls: posts.imageUrls,
        likesCount: posts.likesCount,
        commentsCount: posts.commentsCount,
        sharesCount: posts.sharesCount,
        isLiked: currentUserId ? 
          sql<boolean>`EXISTS(SELECT 1 FROM post_likes WHERE post_likes.post_id = posts.id AND post_likes.user_id = ${currentUserId})` : 
          sql<boolean>`false`,
        isFollowing: currentUserId ? 
          sql<boolean>`EXISTS(SELECT 1 FROM follows WHERE follows.follower_id = ${currentUserId} AND follows.following_id = posts.user_id)` : 
          sql<boolean>`false`,
        createdAt: posts.creadoEn,
      })
      .from(posts)
      .leftJoin(users, eq(posts.userId, users.id))
      .orderBy(desc(posts.creadoEn))
      .limit(limit)
      .offset(offset);
    
    return results;
  }

  async getPostsByBarber(barberId: string, currentUserId?: string): Promise<any[]> {
    const results = await db
      .select({
        id: posts.id,
        userId: posts.userId,
        userName: users.nombre,
        userAvatar: users.profileImageUrl,
        userRole: users.rol,
        content: posts.content,
        imageUrls: posts.imageUrls,
        likesCount: posts.likesCount,
        commentsCount: posts.commentsCount,
        sharesCount: posts.sharesCount,
        isLiked: currentUserId ? 
          sql<boolean>`EXISTS(SELECT 1 FROM post_likes WHERE post_likes.post_id = posts.id AND post_likes.user_id = ${currentUserId})` : 
          sql<boolean>`false`,
        isFollowing: currentUserId ? 
          sql<boolean>`EXISTS(SELECT 1 FROM follows WHERE follows.follower_id = ${currentUserId} AND follows.following_id = posts.user_id)` : 
          sql<boolean>`false`,
        createdAt: posts.creadoEn,
      })
      .from(posts)
      .leftJoin(users, eq(posts.userId, users.id))
      .where(eq(posts.userId, barberId))
      .orderBy(desc(posts.creadoEn));
    
    return results;
  }

  async createPost(post: InsertPost): Promise<Post> {
    const [newPost] = await db.insert(posts).values(post).returning();
    return newPost;
  }

  async updatePost(id: string, post: Partial<InsertPost>): Promise<Post> {
    const [updatedPost] = await db
      .update(posts)
      .set(post)
      .where(eq(posts.id, id))
      .returning();
    return updatedPost;
  }

  async deletePost(id: string): Promise<void> {
    // Delete related data first to avoid foreign key constraint violations
    // 1. Delete comment likes first (they reference comments)
    const commentIds = await db.select({ id: postComments.id }).from(postComments).where(eq(postComments.postId, id));
    if (commentIds.length > 0) {
      await db.delete(commentLikes).where(
        inArray(commentLikes.commentId, commentIds.map(c => c.id))
      );
    }
    
    // 2. Delete post comments
    await db.delete(postComments).where(eq(postComments.postId, id));
    
    // 3. Delete post likes
    await db.delete(postLikes).where(eq(postLikes.postId, id));
    
    // 4. Finally delete the post
    await db.delete(posts).where(eq(posts.id, id));
  }

  async addComment(postId: string, userId: string, content: string, parentCommentId?: string): Promise<any> {
    const [comment] = await db
      .insert(postComments)
      .values({ postId, userId, content, parentCommentId: parentCommentId || null })
      .returning();
    
    // Increment comment count
    await db
      .update(posts)
      .set({ commentsCount: sql`${posts.commentsCount} + 1` })
      .where(eq(posts.id, postId));
    
    // Get comment with user information
    const [commentWithUser] = await db
      .select({
        id: postComments.id,
        postId: postComments.postId,
        userId: postComments.userId,
        userName: users.nombre,
        userAvatar: users.profileImageUrl,
        content: postComments.content,
        creadoEn: postComments.creadoEn,
      })
      .from(postComments)
      .leftJoin(users, eq(postComments.userId, users.id))
      .where(eq(postComments.id, comment.id));
    
    return commentWithUser;
  }

  async getPostComments(postId: string, currentUserId?: string): Promise<any[]> {
    // Get all parent comments (comments without parentCommentId)
    const parentComments = await db
      .select({
        id: postComments.id,
        content: postComments.content,
        createdAt: postComments.creadoEn,
        userId: postComments.userId,
        userName: users.nombre,
        userAvatar: users.profileImageUrl,
        parentCommentId: postComments.parentCommentId,
        likesCount: postComments.likesCount,
        isLiked: currentUserId ? 
          sql<boolean>`EXISTS(SELECT 1 FROM comment_likes WHERE comment_likes.comment_id = post_comments.id AND comment_likes.user_id = ${currentUserId})` : 
          sql<boolean>`false`,
      })
      .from(postComments)
      .leftJoin(users, eq(postComments.userId, users.id))
      .where(and(
        eq(postComments.postId, postId),
        sql`parent_comment_id IS NULL` // Only parent comments
      ))
      .orderBy(desc(postComments.creadoEn));

    // Get all replies for these comments
    const allReplies = await db
      .select({
        id: postComments.id,
        content: postComments.content,
        createdAt: postComments.creadoEn,
        userId: postComments.userId,
        userName: users.nombre,
        userAvatar: users.profileImageUrl,
        parentCommentId: postComments.parentCommentId,
        likesCount: postComments.likesCount,
        isLiked: currentUserId ? 
          sql<boolean>`EXISTS(SELECT 1 FROM comment_likes WHERE comment_likes.comment_id = post_comments.id AND comment_likes.user_id = ${currentUserId})` : 
          sql<boolean>`false`,
      })
      .from(postComments)
      .leftJoin(users, eq(postComments.userId, users.id))
      .where(and(
        eq(postComments.postId, postId),
        sql`parent_comment_id IS NOT NULL` // Only replies
      ))
      .orderBy(asc(postComments.creadoEn)); // Replies ordered oldest first

    // Group replies by parent comment
    const repliesByParent: { [key: string]: any[] } = {};
    allReplies.forEach(reply => {
      if (reply.parentCommentId) {
        if (!repliesByParent[reply.parentCommentId]) {
          repliesByParent[reply.parentCommentId] = [];
        }
        repliesByParent[reply.parentCommentId].push(reply);
      }
    });

    // Calculate total likes (parent comment likes + sum of replies likes) for each parent comment
    return parentComments.map(comment => {
      const replies = repliesByParent[comment.id] || [];
      const replyLikesSum = replies.reduce((sum, reply) => sum + (reply.likesCount || 0), 0);
      
      return {
        ...comment,
        repliesCount: replies.length,
        replies,
        // Total likes count includes both parent comment likes and all reply likes
        totalLikesCount: (comment.likesCount || 0) + replyLikesSum
      };
    });
  }

  async followUser(followerId: string, followingId: string): Promise<void> {
    console.log('👥 Following user:', { followerId, followingId });
    
    // Check if already following to prevent duplicates
    const isAlreadyFollowing = await this.isFollowing(followerId, followingId);
    if (isAlreadyFollowing) {
      console.log('👥 Already following, skipping');
      return;
    }
    
    try {
      await db.insert(follows).values({ followerId, followingId });
      console.log('👥 Follow relationship created');
      
      // Increment following count for follower
      await db
        .update(users)
        .set({ followingCount: sql`${users.followingCount} + 1` })
        .where(eq(users.id, followerId));
        
      // Increment followers count for followed user
      await db
        .update(users)
        .set({ followersCount: sql`${users.followersCount} + 1` })
        .where(eq(users.id, followingId));
        
      console.log('👥 Follow counts updated successfully');
    } catch (error) {
      console.error('👥 Error in followUser:', error);
      throw error;
    }
  }

  async unfollowUser(followerId: string, followingId: string): Promise<void> {
    console.log('👥 Unfollowing user:', { followerId, followingId });
    
    // Check if actually following to prevent unnecessary decrements
    const isCurrentlyFollowing = await this.isFollowing(followerId, followingId);
    if (!isCurrentlyFollowing) {
      console.log('👥 Not following, skipping unfollow');
      return;
    }
    
    try {
      const result = await db
        .delete(follows)
        .where(and(eq(follows.followerId, followerId), eq(follows.followingId, followingId)))
        .returning();
        
      if (result.length > 0) {
        console.log('👥 Follow relationship deleted');
        
        // Decrement following count for follower (with minimum check)
        await db
          .update(users)
          .set({ followingCount: sql`GREATEST(0, ${users.followingCount} - 1)` })
          .where(eq(users.id, followerId));
          
        // Decrement followers count for followed user (with minimum check)
        await db
          .update(users)
          .set({ followersCount: sql`GREATEST(0, ${users.followersCount} - 1)` })
          .where(eq(users.id, followingId));
          
        console.log('👥 Unfollow counts updated successfully');
      }
    } catch (error) {
      console.error('👥 Error in unfollowUser:', error);
      throw error;
    }
  }

  async isFollowing(followerId: string, followingId: string): Promise<boolean> {
    const [follow] = await db
      .select()
      .from(follows)
      .where(and(eq(follows.followerId, followerId), eq(follows.followingId, followingId)));
    return !!follow;
  }

  async likePost(postId: string, userId: string): Promise<void> {
    try {
      await db.insert(postLikes).values({ postId, userId });
      await db
        .update(posts)
        .set({ likesCount: sql`${posts.likesCount} + 1` })
        .where(eq(posts.id, postId));
    } catch (error) {
      // Ignore duplicate likes
    }
  }

  async unlikePost(postId: string, userId: string): Promise<void> {
    await db
      .delete(postLikes)
      .where(and(eq(postLikes.postId, postId), eq(postLikes.userId, userId)));
    await db
      .update(posts)
      .set({ likesCount: sql`${posts.likesCount} - 1` })
      .where(eq(posts.id, postId));
  }

  async toggleLike(postId: string, userId: string): Promise<{ isLiked: boolean }> {
    // Check if user already liked the post
    const [existingLike] = await db
      .select()
      .from(postLikes)
      .where(and(eq(postLikes.postId, postId), eq(postLikes.userId, userId)));

    if (existingLike) {
      // Unlike the post
      await this.unlikePost(postId, userId);
      return { isLiked: false };
    } else {
      // Like the post
      await this.likePost(postId, userId);
      return { isLiked: true };
    }
  }

  async commentOnPost(postId: string, userId: string, content: string): Promise<void> {
    await db.insert(postComments).values({ postId, userId, content });
    await db
      .update(posts)
      .set({ commentsCount: sql`${posts.commentsCount} + 1` })
      .where(eq(posts.id, postId));
  }

  // Reviews
  async getReview(id: string): Promise<Review | undefined> {
    const [review] = await db.select().from(reviews).where(eq(reviews.id, id));
    return review;
  }

  async getReviewsByBarber(barberId: string): Promise<Review[]> {
    return await db
      .select()
      .from(reviews)
      .where(eq(reviews.barberId, barberId))
      .orderBy(desc(reviews.creadoEn));
  }

  async createReview(review: InsertReview): Promise<Review> {
    const [newReview] = await db.insert(reviews).values(review).returning();
    return newReview;
  }

  // Chat
  async getConversation(id: string): Promise<ChatConversation | undefined> {
    const [conversation] = await db.select().from(chatConversations).where(eq(chatConversations.id, id));
    return conversation;
  }

  async getConversationsBetween(userId1: string, userId2: string): Promise<ChatConversation[]> {
    console.log("🔍 DB: Searching conversations between users:", { userId1, userId2 });
    
    const conversations = await db
      .select()
      .from(chatConversations)
      .where(
        or(
          and(
            eq(chatConversations.senderId, userId1),
            eq(chatConversations.receiverId, userId2)
          ),
          and(
            eq(chatConversations.senderId, userId2),
            eq(chatConversations.receiverId, userId1)
          )
        )
      );
      
    console.log("🔍 DB: Found", conversations.length, "conversations between users");
    
    if (conversations.length > 0) {
      console.log("🔍 DB: Conversation details:", conversations.map(c => ({
        id: c.id,
        senderId: c.senderId,
        receiverId: c.receiverId,
        status: c.status,
        lastMessageAt: c.lastMessageAt
      })));
    } else {
      console.log("🔍 DB: No conversations found, will create new one");
    }
    
    return conversations;
  }

  async getConversationsByUser(userId: string): Promise<any[]> {
    console.log('💬 STORAGE: Getting conversations for user:', userId);
    
    // Get conversations where user is either sender OR receiver AND status is 'active' AND not deleted by user
    const conversations = await db
      .select()
      .from(chatConversations)
      .where(
        and(
          or(
            and(
              eq(chatConversations.senderId, userId),
              eq(chatConversations.deletedBySender, false)
            ),
            and(
              eq(chatConversations.receiverId, userId),
              eq(chatConversations.deletedByReceiver, false)
            )
          ),
          eq(chatConversations.status, "active") // Only active conversations
        )
      )
      .orderBy(desc(chatConversations.lastMessageAt));
    
    console.log('💬 STORAGE: Found', conversations.length, 'active conversations');

    // Enhanced conversations processing
    const enhancedConversations = await Promise.all(conversations.map(async (conv) => {
      // Determine the other participant
      const otherUserId = conv.senderId === userId ? conv.receiverId : conv.senderId;
      
      // Get other user's data
      const [otherUser] = await db
        .select({
          nombre: users.nombre,
          profileImageUrl: users.profileImageUrl,
          rol: users.rol
        })
        .from(users)
        .where(eq(users.id, otherUserId));

      // Get last message
      const [lastMessage] = await db
        .select({
          message: chatMessages.message
        })
        .from(chatMessages)
        .where(eq(chatMessages.conversationId, conv.id))
        .orderBy(desc(chatMessages.creadoEn))
        .limit(1);

      return {
        ...conv,
        otherUserId,
        otherUserName: otherUser?.nombre,
        otherUserAvatar: otherUser?.profileImageUrl,
        otherUserRole: otherUser?.rol,
        lastMessage: lastMessage?.message
      };
    }));

    console.log('💬 STORAGE: Enhanced conversations ready:', enhancedConversations.length);
    return enhancedConversations;
  }

  async findOrCreateConversation(currentUserId: string, otherUserId: string): Promise<ChatConversation> {
    console.log(`🔍 Looking for conversation between: {
  currentUserId: '${currentUserId}',
  otherUserId: '${otherUserId}'
}`);
    
    // Look for existing conversation between the two users (any order)
    const existingConversations = await db
      .select()
      .from(chatConversations)
      .where(
        or(
          and(
            eq(chatConversations.senderId, currentUserId),
            eq(chatConversations.receiverId, otherUserId)
          ),
          and(
            eq(chatConversations.senderId, otherUserId),
            eq(chatConversations.receiverId, currentUserId)
          )
        )
      )
      .orderBy(desc(chatConversations.lastMessageAt));

    console.log('🔍 DB: Found', existingConversations.length, 'conversations between users');

    if (existingConversations.length > 0) {
      const conversation = existingConversations[0];
      console.log('✅ Found existing conversation:', {
        id: conversation.id,
        senderId: conversation.senderId,
        receiverId: conversation.receiverId,
        status: conversation.status
      });
      return conversation;
    }

    console.log('🆕 No existing conversation found');
    
    // Check if users are following each other
    const [isFollowing] = await db
      .select()
      .from(follows)
      .where(
        and(
          eq(follows.followerId, otherUserId), // Other user follows current user
          eq(follows.followingId, currentUserId)
        )
      );

    // Create new conversation with appropriate status
    const status = isFollowing ? "active" : "pending"; // If receiver follows sender, auto-accept
    
    const newConversation = await db
      .insert(chatConversations)
      .values({
        senderId: currentUserId,     // Who initiated the conversation
        receiverId: otherUserId,     // Who receives the request
        status: status
      })
      .returning();

    console.log(`✅ Created new conversation with status '${status}':`, newConversation[0]);
    return newConversation[0];
  }

  async createConversation(conversation: InsertChatConversation): Promise<ChatConversation> {
    const [newConversation] = await db.insert(chatConversations).values(conversation).returning();
    return newConversation;
  }

  async updateConversation(id: string, conversation: Partial<InsertChatConversation>): Promise<ChatConversation> {
    const [updatedConversation] = await db
      .update(chatConversations)
      .set(conversation)
      .where(eq(chatConversations.id, id))
      .returning();
    return updatedConversation;
  }

  // Chat request management functions
  async getPendingRequestsByUser(userId: string): Promise<any[]> {
    console.log('📩 STORAGE: Getting ALL pending requests for user:', userId);
    
    try {
      // Get ALL pending conversations where user is either sender OR receiver
      const pendingRequests = await db
        .select()
        .from(chatConversations)
        .where(
          and(
            or(
              eq(chatConversations.senderId, userId),
              eq(chatConversations.receiverId, userId)
            ),
            eq(chatConversations.status, "pending")
          )
        )
        .orderBy(desc(chatConversations.creadoEn));
      
      console.log('📩 STORAGE: Found', pendingRequests.length, 'pending requests');
      
      // Enhanced requests processing
      const enhancedRequests = await Promise.all(pendingRequests.map(async (request) => {
        // Determine if user is sender or receiver
        const isUserSender = request.senderId === userId;
        const otherUserId = isUserSender ? request.receiverId : request.senderId;
        
        // Get other user's data
        const [otherUser] = await db
          .select({
            nombre: users.nombre,
            profileImageUrl: users.profileImageUrl,
            rol: users.rol
          })
          .from(users)
          .where(eq(users.id, otherUserId));

        // Get last message (if any)
        const [lastMessage] = await db
          .select({
            message: chatMessages.message
          })
          .from(chatMessages)
          .where(eq(chatMessages.conversationId, request.id))
          .orderBy(desc(chatMessages.creadoEn))
          .limit(1);

        return {
          ...request,
          isUserSender,
          otherUserId,
          otherUserName: otherUser?.nombre,
          otherUserAvatar: otherUser?.profileImageUrl,
          otherUserRole: otherUser?.rol,
          lastMessage: lastMessage?.message || "Nueva solicitud de chat",
          // Legacy fields for compatibility
          senderName: isUserSender ? "Tú" : otherUser?.nombre,
          senderAvatar: isUserSender ? null : otherUser?.profileImageUrl,
          senderRole: isUserSender ? "sender" : otherUser?.rol
        };
      }));

      console.log('📩 STORAGE: Enhanced requests ready:', enhancedRequests.length);
      return enhancedRequests;
    } catch (error) {
      console.error('❌ STORAGE ERROR in getPendingRequestsByUser:', error);
      return [];
    }
  }

  async acceptChatRequest(conversationId: string, userId: string): Promise<ChatConversation | null> {
    console.log('✅ STORAGE: Accepting chat request:', conversationId, 'by user:', userId);
    
    // Verify user is the receiver of this conversation
    const [conversation] = await db
      .select()
      .from(chatConversations)
      .where(
        and(
          eq(chatConversations.id, conversationId),
          eq(chatConversations.receiverId, userId),
          eq(chatConversations.status, "pending")
        )
      );

    if (!conversation) {
      console.log('❌ STORAGE: Conversation not found or user not authorized');
      return null;
    }

    // Update status to active
    const [updatedConversation] = await db
      .update(chatConversations)
      .set({ status: "active" })
      .where(eq(chatConversations.id, conversationId))
      .returning();

    // Create permanent chat relationship
    try {
      await this.createChatRelationship(conversation.senderId, conversation.receiverId);
      console.log('✅ STORAGE: Chat relationship created successfully');
    } catch (error) {
      console.log('⚠️ STORAGE: Chat relationship might already exist');
    }

    console.log('✅ STORAGE: Chat request accepted successfully');
    return updatedConversation;
  }

  async rejectChatRequest(conversationId: string, userId: string): Promise<boolean> {
    console.log('❌ STORAGE: Rejecting chat request:', conversationId, 'by user:', userId);
    
    // Verify user is the receiver of this conversation
    const [conversation] = await db
      .select()
      .from(chatConversations)
      .where(
        and(
          eq(chatConversations.id, conversationId),
          eq(chatConversations.receiverId, userId),
          eq(chatConversations.status, "pending")
        )
      );

    if (!conversation) {
      console.log('❌ STORAGE: Conversation not found or user not authorized');
      return false;
    }

    // Delete the conversation and all its messages
    await db.delete(chatMessages).where(eq(chatMessages.conversationId, conversationId));
    await db.delete(chatConversations).where(eq(chatConversations.id, conversationId));

    console.log('✅ STORAGE: Chat request rejected and deleted');
    return true;
  }

  async getMessages(conversationId: string, limit: number = 50): Promise<ChatMessage[]> {
    console.log("🔍 DB: Searching for messages in conversation:", conversationId);
    
    const messages = await db
      .select()
      .from(chatMessages)
      .where(eq(chatMessages.conversationId, conversationId))
      .orderBy(asc(chatMessages.creadoEn))
      .limit(limit);
      
    console.log("📨 DB: Found", messages.length, "messages for conversation:", conversationId);
    
    if (messages.length > 0) {
      console.log("📨 DB: First message sample:", {
        id: messages[0].id,
        conversationId: messages[0].conversationId,
        senderId: messages[0].senderId,
        message: messages[0].message.substring(0, 50) + "...",
        creadoEn: messages[0].creadoEn
      });
    }
    
    return messages;
  }

  async createMessage(message: InsertChatMessage): Promise<ChatMessage> {
    const [newMessage] = await db.insert(chatMessages).values(message).returning();
    
    // Update conversation's last message time
    await db
      .update(chatConversations)
      .set({ lastMessageAt: new Date() })
      .where(eq(chatConversations.id, message.conversationId));
    
    return newMessage;
  }

  async getUnreadMessageCount(userId: string): Promise<number> {
    try {
      console.log(`🔍 Getting unread count for user: ${userId}`);
      
      // Count messages where user is recipient AND message is NOT read
      const result = await db
        .select({ count: sql<number>`count(*)` })
        .from(chatMessages)
        .innerJoin(chatConversations, eq(chatMessages.conversationId, chatConversations.id))
        .where(
          and(
            // User is participant in conversation
            or(
              eq(chatConversations.senderId, userId),
              eq(chatConversations.receiverId, userId)
            ),
            // Message is NOT from the user (they are the recipient)
            ne(chatMessages.senderId, userId),
            // Message is NOT read yet
            eq(chatMessages.isRead, false)
          )
        );

      const count = Number(result[0]?.count) || 0;
      console.log(`✅ Unread count for user ${userId}: ${count} (type: ${typeof count})`);
      return count;
    } catch (error) {
      console.error(`❌ Error getting unread count for user ${userId}:`, error);
      return 0;
    }
  }

  async markMessagesAsRead(conversationId: string, userId: string): Promise<void> {
    // Mark as read all messages in the conversation that were sent by OTHER users
    const result = await db
      .update(chatMessages)
      .set({ isRead: true })
      .where(
        and(
          eq(chatMessages.conversationId, conversationId),
          ne(chatMessages.senderId, userId), // Only messages from OTHER users
          eq(chatMessages.isRead, false) // Only unread messages
        )
      )
      .returning();
    
    console.log(`✅ Marked ${result.length} messages as read in conversation ${conversationId} for user ${userId}`);
    
    // Also broadcast real-time update when messages are marked as read
    if (result.length > 0) {
      // This would typically trigger a WebSocket broadcast in the routes handler
      console.log(`📡 Broadcasting messages_read update for conversation ${conversationId}`);
    }
  }

  async getUnreadMessageCountByConversation(userId: string): Promise<{[conversationId: string]: number}> {
    // Get unread count grouped by conversation
    const results = await db
      .select({ 
        conversationId: chatMessages.conversationId,
        count: sql<number>`count(*)`
      })
      .from(chatMessages)
      .innerJoin(chatConversations, eq(chatMessages.conversationId, chatConversations.id))
      .where(
        and(
          // User is participant in conversation
          or(
            eq(chatConversations.senderId, userId),
            eq(chatConversations.receiverId, userId)
          ),
          // Message is NOT from the user (they are the recipient)
          ne(chatMessages.senderId, userId),
          // Message is NOT read yet
          eq(chatMessages.isRead, false)
        )
      )
      .groupBy(chatMessages.conversationId);

    const counts: {[conversationId: string]: number} = {};
    results.forEach(result => {
      counts[result.conversationId] = result.count;
    });

    console.log(`💬 Unread counts by conversation for user ${userId}:`, counts);
    return counts;
  }

  // Follows - removed duplicates above

  async getFollowers(userId: string): Promise<User[]> {
    const followers = await db
      .select({
        id: users.id,
        nombre: users.nombre,
        email: users.email,
        profileImageUrl: users.profileImageUrl,
        phone: users.phone,
        rol: users.rol,
        passwordHash: users.passwordHash,
        followersCount: users.followersCount,
        followingCount: users.followingCount,
        autoConfirmBookings: users.autoConfirmBookings,
        creadoEn: users.creadoEn,
      })
      .from(follows)
      .innerJoin(users, eq(follows.followerId, users.id))
      .where(eq(follows.followingId, userId));
    
    console.log(`👥 Getting followers for user ${userId}:`, followers.length, 'followers found');
    return followers;
  }

  async getFollowing(userId: string): Promise<User[]> {
    return await db
      .select({
        id: users.id,
        nombre: users.nombre,
        email: users.email,
        profileImageUrl: users.profileImageUrl,
        phone: users.phone,
        rol: users.rol,
        passwordHash: users.passwordHash,
        followersCount: users.followersCount,
        followingCount: users.followingCount,
        creadoEn: users.creadoEn,
      })
      .from(follows)
      .innerJoin(users, eq(follows.followingId, users.id))
      .where(eq(follows.followerId, userId));
  }

  // Achievements methods
  async getAllAchievements(): Promise<Achievement[]> {
    return await db
      .select()
      .from(achievements)
      .where(eq(achievements.isActive, true))
      .orderBy(achievements.rarity, achievements.points);
  }

  async getUserAchievements(userId: string): Promise<(UserAchievement & { achievement: Achievement })[]> {
    const results = await db
      .select({
        id: userAchievements.id,
        userId: userAchievements.userId,
        achievementId: userAchievements.achievementId,
        unlockedAt: userAchievements.unlockedAt,
        progress: userAchievements.progress,
        isVisible: userAchievements.isVisible,
        notificationSent: userAchievements.notificationSent,
        achievement: {
          id: achievements.id,
          name: achievements.name,
          description: achievements.description,
          iconUrl: achievements.iconUrl,
          type: achievements.type,
          rarity: achievements.rarity,
          criteria: achievements.criteria,
          points: achievements.points,
          isActive: achievements.isActive,
          targetRoles: achievements.targetRoles,
          creadoEn: achievements.creadoEn,
        }
      })
      .from(userAchievements)
      .innerJoin(achievements, eq(userAchievements.achievementId, achievements.id))
      .where(eq(userAchievements.userId, userId))
      .orderBy(userAchievements.unlockedAt);

    return results as (UserAchievement & { achievement: Achievement })[];
  }

  async unlockAchievement(userId: string, achievementId: string, progress?: number): Promise<UserAchievement> {
    // Check if user already has this achievement
    const [existing] = await db
      .select()
      .from(userAchievements)
      .where(
        and(
          eq(userAchievements.userId, userId),
          eq(userAchievements.achievementId, achievementId)
        )
      );

    if (existing) {
      return existing;
    }

    const [newUserAchievement] = await db
      .insert(userAchievements)
      .values({
        userId,
        achievementId,
        progress: progress || 100,
        isVisible: true,
        notificationSent: false
      })
      .returning();

    return newUserAchievement;
  }

  async createAchievement(data: InsertAchievement): Promise<Achievement> {
    const [achievement] = await db
      .insert(achievements)
      .values(data)
      .returning();
    
    return achievement;
  }

  async checkAndUnlockAchievements(userId: string): Promise<UserAchievement[]> {
    // Get user's stats
    const user = await this.getUser(userId);
    if (!user) return [];

    // Get user's appointments
    const userAppointments = await db
      .select()
      .from(appointments)
      .where(eq(appointments.clienteId, userId));

    // Get user's posts if they're a barber/owner
    const userPosts = await db
      .select()
      .from(posts)
      .where(eq(posts.userId, userId));

    // Get available achievements
    const availableAchievements = await db
      .select()
      .from(achievements)
      .where(
        and(
          eq(achievements.isActive, true),
          sql`${user.rol} = ANY(${achievements.targetRoles})`
        )
      );

    const unlockedAchievements: UserAchievement[] = [];

    for (const achievement of availableAchievements) {
      // Check if user already has this achievement
      const [existing] = await db
        .select()
        .from(userAchievements)
        .where(
          and(
            eq(userAchievements.userId, userId),
            eq(userAchievements.achievementId, achievement.id)
          )
        );

      if (existing) continue;

      // Check criteria
      const criteria = achievement.criteria as any;
      let shouldUnlock = false;
      let progress = 0;

      switch (criteria.metric) {
        case 'appointments_completed':
          const completedCount = userAppointments.filter(apt => apt.estado === 'completada').length;
          progress = completedCount;
          shouldUnlock = completedCount >= criteria.value;
          break;
        
        case 'posts_created':
          progress = userPosts.length;
          shouldUnlock = userPosts.length >= criteria.value;
          break;
        
        case 'followers_count':
          progress = user.followersCount || 0;
          shouldUnlock = (user.followersCount || 0) >= criteria.value;
          break;
        
        case 'profile_completion':
          let completionScore = 0;
          if (user.nombre) completionScore += 25;
          if (user.email) completionScore += 25;
          if (user.phone) completionScore += 25;
          if (user.profileImageUrl) completionScore += 25;
          progress = completionScore;
          shouldUnlock = completionScore >= criteria.value;
          break;
      }

      if (shouldUnlock) {
        const unlockedAchievement = await this.unlockAchievement(userId, achievement.id, progress);
        unlockedAchievements.push(unlockedAchievement);
      }
    }

    return unlockedAchievements;
  }

  async deleteComment(id: string): Promise<void> {
    // Get the comment to find the post ID for updating counts
    const [comment] = await db.select().from(postComments).where(eq(postComments.id, id));
    if (comment) {
      await db.delete(postComments).where(eq(postComments.id, id));
      // Decrement comment count
      await db
        .update(posts)
        .set({ commentsCount: sql`${posts.commentsCount} - 1` })
        .where(eq(posts.id, comment.postId));
    }
  }

  async canDeleteComment(commentId: string, userId: string): Promise<boolean> {
    // Get comment with post information
    const [result] = await db
      .select({
        commentUserId: postComments.userId,
        postUserId: posts.userId,
      })
      .from(postComments)
      .leftJoin(posts, eq(postComments.postId, posts.id))
      .where(eq(postComments.id, commentId));
    
    if (!result) return false;
    
    // User can delete comment if they are the comment author or the post owner
    return result.commentUserId === userId || result.postUserId === userId;
  }

  // Missing methods implementation
  async getUserAppointments(userId: string): Promise<any[]> {
    console.log('🔍 Getting ALL appointments for user ID:', userId);
    
    // Get barber record for this user (if they are a barber)
    const barber = await this.getBarberByUserId(userId);
    
    // Query for appointments where user is client
    const clientAppointments = await db
      .select({
        id: appointments.id,
        fecha: appointments.fecha,
        estado: appointments.estado,
        notes: appointments.notes,
        totalPrice: appointments.totalPrice,
        totalDuration: appointments.totalDuration,
        clienteId: appointments.clienteId,
        barberId: appointments.barberId,
        serviceId: appointments.serviceId,
        creadoEn: appointments.creadoEn,
        // Service info
        serviceName: services.nombre,
        serviceDuration: services.duracionMin,
        servicePrice: services.precio,
        // Barber info (person providing service)
        barberName: sql<string>`barber_user.nombre`,
        barberPhone: sql<string>`barber_user.phone`,
        // Mark this as client appointment
        userRole: sql<string>`'client'`,
        // Business info
        businessName: businesses.nombre,
        businessAddress: businesses.direccion,
      })
      .from(appointments)
      .innerJoin(services, eq(appointments.serviceId, services.id))
      .innerJoin(barbers, eq(appointments.barberId, barbers.id))
      .innerJoin(sql`users AS barber_user`, sql`barber_user.id = barbers.user_id`)
      .leftJoin(businesses, eq(barbers.businessId, businesses.id))
      .where(eq(appointments.clienteId, userId))
      .orderBy(desc(appointments.fecha));

    let barberAppointments: any[] = [];
    
    // If user is also a barber, get appointments where they are the barber
    if (barber) {
      console.log('✅ User is also a barber, getting barber appointments for barber ID:', barber.id);
      barberAppointments = await db
        .select({
          id: appointments.id,
          fecha: appointments.fecha,
          estado: appointments.estado,
          notes: appointments.notes,
          totalPrice: appointments.totalPrice,
          totalDuration: appointments.totalDuration,
          clienteId: appointments.clienteId,
          barberId: appointments.barberId,
          serviceId: appointments.serviceId,
          creadoEn: appointments.creadoEn,
          // Service info
          serviceName: services.nombre,
          serviceDuration: services.duracionMin,
          servicePrice: services.precio,
          // Client info (person receiving service)
          clientName: sql<string>`client_user.nombre`,
          clientPhone: sql<string>`client_user.phone`,
          clientEmail: sql<string>`client_user.email`,
          // Mark this as barber appointment
          userRole: sql<string>`'barber'`,
          // Business info
          businessName: businesses.nombre,
          businessAddress: businesses.direccion,
        })
        .from(appointments)
        .innerJoin(services, eq(appointments.serviceId, services.id))
        .innerJoin(sql`users AS client_user`, sql`client_user.id = appointments.cliente_id`)
        .innerJoin(barbers, eq(appointments.barberId, barbers.id))
        .leftJoin(businesses, eq(barbers.businessId, businesses.id))
        .where(eq(appointments.barberId, barber.id))
        .orderBy(desc(appointments.fecha));
    }
    
    // Combine both arrays and sort by date
    const allAppointments = [...clientAppointments, ...barberAppointments];
    allAppointments.sort((a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime());
    
    console.log('📋 Found total appointments:', allAppointments.length, 
                '(client:', clientAppointments.length, 
                'barber:', barberAppointments.length, ')');
    
    return allAppointments;
  }

  async getBusinessesByBarber(barberId: string): Promise<Business[]> {
    // Get businesses associated with a barber
    const results = await db
      .select({
        id: businesses.id,
        nombre: businesses.nombre,
        phone: businesses.phone,
        creadoEn: businesses.creadoEn,
        direccion: businesses.direccion,
        logoUrl: businesses.logoUrl,
        description: businesses.description,
        duennoId: businesses.duennoId,
        tipoServicio: businesses.tipoServicio,
        ofreceServicioDomicilio: businesses.ofreceServicioDomicilio,
        latitude: businesses.latitude,
        longitude: businesses.longitude,
        radioCobertura: businesses.radioCobertura,
      })
      .from(businesses)
      .leftJoin(barbers, eq(businesses.id, barbers.businessId))
      .where(eq(barbers.userId, barberId));
    
    return results;
  }

  // Chat relationships - persistent direct messaging permissions
  async createChatRelationship(user1Id: string, user2Id: string): Promise<ChatRelationship> {
    console.log('💬 STORAGE: Creating chat relationship:', user1Id, '<->', user2Id);
    
    // Ensure consistent ordering (smaller id first)
    const [firstId, secondId] = [user1Id, user2Id].sort();
    
    // Check if relationship already exists
    const existing = await this.getChatRelationship(firstId, secondId);
    if (existing) {
      console.log('💬 STORAGE: Relationship already exists');
      return existing;
    }
    
    const [relationship] = await db
      .insert(chatRelationships)
      .values({
        user1Id: firstId,
        user2Id: secondId,
      })
      .returning();
    
    console.log('💬 STORAGE: Chat relationship created successfully');
    return relationship;
  }

  async getChatRelationship(user1Id: string, user2Id: string): Promise<ChatRelationship | null> {
    // Ensure consistent ordering (smaller id first)
    const [firstId, secondId] = [user1Id, user2Id].sort();
    
    const [relationship] = await db
      .select()
      .from(chatRelationships)
      .where(
        and(
          eq(chatRelationships.user1Id, firstId),
          eq(chatRelationships.user2Id, secondId)
        )
      );
    
    return relationship || null;
  }

  async hasChatRelationship(user1Id: string, user2Id: string): Promise<boolean> {
    console.log('🔗 Checking chat relationship between users:', user1Id, 'and', user2Id);
    
    // First check if there's an explicit relationship in chatRelationships table
    const explicitRelationship = await this.getChatRelationship(user1Id, user2Id);
    if (explicitRelationship) {
      console.log('✅ Found explicit chat relationship');
      return true;
    }
    
    // Also check if there's any active conversation between the users
    const [activeConversation] = await db
      .select()
      .from(chatConversations)
      .where(
        and(
          or(
            and(
              eq(chatConversations.senderId, user1Id),
              eq(chatConversations.receiverId, user2Id)
            ),
            and(
              eq(chatConversations.senderId, user2Id),
              eq(chatConversations.receiverId, user1Id)
            )
          ),
          eq(chatConversations.status, 'active'),
          eq(chatConversations.deletedBySender, false),
          eq(chatConversations.deletedByReceiver, false)
        )
      )
      .limit(1);
    
    const hasActiveConversation = activeConversation !== undefined;
    console.log('🔗 Active conversation exists:', hasActiveConversation);
    
    if (hasActiveConversation) {
      console.log('✅ Found active conversation - creating chat relationship for future');
      // Automatically create a chat relationship if conversation exists but relationship doesn't
      await this.createChatRelationship(user1Id, user2Id);
    }
    
    return hasActiveConversation;
  }

  async changePassword(userId: string, currentPassword: string, newPassword: string): Promise<boolean> {
    const bcrypt = await import('bcryptjs');
    
    // Get current user
    const user = await this.getUser(userId);
    if (!user) return false;
    
    // Verify current password
    const isValid = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!isValid) return false;
    
    // Hash new password and update
    const newPasswordHash = await bcrypt.hash(newPassword, 10);
    await this.updateUser(userId, { passwordHash: newPasswordHash });
    
    return true;
  }

  async getCommentsByPost(postId: string, currentUserId?: string): Promise<any[]> {
    // Get all parent comments (comments without parentCommentId)
    const parentComments = await db
      .select({
        id: postComments.id,
        content: postComments.content,
        creadoEn: postComments.creadoEn,
        userId: postComments.userId,
        userName: users.nombre,
        userAvatar: users.profileImageUrl,
        parentCommentId: postComments.parentCommentId,
        likesCount: postComments.likesCount,
        isLiked: currentUserId ? 
          sql<boolean>`EXISTS(SELECT 1 FROM comment_likes WHERE comment_likes.comment_id = post_comments.id AND comment_likes.user_id = ${currentUserId})` : 
          sql<boolean>`false`,
      })
      .from(postComments)
      .leftJoin(users, eq(postComments.userId, users.id))
      .where(and(
        eq(postComments.postId, postId),
        sql`parent_comment_id IS NULL` // Only parent comments
      ))
      .orderBy(desc(postComments.creadoEn));

    // Get all replies for these comments
    const allReplies = await db
      .select({
        id: postComments.id,
        content: postComments.content,
        creadoEn: postComments.creadoEn,
        userId: postComments.userId,
        userName: users.nombre,
        userAvatar: users.profileImageUrl,
        parentCommentId: postComments.parentCommentId,
        likesCount: postComments.likesCount,
        isLiked: currentUserId ? 
          sql<boolean>`EXISTS(SELECT 1 FROM comment_likes WHERE comment_likes.comment_id = post_comments.id AND comment_likes.user_id = ${currentUserId})` : 
          sql<boolean>`false`,
      })
      .from(postComments)
      .leftJoin(users, eq(postComments.userId, users.id))
      .where(and(
        eq(postComments.postId, postId),
        sql`parent_comment_id IS NOT NULL` // Only replies
      ))
      .orderBy(asc(postComments.creadoEn)); // Replies ordered oldest first

    // Group replies by parent comment
    const repliesByParent: { [key: string]: any[] } = {};
    allReplies.forEach(reply => {
      if (reply.parentCommentId) {
        if (!repliesByParent[reply.parentCommentId]) {
          repliesByParent[reply.parentCommentId] = [];
        }
        repliesByParent[reply.parentCommentId].push(reply);
      }
    });

    // Attach replies to parent comments
    return parentComments.map(comment => ({
      ...comment,
      repliesCount: repliesByParent[comment.id]?.length || 0,
      replies: repliesByParent[comment.id] || []
    }));
  }

  async getCommentById(id: string) {
    const result = await db.select({
      id: postComments.id,
      postId: postComments.postId,
      userId: postComments.userId,
      content: postComments.content,
      parentCommentId: postComments.parentCommentId,
      likesCount: postComments.likesCount,
      creadoEn: postComments.creadoEn
    }).from(postComments)
    .where(eq(postComments.id, id))
    .limit(1);
    
    return result[0];
  }

  async blockUser(blockerId: string, blockedId: string): Promise<void> {
    // Implementation would require a blocks table in schema
    // For now, just a placeholder
    console.log(`User ${blockerId} blocked user ${blockedId}`);
  }

  // Comment management functions (duplicate removed - using first implementation)

  async likeComment(commentId: string, userId: string): Promise<void> {
    // Check if already liked
    const existingLike = await db
      .select({
        id: commentLikes.id
      })
      .from(commentLikes)
      .where(and(
        eq(commentLikes.commentId, commentId),
        eq(commentLikes.userId, userId)
      ))
      .limit(1);

    if (existingLike.length === 0) {
      // Add like
      await db.insert(commentLikes).values({ commentId, userId });
      
      // Update comment likes count
      await db
        .update(postComments)
        .set({ 
          likesCount: sql`${postComments.likesCount} + 1`
        })
        .where(eq(postComments.id, commentId));
    }
  }

  async unlikeComment(commentId: string, userId: string): Promise<void> {
    // Remove like
    await db
      .delete(commentLikes)
      .where(and(
        eq(commentLikes.commentId, commentId),
        eq(commentLikes.userId, userId)
      ));

    // Update comment likes count
    await db
      .update(postComments)
      .set({ 
        likesCount: sql`GREATEST(${postComments.likesCount} - 1, 0)`
      })
      .where(eq(postComments.id, commentId));
  }

  async toggleCommentLike(commentId: string, userId: string): Promise<{ isLiked: boolean }> {
    // Check if user already liked the comment
    const [existingLike] = await db
      .select({
        id: commentLikes.id,
        commentId: commentLikes.commentId,
        userId: commentLikes.userId
      })
      .from(commentLikes)
      .where(and(eq(commentLikes.commentId, commentId), eq(commentLikes.userId, userId)))
      .limit(1);

    if (existingLike) {
      // Unlike the comment
      await this.unlikeComment(commentId, userId);
      return { isLiked: false };
    } else {
      // Like the comment
      await this.likeComment(commentId, userId);
      return { isLiked: true };
    }
  }

  async updateComment(commentId: string, content: string): Promise<any> {
    const [updatedComment] = await db
      .update(postComments)
      .set({ content })
      .where(eq(postComments.id, commentId))
      .returning();

    return updatedComment;
  }

  async unblockUser(blockerId: string, blockedId: string): Promise<void> {
    // Use the proper removeBlock implementation
    await this.removeBlock(blockerId, blockedId);
    console.log(`User ${blockerId} unblocked user ${blockedId}`);
  }

  async createNotification(notification: InsertNotification): Promise<Notification> {
    const [newNotification] = await db.insert(notifications).values(notification).returning();
    return newNotification;
  }

  async getNotifications(userId: string): Promise<Notification[]> {
    return await db
      .select()
      .from(notifications)
      .where(eq(notifications.userId, userId))
      .orderBy(desc(notifications.creadoEn));
  }

  async markNotificationAsRead(notificationId: string): Promise<void> {
    await db
      .update(notifications)
      .set({ isRead: true })
      .where(eq(notifications.id, notificationId));
  }

  async markAllNotificationsAsRead(userId: string): Promise<void> {
    await db
      .update(notifications)
      .set({ isRead: true })
      .where(eq(notifications.userId, userId));
  }

  async getNotificationPreferences(userId: string): Promise<any> {
    let prefs = await db
      .select()
      .from(notificationPreferences)
      .where(eq(notificationPreferences.userId, userId))
      .limit(1);
    
    if (prefs.length === 0) {
      // Create default preferences if they don't exist
      return await this.createDefaultNotificationPreferences(userId);
    }
    
    return prefs[0];
  }

  async updateNotificationPreferences(userId: string, preferences: any): Promise<any> {
    const [updatedPrefs] = await db
      .update(notificationPreferences)
      .set({
        ...preferences,
        actualizadoEn: new Date()
      })
      .where(eq(notificationPreferences.userId, userId))
      .returning();
    
    return updatedPrefs;
  }

  async createDefaultNotificationPreferences(userId: string): Promise<any> {
    const [newPrefs] = await db
      .insert(notificationPreferences)
      .values({
        userId,
        appointmentCreated: true,
        appointmentConfirmed: true,
        appointmentCancelled: true,
        appointmentRejected: true,
        appointmentReminder: true,
        newFollower: true,
        newLike: true,
        newComment: true,
        enablePushNotifications: true,
        enableSmsNotifications: true,
        enableEmailNotifications: false,
        quietHoursStart: "22:00",
        quietHoursEnd: "08:00",
        enableQuietHours: true
      })
      .returning();
    
    return newPrefs;
  }

  async createPushSubscription(subscription: any): Promise<any> {
    const [newSubscription] = await db
      .insert(pushSubscriptions)
      .values(subscription)
      .returning();
    
    return newSubscription;
  }

  async getPushSubscriptions(userId: string): Promise<any[]> {
    return await db
      .select()
      .from(pushSubscriptions)
      .where(and(
        eq(pushSubscriptions.userId, userId),
        eq(pushSubscriptions.isActive, true)
      ));
  }

  async removePushSubscription(userId: string, endpoint: string): Promise<void> {
    await db
      .update(pushSubscriptions)
      .set({ isActive: false })
      .where(and(
        eq(pushSubscriptions.userId, userId),
        eq(pushSubscriptions.endpoint, endpoint)
      ));
  }

  // Auto-update appointment statuses based on time
  async updateAppointmentStatuses(): Promise<void> {
    try {
      const now = new Date();
      
      // Get all confirmed appointments that should be marked as "próxima" (within 24 hours)
      const confirmedAppointments = await db
        .select()
        .from(appointments)
        .where(
          and(
            eq(appointments.estado, "confirmada"),
            lte(appointments.fecha, new Date(now.getTime() + 24 * 60 * 60 * 1000)) // within 24 hours
          )
        );

      // Update confirmed appointments to "próxima"
      for (const appointment of confirmedAppointments) {
        await db
          .update(appointments)
          .set({ estado: "próxima" })
          .where(eq(appointments.id, appointment.id));

        // Get barber and business details for location info
        const barber = await this.getBarber(appointment.barberId);
        let locationInfo = "";
        
        if (barber) {
          // Get business info for barber
          const businesses = await this.getBusinessesByOwner(barber.userId);
          if (businesses.length > 0) {
            const business = businesses[0];
            locationInfo = ` en ${business.nombre}`;
            if (business.direccion) {
              locationInfo += ` (${business.direccion})`;
            }
          }
        }
        
        // Format date and time in Spanish
        const appointmentDate = new Date(appointment.fecha);
        const dateStr = appointmentDate.toLocaleDateString('es-ES', { 
          weekday: 'long', 
          year: 'numeric', 
          month: 'long', 
          day: 'numeric' 
        });
        const timeStr = appointmentDate.toLocaleTimeString('es-ES', { 
          hour: '2-digit', 
          minute: '2-digit' 
        });

        // Create notification for client
        await this.createNotification({
          userId: appointment.clienteId,
          title: "Cita Próxima",
          message: `Tu cita está próxima para el ${dateStr} a las ${timeStr}${locationInfo}`,
          type: "appointment_confirmed",
          relatedId: appointment.id,
        });
      }

      // Get all "próxima" appointments that have passed their scheduled time
      const completedAppointments = await db
        .select()
        .from(appointments)
        .where(
          and(
            eq(appointments.estado, "próxima"),
            lte(appointments.fecha, now) // appointment time has passed
          )
        );

      // Update past appointments to "completada"
      for (const appointment of completedAppointments) {
        await db
          .update(appointments)
          .set({ estado: "completada" })
          .where(eq(appointments.id, appointment.id));

        // Create notification for client
        await this.createNotification({
          userId: appointment.clienteId,
          title: "Cita Completada",
          message: `Tu cita ha sido marcada como completada. ¡No olvides dejar una reseña!`,
          type: "appointment_confirmed",
          relatedId: appointment.id,
        });
      }

      console.log(`Updated ${confirmedAppointments.length} appointments to "próxima" and ${completedAppointments.length} to "completada"`);
    } catch (error) {
      console.error('Error updating appointment statuses:', error);
    }
  }

  // Duplicate method removed - using first implementation

  // Duplicate method removed - using first implementation

  async deleteConversationForUser(conversationId: string, userId: string): Promise<boolean> {
    console.log('🗑️ STORAGE: Deleting conversation for user:', conversationId, 'userId:', userId);
    
    try {
      // Get the conversation to check if user is sender or receiver
      const conversation = await db
        .select()
        .from(chatConversations)
        .where(eq(chatConversations.id, conversationId))
        .limit(1);

      if (conversation.length === 0) {
        console.log('🗑️ STORAGE: Conversation not found');
        return false;
      }

      const conv = conversation[0];
      const isSender = conv.senderId === userId;
      const isReceiver = conv.receiverId === userId;

      if (!isSender && !isReceiver) {
        console.log('🗑️ STORAGE: User not part of this conversation');
        return false;
      }

      // Update the appropriate deletion flag
      if (isSender) {
        await db
          .update(chatConversations)
          .set({ deletedBySender: true })
          .where(eq(chatConversations.id, conversationId));
        console.log('🗑️ STORAGE: Conversation deleted for sender');
      } else {
        await db
          .update(chatConversations)
          .set({ deletedByReceiver: true })
          .where(eq(chatConversations.id, conversationId));
        console.log('🗑️ STORAGE: Conversation deleted for receiver');
      }

      // Check if both users have deleted the conversation
      const updatedConv = await db
        .select()
        .from(chatConversations)
        .where(eq(chatConversations.id, conversationId))
        .limit(1);

      if (updatedConv.length > 0 && updatedConv[0].deletedBySender && updatedConv[0].deletedByReceiver) {
        console.log('🗑️ STORAGE: Both users deleted conversation - removing completely');
        
        // Delete all messages
        await db
          .delete(chatMessages)
          .where(eq(chatMessages.conversationId, conversationId));

        // Delete the conversation
        await db
          .delete(chatConversations)
          .where(eq(chatConversations.id, conversationId));
      }

      return true;
    } catch (error) {
      console.error('🗑️ STORAGE ERROR deleting conversation:', error);
      throw error;
    }
  }

  // Content moderation methods
  async hidePost(userId: string, postId: string): Promise<void> {
    // In a real app, this would store hidden posts in a separate table
    // For now, we'll implement a simple solution using a user preferences table
    console.log(`User ${userId} hiding post ${postId}`);
  }

  async reportPost(userId: string, postId: string, reason: string): Promise<void> {
    // In a real app, this would store reports in a moderation queue
    console.log(`User ${userId} reported post ${postId} for: ${reason}`);
  }

  // Duplicate method removed - using first implementation at line 2478

  async getBlockedUsers(userId: string): Promise<any[]> {
    const result = await db.select({
      id: users.id,
      nombre: users.nombre,
      email: users.email,
      profileImageUrl: users.profileImageUrl,
      blockedAt: blockedUsers.blockedAt,
    })
    .from(blockedUsers)
    .innerJoin(users, eq(blockedUsers.blockedId, users.id))
    .where(eq(blockedUsers.blockerId, userId));
    
    return result;
  }

  async getHiddenPosts(userId: string): Promise<any[]> {
    const result = await db.select({
      id: posts.id,
      content: posts.content,
      imageUrls: posts.imageUrls,
      creadoEn: posts.creadoEn,
      hiddenAt: hiddenPosts.hiddenAt,
      autorId: users.id,
      autorNombre: users.nombre,
      autorProfileImageUrl: users.profileImageUrl,
    })
    .from(hiddenPosts)
    .innerJoin(posts, eq(hiddenPosts.postId, posts.id))
    .innerJoin(users, eq(posts.userId, users.id))
    .where(eq(hiddenPosts.userId, userId))
    .orderBy(desc(hiddenPosts.hiddenAt));
    
    return result.map(row => ({
      ...row,
      autor: {
        id: row.autorId,
        nombre: row.autorNombre,
        profileImageUrl: row.autorProfileImageUrl,
      }
    }));
  }

  async getReportedPosts(userId: string): Promise<any[]> {
    const result = await db.select({
      id: posts.id,
      content: posts.content,
      imageUrls: posts.imageUrls,
      creadoEn: posts.creadoEn,
      reportedAt: reports.createdAt,
      autorId: users.id,
      autorNombre: users.nombre,
      autorProfileImageUrl: users.profileImageUrl,
    })
    .from(reports)
    .innerJoin(posts, eq(reports.targetId, posts.id))
    .innerJoin(users, eq(posts.userId, users.id))
    .where(
      and(
        eq(reports.reporterId, userId),
        eq(reports.targetType, "post")
      )
    )
    .orderBy(desc(reports.createdAt));
    
    return result.map(row => ({
      ...row,
      autor: {
        id: row.autorId,
        nombre: row.autorNombre,
        profileImageUrl: row.autorProfileImageUrl,
      }
    }));
  }

  // User restrictions management
  async getHiddenUsers(userId: string): Promise<any[]> {
    // Get users whose posts have been hidden by the current user
    const result = await db.select({
      id: users.id,
      nombre: users.nombre,
      email: users.email,
      profileImageUrl: users.profileImageUrl,
      hiddenAt: hiddenPosts.hiddenAt,
    })
    .from(hiddenPosts)
    .innerJoin(posts, eq(hiddenPosts.postId, posts.id))
    .innerJoin(users, eq(posts.userId, users.id))
    .where(eq(hiddenPosts.userId, userId))
    .groupBy(users.id, users.nombre, users.email, users.profileImageUrl, hiddenPosts.hiddenAt)
    .orderBy(desc(hiddenPosts.hiddenAt));
    
    return result;
  }

  async getReportedUsers(userId: string): Promise<any[]> {
    // Get users who have been reported by the current user
    const result = await db.select({
      id: users.id,
      nombre: users.nombre,
      email: users.email,
      profileImageUrl: users.profileImageUrl,
      reportedAt: reports.createdAt,
    })
    .from(reports)
    .innerJoin(users, eq(reports.targetId, users.id))
    .where(
      and(
        eq(reports.reporterId, userId),
        eq(reports.targetType, "user")
      )
    )
    .orderBy(desc(reports.createdAt));
    
    return result;
  }

  async unhideUser(userId: string, targetUserId: string): Promise<void> {
    // Get all post IDs from the target user
    const targetUserPosts = await db.select({ id: posts.id })
      .from(posts)
      .where(eq(posts.userId, targetUserId));
    
    const postIds = targetUserPosts.map(post => post.id);
    
    if (postIds.length > 0) {
      // Remove all hidden posts from the target user
      await db.delete(hiddenPosts)
        .where(
          and(
            eq(hiddenPosts.userId, userId),
            inArray(hiddenPosts.postId, postIds)
          )
        );
    }
  }

  async unreportUser(userId: string, targetUserId: string): Promise<void> {
    // Remove all reports made by userId against targetUserId
    await db.delete(reports)
      .where(
        and(
          eq(reports.reporterId, userId),
          eq(reports.targetId, targetUserId)
        )
      );
  }

  async unhidePost(userId: string, postId: string): Promise<void> {
    await db.delete(hiddenPosts)
      .where(and(
        eq(hiddenPosts.userId, userId),
        eq(hiddenPosts.postId, postId)
      ));
  }

  async undoReportPost(userId: string, postId: string): Promise<void> {
    await db.delete(reportedPosts)
      .where(and(
        eq(reportedPosts.userId, userId),
        eq(reportedPosts.postId, postId)
      ));
  }

  // Favorites - Barbers
  async addFavoriteBarber(userId: string, barberId: string): Promise<FavoriteBarber> {
    const [favorite] = await db.insert(favoriteBarbers)
      .values({ userId, barberId })
      .returning();
    return favorite;
  }

  async removeFavoriteBarber(userId: string, barberId: string): Promise<void> {
    await db.delete(favoriteBarbers)
      .where(and(
        eq(favoriteBarbers.userId, userId),
        eq(favoriteBarbers.barberId, barberId)
      ));
  }

  async getFavoriteBarbers(userId: string): Promise<any[]> {
    const result = await db.select({
      id: favoriteBarbers.id,
      barberId: favoriteBarbers.barberId,
      creadoEn: favoriteBarbers.creadoEn,
      barber: {
        id: barbers.id,
        bio: barbers.bio,
        fotoUrl: barbers.fotoUrl,
        rating: barbers.rating,
        totalReviews: barbers.totalReviews,
        specialties: barbers.specialties,
        user: {
          id: users.id,
          nombre: users.nombre,
          profileImageUrl: users.profileImageUrl,
        },
        business: {
          id: businesses.id,
          nombre: businesses.nombre,
          direccion: businesses.direccion,
          logoUrl: businesses.logoUrl,
        }
      }
    })
    .from(favoriteBarbers)
    .innerJoin(barbers, eq(favoriteBarbers.barberId, barbers.id))
    .innerJoin(users, eq(barbers.userId, users.id))
    .innerJoin(businesses, eq(barbers.businessId, businesses.id))
    .where(eq(favoriteBarbers.userId, userId))
    .orderBy(desc(favoriteBarbers.creadoEn));

    return result;
  }

  async isFavoriteBarber(userId: string, barberId: string): Promise<boolean> {
    const result = await db.select()
      .from(favoriteBarbers)
      .where(and(
        eq(favoriteBarbers.userId, userId),
        eq(favoriteBarbers.barberId, barberId)
      ))
      .limit(1);
    
    return result.length > 0;
  }

  // Favorites - Services
  async addFavoriteService(userId: string, serviceId: string): Promise<FavoriteService> {
    const [favorite] = await db.insert(favoriteServices)
      .values({ userId, serviceId })
      .returning();
    return favorite;
  }

  async removeFavoriteService(userId: string, serviceId: string): Promise<void> {
    await db.delete(favoriteServices)
      .where(and(
        eq(favoriteServices.userId, userId),
        eq(favoriteServices.serviceId, serviceId)
      ));
  }

  async getFavoriteServices(userId: string): Promise<any[]> {
    const result = await db.select({
      id: favoriteServices.id,
      serviceId: favoriteServices.serviceId,
      creadoEn: favoriteServices.creadoEn,
      service: {
        id: services.id,
        nombre: services.nombre,
        descripcion: services.descripcion,
        precio: services.precio,
        duracionMin: services.duracionMin,
        business: {
          id: businesses.id,
          nombre: businesses.nombre,
          direccion: businesses.direccion,
          logoUrl: businesses.logoUrl,
        }
      }
    })
    .from(favoriteServices)
    .innerJoin(services, eq(favoriteServices.serviceId, services.id))
    .innerJoin(businesses, eq(services.businessId, businesses.id))
    .where(eq(favoriteServices.userId, userId))
    .orderBy(desc(favoriteServices.creadoEn));

    return result;
  }

  async isFavoriteService(userId: string, serviceId: string): Promise<boolean> {
    const result = await db.select()
      .from(favoriteServices)
      .where(and(
        eq(favoriteServices.userId, userId),
        eq(favoriteServices.serviceId, serviceId)
      ))
      .limit(1);
    
    return result.length > 0;
  }

  // Favorites - Businesses
  async addFavoriteBusiness(userId: string, businessId: string): Promise<FavoriteBusiness> {
    const [favorite] = await db.insert(favoriteBusinesses)
      .values({ userId, businessId })
      .returning();
    return favorite;
  }

  async removeFavoriteBusiness(userId: string, businessId: string): Promise<void> {
    await db.delete(favoriteBusinesses)
      .where(and(
        eq(favoriteBusinesses.userId, userId),
        eq(favoriteBusinesses.businessId, businessId)
      ));
  }

  async getFavoriteBusinesses(userId: string): Promise<any[]> {
    const result = await db.select({
      id: favoriteBusinesses.id,
      businessId: favoriteBusinesses.businessId,
      creadoEn: favoriteBusinesses.creadoEn,
      business: {
        id: businesses.id,
        nombre: businesses.nombre,
        direccion: businesses.direccion,
        logoUrl: businesses.logoUrl,
        description: businesses.description,
        phone: businesses.phone,
        email: businesses.email,
        rating: businesses.rating,
        totalReviews: businesses.totalReviews,
        latitude: businesses.latitude,
        longitude: businesses.longitude,
      }
    })
    .from(favoriteBusinesses)
    .innerJoin(businesses, eq(favoriteBusinesses.businessId, businesses.id))
    .where(eq(favoriteBusinesses.userId, userId))
    .orderBy(desc(favoriteBusinesses.creadoEn));

    return result;
  }

  async isFavoriteBusiness(userId: string, businessId: string): Promise<boolean> {
    const result = await db.select()
      .from(favoriteBusinesses)
      .where(and(
        eq(favoriteBusinesses.userId, userId),
        eq(favoriteBusinesses.businessId, businessId)
      ))
      .limit(1);
    
    return result.length > 0;
  }

  // ========================================
  // NEW MODERATION SYSTEM IMPLEMENTATION
  // ========================================

  // A) BLOCK SYSTEM - Mutual blocking in feed/posts
  async createBlock(blockerId: string, blockedId: string): Promise<Block> {
    const [block] = await db.insert(blocks).values({
      blockerId,
      blockedId
    }).returning();
    
    // Soft-hide historical comments from blocked user on blocker's posts
    await db.update(postComments)
      .set({ visibility: 'hidden_by_block' })
      .where(and(
        eq(postComments.userId, blockedId),
        inArray(postComments.postId, 
          db.select({ id: posts.id }).from(posts).where(eq(posts.userId, blockerId))
        )
      ));
    
    return block;
  }

  async removeBlock(blockerId: string, blockedId: string): Promise<void> {
    await db.delete(blocks)
      .where(and(
        eq(blocks.blockerId, blockerId),
        eq(blocks.blockedId, blockedId)
      ));
      
    // Restore previously hidden comments
    await db.update(postComments)
      .set({ visibility: 'public' })
      .where(and(
        eq(postComments.userId, blockedId),
        eq(postComments.visibility, 'hidden_by_block'),
        inArray(postComments.postId, 
          db.select({ id: posts.id }).from(posts).where(eq(posts.userId, blockerId))
        )
      ));
  }

  async isBlocked(userId1: string, userId2: string): Promise<boolean> {
    const result = await db.select()
      .from(blocks)
      .where(or(
        and(eq(blocks.blockerId, userId1), eq(blocks.blockedId, userId2)),
        and(eq(blocks.blockerId, userId2), eq(blocks.blockedId, userId1))
      ))
      .limit(1);
    
    return result.length > 0;
  }

  async getBlockedByUser(userId: string): Promise<any[]> {
    const result = await db.select({
      id: users.id,
      nombre: users.nombre,
      email: users.email,
      profileImageUrl: users.profileImageUrl,
      rol: users.rol,
      creadoEn: users.creadoEn,
      blockedAt: blocks.createdAt,
    })
    .from(blocks)
    .innerJoin(users, eq(blocks.blockedId, users.id))
    .where(eq(blocks.blockerId, userId))
    .orderBy(desc(blocks.createdAt));

    return result;
  }

  // B) RESTRICTION SYSTEM - Owner approval for comments/interactions
  async createRestriction(restrictorId: string, restrictedId: string): Promise<Restriction> {
    const [restriction] = await db.insert(restrictions).values({
      restrictorId,
      restrictedId
    }).returning();
    
    return restriction;
  }

  async removeRestriction(restrictorId: string, restrictedId: string): Promise<void> {
    await db.delete(restrictions)
      .where(and(
        eq(restrictions.restrictorId, restrictorId),
        eq(restrictions.restrictedId, restrictedId)
      ));
  }

  async isRestricted(restrictorId: string, restrictedId: string): Promise<boolean> {
    const result = await db.select()
      .from(restrictions)
      .where(and(
        eq(restrictions.restrictorId, restrictorId),
        eq(restrictions.restrictedId, restrictedId)
      ))
      .limit(1);
    
    return result.length > 0;
  }

  async getRestrictedByUser(userId: string): Promise<User[]> {
    const result = await db.select({
      id: users.id,
      nombre: users.nombre,
      email: users.email,
      profileImageUrl: users.profileImageUrl,
      rol: users.rol,
      creadoEn: users.creadoEn,
    })
    .from(restrictions)
    .innerJoin(users, eq(restrictions.restrictedId, users.id))
    .where(eq(restrictions.restrictorId, userId))
    .orderBy(desc(restrictions.createdAt));

    return result;
  }

  // C) REPORTS SYSTEM - Content/user reporting for moderation
  async createReport(reportData: InsertReport): Promise<Report> {
    const [report] = await db.insert(reports).values(reportData).returning();
    return report;
  }

  async getReports(filters?: { status?: string; targetType?: string }): Promise<Report[]> {
    let query = db.select().from(reports);
    
    if (filters?.status) {
      query = query.where(eq(reports.status, filters.status as any));
    }
    
    if (filters?.targetType) {
      query = query.where(eq(reports.targetType, filters.targetType as any));
    }
    
    return await query.orderBy(desc(reports.createdAt));
  }

  async updateReportStatus(reportId: string, status: string, underReview: boolean): Promise<Report> {
    const [report] = await db.update(reports)
      .set({ 
        status: status as any,
        underReview 
      })
      .where(eq(reports.id, reportId))
      .returning();
    
    return report;
  }

  async getReportsByReporter(reporterId: string): Promise<Report[]> {
    return await db.select()
      .from(reports)
      .where(eq(reports.reporterId, reporterId))
      .orderBy(desc(reports.createdAt));
  }

  // D) MODERATION ACTIONS - Admin actions on reports
  async createModerationAction(actionData: InsertModerationAction): Promise<ModerationAction> {
    const [action] = await db.insert(moderationActions).values(actionData).returning();
    return action;
  }

  async getModerationActions(reportId: string): Promise<ModerationAction[]> {
    return await db.select()
      .from(moderationActions)
      .where(eq(moderationActions.reportId, reportId))
      .orderBy(desc(moderationActions.createdAt));
  }

  // COMMENT VISIBILITY MANAGEMENT - For restriction system
  async updateCommentVisibility(commentId: string, visibility: string): Promise<void> {
    await db.update(postComments)
      .set({ visibility: visibility as any })
      .where(eq(postComments.id, commentId));
  }

  async approveComment(commentId: string): Promise<void> {
    await db.update(postComments)
      .set({ visibility: 'public' })
      .where(eq(postComments.id, commentId));
  }

  async hideCommentByOwner(commentId: string): Promise<void> {
    await db.update(postComments)
      .set({ visibility: 'hidden_by_owner' })
      .where(eq(postComments.id, commentId));
  }

  // HELPER FUNCTIONS - Checking restrictions for feed/posts
  async getFilteredPosts(currentUserId: string, originalPosts: any[]): Promise<any[]> {
    if (!originalPosts || originalPosts.length === 0) return [];
    
    // Get all users that current user has blocked or been blocked by using the blocks table
    const blockedUserIds = await db.select({ userId: blocks.blockedId })
      .from(blocks)
      .where(eq(blocks.blockerId, currentUserId));
      
    const blockedByUserIds = await db.select({ userId: blocks.blockerId })
      .from(blocks)
      .where(eq(blocks.blockedId, currentUserId));
      
    const allBlockedIds = [
      ...blockedUserIds.map(b => b.userId),
      ...blockedByUserIds.map(b => b.userId)
    ];
    
    // Filter out posts from blocked users
    const filteredPosts = originalPosts.filter(post => 
      !allBlockedIds.includes(post.userId || post.author?.id)
    );
    
    return filteredPosts;
  }

  async canInteractWithPost(currentUserId: string, postAuthorId: string): Promise<boolean> {
    // Check if users are blocked
    return !(await this.isBlocked(currentUserId, postAuthorId));
  }

  async shouldNotifyUser(fromUserId: string, toUserId: string, interactionType: string): Promise<boolean> {
    // Don't notify if users are blocked
    if (await this.isBlocked(fromUserId, toUserId)) {
      return false;
    }
    
    // Don't notify if restricted user likes/comments on restrictor's posts
    if (['like', 'comment'].includes(interactionType)) {
      if (await this.isRestricted(toUserId, fromUserId)) {
        return false;
      }
    }
    
    return true;
  }

  // Session Management
  async createSession(sessionId: string, userId: string, userRole: string): Promise<void> {
    const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // 30 days
    await db.insert(sessions).values({
      id: sessionId,
      userId,
      userRole,
      expiresAt
    });
  }

  async getSession(sessionId: string): Promise<{ userId: string; userRole: string } | null> {
    const [session] = await db.select()
      .from(sessions)
      .where(and(
        eq(sessions.id, sessionId),
        gt(sessions.expiresAt, new Date())
      ));
    
    if (session) {
      return {
        userId: session.userId,
        userRole: session.userRole
      };
    }
    return null;
  }

  async deleteSession(sessionId: string): Promise<void> {
    await db.delete(sessions).where(eq(sessions.id, sessionId));
  }

  async cleanExpiredSessions(): Promise<void> {
    await db.delete(sessions).where(lt(sessions.expiresAt, new Date()));
  }
}

export const storage = new DatabaseStorage();