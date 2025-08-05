import { sql } from "drizzle-orm";
import { pgTable, text, varchar, decimal, integer, timestamp, uuid, pgEnum, boolean, jsonb } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const userRoleEnum = pgEnum("user_role", ["cliente", "barbero", "duenno"]);
export const appointmentStatusEnum = pgEnum("appointment_status", ["pendiente", "confirmada", "cancelada", "completada"]);
export const invitationStatusEnum = pgEnum("invitation_status", ["pendiente", "aceptada", "rechazada"]);

export const users = pgTable("users", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  nombre: text("nombre").notNull(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  rol: userRoleEnum("rol").notNull().default("cliente"),
  profileImageUrl: text("profile_image_url"),
  phone: varchar("phone", { length: 20 }),
  creadoEn: timestamp("creado_en").defaultNow().notNull(),
});

export const businesses = pgTable("businesses", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  nombre: text("nombre").notNull(),
  direccion: text("direccion").notNull(),
  logoUrl: text("logo_url"),
  description: text("description"),
  phone: varchar("phone", { length: 20 }),
  duennoId: uuid("duenno_id").references(() => users.id).notNull(),
  creadoEn: timestamp("creado_en").defaultNow().notNull(),
});

export const services = pgTable("services", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  businessId: uuid("business_id").references(() => businesses.id).notNull(),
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
  serviceId: uuid("service_id").references(() => services.id).notNull(),
  fecha: timestamp("fecha").notNull(),
  estado: appointmentStatusEnum("estado").default("pendiente").notNull(),
  notes: text("notes"),
  totalPrice: decimal("total_price", { precision: 10, scale: 2 }).notNull(),
  creadoEn: timestamp("creado_en").defaultNow().notNull(),
});

export const invitations = pgTable("invitations", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  businessId: uuid("business_id").references(() => businesses.id).notNull(),
  emailBarbero: varchar("email_barbero", { length: 255 }).notNull(),
  estado: invitationStatusEnum("estado").default("pendiente").notNull(),
  creadoEn: timestamp("creado_en").defaultNow().notNull(),
});

export const posts = pgTable("posts", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  businessId: uuid("business_id").references(() => businesses.id),
  barberId: uuid("barber_id").references(() => barbers.id),
  titulo: text("titulo"),
  contenido: text("contenido").notNull(),
  imagenUrl: text("imagen_url"),
  hashtags: text("hashtags").array(),
  likes: integer("likes").default(0),
  creadoEn: timestamp("creado_en").defaultNow().notNull(),
  actualizadoEn: timestamp("actualizado_en").defaultNow().notNull(),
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

export const follows = pgTable("follows", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  followerId: uuid("follower_id").references(() => users.id).notNull(),
  followingId: uuid("following_id").references(() => users.id).notNull(),
  creadoEn: timestamp("creado_en").defaultNow().notNull(),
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
  posts: many(posts, {
    relationName: "userPosts",
  }),
  following: many(follows, {
    relationName: "userFollowing",
  }),
  followers: many(follows, {
    relationName: "userFollowers",
  }),
}));

export const businessesRelations = relations(businesses, ({ one, many }) => ({
  owner: one(users, {
    fields: [businesses.duennoId],
    references: [users.id],
  }),
  services: many(services),
  barbers: many(barbers),
  posts: many(posts),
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

export const appointmentsRelations = relations(appointments, ({ one }) => ({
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
  review: one(reviews, {
    fields: [appointments.id],
    references: [reviews.appointmentId],
  }),
}));

export const postsRelations = relations(posts, ({ one }) => ({
  business: one(businesses, {
    fields: [posts.businessId],
    references: [businesses.id],
  }),
  barber: one(barbers, {
    fields: [posts.barberId],
    references: [barbers.id],
  }),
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

export const insertPostSchema = createInsertSchema(posts).omit({
  id: true,
  creadoEn: true,
  actualizadoEn: true,
  likes: true,
});

export const insertReviewSchema = createInsertSchema(reviews).omit({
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
export type Post = typeof posts.$inferSelect;
export type InsertPost = z.infer<typeof insertPostSchema>;
export type Review = typeof reviews.$inferSelect;
export type InsertReview = z.infer<typeof insertReviewSchema>;
