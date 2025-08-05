import {
  users,
  businesses,
  services,
  barbers,
  appointments,
  posts,
  reviews,
  follows,
  chatConversations,
  chatMessages,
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
  type Post,
  type InsertPost,
  type Review,
  type InsertReview,
  type ChatConversation,
  type InsertChatConversation,
  type ChatMessage,
  type InsertChatMessage,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, asc, like, and, gte, lte, sql, or, inArray } from "drizzle-orm";

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, user: Partial<InsertUser>): Promise<User>;

  // Businesses
  getBusiness(id: string): Promise<Business | undefined>;
  getBusinessesByOwner(ownerId: string): Promise<Business[]>;
  createBusiness(business: InsertBusiness): Promise<Business>;
  updateBusiness(id: string, business: Partial<InsertBusiness>): Promise<Business>;
  searchBusinesses(query: string): Promise<Business[]>;

  // Services
  getService(id: string): Promise<Service | undefined>;
  getServicesByBusiness(businessId: string): Promise<Service[]>;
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
  createAppointment(appointment: InsertAppointment): Promise<Appointment>;
  updateAppointment(id: string, appointment: Partial<InsertAppointment>): Promise<Appointment>;

  // Posts
  getPost(id: string): Promise<Post | undefined>;
  getFeedPosts(limit?: number): Promise<Post[]>;
  getPostsByBarber(barberId: string): Promise<Post[]>;
  createPost(post: InsertPost): Promise<Post>;
  updatePost(id: string, post: Partial<InsertPost>): Promise<Post>;
  deletePost(id: string): Promise<void>;

  // Reviews
  getReview(id: string): Promise<Review | undefined>;
  getReviewsByBarber(barberId: string): Promise<Review[]>;
  createReview(review: InsertReview): Promise<Review>;

  // Follows
  followUser(followerId: string, followingId: string): Promise<void>;
  unfollowUser(followerId: string, followingId: string): Promise<void>;
  isFollowing(followerId: string, followingId: string): Promise<boolean>;

  // Dashboard metrics
  getBarberMetrics(barberId: string): Promise<{
    totalAppointments: number;
    monthlyIncome: number;
    rating: number;
    completionRate: number;
  }>;
}

export class DatabaseStorage implements IStorage {
  // Users
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async updateUser(id: string, updateUser: Partial<InsertUser>): Promise<User> {
    const [user] = await db
      .update(users)
      .set(updateUser)
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  // Businesses
  async getBusiness(id: string): Promise<Business | undefined> {
    const [business] = await db.select().from(businesses).where(eq(businesses.id, id));
    return business;
  }

  async getBusinessesByOwner(ownerId: string): Promise<Business[]> {
    return await db.select().from(businesses).where(eq(businesses.duennoId, ownerId));
  }

  async createBusiness(insertBusiness: InsertBusiness): Promise<Business> {
    const [business] = await db.insert(businesses).values(insertBusiness).returning();
    return business;
  }

  async updateBusiness(id: string, updateBusiness: Partial<InsertBusiness>): Promise<Business> {
    const [business] = await db
      .update(businesses)
      .set(updateBusiness)
      .where(eq(businesses.id, id))
      .returning();
    return business;
  }

  async searchBusinesses(query: string): Promise<Business[]> {
    return await db
      .select()
      .from(businesses)
      .where(like(businesses.nombre, `%${query}%`))
      .orderBy(asc(businesses.nombre));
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
      .where(and(eq(services.businessId, businessId), eq(services.isActive, true)))
      .orderBy(asc(services.nombre));
  }

  async createService(insertService: InsertService): Promise<Service> {
    const [service] = await db.insert(services).values(insertService).returning();
    return service;
  }

  async updateService(id: string, updateService: Partial<InsertService>): Promise<Service> {
    const [service] = await db
      .update(services)
      .set(updateService)
      .where(eq(services.id, id))
      .returning();
    return service;
  }

  async deleteService(id: string): Promise<void> {
    await db.update(services).set({ isActive: false }).where(eq(services.id, id));
  }

  // Barbers
  async getBarber(id: string): Promise<Barber | undefined> {
    const [barber] = await db.select().from(barbers).where(eq(barbers.id, id));
    return barber;
  }

  async getBarberByUserId(userId: string): Promise<Barber | undefined> {
    const [barber] = await db.select().from(barbers).where(eq(barbers.userId, userId));
    return barber;
  }

  async getBarbersByBusiness(businessId: string): Promise<Barber[]> {
    return await db
      .select()
      .from(barbers)
      .where(eq(barbers.businessId, businessId))
      .orderBy(desc(barbers.rating));
  }

  async createBarber(insertBarber: InsertBarber): Promise<Barber> {
    const [barber] = await db.insert(barbers).values(insertBarber).returning();
    return barber;
  }

  async updateBarber(id: string, updateBarber: Partial<InsertBarber>): Promise<Barber> {
    const [barber] = await db
      .update(barbers)
      .set(updateBarber)
      .where(eq(barbers.id, id))
      .returning();
    return barber;
  }

  async searchBarbers(query: string): Promise<Barber[]> {
    const results = await db
      .select({
        id: barbers.id,
        businessId: barbers.businessId,
        userId: barbers.userId,
        bio: barbers.bio,
        fotoUrl: barbers.fotoUrl,
        disponibilidad: barbers.disponibilidad,
        rating: barbers.rating,
        totalReviews: barbers.totalReviews,
        specialties: barbers.specialties,
        creadoEn: barbers.creadoEn,
      })
      .from(barbers)
      .innerJoin(users, eq(barbers.userId, users.id))
      .where(like(users.nombre, `%${query}%`))
      .orderBy(desc(barbers.rating));
    return results;
  }

  // Appointments
  async getAppointment(id: string): Promise<Appointment | undefined> {
    const [appointment] = await db.select().from(appointments).where(eq(appointments.id, id));
    return appointment;
  }

  async getAppointmentsByClient(clientId: string): Promise<Appointment[]> {
    return await db
      .select()
      .from(appointments)
      .where(eq(appointments.clienteId, clientId))
      .orderBy(desc(appointments.fecha));
  }

  async getAppointmentsByBarber(barberId: string): Promise<Appointment[]> {
    return await db
      .select()
      .from(appointments)
      .where(eq(appointments.barberId, barberId))
      .orderBy(desc(appointments.fecha));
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
          eq(appointments.estado, "confirmada")
        )
      )
      .orderBy(asc(appointments.fecha))
      .limit(10);
  }

  async createAppointment(insertAppointment: InsertAppointment): Promise<Appointment> {
    const [appointment] = await db.insert(appointments).values(insertAppointment).returning();
    return appointment;
  }

  async updateAppointment(id: string, updateAppointment: Partial<InsertAppointment>): Promise<Appointment> {
    const [appointment] = await db
      .update(appointments)
      .set(updateAppointment)
      .where(eq(appointments.id, id))
      .returning();
    return appointment;
  }

  // Posts
  async getPost(id: string): Promise<Post | undefined> {
    const [post] = await db.select().from(posts).where(eq(posts.id, id));
    return post;
  }

  async getFeedPosts(limit: number = 20): Promise<Post[]> {
    return await db
      .select()
      .from(posts)
      .orderBy(desc(posts.creadoEn))
      .limit(limit);
  }

  async getPostsByBarber(barberId: string): Promise<Post[]> {
    return await db
      .select()
      .from(posts)
      .where(eq(posts.barberId, barberId))
      .orderBy(desc(posts.creadoEn));
  }

  async createPost(insertPost: InsertPost): Promise<Post> {
    const [post] = await db.insert(posts).values(insertPost).returning();
    return post;
  }

  async updatePost(id: string, updatePost: Partial<InsertPost>): Promise<Post> {
    const [post] = await db
      .update(posts)
      .set({ ...updatePost, actualizadoEn: new Date() })
      .where(eq(posts.id, id))
      .returning();
    return post;
  }

  async deletePost(id: string): Promise<void> {
    await db.delete(posts).where(eq(posts.id, id));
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

  async createReview(insertReview: InsertReview): Promise<Review> {
    const [review] = await db.insert(reviews).values(insertReview).returning();
    
    // Update barber rating
    const avgRating = await db
      .select({ avg: sql<number>`avg(${reviews.rating})` })
      .from(reviews)
      .where(eq(reviews.barberId, insertReview.barberId));
    
    const totalReviews = await db
      .select({ count: sql<number>`count(*)` })
      .from(reviews)
      .where(eq(reviews.barberId, insertReview.barberId));

    await db
      .update(barbers)
      .set({ 
        rating: avgRating[0].avg.toFixed(2),
        totalReviews: totalReviews[0].count 
      })
      .where(eq(barbers.id, insertReview.barberId));

    return review;
  }

  // Follows
  async followUser(followerId: string, followingId: string): Promise<void> {
    await db.insert(follows).values({ followerId, followingId });
  }

  async unfollowUser(followerId: string, followingId: string): Promise<void> {
    await db
      .delete(follows)
      .where(and(eq(follows.followerId, followerId), eq(follows.followingId, followingId)));
  }

  async isFollowing(followerId: string, followingId: string): Promise<boolean> {
    const [result] = await db
      .select()
      .from(follows)
      .where(and(eq(follows.followerId, followerId), eq(follows.followingId, followingId)));
    return !!result;
  }

  // Dashboard metrics
  async getBarberMetrics(barberId: string): Promise<{
    totalAppointments: number;
    monthlyIncome: number;
    rating: number;
    completionRate: number;
  }> {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    
    // Total appointments this month
    const totalAppts = await db
      .select({ count: sql<number>`count(*)` })
      .from(appointments)
      .where(
        and(
          eq(appointments.barberId, barberId),
          gte(appointments.fecha, startOfMonth)
        )
      );

    // Monthly income
    const income = await db
      .select({ sum: sql<number>`sum(${appointments.totalPrice})` })
      .from(appointments)
      .where(
        and(
          eq(appointments.barberId, barberId),
          gte(appointments.fecha, startOfMonth),
          eq(appointments.estado, "completada")
        )
      );

    // Get barber rating
    const [barber] = await db
      .select({ rating: barbers.rating })
      .from(barbers)
      .where(eq(barbers.id, barberId));

    // Completion rate
    const completedAppts = await db
      .select({ count: sql<number>`count(*)` })
      .from(appointments)
      .where(
        and(
          eq(appointments.barberId, barberId),
          gte(appointments.fecha, startOfMonth),
          eq(appointments.estado, "completada")
        )
      );

    const totalAppointments = totalAppts[0].count || 0;
    const completedCount = completedAppts[0].count || 0;
    const completionRate = totalAppointments > 0 ? (completedCount / totalAppointments) * 100 : 0;

    return {
      totalAppointments,
      monthlyIncome: Number(income[0].sum || 0),
      rating: Number(barber?.rating || 0),
      completionRate: Math.round(completionRate),
    };
  }

  // Chat methods
  async createChatConversation(conversation: InsertChatConversation): Promise<ChatConversation> {
    const [newConversation] = await db.insert(chatConversations).values(conversation).returning();
    return newConversation;
  }

  async getChatConversationsByUser(userId: string): Promise<any[]> {
    return await db
      .select({
        id: chatConversations.id,
        clienteId: chatConversations.clienteId,
        barberId: chatConversations.barberId,
        appointmentId: chatConversations.appointmentId,
        status: chatConversations.status,
        lastMessageAt: chatConversations.lastMessageAt,
        participantName: sql<string>`CASE 
          WHEN ${chatConversations.clienteId} = ${userId} THEN barber_user.nombre
          ELSE cliente_user.nombre
        END`,
        participantAvatar: sql<string>`CASE 
          WHEN ${chatConversations.clienteId} = ${userId} THEN barber_user.avatar_url
          ELSE cliente_user.avatar_url
        END`,
        participantRole: sql<string>`CASE 
          WHEN ${chatConversations.clienteId} = ${userId} THEN barber_user.rol
          ELSE cliente_user.rol
        END`,
        lastMessage: sql<string>`(
          SELECT message FROM ${chatMessages} 
          WHERE conversation_id = ${chatConversations.id} 
          ORDER BY creado_en DESC LIMIT 1
        )`,
        unreadCount: sql<number>`(
          SELECT COUNT(*) FROM ${chatMessages} 
          WHERE conversation_id = ${chatConversations.id} 
          AND sender_id != ${userId}
          AND is_read = false
        )`,
      })
      .from(chatConversations)
      .leftJoin(users.as('cliente_user'), eq(chatConversations.clienteId, users.as('cliente_user').id))
      .leftJoin(users.as('barber_user'), eq(chatConversations.barberId, users.as('barber_user').id))
      .where(or(eq(chatConversations.clienteId, userId), eq(chatConversations.barberId, userId)))
      .orderBy(desc(chatConversations.lastMessageAt));
  }

  async getChatMessages(conversationId: string): Promise<any[]> {
    return await db
      .select({
        id: chatMessages.id,
        conversationId: chatMessages.conversationId,
        senderId: chatMessages.senderId,
        message: chatMessages.message,
        messageType: chatMessages.messageType,
        isRead: chatMessages.isRead,
        createdAt: chatMessages.creadoEn,
        senderName: users.nombre,
        senderAvatar: users.avatarUrl,
      })
      .from(chatMessages)
      .leftJoin(users, eq(chatMessages.senderId, users.id))
      .where(eq(chatMessages.conversationId, conversationId))
      .orderBy(asc(chatMessages.creadoEn));
  }

  async createChatMessage(message: InsertChatMessage): Promise<ChatMessage> {
    const [newMessage] = await db.insert(chatMessages).values(message).returning();
    
    // Update last message timestamp
    await db
      .update(chatConversations)
      .set({ lastMessageAt: new Date() })
      .where(eq(chatConversations.id, message.conversationId));
    
    return newMessage;
  }

  async getChatConversation(conversationId: string): Promise<any | null> {
    const [conversation] = await db
      .select({
        id: chatConversations.id,
        clienteId: chatConversations.clienteId,
        barberId: chatConversations.barberId,
        appointmentId: chatConversations.appointmentId,
        status: chatConversations.status,
        lastMessageAt: chatConversations.lastMessageAt,
        participantName: sql<string>`COALESCE(barber_user.nombre, cliente_user.nombre)`,
        participantAvatar: sql<string>`COALESCE(barber_user.avatar_url, cliente_user.avatar_url)`,
        participantRole: sql<string>`COALESCE(barber_user.rol, cliente_user.rol)`,
      })
      .from(chatConversations)
      .leftJoin(users.as('cliente_user'), eq(chatConversations.clienteId, users.as('cliente_user').id))
      .leftJoin(users.as('barber_user'), eq(chatConversations.barberId, users.as('barber_user').id))
      .where(eq(chatConversations.id, conversationId));
    
    return conversation || null;
  }

  async hasAppointmentBetweenUsers(clienteId: string, barberId: string): Promise<boolean> {
    const [appointment] = await db
      .select({ id: appointments.id })
      .from(appointments)
      .leftJoin(barbers, eq(appointments.barberId, barbers.id))
      .where(
        and(
          eq(appointments.clienteId, clienteId),
          eq(barbers.userId, barberId),
          inArray(appointments.estado, ["confirmada", "completada"])
        )
      )
      .limit(1);
    
    return !!appointment;
  }
}

export const storage = new DatabaseStorage();
