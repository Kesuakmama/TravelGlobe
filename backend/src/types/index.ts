import { Request } from "express";

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: string;
  profileImage?: string | null;
  language: string;
  travelStyle?: string | null;
}

export interface AuthRequest extends Request {
  user?: AuthUser;
}
