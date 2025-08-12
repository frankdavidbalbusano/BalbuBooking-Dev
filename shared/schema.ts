import { sql } from "drizzle-orm";
import { pgTable, text, varchar, decimal, integer, timestamp, uuid, pgEnum, boolean, jsonb } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const userRoleEnum = pgEnum("user_role", ["cliente", "barbero", "duenno"]);
export const appointmentStatusEnum = pgEnum("appointment_status", ["pendiente", "confirmada", "próxima", "completada", "cancelada"]);
export const invitationStatusEnum = pgEnum("invitation_status", ["pendiente", "aceptada", "rechazada"]);
export const achievementTypeEnum = pgEnum("achievement_type", ["milestone", "social", "business", "quality", "consistency"]);
export const achievementRarityEnum = pgEnum("achievement_rarity", ["common", "rare", "epic", "legendary"]);
export const reportTargetEnum = pgEnum("report_target", ["post", "comment", "user"]);
export const reportStatusEnum = pgEnum("report_status", ["OPEN", "IN_REVIEW", "ACTION_TAKEN", "CLOSED"]);
export const moderationActionEnum = pgEnum("moderation_action", ["REMOVE_CONTENT", "LIMIT_REACH", "WARN", "NO_ACTION"]);
export const commentVisibilityEnum = pgEnum("comment_visibility", ["public", "owner_only", "hidden_by_block", "hidden_by_owner"]);

export const users = pgTable("users", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  nombre: text("nombre").notNull(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  rol: userRoleEnum("rol").notNull().default("cliente"),
  profileImageUrl: text("profile_image_url"),
  phone: varchar("phone", { length: 20 }),
  followersCount: integer("followers_count").default(0),
  followingCount: integer("following_count").default(0),
  autoConfirmBookings: boolean("auto_confirm_bookings").notNull().default(false),
  acercaDe: text("acerca_de"), // About section for all users
  especialidades: text("especialidades").array(), // Specialties for barbers/owners
  creadoEn: timestamp("creado_en").defaultNow().notNull(),
});

export const businesses = pgTable("businesses", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  nombre: text("nombre").notNull(),
  direccion: text("direccion"), // Opcional para servicios a domicilio
  logoUrl: text("logo_url"),
  description: text("description"),
  phone: varchar("phone", { length: 20 }),
  email: varchar("email", { length: 255 }),
  website: text("website"),
  duennoId: uuid("duenno_id").references(() => users.id).notNull(),
  tipoServicio: text("tipo_servicio").notNull().default("fisico"), // "fisico", "domicilio", o "fisico_y_domicilio"
  ofreceServicioDomicilio: boolean("ofrece_servicio_domicilio").default(false),
  latitude: decimal("latitude", { precision: 10, scale: 8 }),
  longitude: decimal("longitude", { precision: 11, scale: 8 }),
  radioCobertura: integer("radio_cobertura").default(5), // km para servicios a domicilio
  workingHours: jsonb("working_hours"), // { monday: { open: "09:00", close: "18:00", closed: false }, ... }
  acceptsAppointments: boolean("accepts_appointments").default(true),
  allowsWalkIns: boolean("allows_walk_ins").default(false),
  rating: decimal("rating", { precision: 3, scale: 2 }).default("0.00"),
  totalReviews: integer("total_reviews").default(0),
  creadoEn: timestamp("creado_en").defaultNow().notNull(),
});

export const services = pgTable("services", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: uuid("user_id").references(() => users.id),
  businessId: uuid("business_id").references(() => businesses.id),
  barberId: uuid("barber_id").references(() => barbers.id),
  nombre: text("nombre").notNull(),
  descripcion: text("descripcion").notNull(),
  precio: decimal("precio", { precision: 10, scale: 2 }).notNull(),
  duracionMin: integer("duracion_min").notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  creadoEn: timestamp("creado_en").defaultNow().notNull(),
});

export const barbers = pgTable("barbers", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: uuid("user_id").references(() => users.id).notNull(),
  businessId: uuid("business_id").references(() => businesses.id).notNull(),
  bio: text("bio"),
  fotoUrl: text("foto_url"),
  disponibilidad: jsonb("disponibilidad"),
  scheduleType: text("schedule_type").default("estandar"), // "mananero", "estandar", "vespertino", "fines_semana"
  workingHours: jsonb("working_hours"), // { start: "09:00", end: "18:00", break_duration: 30 }
  workingDays: text("working_days").array().default(sql`ARRAY['monday', 'tuesday', 'wednesday', 'thursday', 'friday']`),
  rating: decimal("rating", { precision: 3, scale: 2 }).default("0.00"),
  totalReviews: integer("total_reviews").default(0),
  specialties: text("specialties").array(),
  creadoEn: timestamp("creado_en").defaultNow().notNull(),
});

export const appointments = pgTable("appointments", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  clienteId: uuid("cliente_id").references(() => users.id).notNull(),
  barberId: uuid("barber_id").references(() => barbers.id).notNull(),
  serviceId: uuid("service_id").references(() => services.id), // Made optional for multi-service support
  fecha: timestamp("fecha").notNull(),
  estado: appointmentStatusEnum("estado").default("pendiente").notNull(),
  notes: text("notes"),
  totalPrice: decimal("total_price", { precision: 10, scale: 2 }).notNull(),
  totalDuration: integer("total_duration").notNull(), // Total duration in minutes for all services
  creadoEn: timestamp("creado_en").defaultNow().notNull(),
});

// Junction table for multiple services per appointment
export const appointmentServices = pgTable("appointment_services", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  appointmentId: uuid("appointment_id").references(() => appointments.id).notNull(),
  serviceId: uuid("service_id").references(() => services.id).notNull(),
  serviceName: text("service_name").notNull(), // Store service name at time of booking
  servicePrice: decimal("service_price", { precision: 10, scale: 2 }).notNull(), // Store price at time of booking
  serviceDuration: integer("service_duration").notNull(), // Store duration at time of booking
  orderIndex: integer("order_index").notNull().default(0), // Order of services within appointment
  creadoEn: timestamp("creado_en").defaultNow().notNull(),
});

export const invitations = pgTable("invitations", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  businessId: uuid("business_id").references(() => businesses.id).notNull(),
  emailBarbero: varchar("email_barbero", { length: 255 }).notNull(),
  estado: invitationStatusEnum("estado").default("pendiente").notNull(),
  creadoEn: timestamp("creado_en").defaultNow().notNull(),
});



// Posts system  
export const posts = pgTable("posts", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: uuid("user_id").references(() => users.id).notNull(),
  content: text("content").notNull(),
  imageUrls: text("image_urls").array(), // Array of image URLs (max 3)
  likesCount: integer("likes_count").default(0),
  commentsCount: integer("comments_count").default(0),
  sharesCount: integer("shares_count").default(0),
  creadoEn: timestamp("creado_en").defaultNow().notNull(),
});

// Likes system
export const postLikes = pgTable("post_likes", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  postId: uuid("post_id").references(() => posts.id).notNull(),
  userId: uuid("user_id").references(() => users.id).notNull(),
  creadoEn: timestamp("creado_en").defaultNow().notNull(),
});

export const commentLikes = pgTable("comment_likes", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  commentId: uuid("comment_id").references(() => postComments.id).notNull(),
  userId: uuid("user_id").references(() => users.id).notNull(),
  creadoEn: timestamp("creado_en").defaultNow().notNull(),
});

// Comments system
export const postComments = pgTable("post_comments", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  postId: uuid("post_id").references(() => posts.id).notNull(),
  userId: uuid("user_id").references(() => users.id).notNull(),
  parentCommentId: uuid("parent_comment_id").references(() => postComments.id), // For nested replies
  content: text("content").notNull(),
  visibility: commentVisibilityEnum("visibility").default("public").notNull(),
  likesCount: integer("likes_count").default(0),
  creadoEn: timestamp("creado_en").defaultNow().notNull(),
});

// User stats for followers/following counts
export const userStats = pgTable("user_stats", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: uuid("user_id").references(() => users.id).notNull().unique(),
  followersCount: integer("followers_count").default(0),
  followingCount: integer("following_count").default(0),
  postsCount: integer("posts_count").default(0),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const reviews = pgTable("reviews", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  appointmentId: uuid("appointment_id").references(() => appointments.id).notNull(),
  clienteId: uuid("cliente_id").references(() => users.id).notNull(),
  barberId: uuid("barber_id").references(() => barbers.id).notNull(),
  rating: integer("rating").notNull(),
  comment: text("comment"),
  creadoEn: timestamp("creado_en").defaultNow().notNull(),
});

// Chat system
export const chatConversations = pgTable("chat_conversations", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  senderId: uuid("sender_id").references(() => users.id).notNull(), // Who initiated the conversation
  receiverId: uuid("receiver_id").references(() => users.id).notNull(), // Who received the request
  appointmentId: uuid("appointment_id").references(() => appointments.id), // null if no appointment
  status: text("status", { enum: ["pending", "active", "rejected", "blocked"] }).default("pending").notNull(),
  lastMessageAt: timestamp("last_message_at").defaultNow().notNull(),
  deletedBySender: boolean("deleted_by_sender").default(false).notNull(), // If sender deleted the conversation from their view
  deletedByReceiver: boolean("deleted_by_receiver").default(false).notNull(), // If receiver deleted the conversation from their view
  creadoEn: timestamp("creado_en").defaultNow().notNull(),
});

export const chatMessages = pgTable("chat_messages", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  conversationId: uuid("conversation_id").references(() => chatConversations.id).notNull(),
  senderId: uuid("sender_id").references(() => users.id).notNull(),
  message: text("message").notNull(),
  messageType: text("message_type", { enum: ["text", "image", "system"] }).default("text").notNull(),
  isDelivered: boolean("is_delivered").default(true).notNull(), // Message delivered (1 paloma)
  isRead: boolean("is_read").default(false).notNull(), // Message read (2 palomas)
  creadoEn: timestamp("creado_en").defaultNow().notNull(),
});

// Chat relationships - tracks users who can message each other directly
export const chatRelationships = pgTable("chat_relationships", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  user1Id: uuid("user1_id").references(() => users.id).notNull(),
  user2Id: uuid("user2_id").references(() => users.id).notNull(),
  creadoEn: timestamp("creado_en").defaultNow().notNull(),
});

export const follows = pgTable("follows", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  followerId: uuid("follower_id").references(() => users.id).notNull(),
  followingId: uuid("following_id").references(() => users.id).notNull(),
  creadoEn: timestamp("creado_en").defaultNow().notNull(),
});

// Favorites system
export const favoriteBarbers = pgTable("favorite_barbers", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: uuid("user_id").references(() => users.id).notNull(),
  barberId: uuid("barber_id").references(() => barbers.id).notNull(),
  creadoEn: timestamp("creado_en").defaultNow().notNull(),
});

export const favoriteServices = pgTable("favorite_services", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: uuid("user_id").references(() => users.id).notNull(),
  serviceId: uuid("service_id").references(() => services.id).notNull(),
  creadoEn: timestamp("creado_en").defaultNow().notNull(),
});

export const favoriteBusinesses = pgTable("favorite_businesses", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: uuid("user_id").references(() => users.id).notNull(),
  businessId: uuid("business_id").references(() => businesses.id).notNull(),
  creadoEn: timestamp("creado_en").defaultNow().notNull(),
});

// Notifications system
export const notifications = pgTable("notifications", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: uuid("user_id").references(() => users.id).notNull(),
  title: text("title").notNull(),
  message: text("message").notNull(),
  type: text("type", { enum: ["appointment_created", "appointment_confirmed", "appointment_cancelled", "appointment_rejected", "new_follower", "new_like", "new_comment", "general"] }).notNull(),
  relatedId: uuid("related_id"), // appointment ID, post ID, etc.
  isRead: boolean("is_read").default(false).notNull(),
  sentViaSms: boolean("sent_via_sms").default(false).notNull(),
  sentViaPush: boolean("sent_via_push").default(false).notNull(),
  creadoEn: timestamp("creado_en").defaultNow().notNull(),
});

// User notification preferences
export const notificationPreferences = pgTable("notification_preferences", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: uuid("user_id").references(() => users.id).notNull().unique(),
  
  // Appointment notifications
  appointmentCreated: boolean("appointment_created").default(true).notNull(),
  appointmentConfirmed: boolean("appointment_confirmed").default(true).notNull(),
  appointmentCancelled: boolean("appointment_cancelled").default(true).notNull(),
  appointmentRejected: boolean("appointment_rejected").default(true).notNull(),
  appointmentReminder: boolean("appointment_reminder").default(true).notNull(),
  
  // Social notifications
  newFollower: boolean("new_follower").default(true).notNull(),
  newLike: boolean("new_like").default(true).notNull(),
  newComment: boolean("new_comment").default(true).notNull(),
  
  // Delivery preferences
  enablePushNotifications: boolean("enable_push_notifications").default(true).notNull(),
  enableSmsNotifications: boolean("enable_sms_notifications").default(true).notNull(),
  enableEmailNotifications: boolean("enable_email_notifications").default(false).notNull(),
  
  // Quiet hours
  quietHoursStart: text("quiet_hours_start").default("22:00"), // 10 PM
  quietHoursEnd: text("quiet_hours_end").default("08:00"), // 8 AM
  enableQuietHours: boolean("enable_quiet_hours").default(true).notNull(),
  
  creadoEn: timestamp("creado_en").defaultNow().notNull(),
  actualizadoEn: timestamp("actualizado_en").defaultNow().notNull(),
});

// Session persistence table for authentication
export const sessions = pgTable("sessions", {
  id: text("id").primaryKey(),
  userId: uuid("user_id").references(() => users.id).notNull(),
  userRole: text("user_role").notNull(),
  creadoEn: timestamp("creado_en").defaultNow().notNull(),
  expiresAt: timestamp("expires_at").notNull(),
});

// Push notification subscriptions (for Web Push API)
export const pushSubscriptions = pgTable("push_subscriptions", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: uuid("user_id").references(() => users.id).notNull(),
  endpoint: text("endpoint").notNull(),
  p256dhKey: text("p256dh_key").notNull(),
  authKey: text("auth_key").notNull(),
  userAgent: text("user_agent"),
  isActive: boolean("is_active").default(true).notNull(),
  creadoEn: timestamp("creado_en").defaultNow().notNull(),
});

// Apple Policy Compliance Tables
export const hiddenPosts = pgTable("hidden_posts", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: uuid("user_id").references(() => users.id).notNull(),
  postId: uuid("post_id").references(() => posts.id).notNull(),
  hiddenAt: timestamp("hidden_at").defaultNow().notNull(),
});

// A) BLOCK SYSTEM - Mutual blocking in feed/posts only
export const blocks = pgTable("blocks", {
  blockerId: uuid("blocker_id").references(() => users.id).notNull(),
  blockedId: uuid("blocked_id").references(() => users.id).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => ({
  pk: sql`PRIMARY KEY (${table.blockerId}, ${table.blockedId})`,
}));

// B) RESTRICTION SYSTEM - Owner approval for comments/interactions
export const restrictions = pgTable("restrictions", {
  restrictorId: uuid("restrictor_id").references(() => users.id).notNull(),
  restrictedId: uuid("restricted_id").references(() => users.id).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => ({
  pk: sql`PRIMARY KEY (${table.restrictorId}, ${table.restrictedId})`,
}));

// C) REPORTS SYSTEM - Content/user reporting for moderation
export const reports = pgTable("reports", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  reporterId: uuid("reporter_id").references(() => users.id).notNull(),
  targetType: reportTargetEnum("target_type").notNull(),
  targetId: uuid("target_id").notNull(), // post_id, comment_id, or user_id
  reasonCode: text("reason_code").notNull(), // harassment, spam, inappropriate, etc.
  details: text("details"),
  status: reportStatusEnum("status").default("OPEN").notNull(),
  underReview: boolean("under_review").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// D) MODERATION ACTIONS - Admin actions on reports
export const moderationActions = pgTable("moderation_actions", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  reportId: uuid("report_id").references(() => reports.id).notNull(),
  actorAdminId: uuid("actor_admin_id").references(() => users.id).notNull(),
  action: moderationActionEnum("action").notNull(),
  payload: jsonb("payload"), // Additional action data
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Legacy compatibility (keeping for existing functionality)
export const blockedUsers = pgTable("blocked_users", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  blockerId: uuid("blocker_id").references(() => users.id).notNull(),
  blockedId: uuid("blocked_id").references(() => users.id).notNull(),
  blockedAt: timestamp("blocked_at").defaultNow().notNull(),
  reason: text("reason"),
});

// Achievements System
export const achievements = pgTable("achievements", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  description: text("description").notNull(),
  iconUrl: text("icon_url"),
  type: achievementTypeEnum("type").notNull(),
  rarity: achievementRarityEnum("rarity").notNull().default("common"),
  criteria: jsonb("criteria").notNull(), // { metric: "appointments_completed", value: 10, period: "all_time" }
  points: integer("points").notNull().default(10),
  isActive: boolean("is_active").notNull().default(true),
  targetRoles: text("target_roles").array().default(sql`ARRAY['barbero', 'duenno', 'cliente']`),
  creadoEn: timestamp("creado_en").defaultNow().notNull(),
});

export const userAchievements = pgTable("user_achievements", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: uuid("user_id").references(() => users.id).notNull(),
  achievementId: uuid("achievement_id").references(() => achievements.id).notNull(),
  unlockedAt: timestamp("unlocked_at").defaultNow().notNull(),
  progress: integer("progress").default(0), // Current progress towards achievement
  isVisible: boolean("is_visible").default(true).notNull(), // User can choose to hide achievements
  notificationSent: boolean("notification_sent").default(false).notNull(),
});

// Relations
export const usersRelations = relations(users, ({ many, one }) => ({
  businesses: many(businesses),
  barber: one(barbers, {
    fields: [users.id],
    references: [barbers.userId],
  }),
  appointments: many(appointments),
  reviews: many(reviews),
  posts: many(posts),
  postLikes: many(postLikes),
  postComments: many(postComments),
  stats: one(userStats),
  following: many(follows, {
    relationName: "userFollowing",
  }),
  followers: many(follows, {
    relationName: "userFollowers",
  }),
  senderConversations: many(chatConversations, {
    relationName: "senderConversations",
  }),
  receiverConversations: many(chatConversations, {
    relationName: "receiverConversations",
  }),
  sentMessages: many(chatMessages),
  achievements: many(userAchievements),
}));

export const businessesRelations = relations(businesses, ({ one, many }) => ({
  owner: one(users, {
    fields: [businesses.duennoId],
    references: [users.id],
  }),
  services: many(services),
  barbers: many(barbers),
}));

export const servicesRelations = relations(services, ({ one, many }) => ({
  business: one(businesses, {
    fields: [services.businessId],
    references: [businesses.id],
  }),
  appointments: many(appointments),
}));

export const barbersRelations = relations(barbers, ({ one, many }) => ({
  user: one(users, {
    fields: [barbers.userId],
    references: [users.id],
  }),
  business: one(businesses, {
    fields: [barbers.businessId],
    references: [businesses.id],
  }),
  appointments: many(appointments),
  reviews: many(reviews),
  posts: many(posts),
}));

export const appointmentsRelations = relations(appointments, ({ one, many }) => ({
  cliente: one(users, {
    fields: [appointments.clienteId],
    references: [users.id],
  }),
  barber: one(barbers, {
    fields: [appointments.barberId],
    references: [barbers.id],
  }),
  service: one(services, {
    fields: [appointments.serviceId],
    references: [services.id],
  }),
  appointmentServices: many(appointmentServices), // Multiple services per appointment
  review: one(reviews, {
    fields: [appointments.id],
    references: [reviews.appointmentId],
  }),
  conversation: one(chatConversations, {
    fields: [appointments.id],
    references: [chatConversations.appointmentId],
  }),
}));

export const appointmentServicesRelations = relations(appointmentServices, ({ one }) => ({
  appointment: one(appointments, {
    fields: [appointmentServices.appointmentId],
    references: [appointments.id],
  }),
  service: one(services, {
    fields: [appointmentServices.serviceId],
    references: [services.id],
  }),
}));

export const chatConversationsRelations = relations(chatConversations, ({ one, many }) => ({
  sender: one(users, {
    fields: [chatConversations.senderId],
    references: [users.id],
    relationName: "senderConversations",
  }),
  receiver: one(users, {
    fields: [chatConversations.receiverId],
    references: [users.id],
    relationName: "receiverConversations",
  }),
  appointment: one(appointments, {
    fields: [chatConversations.appointmentId],
    references: [appointments.id],
  }),
  messages: many(chatMessages),
}));

export const chatMessagesRelations = relations(chatMessages, ({ one }) => ({
  conversation: one(chatConversations, {
    fields: [chatMessages.conversationId],
    references: [chatConversations.id],
  }),
  sender: one(users, {
    fields: [chatMessages.senderId],
    references: [users.id],
  }),
}));

export const postsRelations = relations(posts, ({ one, many }) => ({
  user: one(users, { fields: [posts.userId], references: [users.id] }),
  likes: many(postLikes),
  comments: many(postComments),
}));

export const postLikesRelations = relations(postLikes, ({ one }) => ({
  post: one(posts, { fields: [postLikes.postId], references: [posts.id] }),
  user: one(users, { fields: [postLikes.userId], references: [users.id] }),
}));

export const postCommentsRelations = relations(postComments, ({ one }) => ({
  post: one(posts, { fields: [postComments.postId], references: [posts.id] }),
  user: one(users, { fields: [postComments.userId], references: [users.id] }),
}));

export const reviewsRelations = relations(reviews, ({ one }) => ({
  appointment: one(appointments, {
    fields: [reviews.appointmentId],
    references: [appointments.id],
  }),
  cliente: one(users, {
    fields: [reviews.clienteId],
    references: [users.id],
  }),
  barber: one(barbers, {
    fields: [reviews.barberId],
    references: [barbers.id],
  }),
}));

export const achievementsRelations = relations(achievements, ({ many }) => ({
  userAchievements: many(userAchievements),
}));

export const userAchievementsRelations = relations(userAchievements, ({ one }) => ({
  user: one(users, {
    fields: [userAchievements.userId],
    references: [users.id],
  }),
  achievement: one(achievements, {
    fields: [userAchievements.achievementId],
    references: [achievements.id],
  }),
}));

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  creadoEn: true,
});

export const insertBusinessSchema = createInsertSchema(businesses).omit({
  id: true,
  creadoEn: true,
});

export const insertServiceSchema = createInsertSchema(services).omit({
  id: true,
  creadoEn: true,
});

export const insertBarberSchema = createInsertSchema(barbers).omit({
  id: true,
  creadoEn: true,
  rating: true,
  totalReviews: true,
});

export const insertAppointmentSchema = createInsertSchema(appointments).omit({
  id: true,
  creadoEn: true,
});

export const insertAppointmentServiceSchema = createInsertSchema(appointmentServices).omit({
  id: true,
  creadoEn: true,
});

export const insertPostSchema = createInsertSchema(posts).omit({
  id: true,
  creadoEn: true,
  likesCount: true,
  commentsCount: true,
  sharesCount: true,
}).extend({
  userId: z.string(), // Allow any string, not just UUID
});

export const insertReviewSchema = createInsertSchema(reviews).omit({
  id: true,
  creadoEn: true,
});

export const insertChatConversationSchema = createInsertSchema(chatConversations).omit({
  id: true,
  creadoEn: true,
  lastMessageAt: true,
});

export const insertHiddenPostSchema = createInsertSchema(hiddenPosts).omit({
  id: true,
  hiddenAt: true,
});

// NEW MODERATION SCHEMAS
export const insertBlockSchema = createInsertSchema(blocks).omit({
  createdAt: true,
});

export const insertRestrictionSchema = createInsertSchema(restrictions).omit({
  createdAt: true,
});

export const insertReportSchema = createInsertSchema(reports).omit({
  id: true,
  createdAt: true,
});

export const insertModerationActionSchema = createInsertSchema(moderationActions).omit({
  id: true,
  createdAt: true,
});

// LEGACY SCHEMAS
export const insertBlockedUserSchema = createInsertSchema(blockedUsers).omit({
  id: true,
  blockedAt: true,
});

export const insertChatMessageSchema = createInsertSchema(chatMessages).omit({
  id: true,
  creadoEn: true,
  isRead: true, // Will default to false
  isDelivered: true, // Will default to true
});

export const insertChatRelationshipSchema = createInsertSchema(chatRelationships).omit({
  id: true,
  creadoEn: true,
});

export const insertNotificationSchema = createInsertSchema(notifications).omit({
  id: true,
  creadoEn: true,
});

export const insertNotificationPreferencesSchema = createInsertSchema(notificationPreferences).omit({
  id: true,
  creadoEn: true,
  actualizadoEn: true,
});

export const insertFavoriteBarberSchema = createInsertSchema(favoriteBarbers).omit({
  id: true,
  creadoEn: true,
});

export const insertFavoriteServiceSchema = createInsertSchema(favoriteServices).omit({
  id: true,
  creadoEn: true,
});

export const insertFavoriteBusinessSchema = createInsertSchema(favoriteBusinesses).omit({
  id: true,
  creadoEn: true,
});

export const insertPushSubscriptionSchema = createInsertSchema(pushSubscriptions).omit({
  id: true,
  creadoEn: true,
});

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type Business = typeof businesses.$inferSelect;
export type InsertBusiness = z.infer<typeof insertBusinessSchema>;
export type Service = typeof services.$inferSelect;
export type InsertService = z.infer<typeof insertServiceSchema>;
export type Barber = typeof barbers.$inferSelect;
export type InsertBarber = z.infer<typeof insertBarberSchema>;
export type Appointment = typeof appointments.$inferSelect;
export type InsertAppointment = z.infer<typeof insertAppointmentSchema>;
export type AppointmentService = typeof appointmentServices.$inferSelect;
export type InsertAppointmentService = z.infer<typeof insertAppointmentServiceSchema>;
export type Post = typeof posts.$inferSelect;
export type InsertPost = z.infer<typeof insertPostSchema>;
export type Review = typeof reviews.$inferSelect;
export type InsertReview = z.infer<typeof insertReviewSchema>;
export type ChatConversation = typeof chatConversations.$inferSelect;
export type InsertChatConversation = z.infer<typeof insertChatConversationSchema>;
export type ChatMessage = typeof chatMessages.$inferSelect;
export type InsertChatMessage = z.infer<typeof insertChatMessageSchema>;
export type ChatRelationship = typeof chatRelationships.$inferSelect;
export type InsertChatRelationship = z.infer<typeof insertChatRelationshipSchema>;
export type HiddenPost = typeof hiddenPosts.$inferSelect;
export type InsertHiddenPost = z.infer<typeof insertHiddenPostSchema>;
export type BlockedUser = typeof blockedUsers.$inferSelect;
export type InsertBlockedUser = z.infer<typeof insertBlockedUserSchema>;
// NEW MODERATION TYPES
export type Block = typeof blocks.$inferSelect;
export type InsertBlock = z.infer<typeof insertBlockSchema>;
export type Restriction = typeof restrictions.$inferSelect;
export type InsertRestriction = z.infer<typeof insertRestrictionSchema>;
export type Report = typeof reports.$inferSelect;
export type InsertReport = z.infer<typeof insertReportSchema>;
export type ModerationAction = typeof moderationActions.$inferSelect;
export type InsertModerationAction = z.infer<typeof insertModerationActionSchema>;
export type Notification = typeof notifications.$inferSelect;
export type InsertNotification = z.infer<typeof insertNotificationSchema>;
export type NotificationPreferences = typeof notificationPreferences.$inferSelect;
export type InsertNotificationPreferences = z.infer<typeof insertNotificationPreferencesSchema>;
export type PushSubscription = typeof pushSubscriptions.$inferSelect;
export type InsertPushSubscription = z.infer<typeof insertPushSubscriptionSchema>;

export const insertAchievementSchema = createInsertSchema(achievements).omit({
  id: true,
  creadoEn: true,
});

export const insertUserAchievementSchema = createInsertSchema(userAchievements).omit({
  id: true,
  unlockedAt: true,
});

export type Achievement = typeof achievements.$inferSelect;
export type InsertAchievement = z.infer<typeof insertAchievementSchema>;
export type UserAchievement = typeof userAchievements.$inferSelect;
export type InsertUserAchievement = z.infer<typeof insertUserAchievementSchema>;
export type FavoriteBarber = typeof favoriteBarbers.$inferSelect;
export type InsertFavoriteBarber = z.infer<typeof insertFavoriteBarberSchema>;
export type FavoriteService = typeof favoriteServices.$inferSelect;
export type InsertFavoriteService = z.infer<typeof insertFavoriteServiceSchema>;
export type FavoriteBusiness = typeof favoriteBusinesses.$inferSelect;
export type InsertFavoriteBusiness = z.infer<typeof insertFavoriteBusinessSchema>;
