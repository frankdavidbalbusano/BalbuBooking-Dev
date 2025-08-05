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

export interface IStorage {
  getAllUsers(): Promise<User[]>;
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: Partial<User>): Promise<User>;
}

export class MemStorage implements IStorage {
  private users: User[] = [];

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
}

export const storage = new MemStorage();