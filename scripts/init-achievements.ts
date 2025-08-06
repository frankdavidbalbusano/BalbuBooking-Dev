import { db } from "../server/db";
import { achievements, type InsertAchievement } from "../shared/schema";

const initialAchievements: InsertAchievement[] = [
  // Profile completion achievements
  {
    name: "Perfil Completo",
    description: "Completa tu perfil al 100%",
    iconUrl: "🏆",
    type: "milestone",
    rarity: "common",
    criteria: { metric: "profile_completion", value: 100 },
    points: 50,
    targetRoles: ["cliente", "barbero", "duenno"]
  },
  
  // Appointment achievements for clients
  {
    name: "Primera Cita",
    description: "Reserva tu primera cita",
    iconUrl: "✨",
    type: "milestone", 
    rarity: "common",
    criteria: { metric: "appointments_completed", value: 1 },
    points: 25,
    targetRoles: ["cliente"]
  },
  {
    name: "Cliente Frecuente",
    description: "Completa 5 citas exitosamente",
    iconUrl: "⭐",
    type: "milestone",
    rarity: "rare",
    criteria: { metric: "appointments_completed", value: 5 },
    points: 100,
    targetRoles: ["cliente"]
  },
  {
    name: "Cliente VIP",
    description: "Completa 20 citas exitosamente",
    iconUrl: "👑",
    type: "milestone",
    rarity: "epic",
    criteria: { metric: "appointments_completed", value: 20 },
    points: 300,
    targetRoles: ["cliente"]
  },

  // Social achievements
  {
    name: "Conectando",
    description: "Sigue a tu primer barbero",
    iconUrl: "🤝",
    type: "social",
    rarity: "common",
    criteria: { metric: "following_count", value: 1 },
    points: 25,
    targetRoles: ["cliente", "barbero", "duenno"]
  },
  {
    name: "Influencer",
    description: "Consigue 10 seguidores",
    iconUrl: "📱",
    type: "social",
    rarity: "rare",
    criteria: { metric: "followers_count", value: 10 },
    points: 150,
    targetRoles: ["barbero", "duenno"]
  },
  {
    name: "Celebridad",
    description: "Consigue 50 seguidores",
    iconUrl: "🌟",
    type: "social",
    rarity: "epic",
    criteria: { metric: "followers_count", value: 50 },
    points: 500,
    targetRoles: ["barbero", "duenno"]
  },

  // Business achievements for barbers/owners
  {
    name: "Primer Post",
    description: "Comparte tu primer post",
    iconUrl: "📸",
    type: "business",
    rarity: "common",
    criteria: { metric: "posts_created", value: 1 },
    points: 30,
    targetRoles: ["barbero", "duenno"]
  },
  {
    name: "Creador Activo",
    description: "Comparte 10 posts",
    iconUrl: "🎨",
    type: "business",
    rarity: "rare",
    criteria: { metric: "posts_created", value: 10 },
    points: 200,
    targetRoles: ["barbero", "duenno"]
  },
  {
    name: "Maestro del Contenido",
    description: "Comparte 50 posts",
    iconUrl: "🏅",
    type: "business",
    rarity: "legendary",
    criteria: { metric: "posts_created", value: 50 },
    points: 1000,
    targetRoles: ["barbero", "duenno"]
  },

  // Quality achievements for barbers
  {
    name: "Profesional Excelente",
    description: "Mantén una calificación promedio de 4.5",
    iconUrl: "💎",
    type: "quality",
    rarity: "epic",
    criteria: { metric: "average_rating", value: 4.5 },
    points: 400,
    targetRoles: ["barbero", "duenno"]
  },

  // Consistency achievements
  {
    name: "Barbero Dedicado",
    description: "Completa 30 días consecutivos con al menos una cita",
    iconUrl: "🔥",
    type: "consistency",
    rarity: "legendary",
    criteria: { metric: "consecutive_active_days", value: 30 },
    points: 800,
    targetRoles: ["barbero", "duenno"]
  }
];

export async function initializeAchievements() {
  try {
    console.log("Initializing achievements...");
    
    // Check if achievements already exist
    const existingAchievements = await db.select().from(achievements);
    if (existingAchievements.length > 0) {
      console.log("Achievements already exist, skipping initialization");
      return;
    }

    // Insert initial achievements
    const insertedAchievements = await db
      .insert(achievements)
      .values(initialAchievements)
      .returning();

    console.log(`Successfully initialized ${insertedAchievements.length} achievements`);
    
    return insertedAchievements;
  } catch (error) {
    console.error("Error initializing achievements:", error);
    throw error;
  }
}

// Run if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  initializeAchievements()
    .then(() => {
      console.log("Achievement initialization complete");
      process.exit(0);
    })
    .catch((error) => {
      console.error("Achievement initialization failed:", error);
      process.exit(1);
    });
}