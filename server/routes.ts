import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { storage } from "./storage";

// Add calculate distance helper function
function calculateDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371; // Radius of the Earth in kilometers
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
    Math.sin(dLng/2) * Math.sin(dLng/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  const distance = R * c;
  return distance;
}
import { 
  insertUserSchema, 
  insertBusinessSchema, 
  insertServiceSchema, 
  insertBarberSchema,
  insertAppointmentSchema,
  insertPostSchema,
  insertReviewSchema,
  insertChatConversationSchema,
  insertChatMessageSchema,
  insertAchievementSchema,
  insertBlockSchema,
  insertRestrictionSchema,
  insertReportSchema,
  insertModerationActionSchema,
  type Business,
  type Barber,
  type User,
  type Post,
  type ChatMessage,
  type Achievement,
  type UserAchievement,
  type Block,
  type Restriction,
  type Report,
  type ModerationAction
} from "@shared/schema";
import { z } from "zod";

// Extended request interface for authenticated requests
interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    rol: string;
  };
}

// WebSocket clients management
const wsClients = new Map<string, WebSocket>();

// Simple session storage - fallback for immediate use
const activeSessions = new Map<string, { id: string; rol: string }>();

// Session persistence with database backup

// Middleware to check authentication with database persistence
const isAuthenticated = async (req: AuthenticatedRequest, res: Response, next: Function) => {
  const sessionId = req.headers['x-session-id'] as string;
  
  console.log(`🔐 Auth check: SessionID=${sessionId ? sessionId.slice(0, 15) + '...' : 'missing'}`);
  
  if (!sessionId) {
    return res.status(401).json({ message: "Session ID required" });
  }
  
  // First check in-memory cache
  let session = activeSessions.get(sessionId);
  
  if (!session) {
    // If not in memory, check database
    try {
      const dbSession = await storage.getSession(sessionId);
      if (dbSession) {
        // Restore to memory cache
        session = { id: dbSession.userId, rol: dbSession.userRole };
        activeSessions.set(sessionId, session);
        console.log(`✅ Session restored from database for user: ${session.id}`);
      }
    } catch (error) {
      console.error('Error checking session in database:', error);
    }
  }
  
  if (session) {
    console.log(`✅ Session found for user: ${session.id}`);
    req.user = session;
    next();
  } else {
    console.log(`❌ Session not found`);
    return res.status(401).json({ message: "Session expired or invalid" });
  }
};

// Optional authentication middleware - doesn't reject unauthenticated requests  
const optionalAuthentication = async (req: AuthenticatedRequest, res: Response, next: Function) => {
  const sessionId = req.headers['x-session-id'] as string;
  
  if (sessionId) {
    let session = activeSessions.get(sessionId);
    
    if (!session) {
      // Check database if not in memory
      try {
        const dbSession = await storage.getSession(sessionId);
        if (dbSession) {
          session = { id: dbSession.userId, rol: dbSession.userRole };
          activeSessions.set(sessionId, session);
        }
      } catch (error) {
        console.error('Error checking session in database:', error);
      }
    }
    
    if (session) {
      req.user = session;
    }
  }
  
  next(); // Always continue, authenticated or not
};

// SMS notification function (placeholder for Twilio or other SMS service)
async function sendSmsNotification(phoneNumber: string, message: string): Promise<void> {
  // TODO: Implement actual SMS service (Twilio, etc.)
  console.log(`SMS to ${phoneNumber}: ${message}`);
  // For now, just log. In production, integrate with SMS service
}

// Broadcast real-time updates to all connected clients
function broadcastUpdate(type: string, data: any) {
  const message = JSON.stringify({ type, data });
  wsClients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(message);
    }
  });
}

// Simple chat messages storage
let chatMessages: any[] = [];

export async function registerRoutes(app: Express): Promise<Server> {
  
  console.log("🚀🚀🚀 REGISTERING ROUTES - START 🚀🚀🚀");
  
  console.log("🔧 Starting route registration with error handling...");
  
  try {
  // CONVERSATIONS WITH REAL-TIME UNREAD COUNTS
  app.get("/api/chat/conversations-with-unread", isAuthenticated, async (req: AuthenticatedRequest, res) => {
    try {
      const userId = req.user!.id;
      console.log("💬 Getting conversations with unread counts for user:", userId);
      
      const conversations = await storage.getConversationsByUser(userId);
      console.log("💬 Found", conversations.length, "conversations");
      
      // Get real unread counts per conversation
      const unreadCountsByConversation = await storage.getUnreadMessageCountByConversation(userId);
      
      const conversationsWithUnread = conversations.map((conv) => {
        const unreadCount = unreadCountsByConversation[conv.id] || 0;
        
        console.log(`💬 Conversation ${conv.id}: ${unreadCount} unread messages`);
        
        return {
          ...conv,
          unreadCount
        };
      });
      
      console.log("💬 Conversations with unread counts prepared:", conversationsWithUnread.length);
      res.json(conversationsWithUnread);
    } catch (error) {
      console.error("💬 Error getting conversations with unread:", error);
      res.status(500).json({ message: "Error loading conversations" });
    }
  });

  // SIMPLE CONVERSATIONS ENDPOINT WITH ENHANCED DATA  
  app.get("/api/chat/conversations", isAuthenticated, async (req: AuthenticatedRequest, res) => {
    try {
      const userId = req.user!.id;
      console.log("💬 Getting enhanced conversations for user:", userId);
      
      const conversations = await storage.getConversationsByUser(userId);
      console.log("💬 Found", conversations.length, "enhanced conversations");
      
      res.json(conversations);
    } catch (error) {
      console.error("💬 Error getting enhanced conversations:", error);
      res.status(500).json({ message: "Error loading conversations" });
    }
  });
  
  // ULTRA EARLY ENDPOINT - REGISTERED FIRST TO BYPASS ALL MIDDLEWARE
  app.get("/api/early-conversations-test", async (req, res) => {
    const timestamp = Date.now();
    console.log("⚡ ULTRA EARLY ENDPOINT - timestamp:", timestamp);
    
    try {
      // Hardcode Frank's ID to test storage directly
      const userId = '42198c60-f703-4b3a-8018-def44dea5e80';
      console.log("⚡ EARLY: Testing with Frank's ID:", userId);
      const conversations = await storage.getConversationsByUser(userId);
      console.log("⚡ EARLY: Found", conversations.length, "conversations");
      console.log("⚡ EARLY: Raw data:", JSON.stringify(conversations, null, 2));
      
      res.json({ 
        earlyEndpoint: true, 
        timestamp, 
        userId, 
        conversations, 
        count: conversations.length 
      });
    } catch (error) {
      console.error("⚡ EARLY endpoint error:", error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      res.status(500).json({ error: errorMessage, timestamp });
    }
  });
  
  // BYPASS ALL MIDDLEWARE - DEFINE BEFORE ANY MIDDLEWARE  
  app.get("/api/debug-drizzle-direct", async (req, res) => {
    console.log("🆘 DIRECT DEBUG ENDPOINT CALLED");
    res.setHeader('Content-Type', 'application/json');
    try {
      const userId = '42198c60-f703-4b3a-8018-def44dea5e80';
      console.log("🆘 Testing with Frank's ID:", userId);
      const conversations = await storage.getConversationsByUser(userId);
      console.log("🆘 DIRECT RESULT:", conversations.length, "conversations");
      const result = { 
        debug: true, 
        userId, 
        conversations, 
        count: conversations.length,
        timestamp: Date.now(),
        success: true
      };
      res.json(result);
    } catch (error) {
      console.error("🆘 DIRECT ENDPOINT ERROR:", error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      res.status(500).json({ error: errorMessage, success: false });
    }
  });
  
  // EMERGENCY DEBUG ENDPOINT - FIRST TO AVOID ANY MIDDLEWARE
  app.get("/emergency-debug-drizzle", async (req, res) => {
    console.log("🚨🚨🚨 EMERGENCY DEBUG - NO MIDDLEWARE");
    try {
      const userId = '42198c60-f703-4b3a-8018-def44dea5e80';
      console.log("🚨 Testing Drizzle with Frank's ID:", userId);
      const conversations = await storage.getConversationsByUser(userId);
      res.json({ emergency: true, userId, conversations, count: conversations.length });
    } catch (error) {
      console.error("🚨 EMERGENCY DEBUG ERROR:", error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      res.status(500).json({ error: errorMessage });
    }
  });
  
  // Chat endpoints for direct messaging
  app.post("/api/chat/send", isAuthenticated, async (req: AuthenticatedRequest, res) => {
    try {
      const { recipientId, content } = req.body;
      const senderId = req.user!.id;
      
      const message = {
        id: Date.now().toString(),
        senderId,
        recipientId,
        content,
        timestamp: new Date().toISOString(),
        read: false
      };
      
      chatMessages.push(message);
      
      // Broadcast to WebSocket clients
      broadcastUpdate("chat_message", message);
      
      res.json(message);
    } catch (error) {
      console.error("Error sending message:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get("/api/chat/:userId", isAuthenticated, async (req: AuthenticatedRequest, res) => {
    try {
      const currentUserId = req.user!.id;
      const otherUserId = req.params.userId;
      
      const conversation = chatMessages.filter(msg => 
        (msg.senderId === currentUserId && msg.recipientId === otherUserId) ||
        (msg.senderId === otherUserId && msg.recipientId === currentUserId)
      );
      
      res.json(conversation);
    } catch (error) {
      console.error("Error fetching chat:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });
  
  // Appointments - Add here to have access to app
  app.post("/api/appointments", isAuthenticated, async (req: AuthenticatedRequest, res) => {
    try {
      console.log(`🎯 Creating appointment - Authenticated user: ${req.user?.id} (${req.user?.rol})`);
      console.log(`🎯 Target barber user ID: ${req.body.barberId}`);
      console.log(`🚨 APPOINTMENT REQUEST RECEIVED:`, req.body);
      
      // Convert userId to barberId - need to get the barber record first
      const barberIdOrUserId = req.body.barberId; 
      console.log(`🔍 Appointment creation - Trying to find barber with ID: ${barberIdOrUserId}`);
      
      // First try to get barber by user ID
      let barber = await storage.getBarberByUserId(barberIdOrUserId);
      
      // If not found, try to get barber by barber ID and then get the user ID
      if (!barber) {
        console.log(`🔍 Not found by user ID, trying by barber ID...`);
        const barberById = await storage.getBarber(barberIdOrUserId);
        if (barberById) {
          barber = await storage.getBarberByUserId(barberById.userId);
          console.log(`🔍 Found barber via barber ID, user ID: ${barberById.userId}`);
        }
      }
      
      if (!barber) {
        console.log(`❌ No barber found for ID: ${barberIdOrUserId}`);
        return res.status(400).json({ message: "Barber not found" });
      }
      
      console.log(`✅ Found barber: ${barber.id} for user ${barber.userId}`);
      
      // Get the barber user to check auto-confirm settings
      const barberUser = await storage.getUser(barber.userId);
      const autoConfirm = barberUser?.autoConfirmBookings || false;
      
      // ABSOLUTE FINAL TIMEZONE FIX: Handle Date objects directly from frontend
      let fechaForDB;
      if (typeof req.body.fecha === 'string') {
        // Handle ISO strings normally
        fechaForDB = new Date(req.body.fecha);
      } else {
        // Fecha is already a Date object, use directly
        fechaForDB = new Date(req.body.fecha);
      }
      console.log(`🚨 BACKEND V5 FIX - Date received: ${req.body.fecha}`);
      console.log(`🚨 BACKEND V5 FIX - Type: ${typeof req.body.fecha}`);
      console.log(`🚨 BACKEND V5 FIX - Final for DB: ${fechaForDB.toISOString()}`);
      
      const appointmentData = {
        ...req.body,
        barberId: barber.id, // Use the actual barber ID, not user ID
        clienteId: req.user!.id,
        fecha: fechaForDB,
        totalPrice: parseFloat(req.body.totalPrice), // Ensure totalPrice is a number
        estado: autoConfirm ? 'confirmada' : 'pendiente',
        // For multiple services, use the first service ID as primary, or null
        serviceId: req.body.services && req.body.services.length > 0 ? req.body.services[0].serviceId : null
      };
      
      let appointment;
      try {
        appointment = await storage.createAppointment(appointmentData);
      } catch (error: any) {
        console.error("❌ Error creating appointment:", error.message);
        return res.status(400).json({ message: error.message });
      }
      
      // Create appropriate notification based on auto-confirm
      const notificationTitle = autoConfirm ? "Nueva Cita (Auto-confirmada)" : "Nueva Cita Pendiente";
      const notificationMessage = autoConfirm 
        ? `${req.user!.id} reservó una cita para ${new Date(appointmentData.fecha).toLocaleDateString()} - Confirmada automáticamente`
        : `Tienes una nueva cita pendiente para ${new Date(appointmentData.fecha).toLocaleDateString()}`;

      // Notify the barber
      await storage.createNotification({
        userId: barber.userId,
        title: notificationTitle,
        message: notificationMessage,
        type: autoConfirm ? "appointment_confirmed" : "appointment_created",
        relatedId: appointment.id,
        sentViaSms: false
      });

      // If auto-confirmed, also notify the client
      if (autoConfirm) {
        // Get business info for location details
        const businesses = await storage.getBusinessesByOwner(barber.userId);
        let locationInfo = "";
        
        if (businesses.length > 0) {
          const business = businesses[0];
          locationInfo = ` en ${business.nombre}`;
          if (business.direccion) {
            locationInfo += ` (${business.direccion})`;
          }
        }
        
        // Format date and time in Spanish
        const appointmentDate = new Date(appointmentData.fecha);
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
        
        await storage.createNotification({
          userId: req.user!.id,
          title: "Cita Confirmada",
          message: `Tu cita ha sido confirmada automáticamente para el ${dateStr} a las ${timeStr}${locationInfo}`,
          type: "appointment_confirmed",
          relatedId: appointment.id,
          sentViaSms: false
        });
      }

      // Send SMS notification to barber if they have phone
      if (barberUser?.phone) {
        const appointmentDate = new Date(appointmentData.fecha);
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
        
        const smsMessage = autoConfirm 
          ? `Cita auto-confirmada para el ${dateStr} a las ${timeStr}`
          : `Nueva cita pendiente para el ${dateStr} a las ${timeStr}`;
        await sendSmsNotification(barberUser.phone, smsMessage);
      }

      // Create or get chat conversation when appointment is confirmed
      if (autoConfirm) {
        try {
          // Use the existing method that works correctly
          const conversation = await storage.findOrCreateConversation(barber.userId, req.user!.id);

          // Send automatic welcome message using the existing createMessage method
          // Get business info for location details
          const businesses = await storage.getBusinessesByOwner(barber.userId);
          let locationInfo = "";
          
          if (businesses.length > 0) {
            const business = businesses[0];
            locationInfo = ` en ${business.nombre}`;
            if (business.direccion) {
              locationInfo += ` (${business.direccion})`;
            }
          }
          
          // Format date and time in Spanish
          const appointmentDate = new Date(appointmentData.fecha);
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
          
          const welcomeMessageData = {
            conversationId: conversation.id,
            senderId: barber.userId, // Message from barber
            message: `¡Hola! Tu cita para el ${dateStr} a las ${timeStr}${locationInfo} ha sido confirmada. Aquí puedes contactarme para cualquier consulta.`,
            messageType: 'text' as const
          };
          
          await storage.createMessage(welcomeMessageData);
          
          // Broadcast chat conversation creation
          broadcastUpdate("chat_conversation_created", {
            conversation,
            clientId: req.user!.id,
            barberId: barber.userId
          });
        } catch (chatError) {
          console.error("Error creating chat conversation:", chatError);
          // Don't fail the appointment creation if chat fails
        }
      }

      // Notify via WebSocket
      const eventType = autoConfirm ? "appointment_confirmed" : "appointment_created";
      broadcastUpdate(eventType, {
        appointment,
        barberId: barber.id,
        clientId: req.user!.id
      });
      
      res.status(201).json(appointment);
    } catch (error) {
      console.error("❌ ERROR CREATING APPOINTMENT:", error);
      
      // Check if it's a known validation error
      if (error instanceof Error) {
        // If it's a overlap/conflict error, return it with specific message
        if (error.message.includes('se solapa') || error.message.includes('overlap')) {
          return res.status(400).json({ 
            message: error.message,
            type: 'overlap_conflict'
          });
        }
        
        // Return the specific error message
        return res.status(400).json({ 
          message: error.message,
          type: 'validation_error'
        });
      }
      
      // Generic error fallback
      res.status(500).json({ 
        message: "Error interno del servidor",
        type: 'server_error'
      });
    }
  });

  app.get("/api/appointments", async (req, res) => {
    try {
      const sessionId = req.headers['x-session-id'] as string;
      
      if (!sessionId) {
        return res.status(401).json({ message: "Session ID required" });
      }

      const session = activeSessions.get(sessionId);
      if (!session) {
        return res.status(401).json({ message: "Session expired or invalid" });
      }

      // Get all appointments where user is either client or barber
      const allAppointments = await storage.getUserAppointments(session.id);
      res.json(allAppointments);
    } catch (error) {
      console.error("Error fetching appointments:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Get appointments for a specific barber (by barber ID or user ID)
  app.get("/api/appointments/barber/:barberId", async (req, res) => {
    try {
      const sessionId = req.headers['x-session-id'] as string;
      
      if (!sessionId) {
        return res.status(401).json({ message: "Session ID required" });
      }

      const session = activeSessions.get(sessionId);
      if (!session) {
        return res.status(401).json({ message: "Session expired or invalid" });
      }

      const barberIdOrUserId = req.params.barberId;
      console.log('🔍 Getting appointments for barber ID/user ID:', barberIdOrUserId);
      
      // First try to get barber by user ID
      let barber = await storage.getBarberByUserId(barberIdOrUserId);
      
      // If not found, try to get barber by barber ID
      if (!barber) {
        console.log('🔍 Not found by user ID, trying by barber ID...');
        barber = await storage.getBarber(barberIdOrUserId);
      }
      
      if (!barber) {
        console.log('❌ No barber found for ID:', barberIdOrUserId);
        return res.json([]); // Return empty array if no barber found
      }
      
      console.log('✅ Found barber:', barber.id, 'for ID:', barberIdOrUserId);
      
      const appointments = await storage.getAppointmentsByBarber(barber.id);
      console.log('📋 Found appointments for barber:', appointments.length);
      
      res.json(appointments);
    } catch (error) {
      console.error("Error fetching barber appointments:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Confirm appointment (manual confirmation by barber)
  app.patch("/api/appointments/:id/confirm", isAuthenticated, async (req: AuthenticatedRequest, res) => {
    try {
      const appointmentId = req.params.id;
      
      // Get appointment details first to check timing
      const appointment = await storage.getAppointment(appointmentId);
      if (!appointment) {
        return res.status(404).json({ message: "Appointment not found" });
      }

      // Determine the new status based on appointment time
      const now = new Date();
      const appointmentTime = new Date(appointment.fecha);
      const timeDiff = appointmentTime.getTime() - now.getTime();
      const hoursUntilAppointment = timeDiff / (1000 * 60 * 60);

      // If appointment is within 24 hours, mark as "próxima", otherwise "confirmada"
      const newStatus = hoursUntilAppointment <= 24 ? "próxima" : "confirmada";

      // Update appointment status
      const updatedAppointment = await storage.updateAppointment(appointmentId, {
        estado: newStatus
      });

      // Get client details
      const client = await storage.getUser(appointment.clienteId);
      
      // Get barber and business details for location info
      const barber = await storage.getBarber(appointment.barberId);
      let locationInfo = "";
      
      if (barber) {
        // Get business info for barber
        const businesses = await storage.getBusinessesByOwner(barber.userId);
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
      const notificationMessage = newStatus === "próxima" 
        ? `Tu cita está próxima para el ${dateStr} a las ${timeStr}${locationInfo}`
        : `Tu cita ha sido confirmada para el ${dateStr} a las ${timeStr}${locationInfo}`;

      await storage.createNotification({
        userId: appointment.clienteId,
        title: newStatus === "próxima" ? "Cita Próxima" : "Cita Confirmada",
        message: notificationMessage,
        type: "appointment_confirmed",
        relatedId: appointmentId,
        sentViaSms: false
      });

      // Send SMS notification if client has phone
      if (client?.phone) {
        await sendSmsNotification(client.phone, notificationMessage);
        
        // Update notification to mark as sent via SMS
        await storage.createNotification({
          userId: appointment.clienteId,
          title: newStatus === "próxima" ? "Cita Próxima" : "Cita Confirmada",
          message: notificationMessage,
          type: "appointment_confirmed",
          relatedId: appointmentId,
          sentViaSms: true
        });
      }

      // Create or get chat conversation when appointment is confirmed
      if (newStatus === 'confirmada') {
        try {
          // Get barber user ID from the barber record
          const barber = await storage.getBarber(appointment.barberId);
          if (barber) {
            // Use the existing method that works correctly
            const conversation = await storage.findOrCreateConversation(barber.userId, appointment.clienteId);

            // Send automatic welcome message from barber using existing method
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
            
            const welcomeMessageData = {
              conversationId: conversation.id,
              senderId: barber.userId,
              message: `¡Hola! Tu cita para el ${dateStr} a las ${timeStr}${locationInfo} ha sido confirmada. Aquí puedes contactarme para cualquier consulta.`,
              messageType: 'text' as const
            };
            
            await storage.createMessage(welcomeMessageData);
            
            // Broadcast chat conversation creation
            broadcastUpdate("chat_conversation_created", {
              conversation,
              clientId: appointment.clienteId,
              barberId: barber.userId
            });
          }
        } catch (chatError) {
          console.error("Error creating chat conversation:", chatError);
          // Don't fail the appointment confirmation if chat fails
        }
      }

      // Create or get chat conversation and send confirmation message
      try {
        // Get barber user details to create conversation
        const barberUser = await storage.getBarber(appointment.barberId);
        if (barberUser) {
          // Create or find existing conversation between client and barber
          const conversation = await storage.findOrCreateConversation(appointment.clienteId, barberUser.userId);
          
          // Send automatic confirmation message
          const confirmationMessage = newStatus === "próxima" 
            ? `🔥 Tu cita está próxima para el ${dateStr} a las ${timeStr}${locationInfo}. ¡Te esperamos!`
            : `✅ Tu cita ha sido confirmada para el ${dateStr} a las ${timeStr}${locationInfo}. ¡Nos vemos pronto!`;
          
          await storage.createMessage({
            conversationId: conversation.id,
            senderId: barberUser.userId, // Barber sends the confirmation message
            message: confirmationMessage,
            messageType: 'text'
          });
          
          // Broadcast chat update for real-time messaging using the correct event type
          broadcastUpdate("message_sent", {
            id: Date.now().toString(), // Temporary message ID
            conversationId: conversation.id,
            senderId: barberUser.userId,
            message: confirmationMessage,
            messageType: 'text',
            creadoEn: new Date().toISOString()
          });
          
          console.log(`💬 Auto-created chat confirmation message for appointment ${appointmentId}`);
        }
      } catch (chatError) {
        console.error('Error creating confirmation chat message:', chatError);
      }

      // Broadcast real-time update
      broadcastUpdate("appointment_confirmed", {
        appointment: updatedAppointment,
        clientId: appointment.clienteId
      });

      res.json(updatedAppointment);
    } catch (error) {
      console.error("Error confirming appointment:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Reject appointment (manual rejection by barber)
  app.patch("/api/appointments/:id/reject", isAuthenticated, async (req: AuthenticatedRequest, res) => {
    try {
      const appointmentId = req.params.id;
      
      // Get appointment details first
      const appointment = await storage.getAppointment(appointmentId);
      if (!appointment) {
        return res.status(404).json({ message: "Appointment not found" });
      }

      // Update appointment status to cancelled
      const updatedAppointment = await storage.updateAppointment(appointmentId, {
        estado: "cancelada"
      });

      // Get client details for notification
      const client = await storage.getUser(appointment.clienteId);
      
      // Get barber and business details for location info
      const barber = await storage.getBarber(appointment.barberId);
      let locationInfo = "";
      
      if (barber) {
        // Get business info for barber
        const businesses = await storage.getBusinessesByOwner(barber.userId);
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
      const notificationMessage = `Lo sentimos, tu cita para el ${dateStr} a las ${timeStr}${locationInfo} ha sido rechazada. Puedes buscar otras opciones disponibles.`;

      const notification = await storage.createNotification({
        userId: appointment.clienteId,
        title: "Cita Rechazada",
        message: notificationMessage,
        type: "appointment_rejected",
        relatedId: appointmentId,
        sentViaSms: false,
        sentViaPush: false
      });

      // Send push notification
      try {
        const { sendPushNotification } = await import('./push-notifications');
        await sendPushNotification(appointment.clienteId, {
          title: "Cita Rechazada",
          message: notificationMessage,
          type: "appointment_rejected",
          relatedId: appointmentId,
          icon: '/icon-192x192.png'
        });
        console.log(`Push notification sent for appointment rejection: ${appointmentId}`);
      } catch (pushError) {
        console.error('Failed to send push notification:', pushError);
      }

      // Send SMS notification if client has phone
      if (client?.phone) {
        await sendSmsNotification(client.phone, notificationMessage);
        
        // Update notification to mark as sent via SMS
        // Mark original notification as sent via SMS
        await storage.createNotification({
          userId: appointment.clienteId,
          title: "Cita Rechazada",
          message: notificationMessage,
          type: "appointment_rejected",
          relatedId: appointmentId,
          sentViaSms: true,
          sentViaPush: false
        });
      }

      // Create or get chat conversation and send cancellation message
      try {
        // Get barber user details to create conversation
        const barberUser = await storage.getBarber(appointment.barberId);
        if (barberUser) {
          // Create or find existing conversation between client and barber
          const conversation = await storage.findOrCreateConversation(appointment.clienteId, barberUser.userId);
          
          // Send automatic cancellation message
          const cancellationMessage = `❌ Lo sentimos, tu cita para el ${dateStr} a las ${timeStr}${locationInfo} ha sido cancelada. Puedes buscar otras opciones disponibles o contactarnos para reagendar.`;
          
          await storage.createMessage({
            conversationId: conversation.id,
            senderId: barberUser.userId, // Barber sends the cancellation message
            message: cancellationMessage,
            messageType: 'text'
          });
          
          // Broadcast chat update for real-time messaging using the correct event type
          broadcastUpdate("message_sent", {
            id: Date.now().toString(), // Temporary message ID
            conversationId: conversation.id,
            senderId: barberUser.userId,
            message: cancellationMessage,
            messageType: 'text',
            creadoEn: new Date().toISOString()
          });
          
          console.log(`💬 Auto-created chat cancellation message for appointment ${appointmentId}`);
        }
      } catch (chatError) {
        console.error('Error creating cancellation chat message:', chatError);
      }

      // Broadcast real-time update
      broadcastUpdate("appointment_cancelled", {
        appointment: updatedAppointment,
        clientId: appointment.clienteId
      });

      res.json(updatedAppointment);
    } catch (error) {
      console.error("Error rejecting appointment:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });
  
  // Notification Preferences
  app.get("/api/notifications/preferences", isAuthenticated, async (req: AuthenticatedRequest, res) => {
    try {
      const preferences = await storage.getNotificationPreferences(req.user!.id);
      res.json(preferences);
    } catch (error) {
      console.error("Error getting notification preferences:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.put("/api/notifications/preferences", isAuthenticated, async (req: AuthenticatedRequest, res) => {
    try {
      const updatedPreferences = await storage.updateNotificationPreferences(req.user!.id, req.body);
      res.json(updatedPreferences);
    } catch (error) {
      console.error("Error updating notification preferences:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Push Notifications
  app.post("/api/push-notifications/subscribe", isAuthenticated, async (req: AuthenticatedRequest, res) => {
    try {
      const { endpoint, keys } = req.body;
      
      if (!endpoint || !keys?.p256dh || !keys?.auth) {
        return res.status(400).json({ message: "Invalid subscription data" });
      }

      const subscription = await storage.createPushSubscription({
        userId: req.user!.id,
        endpoint,
        p256dhKey: keys.p256dh,
        authKey: keys.auth,
        userAgent: req.headers['user-agent'] || null
      });

      res.json({ success: true, subscriptionId: subscription.id });
    } catch (error) {
      console.error("Error creating push subscription:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.delete("/api/push-notifications/unsubscribe", isAuthenticated, async (req: AuthenticatedRequest, res) => {
    try {
      const { endpoint } = req.body;
      
      if (!endpoint) {
        return res.status(400).json({ message: "Endpoint is required" });
      }

      await storage.removePushSubscription(req.user!.id, endpoint);
      res.json({ success: true });
    } catch (error) {
      console.error("Error removing push subscription:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get("/api/push-notifications/vapid-key", isAuthenticated, async (req: AuthenticatedRequest, res) => {
    try {
      const { getVapidPublicKey } = await import('./push-notifications');
      const publicKey = getVapidPublicKey();
      console.log('📧 Sending VAPID public key to client:', publicKey?.substring(0, 20) + '...');
      res.json({ publicKey });
    } catch (error) {
      console.error('Error getting VAPID public key:', error);
      res.status(500).json({ error: 'Failed to get VAPID public key' });
    }
  });
  
  // Users
  // Get current authenticated user
  app.get("/api/auth/user", isAuthenticated, async (req: AuthenticatedRequest, res) => {
    try {
      const user = await storage.getUser(req.user!.id);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      res.json(user);
    } catch (error) {
      console.error("Error fetching current user:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Update current authenticated user profile - available for all roles
  app.put("/api/auth/user", isAuthenticated, async (req: AuthenticatedRequest, res) => {
    try {
      const { nombre, email, telefono, profileImageUrl, acercaDe, especialidades } = req.body;
      const userId = req.user!.id;

      // Validate required fields
      if (!nombre || !nombre.trim()) {
        return res.status(400).json({ message: "Name is required" });
      }

      if (!email || !email.trim()) {
        return res.status(400).json({ message: "Email is required" });
      }

      // Check if email is already in use by another user
      const existingUser = await storage.getUserByEmail(email);
      if (existingUser && existingUser.id !== userId) {
        return res.status(400).json({ message: "Email is already in use" });
      }

      // Validate especialidades array if provided
      let validatedEspecialidades = [];
      if (especialidades && Array.isArray(especialidades)) {
        validatedEspecialidades = especialidades
          .filter(specialty => typeof specialty === 'string' && specialty.trim())
          .slice(0, 10) // Limit to 10 specialties
          .map(specialty => specialty.trim());
      }

      // Update user profile
      const updatedUser = await storage.updateUser(userId, {
        nombre: nombre.trim(),
        email: email.trim(),
        phone: telefono?.trim() || '',
        profileImageUrl: profileImageUrl || '',
        acercaDe: acercaDe?.trim() || '',
        especialidades: validatedEspecialidades
      });

      res.json({
        message: "Profile updated successfully",
        user: updatedUser
      });
    } catch (error) {
      console.error("Error updating user profile:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Logout endpoint
  app.post("/api/auth/logout", async (req: AuthenticatedRequest, res) => {
    try {
      const sessionId = req.headers['x-session-id'] as string || 'default-session';
      
      // Remove the session from memory
      activeSessions.delete(sessionId);
      
      // Remove session from database
      try {
        await storage.deleteSession(sessionId);
        console.log(`🔐 LOGOUT: Session deleted from database`);
      } catch (dbError) {
        console.error('🔐 LOGOUT: Failed to delete session from database:', dbError);
      }
      
      res.json({ message: "Logged out successfully" });
    } catch (error) {
      console.error("Error during logout:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Notifications routes
  app.get("/api/notifications", isAuthenticated, async (req: AuthenticatedRequest, res) => {
    try {
      const notifications = await storage.getNotifications(req.user!.id);
      res.json(notifications);
    } catch (error) {
      console.error("Error fetching notifications:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.put("/api/notifications/:id/read", isAuthenticated, async (req: AuthenticatedRequest, res) => {
    try {
      await storage.markNotificationAsRead(req.params.id);
      res.json({ message: "Notification marked as read" });
    } catch (error) {
      console.error("Error marking notification as read:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.put("/api/notifications/mark-all-read", isAuthenticated, async (req: AuthenticatedRequest, res) => {
    try {
      await storage.markAllNotificationsAsRead(req.user!.id);
      res.json({ message: "All notifications marked as read" });
    } catch (error) {
      console.error("Error marking all notifications as read:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Search and businesses routes
  app.get("/api/search", async (req, res) => {
    try {
      const { q: query = '', lat, lng, type = 'all', tipoServicio } = req.query;
      
      const latitude = lat ? parseFloat(lat as string) : undefined;
      const longitude = lng ? parseFloat(lng as string) : undefined;
      
      const results = await storage.searchBusinessesAndBarbers(
        query as string, 
        latitude, 
        longitude
      );
      
      res.json(results);
    } catch (error) {
      console.error("Error searching businesses and barbers:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Duplicate endpoint - removed to avoid conflicts

  // Get restricted users endpoints - MUST be before /api/users/:userId
  app.get("/api/users/blocked", isAuthenticated, async (req: AuthenticatedRequest, res) => {
    try {
      const userId = req.user!.id;
      const blockedUsers = await storage.getBlockedUsers(userId);
      res.json(blockedUsers);
    } catch (error) {
      console.error("Error fetching blocked users:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get("/api/users/hidden", isAuthenticated, async (req: AuthenticatedRequest, res) => {
    try {
      const userId = req.user!.id;
      const hiddenUsers = await storage.getHiddenUsers(userId);
      res.json(hiddenUsers);
    } catch (error) {
      console.error("Error fetching hidden users:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get("/api/users/reported", isAuthenticated, async (req: AuthenticatedRequest, res) => {
    try {
      const userId = req.user!.id;
      const reportedUsers = await storage.getReportedUsers(userId);
      res.json(reportedUsers);
    } catch (error) {
      console.error("Error fetching reported users:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // User profile route
  app.get("/api/users/:userId", async (req, res) => {
    try {
      const { userId } = req.params;
      const user = await storage.getUser(userId);
      
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      // Get user's business if they're a barber or owner
      let business = null;
      let services: any[] = [];
      
      if (user.rol === "barbero" || user.rol === "duenno") {
        // Services always belong to the USER, regardless of role
        services = await storage.getServicesByUser(userId);
        
        // Get business information for context
        if (user.rol === "duenno") {
          const businesses = await storage.getBusinessesByOwner(userId);
          if (businesses.length > 0) {
            business = businesses[0];
          }
        } else if (user.rol === "barbero") {
          const barber = await storage.getBarberByUserId(userId);
          if (barber && barber.businessId) {
            business = await storage.getBusiness(barber.businessId);
          }
        }
      }

      // Calculate real rating and review count if user is a barber
      let rating = null;
      let reviewsCount = 0;
      
      if (user.rol === "barbero") {
        const barber = await storage.getBarberByUserId(userId);
        if (barber) {
          const reviews = await storage.getReviewsByBarber(barber.id);
          reviewsCount = reviews.length;
          if (reviewsCount > 0) {
            rating = reviews.reduce((sum, review) => sum + review.rating, 0) / reviewsCount;
            rating = Math.round(rating * 10) / 10; // Round to 1 decimal
          }
        }
      }

      const userProfile = {
        ...user,
        business,
        services: services.filter(s => s.isActive),
        rating,
        reviewsCount
      };

      res.json(userProfile);
    } catch (error) {
      console.error("Error fetching user profile:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Register new user
  app.post("/api/auth/register", async (req, res) => {
    try {
      const { nombre, email, telefono, rol, password, acercaDe, especialidades } = req.body;
      
      // Validate input
      if (!nombre || !email || !rol || !password) {
        return res.status(400).json({ message: "Faltan campos requeridos" });
      }
      
      // Validate password length
      if (password.length < 6) {
        return res.status(400).json({ message: "La contraseña debe tener al menos 6 caracteres" });
      }
      
      // Check if user already exists
      const existingUser = await storage.getUserByEmail(email);
      if (existingUser) {
        return res.status(400).json({ message: "El email ya está registrado" });
      }

      // Validate especialidades array if provided
      let validatedEspecialidades = [];
      if (especialidades && Array.isArray(especialidades)) {
        validatedEspecialidades = especialidades
          .filter(specialty => typeof specialty === 'string' && specialty.trim())
          .slice(0, 10) // Limit to 10 specialties
          .map(specialty => specialty.trim());
      }

      // Create new user with hashed password
      const user = await storage.createUser({
        nombre,
        email,
        phone: telefono,
        rol,
        passwordHash: password, // Store password as passwordHash for now
        followersCount: 0,
        followingCount: 0,
        acercaDe: acercaDe?.trim() || '',
        especialidades: validatedEspecialidades
      });

      // Create session
      const sessionId = `session-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      activeSessions.set(sessionId, { id: user.id, rol: user.rol });

      res.json({
        user: {
          id: user.id,
          nombre: user.nombre,
          email: user.email,
          telefono: user.phone,
          rol: user.rol,
          profileImageUrl: user.profileImageUrl,
          followersCount: user.followersCount,
          followingCount: user.followingCount
        },
        sessionId,
      });
    } catch (error) {
      console.error("Error creating user:", error);
      res.status(500).json({ message: "Error al crear la cuenta" });
    }
  });

  // Login endpoint
  app.post("/api/auth/login", async (req, res) => {
    try {
      const { email, password } = req.body;
      
      // Validate input
      if (!email || !password) {
        return res.status(400).json({ message: "Email y contraseña son requeridos" });
      }
      
      // Authenticate user
      const user = await storage.authenticateUser(email, password);
      if (!user) {
        return res.status(401).json({ message: "Email o contraseña incorrectos" });
      }
      
      // Create session
      const sessionId = `session-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      
      // Store session in both memory and database
      console.log(`🔐 LOGIN: Creating FULL session ID: ${sessionId}`);
      activeSessions.set(sessionId, { id: user.id, rol: user.rol });
      
      // Persist session in database
      try {
        await storage.createSession(sessionId, user.id, user.rol);
        console.log(`🔐 LOGIN: Session persisted in database`);
      } catch (dbError) {
        console.error('🔐 LOGIN: Failed to persist session in database:', dbError);
        // Continue with in-memory session as fallback
      }
      
      console.log(`🔐 LOGIN: Total active sessions: ${activeSessions.size}`);
      
      // IMMEDIATE VERIFICATION - Check if session was stored correctly
      const verification = activeSessions.get(sessionId);
      console.log(`🔐 LOGIN VERIFICATION: Session stored?`, !!verification);
      if (verification) {
        console.log(`🔐 LOGIN VERIFICATION: Session data:`, verification);
      } else {
        console.log(`🔐 LOGIN ERROR: Session was NOT stored in activeSessions!`);
      }
      
      // Check if barbero/duenno needs business setup
      let needsBusinessSetup = false;
      if (user.rol === "barbero" || user.rol === "duenno") {
        const userBusinesses = await storage.getBusinessesByOwner(user.id);
        needsBusinessSetup = userBusinesses.length === 0;
      }
      
      res.json({
        user: {
          id: user.id,
          nombre: user.nombre,
          email: user.email,
          telefono: user.phone,
          rol: user.rol,
          profileImageUrl: user.profileImageUrl,
          followersCount: user.followersCount,
          followingCount: user.followingCount
        },
        sessionId,
        needsBusinessSetup
      });
    } catch (error) {
      console.error("Error in login:", error);
      res.status(500).json({ message: "Error interno del servidor" });
    }
  });

  // Logout endpoint
  app.post("/api/auth/logout", async (req, res) => {
    try {
      const sessionId = req.headers['x-session-id'] as string;
      
      if (sessionId && activeSessions.has(sessionId)) {
        activeSessions.delete(sessionId);
      }
      
      res.json({ message: "Sesión cerrada exitosamente" });
    } catch (error) {
      console.error("Error in logout:", error);
      res.status(500).json({ message: "Error interno del servidor" });
    }
  });

  // Change password endpoint
  app.post("/api/auth/change-password", isAuthenticated, async (req: AuthenticatedRequest, res) => {
    try {
      const { currentPassword, newPassword } = req.body;
      const userId = req.user!.id;
      
      // Validate input
      if (!currentPassword || !newPassword) {
        return res.status(400).json({ message: "Contraseña actual y nueva son requeridas" });
      }
      
      if (newPassword.length < 6) {
        return res.status(400).json({ message: "La nueva contraseña debe tener al menos 6 caracteres" });
      }
      
      // Change password
      const success = await storage.changePassword(userId, currentPassword, newPassword);
      if (!success) {
        return res.status(400).json({ message: "Contraseña actual incorrecta" });
      }
      
      res.json({ message: "Contraseña cambiada exitosamente" });
    } catch (error) {
      console.error("Error changing password:", error);
      res.status(500).json({ message: "Error interno del servidor" });
    }
  });



  // Update business profile
  // Get user's business data
  app.get('/api/user/business', isAuthenticated, async (req: AuthenticatedRequest, res) => {
    try {
      const userId = req.user!.id;
      
      // Get user's business or create empty business data
      const businesses = await storage.getBusinessesByOwner(userId);
      const business = businesses.length > 0 ? businesses[0] : null;
      
      if (business) {
        res.json({
          nombre: business.nombre,
          descripcion: business.description || "",
          direccion: business.direccion,
          phone: business.phone || "",
          email: business.email || "",
          website: business.website || "",
          logoUrl: business.logoUrl || "",
          workingHours: business.workingHours || {},
          acceptsAppointments: business.acceptsAppointments ?? true,
          allowsWalkIns: business.allowsWalkIns ?? false,
          ofreceServicioDomicilio: business.ofreceServicioDomicilio ?? false
        });
      } else {
        // Return empty business data if no business exists
        res.json({
          nombre: "",
          descripcion: "",
          direccion: "",
          phone: "",
          email: "",
          website: "",
          logoUrl: "",
          workingHours: {
            monday: { open: "09:00", close: "18:00", closed: false },
            tuesday: { open: "09:00", close: "18:00", closed: false },
            wednesday: { open: "09:00", close: "18:00", closed: false },
            thursday: { open: "09:00", close: "18:00", closed: false },
            friday: { open: "09:00", close: "18:00", closed: false },
            saturday: { open: "09:00", close: "17:00", closed: false },
            sunday: { open: "10:00", close: "16:00", closed: true },
          },
          acceptsAppointments: true,
          allowsWalkIns: false,
          ofreceServicioDomicilio: false
        });
      }
    } catch (error) {
      console.error('Error fetching user business:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  // Update user's business profile
  app.put('/api/user/business', isAuthenticated, async (req: AuthenticatedRequest, res) => {
    try {
      const { 
        businessName, 
        physicalAddress, 
        businessImage, 
        offersHomeServices,
        description,
        phone,
        email,
        website,
        workingHours,
        acceptsAppointments,
        allowsWalkIns
      } = req.body;
      
      // Validate required fields
      if (!businessName || !businessName.trim()) {
        return res.status(400).json({ message: 'Business name is required' });
      }

      // Get user ID from authentication
      const userId = req.user!.id;
      
      // Update business profile in storage
      const updatedBusiness = await storage.updateBusinessProfile(userId, {
        businessName: businessName.trim(),
        physicalAddress: physicalAddress?.trim() || '',
        businessImage: businessImage || '',
        description: description?.trim() || '',
        phone: phone?.trim() || '',
        email: email?.trim() || '',
        website: website?.trim() || '',
        workingHours: workingHours || {},
        acceptsAppointments: acceptsAppointments ?? true,
        allowsWalkIns: allowsWalkIns ?? false,
        offersHomeServices: offersHomeServices ?? false
      });
      
      res.json({
        message: 'Business profile updated successfully',
        business: updatedBusiness
      });
    } catch (error) {
      console.error('Error updating business profile:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  app.get("/api/users", async (req, res) => {
    try {
      const users = await storage.getAllUsers();
      res.json(users);
    } catch (error) {
      console.error("Error fetching users:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Get barber details by user ID for appointment booking with working hours
  app.get("/api/barbers/user/:userId", async (req, res) => {
    try {
      const barber = await storage.getBarberByUserId(req.params.userId);
      if (!barber) {
        return res.status(404).json({ message: "Barber not found" });
      }
      res.json(barber);
    } catch (error) {
      console.error("Error fetching barber by user ID:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Removed duplicate /api/users/:id route - using /api/users/:userId instead

  // Get reviews for a specific user (if they are a barber/owner)
  app.get("/api/users/:id/reviews", async (req, res) => {
    try {
      const userId = req.params.id;
      const user = await storage.getUser(userId);
      
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      // Get reviews for this user if they are a barber or business owner
      if (user.rol === "barbero" || user.rol === "duenno") {
        const barber = await storage.getBarberByUserId(userId);
        if (barber) {
          const reviews = await storage.getReviewsByBarber(barber.id);
          return res.json(reviews);
        }
      }
      
      res.json([]);
    } catch (error) {
      console.error("Error fetching user reviews:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Add review for a specific user
  app.post("/api/users/:id/reviews", async (req, res) => {
    try {
      const userId = req.params.id;
      const { rating, comment, clientId, clientName } = req.body;
      
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      // Get the barber record for this user
      const barber = await storage.getBarberByUserId(userId);
      if (!barber) {
        return res.status(404).json({ message: "Barber not found" });
      }

      const review = {
        appointmentId: req.body.appointmentId || "00000000-0000-0000-0000-000000000000", // We need a valid appointmentId
        barberId: barber.id,
        clienteId: clientId,
        rating: parseInt(rating),
        comment,
      };

      const newReview = await storage.createReview(review);
      res.status(201).json(newReview);
    } catch (error) {
      console.error("Error creating review:", error);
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
      const { lat, lng, owner } = req.query;
      let businesses: any[];
      
      if (owner) {
        businesses = await storage.getBusinessesByOwner(owner as string);
      } else {
        // Get all businesses for now, sorted by distance if location provided
        businesses = await storage.getAllBusinesses(
          lat ? parseFloat(lat as string) : undefined,
          lng ? parseFloat(lng as string) : undefined
        );
      }
      
      res.json(businesses);
    } catch (error) {
      console.error("Error fetching businesses:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Get all businesses endpoint for search page - FIXED to show all community businesses
  app.get("/api/businesses/all", async (req, res) => {
    try {
      const { lat, lng, serviceType, tipoServicio, page = '0', limit = '10' } = req.query;
      
      console.log("Getting all businesses with params:", { lat, lng, serviceType, tipoServicio, page, limit });
      
      const pageNum = parseInt(page as string);
      const limitNum = parseInt(limit as string);
      const offset = pageNum * limitNum;
      
      // Get ALL businesses first
      const allBusinesses = await storage.getAllBusinesses();
      console.log("Total businesses from storage:", allBusinesses.length);
      
      // Filter by service type if specified
      let filteredBusinesses = allBusinesses;
      const filterType = serviceType || tipoServicio;
      
      if (filterType === 'domicilio') {
        filteredBusinesses = allBusinesses.filter(b => b.ofreceServicioDomicilio);
      } else if (filterType === 'fisico') {
        filteredBusinesses = allBusinesses; // All businesses have physical location
      }
      
      console.log("Filtered businesses count:", filteredBusinesses.length);
      
      // Calculate distance if coordinates provided
      if (lat && lng) {
        const userLat = parseFloat(lat as string);
        const userLng = parseFloat(lng as string);
        
        filteredBusinesses = filteredBusinesses.map(business => ({
          ...business,
          distance: business.latitude && business.longitude ? 
            calculateDistance(userLat, userLng, business.latitude, business.longitude) : 999
        }));
        
        // Sort by distance
        filteredBusinesses.sort((a, b) => (a.distance || 999) - (b.distance || 999));
      }
      
      // Apply pagination
      const paginatedBusinesses = filteredBusinesses.slice(offset, offset + limitNum);
      const hasMore = filteredBusinesses.length > offset + limitNum;
      
      console.log(`Returning page ${pageNum} with ${paginatedBusinesses.length} businesses, hasMore: ${hasMore}`);
      
      res.json({
        results: paginatedBusinesses,
        hasMore,
        total: filteredBusinesses.length,
        page: pageNum,
        limit: limitNum
      });
    } catch (error) {
      console.error("Error fetching all businesses:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Search endpoint
  app.get("/api/search", async (req, res) => {
    try {
      const { q, lat, lng, type, tipoServicio, page = '0', limit = '10' } = req.query;
      
      const pageNum = parseInt(page as string);
      const limitNum = parseInt(limit as string);
      const offset = pageNum * limitNum;
      
      const allResults = await storage.searchBusinessesAndBarbers(
        q as string, 
        lat ? parseFloat(lat as string) : undefined,
        lng ? parseFloat(lng as string) : undefined
      );
      
      // Apply pagination to results
      const paginatedResults = allResults.slice(offset, offset + limitNum);
      const hasMore = allResults.length > offset + limitNum;
      
      res.json({
        results: paginatedResults,
        hasMore,
        total: allResults.length,
        page: pageNum,
        limit: limitNum
      });
    } catch (error) {
      console.error("Error searching:", error);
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

  // Get barbers for a business
  app.get("/api/businesses/:id/barbers", async (req, res) => {
    try {
      const businessId = req.params.id;
      const business = await storage.getBusiness(businessId);
      
      if (!business) {
        return res.status(404).json({ message: "Business not found" });
      }

      // Get the owner's details
      const owner = await storage.getUser((business as any).duennoId);
      
      if (!owner) {
        return res.status(404).json({ message: "Business owner not found" });
      }

      // If the owner is a barber (not a business owner), they are the only barber
      if (owner.rol === 'barbero') {
        // Return the owner as the only barber
        const barberInfo = {
          id: owner.id, // This should be a string UUID
          userId: owner.id,
          businessId: businessId,
          userName: owner.nombre,
          userAvatar: owner.profileImageUrl || null,
          userProfileImage: owner.profileImageUrl || null,
          rating: 4.9, // Default rating for now
          totalReviews: 0,
          isAvailable: true
        };
        return res.json([barberInfo]);
      } else {
        // If it's a business owner (duenno), get the list of barbers
        const barbers = await storage.getBarbersByBusiness(businessId);
        
        // If no barbers are associated yet, return empty array
        if (barbers.length === 0) {
          return res.json([]);
        }
        
        // Enhance barber data with user information
        const enhancedBarbers = await Promise.all(
          barbers.map(async (barber) => {
            const user = await storage.getUser(barber.userId);
            return {
              ...barber,
              userName: user?.nombre || 'Unknown',
              userAvatar: user?.profileImageUrl || null,
              userProfileImage: user?.profileImageUrl || null,
              rating: 4.9, // Default for now
              totalReviews: 0
            };
          })
        );
        
        res.json(enhancedBarbers);
      }
    } catch (error) {
      console.error("Error fetching business barbers:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post("/api/businesses", isAuthenticated, async (req: AuthenticatedRequest, res) => {
    try {
      // Create business data without schema validation for now
      const businessData = {
        nombre: req.body.nombre,
        descripcion: req.body.descripcion,
        phone: req.body.phone || null, // Business phone is optional
        tipoServicio: req.body.tipoServicio || 'fisico',
        ofreceServicioDomicilio: req.body.ofreceServicioDomicilio || false,
        direccion: req.body.direccion,
        latitude: req.body.latitude ? parseFloat(req.body.latitude).toString() : null,
        longitude: req.body.longitude ? parseFloat(req.body.longitude).toString() : null,
        radioCobertura: req.body.radioCobertura ? parseInt(req.body.radioCobertura) : 5,
        duennoId: req.user!.id
      };
      
      const business = await storage.createBusiness(businessData);
      
      // Broadcast business creation for real-time search updates
      broadcastUpdate("business_created", business);
      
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
  app.get("/api/services", async (req, res) => {
    try {
      const { businessId } = req.query;
      if (!businessId) {
        return res.status(400).json({ message: "businessId is required" });
      }
      
      const services = await storage.getServicesByBusiness(businessId as string);
      res.json(services);
    } catch (error) {
      console.error("Error fetching services:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Get services for current user's business
  app.get("/api/services/my-services", isAuthenticated, async (req: AuthenticatedRequest, res) => {
    try {
      const userId = req.user!.id;
      // First get the user's business
      const businesses = await storage.getBusinessesByOwner(userId);
      
      if (businesses.length === 0) {
        return res.json([]);
      }
      
      // Get services for the first business (assuming user has one business)
      const businessId = businesses[0].id;
      const services = await storage.getServicesByBusiness(businessId);
      res.json(services);
    } catch (error) {
      console.error("Error fetching user services:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post("/api/services", isAuthenticated, async (req: AuthenticatedRequest, res) => {
    try {
      const userId = req.user!.id;
      
      // Get user's business first
      const businesses = await storage.getBusinessesByOwner(userId);
      if (businesses.length === 0) {
        return res.status(400).json({ message: "You must have a business to create services" });
      }
      
      const businessId = businesses[0].id;
      
      // Add businessId to service data
      const serviceData = {
        ...req.body,
        businessId: businessId,
        precio: parseFloat(req.body.precio),
        duracionMin: parseInt(req.body.duracion)
      };
      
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

  // Update service
  app.put("/api/services/:id", isAuthenticated, async (req: AuthenticatedRequest, res) => {
    try {
      const serviceId = req.params.id;
      const updates = {
        ...req.body,
        precio: parseFloat(req.body.precio),
        duracionMin: parseInt(req.body.duracion)
      };
      
      const updatedService = await storage.updateService(serviceId, updates);
      res.json(updatedService);
    } catch (error) {
      console.error("Error updating service:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Delete service
  app.delete("/api/services/:id", isAuthenticated, async (req: AuthenticatedRequest, res) => {
    try {
      const serviceId = req.params.id;
      await storage.deleteService(serviceId);
      res.json({ message: "Service deleted successfully" });
    } catch (error) {
      console.error("Error deleting service:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Barbers
  app.get("/api/barbers", async (req, res) => {
    try {
      const { search } = req.query;
      let barbers: Barber[];
      
      if (search) {
        barbers = await storage.searchBarbers(search as string);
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

  app.post("/api/barbers", isAuthenticated, async (req: AuthenticatedRequest, res) => {
    try {
      const barberData = insertBarberSchema.parse({
        ...req.body,
        userId: req.user!.id
      });
      const barber = await storage.createBarber(barberData);
      
      // Broadcast barber creation for real-time search updates
      broadcastUpdate("barber_created", barber);
      
      res.status(201).json(barber);
    } catch (error) {
      console.error("Error creating barber:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Update business
  app.patch("/api/businesses/:id", isAuthenticated, async (req: AuthenticatedRequest, res) => {
    try {
      const businessId = req.params.id;
      const updates = req.body;
      
      const updatedBusiness = await storage.updateBusiness(businessId, updates);
      
      // Broadcast business update for real-time search updates
      broadcastUpdate("business_updated", { businessId, updatedBusiness });
      
      res.json(updatedBusiness);
    } catch (error) {
      console.error("Error updating business:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Get barber by ID
  app.get("/api/barbers/:id", async (req, res) => {
    try {
      const barberId = req.params.id;
      const barber = await storage.getBarber(barberId);
      
      if (!barber) {
        return res.status(404).json({ message: "Barber not found" });
      }
      
      res.json(barber);
    } catch (error) {
      console.error("Error getting barber:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Update barber
  app.patch("/api/barbers/:id", isAuthenticated, async (req: AuthenticatedRequest, res) => {
    try {
      const barberId = req.params.id;
      const updates = req.body;
      
      const updatedBarber = await storage.updateBarber(barberId, updates);
      
      // Broadcast barber update for real-time search updates
      broadcastUpdate("barber_updated", { barberId, updatedBarber });
      
      res.json(updatedBarber);
    } catch (error) {
      console.error("Error updating barber:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Appointments
  app.get("/api/appointments", isAuthenticated, async (req: AuthenticatedRequest, res) => {
    try {
      const { barberId, clientId } = req.query;
      let appointments;
      
      if (barberId) {
        appointments = await storage.getAppointmentsByBarber(barberId as string);
      } else if (clientId) {
        appointments = await storage.getAppointmentsByClient(clientId as string);
      } else {
        // Default to current user's appointments
        appointments = await storage.getAppointmentsByClient(req.user!.id);
      }
      
      res.json(appointments);
    } catch (error) {
      console.error("Error fetching appointments:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });



  // Posts with real-time updates (public access, authentication optional for like status)
  // MODERATION APPLIED: Block filtering enforced
  app.get("/api/posts", optionalAuthentication, async (req: any, res) => {
    try {
      const { barberId, userId, limit = 10, page = 0 } = req.query;
      const currentUserId = req.user?.id;
      const limitNum = parseInt(limit as string);
      const pageNum = parseInt(page as string);
      const offset = pageNum * limitNum;
      
      // console.log(`📡 POST REQUEST - User: ${currentUserId || 'anonymous'}, barberId: ${barberId}, userId: ${userId}`);
      
      let posts: any[];
      
      if (barberId || userId) {
        const targetUserId = barberId || userId; // Support both parameters for backwards compatibility
        posts = await storage.getPostsByBarber(targetUserId as string, currentUserId);
        
        // Only apply moderation filtering for general browsing, NOT for MyFeed (user's own posts)
        if (currentUserId && targetUserId !== currentUserId) {
          posts = await storage.getFilteredPosts(currentUserId, posts);
        }
        
        res.json({ posts, hasMore: false });
      } else {
        // Get one extra post to check if there are more pages
        posts = await storage.getFeedPosts(limitNum + 1, currentUserId, offset);
        
        // Apply moderation filtering if user is authenticated
        if (currentUserId) {
          posts = await storage.getFilteredPosts(currentUserId, posts);
        }
        
        const hasMore = posts.length > limitNum;
        
        // Remove the extra post if it exists
        if (hasMore) {
          posts = posts.slice(0, limitNum);
        }
        
        res.json({ posts, hasMore });
      }
    } catch (error) {
      console.error("Error fetching posts:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post("/api/posts", isAuthenticated, async (req: AuthenticatedRequest, res) => {
    try {
      // Verify user role - only barberos and duennos can create posts
      if (req.user!.rol !== 'barbero' && req.user!.rol !== 'duenno') {
        return res.status(403).json({ 
          message: "Only barbers and business owners can create posts" 
        });
      }

      const postData = insertPostSchema.parse({
        ...req.body,
        userId: req.user!.id
      });
      const post = await storage.createPost(postData);
      
      // Broadcast real-time update
      broadcastUpdate("post_created", post);
      
      res.status(201).json(post);
    } catch (error) {
      console.error("Error creating post:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Get hidden posts - MUST be before generic :id route
  app.get("/api/posts/hidden", isAuthenticated, async (req: AuthenticatedRequest, res) => {
    try {
      const userId = req.user!.id;
      const hiddenPosts = await storage.getHiddenPosts(userId);
      res.json(hiddenPosts);
    } catch (error) {
      console.error("Error getting hidden posts:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Get reported posts - MUST be before generic :id route
  app.get("/api/posts/reported", isAuthenticated, async (req: AuthenticatedRequest, res) => {
    try {
      const userId = req.user!.id;
      const reportedPosts = await storage.getReportedPosts(userId);
      res.json(reportedPosts);
    } catch (error) {
      console.error("Error getting reported posts:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Get single post - MUST be after specific routes
  app.get("/api/posts/:id", async (req, res) => {
    try {
      const postId = req.params.id;
      
      // Validate UUID format
      if (!postId || postId === '[object Object]' || typeof postId !== 'string') {
        return res.status(400).json({ message: "Invalid post ID format" });
      }
      
      const post = await storage.getPost(postId);
      
      if (!post) {
        return res.status(404).json({ message: "Post not found" });
      }
      
      res.json(post);
    } catch (error) {
      console.error("Error fetching post:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Update post
  app.put("/api/posts/:id", isAuthenticated, async (req: AuthenticatedRequest, res) => {
    try {
      const postId = req.params.id;
      const { content, imageUrls } = req.body;
      const userId = req.user!.id;
      
      // Check if post exists and user owns it
      const existingPost = await storage.getPost(postId);
      if (!existingPost) {
        return res.status(404).json({ message: "Post not found" });
      }
      
      if (existingPost.userId !== userId) {
        return res.status(403).json({ message: "Unauthorized" });
      }
      
      const updateData = {
        content,
        imageUrls: imageUrls || []
      };
      
      const updatedPost = await storage.updatePost(postId, updateData);
      
      // Broadcast post update
      broadcastUpdate("post_updated", updatedPost);
      
      res.json(updatedPost);
    } catch (error) {
      console.error("Error updating post:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Delete post
  app.delete("/api/posts/:id", isAuthenticated, async (req: AuthenticatedRequest, res) => {
    try {
      const postId = req.params.id;
      const userId = req.user!.id;
      
      // Check if post exists and user owns it
      const existingPost = await storage.getPost(postId);
      if (!existingPost) {
        return res.status(404).json({ message: "Post not found" });
      }
      
      if (existingPost.userId !== userId) {
        return res.status(403).json({ message: "Unauthorized" });
      }
      
      await storage.deletePost(postId);
      
      // Broadcast post deletion
      broadcastUpdate("post_deleted", { postId });
      
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting post:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Toggle like/unlike post with real-time updates
  // MODERATION APPLIED: Block checking enforced
  app.post("/api/posts/:id/like", isAuthenticated, async (req: AuthenticatedRequest, res) => {
    try {
      const postId = req.params.id;
      const userId = req.user!.id;
      
      // Get post to check author
      const post = await storage.getPost(postId);
      if (!post) {
        return res.status(404).json({ message: "Post not found" });
      }
      
      // ENFORCEMENT: Check if users are blocked (mutual blocking)
      const canInteract = await storage.canInteractWithPost(userId, post.userId);
      if (!canInteract) {
        return res.status(403).json({ message: "Cannot interact with this post" });
      }
      
      const result = await storage.toggleLike(postId, userId);
      
      // ENFORCEMENT: Check if notification should be sent (restriction system)
      const shouldNotify = await storage.shouldNotifyUser(userId, post.userId, 'like');
      
      // Broadcast real-time update with correct event type
      const eventType = result.isLiked ? "post_liked" : "post_unliked";

      broadcastUpdate(eventType, { postId, userId, post, isLiked: result.isLiked });
      
      // Create notification only if not restricted
      if (result.isLiked && shouldNotify && userId !== post.userId) {
        await storage.createNotification({
          userId: post.userId,
          title: "Nueva reacción",
          message: "Alguien reaccionó a tu publicación",
          type: "new_like",
          relatedId: postId
        });
      }
      
      res.json({ 
        message: result.isLiked ? "Post liked successfully" : "Post unliked successfully",
        isLiked: result.isLiked,
        likesCount: post?.likesCount || 0
      });
    } catch (error) {
      console.error("Error toggling like:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Comments routes
  app.get("/api/posts/:id/comments", async (req: AuthenticatedRequest, res) => {
    try {
      const postId = req.params.id;
      const currentUserId = req.user?.id; // User might not be logged in
      const comments = await storage.getCommentsByPost(postId, currentUserId);
      res.json(comments);
    } catch (error) {
      console.error("Error fetching comments:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // MODERATION APPLIED: Block checking and restriction system enforced
  app.post("/api/posts/:id/comments", isAuthenticated, async (req: AuthenticatedRequest, res) => {
    try {
      const postId = req.params.id;
      const userId = req.user!.id;
      const { content } = req.body;
      
      if (!content || content.trim().length === 0) {
        return res.status(400).json({ message: "Comment content is required" });
      }
      
      // Get post to check author
      const post = await storage.getPost(postId);
      if (!post) {
        return res.status(404).json({ message: "Post not found" });
      }
      
      // ENFORCEMENT: Check if users are blocked (mutual blocking)
      const canInteract = await storage.canInteractWithPost(userId, post.userId);
      if (!canInteract) {
        return res.status(403).json({ message: "Cannot interact with this post" });
      }
      
      // ENFORCEMENT: Check if user is restricted - if so, comment goes to owner_only
      const isRestricted = await storage.isRestricted(post.userId, userId);
      let visibility = 'public';
      
      if (isRestricted) {
        visibility = 'owner_only';
      }
      
      const comment = await storage.addComment(postId, userId, content.trim());
      
      // Set comment visibility based on restriction status
      if (visibility !== 'public') {
        await storage.updateCommentVisibility(comment.id, visibility);
      }
      
      // ENFORCEMENT: Check if notification should be sent (restriction system)
      const shouldNotify = await storage.shouldNotifyUser(userId, post.userId, 'comment');
      
      // Broadcast comment event to all WebSocket clients

      broadcastUpdate("post_commented", { postId, userId, comment, visibility });
      
      // Create notification only if not restricted
      if (shouldNotify && userId !== post.userId) {
        await storage.createNotification({
          userId: post.userId,
          title: "Nuevo comentario",
          message: isRestricted ? "Comentario pendiente de aprobación" : "Nuevo comentario en tu publicación",
          type: "new_comment",
          relatedId: postId
        });
      }
      
      res.status(201).json({ ...comment, visibility });
    } catch (error) {
      console.error("Error adding comment:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Add reply to comment
  app.post("/api/posts/:postId/comments/:commentId/replies", isAuthenticated, async (req: AuthenticatedRequest, res) => {
    try {
      const postId = req.params.postId;
      const parentCommentId = req.params.commentId;
      const userId = req.user!.id;
      const { content } = req.body;
      
      if (!content || content.trim().length === 0) {
        return res.status(400).json({ message: "Reply content is required" });
      }
      
      const reply = await storage.addComment(postId, userId, content.trim(), parentCommentId);
      
      // Broadcast reply event to all WebSocket clients
      broadcastUpdate("comment_replied", { postId, parentCommentId, userId, reply });
      
      res.status(201).json(reply);
    } catch (error) {
      console.error("Error adding reply:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Toggle Like/Unlike comment (unified endpoint)
  app.post("/api/comments/:id/like", isAuthenticated, async (req: AuthenticatedRequest, res) => {
    try {
      const commentId = req.params.id;
      const userId = req.user!.id;
      
      const result = await storage.toggleCommentLike(commentId, userId);
      
      // Get the post ID for this comment to broadcast with context
      const commentInfo = await storage.getCommentById(commentId);
      const postId = commentInfo?.postId;
      
      // Broadcast appropriate event based on the action
      const eventType = result.isLiked ? "comment_liked" : "comment_unliked";
      broadcastUpdate(eventType, { commentId, userId, postId, isLiked: result.isLiked });
      
      res.json({ success: true, isLiked: result.isLiked });
    } catch (error) {
      console.error("Error toggling comment like:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.delete("/api/comments/:id", isAuthenticated, async (req: AuthenticatedRequest, res) => {
    try {
      const commentId = req.params.id;
      await storage.deleteComment(commentId);
      
      // Broadcast comment deletion
      broadcastUpdate("comment_deleted", { commentId });
      
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting comment:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Update comment
  app.put("/api/comments/:id", isAuthenticated, async (req: AuthenticatedRequest, res) => {
    try {
      const commentId = req.params.id;
      const { content } = req.body;
      
      if (!content || content.trim().length === 0) {
        return res.status(400).json({ message: "Comment content is required" });
      }
      
      const updatedComment = await storage.updateComment(commentId, content.trim());
      
      // Broadcast comment update
      broadcastUpdate("comment_updated", { commentId, content: content.trim() });
      
      res.json(updatedComment);
    } catch (error) {
      console.error("Error updating comment:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Follow/unfollow user with real-time updates
  app.post("/api/users/:id/follow", isAuthenticated, async (req: AuthenticatedRequest, res) => {
    try {
      const targetUserId = req.params.id;
      const currentUserId = req.user!.id;
      
      if (targetUserId === currentUserId) {
        return res.status(400).json({ message: "Cannot follow yourself" });
      }
      
      await storage.followUser(currentUserId, targetUserId);
      
      // Broadcast follow event
      broadcastUpdate("user_followed", { followerId: currentUserId, followingId: targetUserId });
      
      res.json({ success: true });
    } catch (error) {
      console.error("Error following user:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.delete("/api/users/:id/follow", isAuthenticated, async (req: AuthenticatedRequest, res) => {
    try {
      const targetUserId = req.params.id;
      const currentUserId = req.user!.id;
      
      await storage.unfollowUser(currentUserId, targetUserId);
      
      // Broadcast unfollow event
      broadcastUpdate("user_unfollowed", { followerId: currentUserId, followingId: targetUserId });
      
      res.json({ success: true });
    } catch (error) {
      console.error("Error unfollowing user:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Remove follower endpoint (remove someone who follows you)
  app.post("/api/users/:id/remove-follower", isAuthenticated, async (req: AuthenticatedRequest, res) => {
    try {
      const followerId = req.params.id;
      const currentUserId = req.user!.id;
      
      // Remove the follower by unfollowing them from the current user
      await storage.unfollowUser(followerId, currentUserId);
      
      // Broadcast follower removed event
      broadcastUpdate("follower_removed", { followerId: followerId, followingId: currentUserId });
      
      res.json({ success: true });
    } catch (error) {
      console.error("Error removing follower:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Block/unblock user with real-time updates
  app.post("/api/users/:id/block", isAuthenticated, async (req: AuthenticatedRequest, res) => {
    try {
      const targetUserId = req.params.id;
      const currentUserId = req.user!.id;
      
      if (targetUserId === currentUserId) {
        return res.status(400).json({ message: "Cannot block yourself" });
      }
      
      await storage.blockUser(currentUserId, targetUserId);
      
      // Broadcast block event
      broadcastUpdate("user_blocked", { blockerId: currentUserId, blockedId: targetUserId });
      
      res.json({ success: true });
    } catch (error) {
      console.error("Error blocking user:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.delete("/api/users/:id/block", isAuthenticated, async (req: AuthenticatedRequest, res) => {
    try {
      const targetUserId = req.params.id;
      const currentUserId = req.user!.id;
      
      await storage.unblockUser(currentUserId, targetUserId);
      
      // Broadcast unblock event
      broadcastUpdate("user_unblocked", { blockerId: currentUserId, blockedId: targetUserId });
      
      res.json({ success: true });
    } catch (error) {
      console.error("Error unblocking user:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });



  // Undo restrictions endpoints
  app.delete("/api/users/:id/unblock", isAuthenticated, async (req: AuthenticatedRequest, res) => {
    try {
      const targetUserId = req.params.id;
      const currentUserId = req.user!.id;
      
      await storage.unblockUser(currentUserId, targetUserId);
      
      // Broadcast unblock event
      broadcastUpdate("user_unblocked", { blockerId: currentUserId, blockedId: targetUserId });
      
      res.json({ success: true });
    } catch (error) {
      console.error("Error unblocking user:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.delete("/api/users/:id/unhide", isAuthenticated, async (req: AuthenticatedRequest, res) => {
    try {
      const targetUserId = req.params.id;
      const currentUserId = req.user!.id;
      
      await storage.unhideUser(currentUserId, targetUserId);
      
      // Broadcast unhide event
      broadcastUpdate("user_unhidden", { userId: currentUserId, unhiddenUserId: targetUserId });
      
      res.json({ success: true });
    } catch (error) {
      console.error("Error unhiding user:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.delete("/api/users/:id/unreport", isAuthenticated, async (req: AuthenticatedRequest, res) => {
    try {
      const targetUserId = req.params.id;
      const currentUserId = req.user!.id;
      
      await storage.unreportUser(currentUserId, targetUserId);
      
      // Broadcast unreport event
      broadcastUpdate("user_unreported", { userId: currentUserId, unreportedUserId: targetUserId });
      
      res.json({ success: true });
    } catch (error) {
      console.error("Error unreporting user:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Get user followers/following
  app.get("/api/users/:id/followers", async (req, res) => {
    try {
      const userId = req.params.id;
      const followers = await storage.getFollowers(userId);
      res.json(followers);
    } catch (error) {
      console.error("Error fetching followers:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get("/api/users/:id/following", async (req, res) => {
    try {
      const userId = req.params.id;
      const following = await storage.getFollowing(userId);
      res.json(following);
    } catch (error) {
      console.error("Error fetching following:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Check if current user is following target user
  app.get("/api/users/:id/is-following", isAuthenticated, async (req: AuthenticatedRequest, res) => {
    try {
      const targetUserId = req.params.id;
      const currentUserId = req.user!.id;
      
      console.log('👥 Checking if following:', { currentUserId, targetUserId });
      
      if (targetUserId === currentUserId) {
        res.json({ isFollowing: false });
        return;
      }
      
      const isFollowing = await storage.isFollowing(currentUserId, targetUserId);
      
      console.log('👥 Following result:', { isFollowing });
      
      res.json({ isFollowing });
    } catch (error) {
      console.error("Error checking following status:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Get blocked users list endpoint
  app.get("/api/users/blocked", isAuthenticated, async (req: AuthenticatedRequest, res) => {
    try {
      const userId = req.user!.id;
      const blockedUsers = await storage.getBlockedUsers(userId);
      res.json(blockedUsers);
    } catch (error) {
      console.error("Error fetching blocked users:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });



  // Unhide a post
  app.delete("/api/posts/:postId/hide", isAuthenticated, async (req: AuthenticatedRequest, res) => {
    try {
      const { postId } = req.params;
      const userId = req.user!.id;
      
      await storage.unhidePost(userId, postId);
      
      // Broadcast update to refresh feeds
      broadcastUpdate('post_unhidden', {
        postId,
        userId
      });
      
      res.json({ success: true });
    } catch (error) {
      console.error("Error unhiding post:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Undo report on a post
  app.delete("/api/posts/:postId/report", isAuthenticated, async (req: AuthenticatedRequest, res) => {
    try {
      const { postId } = req.params;
      const userId = req.user!.id;
      
      await storage.undoReportPost(userId, postId);
      
      // Broadcast update to refresh feeds
      broadcastUpdate('post_report_undone', {
        postId,
        userId
      });
      
      res.json({ success: true });
    } catch (error) {
      console.error("Error undoing post report:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Hide and Report posts (for content moderation)
  app.post("/api/posts/:id/hide", isAuthenticated, async (req: AuthenticatedRequest, res) => {
    try {
      const postId = req.params.id;
      const userId = req.user!.id;
      
      // Store hidden post in user's hidden posts list
      await storage.hidePost(userId, postId);
      console.log(`User ${userId} hid post ${postId}`);
      
      // Broadcast post hidden event for real-time updates
      broadcastUpdate("post_hidden", { postId, userId });
      
      res.json({ success: true, message: "Post hidden successfully" });
    } catch (error) {
      console.error("Error hiding post:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post("/api/posts/:id/report", isAuthenticated, async (req: AuthenticatedRequest, res) => {
    try {
      const postId = req.params.id;
      const userId = req.user!.id;
      const { reason } = req.body;
      
      // Store report in reports table
      await storage.reportPost(userId, postId, reason || 'No reason specified');
      console.log(`User ${userId} reported post ${postId} for: ${reason || 'No reason specified'}`);
      
      // Broadcast post reported event for real-time updates
      broadcastUpdate("post_reported", { postId, userId, reason });
      
      res.json({ success: true, message: "Post reported successfully" });
    } catch (error) {
      console.error("Error reporting post:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Get all businesses endpoint with optional filters - FIXED to show community barbershops
  app.get("/api/businesses/all", async (req, res) => {
    try {
      const { lat, lng, serviceType } = req.query;
      
      console.log("Fetching all businesses with params:", { lat, lng, serviceType });
      
      const userLat = lat ? parseFloat(lat as string) : undefined;
      const userLng = lng ? parseFloat(lng as string) : undefined;
      
      // Get ALL businesses first
      const allBusinesses = await storage.getAllBusinesses();
      console.log("Total businesses found:", allBusinesses.length);
      
      // Filter by service type if specified
      let filteredBusinesses = allBusinesses;
      if (serviceType === 'domicilio') {
        filteredBusinesses = allBusinesses.filter(b => b.ofreceServicioDomicilio);
      } else if (serviceType === 'fisico') {
        filteredBusinesses = allBusinesses; // All businesses have physical location
      }
      
      console.log("Filtered businesses:", filteredBusinesses.length);
      
      // Calculate distance if coordinates provided
      if (userLat && userLng) {
        filteredBusinesses = filteredBusinesses.map(business => ({
          ...business,
          distance: business.latitude && business.longitude ? 
            calculateDistance(userLat, userLng, business.latitude, business.longitude) : 999
        }));
        
        // Sort by distance
        filteredBusinesses.sort((a, b) => (a.distance || 999) - (b.distance || 999));
      }
      
      res.json(filteredBusinesses);
    } catch (error) {
      console.error("Error fetching all businesses:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Search endpoint for businesses and barbers
  app.get("/api/search", async (req, res) => {
    try {
      const { q: query, lat, lng, type, tipoServicio } = req.query;
      
      if (!query || typeof query !== 'string') {
        return res.status(400).json({ message: "Query parameter is required" });
      }

      const userLat = lat ? parseFloat(lat as string) : undefined;
      const userLng = lng ? parseFloat(lng as string) : undefined;
      const serviceType = tipoServicio as 'fisico' | 'domicilio' | undefined;

      let results: any[] = [];

      try {
        results = await storage.searchBusinessesAndBarbers(query, userLat, userLng);
      } catch (error) {
        console.error("Error searching:", error);
        results = [];
      }

      res.json(results);
    } catch (error) {
      console.error("Error in search:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Get nearby businesses
  app.get("/api/businesses/nearby", async (req, res) => {
    try {
      const { lat, lng, radius } = req.query;
      
      if (!lat || !lng) {
        return res.status(400).json({ message: "Latitude and longitude are required" });
      }

      const userLat = parseFloat(lat as string);
      const userLng = parseFloat(lng as string);
      const radiusKm = radius ? parseFloat(radius as string) : 10;

      const nearbyBusinesses = await storage.getNearbyBusinesses(userLat, userLng, radiusKm);
      res.json(nearbyBusinesses);
    } catch (error) {
      console.error("Error fetching nearby businesses:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Get current user's business (for business management page)
  app.get("/api/my-business", isAuthenticated, async (req: AuthenticatedRequest, res) => {
    try {
      const userId = req.user!.id;
      
      // Get user's business
      const businesses = await storage.getBusinessesByOwner(userId);
      const business = businesses.length > 0 ? businesses[0] : null;
      
      if (business) {
        res.json(business);
      } else {
        // Return null if no business exists
        res.json(null);
      }
    } catch (error) {
      console.error('Error fetching user business:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  // Update current user's business
  app.put("/api/businesses/my-business", isAuthenticated, async (req: AuthenticatedRequest, res) => {
    try {
      const userId = req.user!.id;
      const businessData = req.body;
      
      // Get user's business
      const businesses = await storage.getBusinessesByOwner(userId);
      const business = businesses.length > 0 ? businesses[0] : null;
      
      if (!business) {
        return res.status(404).json({ message: "No tienes un negocio registrado" });
      }
      
      // Update business
      const updatedBusiness = await storage.updateBusiness(business.id, businessData);
      res.json(updatedBusiness);
    } catch (error) {
      console.error('Error updating business:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  // Get comments for a post
  app.get("/api/posts/:id/comments", async (req: any, res) => {
    try {
      const postId = req.params.id;
      const currentUserId = req.user?.id; // Optional for like status
      const comments = await storage.getPostComments(postId, currentUserId);
      res.json(comments);
    } catch (error) {
      console.error("Error fetching comments:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Comment on posts with real-time updates
  app.post("/api/posts/:id/comments", isAuthenticated, async (req: AuthenticatedRequest, res) => {
    try {
      const { content } = req.body;
      if (!content) {
        return res.status(400).json({ message: "Content is required" });
      }
      
      const comment = await storage.addComment(req.params.id, req.user!.id, content);
      
      // Broadcast real-time update
      broadcastUpdate("post_commented", { 
        postId: req.params.id, 
        userId: req.user!.id, 
        comment 
      });
      
      res.status(201).json(comment);
    } catch (error) {
      console.error("Error adding comment:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Delete comment
  app.delete("/api/comments/:id", isAuthenticated, async (req: AuthenticatedRequest, res) => {
    try {
      const commentId = req.params.id;
      const userId = req.user!.id;
      
      // Check if user can delete this comment
      const canDelete = await storage.canDeleteComment(commentId, userId);
      if (!canDelete) {
        return res.status(403).json({ message: "No tienes permisos para eliminar este comentario" });
      }
      
      await storage.deleteComment(commentId);
      
      // Broadcast real-time update
      broadcastUpdate("comment_deleted", { commentId, userId });
      
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting comment:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Improved placeholder image endpoint for development
  app.get('/api/placeholder/:width/:height', (req, res) => {
    const { width, height } = req.params;
    
    // Create a more realistic placeholder image
    const svg = `<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#e5e7eb" stroke-width="0.5"/>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="#f9fafb"/>
      <rect width="100%" height="100%" fill="url(#grid)"/>
      <circle cx="50%" cy="40%" r="20" fill="#d1d5db"/>
      <path d="M ${parseInt(width)/2 - 15} ${parseInt(height)*0.4 + 8} L ${parseInt(width)/2 + 15} ${parseInt(height)*0.4 + 8} L ${parseInt(width)/2} ${parseInt(height)*0.4 + 20} Z" fill="#9ca3af"/>
      <text x="50%" y="70%" font-family="Arial, sans-serif" font-size="12" fill="#6b7280" text-anchor="middle">
        Photo ${width}×${height}
      </text>
    </svg>`;
    
    res.setHeader('Content-Type', 'image/svg+xml');
    res.setHeader('Cache-Control', 'public, max-age=60'); // Cache for 1 minute only in development
    res.send(svg);
  });



  // NUCLEAR CACHE BREAKER - DEBUG ENDPOINT
  app.get("/api/debug-storage-test", async (req, res) => {
    const timestamp = Date.now();
    console.log("🚨 DEBUG STORAGE TEST - TIMESTAMP:", timestamp);
    
    // Test if we can even call a simple storage method
    try {
      const allUsers = await storage.getAllUsers();
      console.log("🚨 Basic storage test - users count:", allUsers.length);
      
      // Now test the specific conversations method
      const userId = '42198c60-f703-4b3a-8018-def44dea5e80';
      console.log("🚨 Testing getConversationsByUser with Frank's ID:", userId);
      const conversations = await storage.getConversationsByUser(userId);
      console.log("🚨 Storage method returned:", conversations.length, "conversations");
      console.log("🚨 Raw conversations data:", JSON.stringify(conversations, null, 2));
      
      res.json({ 
        timestamp, 
        userId, 
        userCount: allUsers.length,
        conversations, 
        conversationCount: conversations.length,
        success: true
      });
    } catch (error) {
      console.error("🚨 Storage test error:", error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      const errorStack = error instanceof Error ? error.stack : undefined;
      res.status(500).json({ 
        error: errorMessage, 
        stack: errorStack,
        timestamp,
        success: false
      });
    }
  });

  // Chat system - FINAL CACHE BREAKER
  app.get("/api/chat/conversations-final", isAuthenticated, async (req: AuthenticatedRequest, res) => {
    // Nuclear anti-cache headers
    const timestamp = Date.now();
    res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate, max-age=0, private');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');
    res.setHeader('Last-Modified', new Date(timestamp).toUTCString());
    res.setHeader('ETag', `"conversations-${timestamp}-${Math.random()}"`);
    res.setHeader('Vary', '*');
    res.setHeader('X-Force-Fresh', timestamp.toString());
    
    try {
      console.log("💬 Getting conversations for user:", req.user!.id);
      const conversations = await storage.getConversationsByUser(req.user!.id);
      console.log("💬 Found", conversations.length, "conversations");
      
      // Enhance conversations with user details for proper display
      const enrichedConversations = await Promise.all(
        conversations.map(async (conv: any) => {
          // Get partner details (the user who is NOT the current user)
          const partnerId = conv.clienteId === req.user!.id ? conv.barberId : conv.clienteId;
          const partnerDetails = await storage.getUser(partnerId);
          
          console.log("🤝 Partner details for conversation", conv.id, ":", {
            partnerId,
            partnerDetails: partnerDetails ? {
              id: partnerDetails.id,
              nombre: partnerDetails.nombre,
              rol: partnerDetails.rol
            } : "not found"
          });
          
          return {
            ...conv,
            partnerName: partnerDetails?.nombre || "Usuario",
            partnerAvatar: partnerDetails?.profileImageUrl,
            partnerRole: partnerDetails?.rol || "cliente"
          };
        })
      );
      
      console.log("📋 Enhanced conversations:", JSON.stringify(enrichedConversations, null, 2));
      res.json(enrichedConversations);
    } catch (error) {
      console.error("Error fetching conversations:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });
  
  // WORKING CONVERSATIONS ENDPOINT - FRESH NAME  
  app.get("/api/chat/conversations-working", isAuthenticated, async (req: AuthenticatedRequest, res) => {
    const timestamp = Date.now();
    // Anti-cache headers
    res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate, max-age=0, private');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');
    res.setHeader('X-Timestamp', timestamp.toString());
    
    console.log("🚀 WORKING ENDPOINT - Getting conversations for user:", req.user!.id, "timestamp:", timestamp);
    
    try {
      const conversations = await storage.getConversationsByUser(req.user!.id);
      console.log("🚀 WORKING: Found", conversations.length, "conversations");
      console.log("🚀 WORKING: Raw data:", JSON.stringify(conversations, null, 2));
      
      // Enhance conversations with user details for proper display  
      const enrichedConversations = await Promise.all(
        conversations.map(async (conv: any) => {
          // Get partner details (the user who is NOT the current user)
          const partnerId = conv.clienteId === req.user!.id ? conv.barberId : conv.clienteId;
          const partnerDetails = await storage.getUser(partnerId);
          
          console.log("🚀 Partner details for conversation", conv.id, ":", {
            partnerId,
            partnerDetails: partnerDetails ? {
              id: partnerDetails.id,
              name: partnerDetails.nombre,
              avatar: partnerDetails.profileImageUrl,
              role: partnerDetails.rol
            } : 'NOT_FOUND'
          });
          
          return {
            ...conv,
            partnerName: partnerDetails?.nombre || 'Usuario',
            partnerAvatar: partnerDetails?.profileImageUrl,
            partnerRole: partnerDetails?.rol || 'cliente'
          };
        })
      );
      
      console.log("🚀 WORKING: Enriched conversations ready:", enrichedConversations.length);
      res.json(enrichedConversations);
      
    } catch (error) {
      console.error("🚀 WORKING endpoint error:", error);
      res.status(500).json({ message: "Internal server error", timestamp });
    }
  });
  
  // UNIQUE ENDPOINT NAME TO AVOID ANY CONFLICTS
  app.get("/api/chat-unique-endpoint-fix", isAuthenticated, async (req: AuthenticatedRequest, res) => {
    const timestamp = Date.now();
    console.log("🔥 UNIQUE ENDPOINT CALLED - timestamp:", timestamp, "user:", req.user!.id);
    
    try {
      const conversations = await storage.getConversationsByUser(req.user!.id);
      console.log("🔥 UNIQUE: Storage returned", conversations.length, "conversations");
      console.log("🔥 UNIQUE: Raw conversations:", JSON.stringify(conversations, null, 2));
      
      res.json({ 
        uniqueEndpoint: true, 
        timestamp, 
        userId: req.user!.id, 
        conversations, 
        count: conversations.length 
      });
    } catch (error) {
      console.error("🔥 UNIQUE endpoint error:", error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      res.status(500).json({ error: errorMessage, timestamp });
    }
  });

  // Get or create conversation with another user
  app.get("/api/chat/conversations/:userId", isAuthenticated, async (req: AuthenticatedRequest, res) => {
    try {
      const currentUserId = req.user!.id;
      const otherUserId = req.params.userId;

      console.log("🔍 Looking for conversation between:", { currentUserId, otherUserId });

      // Use the new findOrCreateConversation function
      const conversation = await storage.findOrCreateConversation(currentUserId, otherUserId);
      
      console.log("✅ Conversation ready:", {
        id: conversation.id,
        senderId: conversation.senderId,
        receiverId: conversation.receiverId,
        status: conversation.status
      });
      
      // Broadcast real-time update to both participants
      broadcastUpdate("conversation_created", conversation);
      broadcastUpdate("conversations_updated", { userId: currentUserId });
      broadcastUpdate("conversations_updated", { userId: otherUserId });
      
      res.json(conversation);
    } catch (error) {
      console.error("❌ Error getting/creating conversation:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post("/api/chat/conversations", isAuthenticated, async (req: AuthenticatedRequest, res) => {
    try {
      const conversationData = insertChatConversationSchema.parse({
        ...req.body,
        clienteId: req.user!.id
      });
      const conversation = await storage.createConversation(conversationData);
      
      // Broadcast real-time update
      broadcastUpdate("conversation_created", conversation);
      
      res.status(201).json(conversation);
    } catch (error) {
      console.error("Error creating conversation:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get("/api/chat/conversations/:id/messages", isAuthenticated, async (req: AuthenticatedRequest, res) => {
    try {
      const conversationId = req.params.id;
      const userId = req.user!.id;
      console.log("🔍 Fetching messages for conversation:", conversationId, "user:", userId);
      
      // First verify user is authorized to access this conversation
      const conversation = await storage.getConversation(conversationId);
      if (!conversation) {
        return res.status(404).json({ message: "Conversation not found" });
      }
      
      // Check if user is a participant
      if (conversation.senderId !== userId && conversation.receiverId !== userId) {
        return res.status(403).json({ message: "Not authorized to access this conversation" });
      }
      
      const messages = await storage.getMessages(conversationId);
      console.log("📨 Messages found:", messages.length, "for conversation:", conversationId);
      
      if (messages.length === 0) {
        console.log("⚠️ No messages found for conversation:", conversationId);
      } else {
        console.log("📨 Sample message:", messages[0]);
      }
      
      res.json(messages);
    } catch (error) {
      console.error("❌ Error fetching messages:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Get unread message count for a user
  app.get("/api/chat/unread-count", isAuthenticated, async (req: AuthenticatedRequest, res) => {
    try {
      const userId = req.user!.id;
      console.log(`📊 API call: Getting unread count for user ${userId}`);
      
      const unreadCount = await storage.getUnreadMessageCount(userId);
      console.log(`📊 Storage returned unread count: ${unreadCount} (type: ${typeof unreadCount})`);
      
      // CRITICAL: ALWAYS return object format, never array, disable caching completely
      res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
      res.setHeader('Pragma', 'no-cache'); 
      res.setHeader('Expires', '0');
      
      const response = { unreadCount: Number(unreadCount) || 0 };
      console.log(`📊 Sending response:`, response);
      
      // Force JSON response, never array
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify(response));
    } catch (error) {
      console.error("❌ Error getting unread message count:", error);
      const errorResponse = { message: "Internal server error", unreadCount: 0 };
      console.log(`📊 Sending error response:`, errorResponse);
      res.status(500).json(errorResponse);
    }
  });

  app.get("/api/chat/unread-count-by-conversation", isAuthenticated, async (req: AuthenticatedRequest, res) => {
    try {
      const userId = req.user!.id;
      console.log(`📊 API call: Getting unread count by conversation for user ${userId}`);
      
      const counts = await storage.getUnreadMessageCountByConversation(userId);
      console.log(`📊 Counts by conversation:`, counts);
      
      // CRITICAL: Ensure proper format, disable caching
      res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
      res.setHeader('Pragma', 'no-cache'); 
      res.setHeader('Expires', '0');
      res.setHeader('Content-Type', 'application/json');
      
      res.end(JSON.stringify(counts));
    } catch (error) {
      console.error("❌ Error fetching unread counts by conversation:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Mark messages in a conversation as read
  app.post("/api/chat/conversations/:conversationId/mark-read", isAuthenticated, async (req: AuthenticatedRequest, res) => {
    try {
      const { conversationId } = req.params;
      const userId = req.user!.id;
      
      await storage.markMessagesAsRead(conversationId, userId);
      
      // Broadcast that messages were read for real-time updates
      broadcastUpdate("messages_read", { conversationId, userId });
      
      res.json({ success: true });
    } catch (error) {
      console.error("Error marking messages as read:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post("/api/chat/conversations/:id/messages", isAuthenticated, async (req: AuthenticatedRequest, res) => {
    try {
      const conversationId = req.params.id;
      const senderId = req.user!.id;
      
      console.log("📨 Sending message:", { 
        conversationId, 
        senderId, 
        body: req.body,
        headers: req.headers,
        sessionId: req.headers['x-session-id']
      });
      
      // Validate that we have the required data
      if (!req.body.message) {
        return res.status(400).json({ message: "Message content is required" });
      }
      
      const messageData = insertChatMessageSchema.parse({
        message: req.body.message,
        conversationId,
        senderId,
        messageType: req.body.messageType || "text"
      });
      
      console.log("📋 Parsed message data:", messageData);
      
      const message = await storage.createMessage(messageData);
      console.log("✅ Message created:", message);
      
      // Get conversation to find recipient
      const conversation = await storage.getConversation(conversationId);
      if (conversation) {
        // Verify sender is authorized to send messages in this conversation
        if (conversation.senderId !== senderId && conversation.receiverId !== senderId) {
          return res.status(403).json({ message: "Not authorized to send messages in this conversation" });
        }

        // ALLOW messages in pending conversations - that's how solicitudes work!
        // Only block if conversation is rejected/deleted
        if (conversation.status === "rejected") {
          return res.status(403).json({ message: "Cannot send messages to rejected conversation" });
        }

        // Determine recipient ID
        const recipientId = conversation.senderId === senderId ? conversation.receiverId : conversation.senderId;
        
        console.log("👤 Creating notification for recipient:", recipientId);
        
        // Create notification for recipient
        await storage.createNotification({
          userId: recipientId,
          title: "Nuevo Mensaje",
          message: `Tienes un nuevo mensaje`,
          type: "general",
          relatedId: message.id,
          sentViaSms: false
        });
        
        console.log("🔔 Notification created for recipient:", recipientId);
      }
      
      // Broadcast real-time update and refresh conversation list
      broadcastUpdate("message_sent", { ...message, conversationId });
      broadcastUpdate("conversations_updated", { userId: senderId });
      if (conversation) {
        broadcastUpdate("conversations_updated", { userId: conversation.senderId === senderId ? conversation.receiverId : conversation.senderId });
      }
      console.log("📡 WebSocket update broadcasted");
      
      res.status(201).json(message);
    } catch (error) {
      console.error("❌ Error sending message:", error);
      if (error instanceof z.ZodError) {
        console.error("🚨 Validation errors:", error.errors);
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // WORKING TEST ENDPOINT TO VERIFY SERVER WORKS  
  app.get("/api/test-requests-debug", isAuthenticated, async (req: AuthenticatedRequest, res) => {
    console.log("==============================================");
    console.log("🔥🔥🔥 DEBUG ENDPOINT EXECUTING 🔥🔥🔥");
    console.log("==============================================");
    
    const testData = [{
      id: "test-123",
      senderName: "Test Sender", 
      lastMessage: "This is a test message",
      timestamp: new Date().toISOString()
    }];
    
    console.log("🔥🔥🔥 Returning test data:", testData);
    return res.json(testData);
  });

  // HEALTH CHECK ENDPOINT (no auth required)
  app.get("/api/health", async (req, res) => {
    console.log("💚 Health check endpoint called");
    res.json({ 
      status: "healthy", 
      timestamp: new Date().toISOString(),
      server: "BalbuConnect API",
      version: "1.0.0"
    });
  });

  // SIMPLE TEST ENDPOINT TO VERIFY LOGGING
  app.get("/api/simple-test", isAuthenticated, async (req: AuthenticatedRequest, res) => {
    console.log("✨✨✨ SIMPLE TEST EXECUTING ✨✨✨");
    res.json({ message: "Simple test works", authenticated: true });
  });

  // PRODUCTION MESSAGE REQUESTS ENDPOINT (WORKING VERSION - avoiding "chat" routing conflicts)
  app.get("/api/messages/pending-requests", isAuthenticated, async (req: AuthenticatedRequest, res) => {
    console.log("🌟 PRODUCTION: Getting message requests for user:", req.user!.id);
    
    try {
      const userId = req.user!.id;
      const pendingRequests = await storage.getPendingRequestsByUser(userId);
      console.log("🌟 PRODUCTION: Found", pendingRequests.length, "pending requests");
      res.json(pendingRequests);
    } catch (error) {
      console.error("🌟 PRODUCTION ERROR:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // ACCEPT CHAT REQUEST ENDPOINT
  app.post("/api/messages/requests/:conversationId/accept", isAuthenticated, async (req: AuthenticatedRequest, res) => {
    console.log("✅ PRODUCTION: Accepting chat request:", req.params.conversationId);
    
    try {
      const conversationId = req.params.conversationId;
      const userId = req.user!.id;
      
      const acceptedConversation = await storage.acceptChatRequest(conversationId, userId);
      
      if (!acceptedConversation) {
        return res.status(404).json({ message: "Conversation not found or unauthorized" });
      }
      
      // Broadcast real-time updates to BOTH users so they see the conversation in "Mensajes"
      broadcastUpdate("chat_request_accepted", { 
        conversationId,
        conversation: acceptedConversation
      });
      broadcastUpdate("conversations_updated", { userId: acceptedConversation.senderId });
      broadcastUpdate("conversations_updated", { userId: acceptedConversation.receiverId });
      
      console.log("✅ PRODUCTION: Chat request accepted successfully - real-time updates sent");
      res.json({ message: "Chat request accepted successfully", conversation: acceptedConversation });
    } catch (error) {
      console.error("✅ PRODUCTION ERROR accepting request:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // REJECT CHAT REQUEST ENDPOINT
  app.post("/api/messages/requests/:conversationId/reject", isAuthenticated, async (req: AuthenticatedRequest, res) => {
    console.log("❌ PRODUCTION: Rejecting chat request:", req.params.conversationId);
    
    try {
      const conversationId = req.params.conversationId;
      const userId = req.user!.id;
      
      const rejected = await storage.rejectChatRequest(conversationId, userId);
      
      if (!rejected) {
        return res.status(404).json({ message: "Conversation not found or unauthorized" });
      }
      
      console.log("❌ PRODUCTION: Chat request rejected successfully");
      res.json({ message: "Chat request rejected successfully" });
    } catch (error) {
      console.error("❌ PRODUCTION ERROR rejecting request:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // DELETE CONVERSATION FOR USER (SWIPE-TO-DELETE)
  app.delete("/api/messages/conversations/:conversationId", isAuthenticated, async (req: AuthenticatedRequest, res) => {
    console.log("🗑️ PRODUCTION: Deleting conversation for user:", req.params.conversationId);
    
    try {
      const conversationId = req.params.conversationId;
      const userId = req.user!.id;
      
      const deleted = await storage.deleteConversationForUser(conversationId, userId);
      
      if (!deleted) {
        return res.status(404).json({ message: "Conversation not found or unauthorized" });
      }
      
      console.log("🗑️ PRODUCTION: Conversation deleted successfully for user");
      res.json({ message: "Conversation deleted successfully" });
    } catch (error) {
      console.error("🗑️ PRODUCTION ERROR deleting conversation:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  console.log("🚀🚀🚀 ROUTES REGISTERED - Adding production chat requests endpoint 🚀🚀🚀");

  // Chat relationships endpoint
  app.get('/api/chat/relationships/:userId', isAuthenticated, async (req: AuthenticatedRequest, res) => {
    console.log('🔗 Chat relationships endpoint hit for userId:', req.params.userId);
    console.log('🔗 Current user ID:', req.user?.id);
    
    try {
      const { userId } = req.params;
      const currentUserId = req.user!.id;
      
      console.log('🔗 Checking relationship between:', currentUserId, 'and', userId);
      const hasRelationship = await storage.hasChatRelationship(currentUserId, userId);
      console.log('🔗 Relationship exists:', hasRelationship);
      
      return res.json({ hasRelationship });
    } catch (error) {
      console.error('🔗 Error checking chat relationship:', error);
      return res.status(500).json({ message: 'Error checking chat relationship' });
    }
  });

  // Chat request management routes  
  app.get("/api/chat/requests-new", isAuthenticated, async (req: AuthenticatedRequest, res) => {
    // SIMPLE TEST FIRST
    console.log("🌟🌟🌟 NEW CHAT REQUESTS ENDPOINT HIT 🌟🌟🌟");
    return res.json([{
      id: "test-from-new-endpoint",
      message: "Direct from NEW endpoint"
    }]);
  });

  // WORKING CHAT REQUESTS ENDPOINT (renamed to avoid conflicts)
  app.get("/api/chat/pending-requests", isAuthenticated, async (req: AuthenticatedRequest, res) => {
    console.log("🌟🌟🌟 WORKING CHAT REQUESTS ENDPOINT HIT 🌟🌟🌟");
    
    const userId = req.user!.id;
    console.log('📞 Calling storage.getPendingRequestsByUser with userId:', userId);
    
    try {
      const pendingRequests = await storage.getPendingRequestsByUser(userId);
      console.log('📞 Storage returned:', pendingRequests);
      res.json(pendingRequests);
    } catch (error) {
      console.error('📞 Error:', error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post("/api/chat/requests/:conversationId/accept", isAuthenticated, async (req: AuthenticatedRequest, res) => {
    try {
      const { conversationId } = req.params;
      const userId = req.user!.id;
      
      console.log('✅ API: Accepting chat request:', conversationId, 'by user:', userId);
      
      const updatedConversation = await storage.acceptChatRequest(conversationId, userId);
      
      if (!updatedConversation) {
        return res.status(404).json({ message: "Request not found or not authorized" });
      }
      
      // Broadcast real-time updates
      broadcastUpdate("chat_request_accepted", { 
        conversationId, 
        acceptedBy: userId,
        conversation: updatedConversation
      });
      broadcastUpdate("conversations_updated", { userId });
      
      res.json({ success: true, conversation: updatedConversation });
    } catch (error) {
      console.error("❌ Error accepting chat request:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.delete("/api/chat/requests/:conversationId", isAuthenticated, async (req: AuthenticatedRequest, res) => {
    try {
      const { conversationId } = req.params;
      const userId = req.user!.id;
      
      console.log('❌ API: Rejecting chat request:', conversationId, 'by user:', userId);
      
      const success = await storage.rejectChatRequest(conversationId, userId);
      
      if (!success) {
        return res.status(404).json({ message: "Request not found or not authorized" });
      }
      
      // Broadcast real-time updates
      broadcastUpdate("chat_request_rejected", { 
        conversationId, 
        rejectedBy: userId
      });
      broadcastUpdate("conversations_updated", { userId });
      
      res.json({ success: true });
    } catch (error) {
      console.error("❌ Error rejecting chat request:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Reviews
  app.get("/api/reviews", async (req, res) => {
    try {
      const { barberId } = req.query;
      if (!barberId) {
        return res.status(400).json({ message: "barberId is required" });
      }
      
      const reviews = await storage.getReviewsByBarber(barberId as string);
      res.json(reviews);
    } catch (error) {
      console.error("Error fetching reviews:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post("/api/reviews", isAuthenticated, async (req: AuthenticatedRequest, res) => {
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

  // Achievements system
  app.get("/api/achievements", async (req, res) => {
    try {
      const achievements = await storage.getAllAchievements();
      res.json(achievements);
    } catch (error) {
      console.error("Error fetching achievements:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get("/api/users/:id/achievements", async (req, res) => {
    try {
      const userAchievements = await storage.getUserAchievements(req.params.id);
      res.json(userAchievements);
    } catch (error) {
      console.error("Error fetching user achievements:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post("/api/users/:id/achievements/check", isAuthenticated, async (req: AuthenticatedRequest, res) => {
    try {
      const userId = req.params.id;
      
      // Only allow users to check their own achievements or admins
      if (req.user!.id !== userId) {
        return res.status(403).json({ message: "Not authorized to check achievements for this user" });
      }

      const newAchievements = await storage.checkAndUnlockAchievements(userId);
      
      // Create notifications for new achievements
      for (const achievement of newAchievements) {
        const achievementDetails = await storage.getAllAchievements();
        const achievementDetail = achievementDetails.find(a => a.id === achievement.achievementId);
        
        if (achievementDetail) {
          await storage.createNotification({
            userId,
            title: "¡Logro Desbloqueado!",
            message: `Has desbloqueado "${achievementDetail.name}"`,
            type: "general",
            relatedId: achievement.id,
            sentViaSms: false
          });
        }
      }

      // Broadcast real-time update if achievements were unlocked
      if (newAchievements.length > 0) {
        broadcastUpdate("achievements_unlocked", {
          userId,
          achievements: newAchievements
        });
      }

      res.json({
        newAchievements: newAchievements.length,
        achievements: newAchievements
      });
    } catch (error) {
      console.error("Error checking achievements:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Barber availability status 
  app.get("/api/barbers/:id/availability-status", async (req, res) => {
    try {
      const barberId = req.params.id;
      const availabilityStatus = await storage.getBarberAvailabilityStatus(barberId);
      res.json(availabilityStatus);
    } catch (error) {
      console.error("Error getting barber availability status:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Update user settings (auto confirm bookings, etc.)
  app.patch("/api/users/settings", isAuthenticated, async (req: AuthenticatedRequest, res) => {
    try {
      const { autoConfirmBookings, scheduleType } = req.body;
      const userId = req.user!.id;
      
      const updatedUser = await storage.updateUserSettings(userId, {
        autoConfirmBookings,
        scheduleType
      });
      
      res.json(updatedUser);
    } catch (error) {
      console.error("Error updating user settings:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Follow system


  app.post("/api/users/:id/follow", isAuthenticated, async (req: AuthenticatedRequest, res) => {
    try {
      await storage.followUser(req.user!.id, req.params.id);
      res.json({ message: "User followed successfully" });
    } catch (error) {
      console.error("Error following user:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.delete("/api/users/:id/follow", isAuthenticated, async (req: AuthenticatedRequest, res) => {
    try {
      await storage.unfollowUser(req.user!.id, req.params.id);
      res.json({ message: "User unfollowed successfully" });
    } catch (error) {
      console.error("Error unfollowing user:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });



  // Notifications API
  app.get("/api/notifications", async (req, res) => {
    try {
      const sessionId = req.headers['x-session-id'] as string;
      
      if (!sessionId) {
        return res.status(401).json({ message: "Session ID required" });
      }

      const session = activeSessions.get(sessionId);
      if (!session) {
        return res.status(401).json({ message: "Session expired or invalid" });
      }

      const notifications = await storage.getNotifications(session.id);
      res.json(notifications);
    } catch (error) {
      console.error("Error fetching notifications:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.patch("/api/notifications/:id/read", isAuthenticated, async (req: AuthenticatedRequest, res) => {
    try {
      const notificationId = req.params.id;
      await storage.markNotificationAsRead(notificationId);
      res.json({ message: "Notification marked as read" });
    } catch (error) {
      console.error("Error marking notification as read:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.patch("/api/notifications/read-all", isAuthenticated, async (req: AuthenticatedRequest, res) => {
    try {
      await storage.markAllNotificationsAsRead(req.user!.id);
      res.json({ message: "All notifications marked as read" });
    } catch (error) {
      console.error("Error marking all notifications as read:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Create or get chat conversation for contacting barber/client
  app.post("/api/chat/create-conversation", isAuthenticated, async (req: AuthenticatedRequest, res) => {
    try {
      const { otherUserId } = req.body;
      const currentUserId = req.user!.id;
      
      if (!otherUserId) {
        return res.status(400).json({ message: "otherUserId is required" });
      }

      // Use the existing findOrCreateConversation method that works correctly
      const conversation = await storage.findOrCreateConversation(currentUserId, otherUserId);

      // Broadcast conversation creation/activation
      broadcastUpdate("chat_conversation_created", {
        conversation,
        currentUserId,
        otherUserId
      });

      res.json({ 
        conversationId: conversation.id,
        message: "Conversación lista" 
      });
    } catch (error) {
      console.error("Error creating chat conversation:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Create HTTP server
  const httpServer = createServer(app);

  // Setup WebSocket server for real-time updates
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });

  wss.on('connection', (ws: WebSocket, req) => {
    console.log('WebSocket client connected');
    
    // Store client connection with a unique ID
    const clientId = Date.now().toString();
    wsClients.set(clientId, ws);

    ws.on('message', (message: string) => {
      try {
        const data = JSON.parse(message);
        console.log('Received WebSocket message:', data);
        
        // Handle different message types
        switch (data.type) {
          case 'ping':
            ws.send(JSON.stringify({ type: 'pong' }));
            break;
          case 'join_room':
            // Join specific room (conversation, post, etc.)
            // Implementation can be extended for room-based messaging
            break;
        }
      } catch (error) {
        console.error('Error processing WebSocket message:', error);
      }
    });

    ws.on('close', () => {
      console.log('WebSocket client disconnected');
      wsClients.delete(clientId);
    });

    ws.on('error', (error) => {
      console.error('WebSocket error:', error);
      wsClients.delete(clientId);
    });
  });

  // ============= FAVORITES API =============
  
  // Barber favorites
  app.post('/api/favorites/barbers/:barberId', isAuthenticated, async (req: AuthenticatedRequest, res) => {
    try {
      const { barberId } = req.params;
      const userId = req.user!.id;
      
      const favorite = await storage.addFavoriteBarber(userId, barberId);
      res.json(favorite);
    } catch (error) {
      console.error('Error adding favorite barber:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  app.delete('/api/favorites/barbers/:barberId', isAuthenticated, async (req: AuthenticatedRequest, res) => {
    try {
      const { barberId } = req.params;
      const userId = req.user!.id;
      
      await storage.removeFavoriteBarber(userId, barberId);
      res.json({ success: true });
    } catch (error) {
      console.error('Error removing favorite barber:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  app.get('/api/favorites/barbers', isAuthenticated, async (req: AuthenticatedRequest, res) => {
    try {
      const userId = req.user!.id;
      const favorites = await storage.getFavoriteBarbers(userId);
      res.json(favorites);
    } catch (error) {
      console.error('Error getting favorite barbers:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  app.get('/api/favorites/barbers/:barberId/check', isAuthenticated, async (req: AuthenticatedRequest, res) => {
    try {
      const { barberId } = req.params;
      const userId = req.user!.id;
      
      const isFavorite = await storage.isFavoriteBarber(userId, barberId);
      res.json({ isFavorite });
    } catch (error) {
      console.error('Error checking favorite barber:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  // Service favorites
  app.post('/api/favorites/services/:serviceId', isAuthenticated, async (req: AuthenticatedRequest, res) => {
    try {
      const { serviceId } = req.params;
      const userId = req.user!.id;
      
      const favorite = await storage.addFavoriteService(userId, serviceId);
      res.json(favorite);
    } catch (error) {
      console.error('Error adding favorite service:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  app.delete('/api/favorites/services/:serviceId', isAuthenticated, async (req: AuthenticatedRequest, res) => {
    try {
      const { serviceId } = req.params;
      const userId = req.user!.id;
      
      await storage.removeFavoriteService(userId, serviceId);
      res.json({ success: true });
    } catch (error) {
      console.error('Error removing favorite service:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  app.get('/api/favorites/services', isAuthenticated, async (req: AuthenticatedRequest, res) => {
    try {
      const userId = req.user!.id;
      const favorites = await storage.getFavoriteServices(userId);
      res.json(favorites);
    } catch (error) {
      console.error('Error getting favorite services:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  // Business favorites
  app.post('/api/favorites/businesses/:businessId', isAuthenticated, async (req: AuthenticatedRequest, res) => {
    try {
      const { businessId } = req.params;
      const userId = req.user!.id;
      
      const favorite = await storage.addFavoriteBusiness(userId, businessId);
      res.json(favorite);
    } catch (error) {
      console.error('Error adding favorite business:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  app.delete('/api/favorites/businesses/:businessId', isAuthenticated, async (req: AuthenticatedRequest, res) => {
    try {
      const { businessId } = req.params;
      const userId = req.user!.id;
      
      await storage.removeFavoriteBusiness(userId, businessId);
      res.json({ success: true });
    } catch (error) {
      console.error('Error removing favorite business:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  app.get('/api/favorites/businesses', isAuthenticated, async (req: AuthenticatedRequest, res) => {
    try {
      const userId = req.user!.id;
      const favorites = await storage.getFavoriteBusinesses(userId);
      res.json(favorites);
    } catch (error) {
      console.error('Error getting favorite businesses:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  // Endpoint to manually trigger appointment status updates (for testing)
  app.post('/api/appointments/update-statuses', async (req, res) => {
    try {
      await storage.updateAppointmentStatuses();
      res.json({ message: 'Appointment statuses updated successfully' });
    } catch (error) {
      console.error('Error updating appointment statuses:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  // ========================================
  // NEW MODERATION SYSTEM ROUTES - Per technical specifications
  // ========================================

  // A) BLOCK SYSTEM ROUTES - Mutual blocking in feed/posts
  app.post("/api/moderation/blocks", isAuthenticated, async (req: AuthenticatedRequest, res) => {
    try {
      const { blockedId } = req.body;
      const blockerId = req.user!.id;
      
      if (blockerId === blockedId) {
        return res.status(400).json({ message: "Cannot block yourself" });
      }
      
      // Check if already blocked to prevent duplicate key error
      const isAlreadyBlocked = await storage.isBlocked(blockerId, blockedId);
      if (isAlreadyBlocked) {
        return res.status(400).json({ message: "User is already blocked" });
      }
      
      const block = await storage.createBlock(blockerId, blockedId);
      
      // Broadcast block event for real-time updates
      broadcastUpdate("user_blocked", { blockerId, blockedId });
      
      res.json({ message: "User blocked successfully", block });
    } catch (error) {
      console.error("Error blocking user:", error);
      res.status(500).json({ message: "Failed to block user" });
    }
  });

  app.delete("/api/moderation/blocks/:blockedId", isAuthenticated, async (req: AuthenticatedRequest, res) => {
    try {
      const { blockedId } = req.params;
      const blockerId = req.user!.id;
      
      await storage.removeBlock(blockerId, blockedId);
      
      // Broadcast unblock event for real-time updates
      broadcastUpdate("user_unblocked", { blockerId, blockedId });
      
      res.json({ message: "User unblocked successfully" });
    } catch (error) {
      console.error("Error unblocking user:", error);
      res.status(500).json({ message: "Failed to unblock user" });
    }
  });

  app.get("/api/moderation/blocks", isAuthenticated, async (req: AuthenticatedRequest, res) => {
    try {
      const userId = req.user!.id;
      const blockedUsers = await storage.getBlockedByUser(userId);
      res.json(blockedUsers);
    } catch (error) {
      console.error("Error getting blocked users:", error);
      res.status(500).json({ message: "Failed to get blocked users" });
    }
  });

  // B) RESTRICTION SYSTEM ROUTES - Owner approval for comments/interactions
  app.post("/api/moderation/restrictions", isAuthenticated, async (req: AuthenticatedRequest, res) => {
    try {
      const { restrictedId } = req.body;
      const restrictorId = req.user!.id;
      
      if (restrictorId === restrictedId) {
        return res.status(400).json({ message: "Cannot restrict yourself" });
      }
      
      const restriction = await storage.createRestriction(restrictorId, restrictedId);
      res.json({ message: "User restricted successfully", restriction });
    } catch (error) {
      console.error("Error restricting user:", error);
      res.status(500).json({ message: "Failed to restrict user" });
    }
  });

  app.delete("/api/moderation/restrictions/:restrictedId", isAuthenticated, async (req: AuthenticatedRequest, res) => {
    try {
      const { restrictedId } = req.params;
      const restrictorId = req.user!.id;
      
      await storage.removeRestriction(restrictorId, restrictedId);
      res.json({ message: "User unrestricted successfully" });
    } catch (error) {
      console.error("Error unrestricting user:", error);
      res.status(500).json({ message: "Failed to unrestrict user" });
    }
  });

  app.get("/api/moderation/restrictions", isAuthenticated, async (req: AuthenticatedRequest, res) => {
    try {
      const userId = req.user!.id;
      const restrictedUsers = await storage.getRestrictedByUser(userId);
      res.json(restrictedUsers);
    } catch (error) {
      console.error("Error getting restricted users:", error);
      res.status(500).json({ message: "Failed to get restricted users" });
    }
  });

  // C) REPORTS SYSTEM ROUTES - Content/user reporting for moderation
  app.post("/api/moderation/reports", isAuthenticated, async (req: AuthenticatedRequest, res) => {
    try {
      const reportData = insertReportSchema.parse({
        reporterId: req.user!.id,
        ...req.body
      });
      
      // Rate limiting check (basic implementation)
      const recentReports = await storage.getReportsByReporter(req.user!.id);
      const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
      const recentCount = recentReports.filter(r => new Date(r.createdAt) > oneHourAgo).length;
      
      if (recentCount >= 5) {
        return res.status(429).json({ message: "Too many reports. Please wait before reporting again." });
      }
      
      const report = await storage.createReport(reportData);
      res.json({ message: "Report submitted successfully", report });
    } catch (error) {
      console.error("Error creating report:", error);
      res.status(500).json({ message: "Failed to create report" });
    }
  });

  app.get("/api/moderation/reports", isAuthenticated, async (req: AuthenticatedRequest, res) => {
    try {
      const { status, targetType } = req.query;
      const filters: { status?: string; targetType?: string } = {};
      
      if (status) filters.status = status as string;
      if (targetType) filters.targetType = targetType as string;
      
      const reports = await storage.getReports(filters);
      res.json(reports);
    } catch (error) {
      console.error("Error getting reports:", error);
      res.status(500).json({ message: "Failed to get reports" });
    }
  });

  app.get("/api/moderation/reports/my", isAuthenticated, async (req: AuthenticatedRequest, res) => {
    try {
      const userId = req.user!.id;
      const reports = await storage.getReportsByReporter(userId);
      res.json(reports);
    } catch (error) {
      console.error("Error getting user reports:", error);
      res.status(500).json({ message: "Failed to get user reports" });
    }
  });

  // D) MODERATION ACTIONS ROUTES - Admin actions on reports
  app.post("/api/moderation/actions", isAuthenticated, async (req: AuthenticatedRequest, res) => {
    try {
      // Check if user is admin (assuming admin role exists)
      if (req.user!.rol !== 'duenno') {
        return res.status(403).json({ message: "Admin access required" });
      }
      
      const actionData = insertModerationActionSchema.parse({
        actorAdminId: req.user!.id,
        ...req.body
      });
      
      const action = await storage.createModerationAction(actionData);
      
      // Update report status based on action
      if (actionData.reportId) {
        await storage.updateReportStatus(actionData.reportId, 'ACTION_TAKEN', false);
      }
      
      res.json({ message: "Moderation action completed", action });
    } catch (error) {
      console.error("Error creating moderation action:", error);
      res.status(500).json({ message: "Failed to create moderation action" });
    }
  });

  app.get("/api/moderation/actions/:reportId", isAuthenticated, async (req: AuthenticatedRequest, res) => {
    try {
      const { reportId } = req.params;
      const actions = await storage.getModerationActions(reportId);
      res.json(actions);
    } catch (error) {
      console.error("Error getting moderation actions:", error);
      res.status(500).json({ message: "Failed to get moderation actions" });
    }
  });

  // COMMENT APPROVAL ROUTES - For restriction system
  app.post("/api/comments/:commentId/approve", isAuthenticated, async (req: AuthenticatedRequest, res) => {
    try {
      const { commentId } = req.params;
      
      // Check if user owns the post that the comment belongs to
      const comment = await storage.getCommentById(commentId);
      if (!comment) {
        return res.status(404).json({ message: "Comment not found" });
      }
      
      // Get post to verify ownership
      const post = await storage.getPost(comment.postId);
      if (!post || post.userId !== req.user!.id) {
        return res.status(403).json({ message: "Only post owner can approve comments" });
      }
      
      await storage.approveComment(commentId);
      res.json({ message: "Comment approved successfully" });
    } catch (error) {
      console.error("Error approving comment:", error);
      res.status(500).json({ message: "Failed to approve comment" });
    }
  });

  app.delete("/api/comments/:commentId/hide", isAuthenticated, async (req: AuthenticatedRequest, res) => {
    try {
      const { commentId } = req.params;
      
      // Check if user owns the post that the comment belongs to
      const comment = await storage.getCommentById(commentId);
      if (!comment) {
        return res.status(404).json({ message: "Comment not found" });
      }
      
      // Get post to verify ownership
      const post = await storage.getPost(comment.postId);
      if (!post || post.userId !== req.user!.id) {
        return res.status(403).json({ message: "Only post owner can hide comments" });
      }
      
      await storage.hideCommentByOwner(commentId);
      res.json({ message: "Comment hidden successfully" });
    } catch (error) {
      console.error("Error hiding comment:", error);
      res.status(500).json({ message: "Failed to hide comment" });
    }
  });

  // Automatic appointment status checker - runs every 15 minutes
  setInterval(async () => {
    console.log('Checking appointment statuses...');
    await storage.updateAppointmentStatuses();
  }, 15 * 60 * 1000); // 15 minutes

  console.log("🔧 All routes registered successfully!");
  
  return httpServer;
  
  } catch (routeError) {
    console.error("🚨 ERROR DURING ROUTE REGISTRATION:", routeError);
    console.error("🚨 Stack trace:", (routeError as Error).stack);
    throw routeError;
  }
}