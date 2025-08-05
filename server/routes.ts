import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { 
  insertUserSchema, 
  insertBusinessSchema, 
  insertServiceSchema, 
  insertBarberSchema,
  insertAppointmentSchema,
  insertPostSchema,
  insertReviewSchema,
  type Business,
  type Barber,
} from "@shared/schema";
import { z } from "zod";

// Middleware to check authentication (simplified for demo)
const isAuthenticated = (req: any, res: any, next: any) => {
  // TODO: Implement real authentication
  req.user = { id: "1", rol: "cliente" }; // Mock user for now
  next();
};

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Users
  app.get("/api/users/:id", async (req, res) => {
    try {
      const user = await storage.getUser(req.params.id);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post("/api/users", async (req, res) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      const user = await storage.createUser(userData);
      res.status(201).json(user);
    } catch (error) {
      console.error("Error creating user:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Businesses
  app.get("/api/businesses", async (req, res) => {
    try {
      const { search, owner } = req.query;
      
      let businesses: Business[];
      if (search) {
        businesses = await storage.searchBusinesses(search as string);
      } else if (owner) {
        businesses = await storage.getBusinessesByOwner(owner as string);
      } else {
        businesses = [];
      }
      
      res.json(businesses);
    } catch (error) {
      console.error("Error fetching businesses:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get("/api/businesses/:id", async (req, res) => {
    try {
      const business = await storage.getBusiness(req.params.id);
      if (!business) {
        return res.status(404).json({ message: "Business not found" });
      }
      res.json(business);
    } catch (error) {
      console.error("Error fetching business:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post("/api/businesses", async (req, res) => {
    try {
      const businessData = insertBusinessSchema.parse(req.body);
      const business = await storage.createBusiness(businessData);
      res.status(201).json(business);
    } catch (error) {
      console.error("Error creating business:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Services
  app.get("/api/businesses/:businessId/services", async (req, res) => {
    try {
      const services = await storage.getServicesByBusiness(req.params.businessId);
      res.json(services);
    } catch (error) {
      console.error("Error fetching services:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post("/api/services", async (req, res) => {
    try {
      const serviceData = insertServiceSchema.parse(req.body);
      const service = await storage.createService(serviceData);
      res.status(201).json(service);
    } catch (error) {
      console.error("Error creating service:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.put("/api/services/:id", async (req, res) => {
    try {
      const serviceData = insertServiceSchema.partial().parse(req.body);
      const service = await storage.updateService(req.params.id, serviceData);
      res.json(service);
    } catch (error) {
      console.error("Error updating service:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Barbers
  app.get("/api/barbers", async (req, res) => {
    try {
      const { search, business } = req.query;
      
      let barbers: Barber[];
      if (search) {
        barbers = await storage.searchBarbers(search as string);
      } else if (business) {
        barbers = await storage.getBarbersByBusiness(business as string);
      } else {
        barbers = [];
      }
      
      res.json(barbers);
    } catch (error) {
      console.error("Error fetching barbers:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get("/api/barbers/:id", async (req, res) => {
    try {
      const barber = await storage.getBarber(req.params.id);
      if (!barber) {
        return res.status(404).json({ message: "Barber not found" });
      }
      res.json(barber);
    } catch (error) {
      console.error("Error fetching barber:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post("/api/barbers", async (req, res) => {
    try {
      const barberData = insertBarberSchema.parse(req.body);
      const barber = await storage.createBarber(barberData);
      res.status(201).json(barber);
    } catch (error) {
      console.error("Error creating barber:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Appointments
  app.get("/api/appointments", async (req, res) => {
    try {
      const { client, barber, upcoming } = req.query;
      
      let appointments;
      if (client) {
        appointments = await storage.getAppointmentsByClient(client as string);
      } else if (barber && upcoming) {
        appointments = await storage.getUpcomingAppointments(barber as string);
      } else if (barber) {
        appointments = await storage.getAppointmentsByBarber(barber as string);
      } else {
        return res.status(400).json({ message: "Client or barber parameter required" });
      }
      
      res.json(appointments);
    } catch (error) {
      console.error("Error fetching appointments:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post("/api/appointments", async (req, res) => {
    try {
      const appointmentData = insertAppointmentSchema.parse(req.body);
      const appointment = await storage.createAppointment(appointmentData);
      res.status(201).json(appointment);
    } catch (error) {
      console.error("Error creating appointment:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.put("/api/appointments/:id", async (req, res) => {
    try {
      const appointmentData = insertAppointmentSchema.partial().parse(req.body);
      const appointment = await storage.updateAppointment(req.params.id, appointmentData);
      res.json(appointment);
    } catch (error) {
      console.error("Error updating appointment:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Posts
  app.get("/api/posts", async (req, res) => {
    try {
      const { barber, limit } = req.query;
      
      let posts;
      if (barber) {
        posts = await storage.getPostsByBarber(barber as string);
      } else {
        posts = await storage.getFeedPosts(limit ? parseInt(limit as string) : undefined);
      }
      
      res.json(posts);
    } catch (error) {
      console.error("Error fetching posts:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post("/api/posts", async (req, res) => {
    try {
      const postData = insertPostSchema.parse(req.body);
      const post = await storage.createPost(postData);
      res.status(201).json(post);
    } catch (error) {
      console.error("Error creating post:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Reviews
  app.get("/api/barbers/:barberId/reviews", async (req, res) => {
    try {
      const reviews = await storage.getReviewsByBarber(req.params.barberId);
      res.json(reviews);
    } catch (error) {
      console.error("Error fetching reviews:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Chat routes
  app.get("/api/chat/conversations", isAuthenticated, async (req, res) => {
    try {
      const conversations = await storage.getChatConversationsByUser(req.user.id);
      res.json(conversations);
    } catch (error) {
      console.error("Error fetching conversations:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get("/api/chat/conversations/:id", isAuthenticated, async (req, res) => {
    try {
      const conversation = await storage.getChatConversation(req.params.id);
      if (!conversation) {
        return res.status(404).json({ message: "Conversation not found" });
      }
      
      // Check if user is participant
      if (conversation.clienteId !== req.user.id && conversation.barberId !== req.user.id) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      res.json(conversation);
    } catch (error) {
      console.error("Error fetching conversation:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get("/api/chat/messages/:conversationId", isAuthenticated, async (req, res) => {
    try {
      const messages = await storage.getChatMessages(req.params.conversationId);
      res.json(messages);
    } catch (error) {
      console.error("Error fetching messages:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post("/api/chat/conversations", isAuthenticated, async (req, res) => {
    try {
      const { barberId, appointmentId } = req.body;
      
      if (req.user.rol !== "cliente") {
        return res.status(403).json({ message: "Only clients can start conversations" });
      }

      // Check if user has appointment with barber
      const hasAppointment = await storage.hasAppointmentBetweenUsers(req.user.id, barberId);
      
      if (!hasAppointment) {
        return res.status(400).json({ 
          message: "You need an appointment with this barber to start a conversation" 
        });
      }

      const conversation = await storage.createChatConversation({
        clienteId: req.user.id,
        barberId,
        appointmentId,
        status: hasAppointment ? "active" : "pending"
      });

      res.json({ conversationId: conversation.id });
    } catch (error) {
      console.error("Error creating conversation:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post("/api/chat/conversations/:id/messages", isAuthenticated, async (req, res) => {
    try {
      const { message } = req.body;
      const conversationId = req.params.id;

      const conversation = await storage.getChatConversation(conversationId);
      if (!conversation) {
        return res.status(404).json({ message: "Conversation not found" });
      }

      // Check if user is participant
      if (conversation.clienteId !== req.user.id && conversation.barberId !== req.user.id) {
        return res.status(403).json({ message: "Access denied" });
      }

      const newMessage = await storage.createChatMessage({
        conversationId,
        senderId: req.user.id,
        message,
        messageType: "text"
      });

      res.json(newMessage);
    } catch (error) {
      console.error("Error sending message:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post("/api/reviews", async (req, res) => {
    try {
      const reviewData = insertReviewSchema.parse(req.body);
      const review = await storage.createReview(reviewData);
      res.status(201).json(review);
    } catch (error) {
      console.error("Error creating review:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Dashboard metrics
  app.get("/api/barbers/:barberId/metrics", async (req, res) => {
    try {
      const metrics = await storage.getBarberMetrics(req.params.barberId);
      res.json(metrics);
    } catch (error) {
      console.error("Error fetching metrics:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Follow/Unfollow
  app.post("/api/follow", async (req, res) => {
    try {
      const { followerId, followingId } = req.body;
      await storage.followUser(followerId, followingId);
      res.status(200).json({ message: "Followed successfully" });
    } catch (error) {
      console.error("Error following user:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.delete("/api/follow", async (req, res) => {
    try {
      const { followerId, followingId } = req.body;
      await storage.unfollowUser(followerId, followingId);
      res.status(200).json({ message: "Unfollowed successfully" });
    } catch (error) {
      console.error("Error unfollowing user:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
