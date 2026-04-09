export interface UserProfile {
  name: string;
  age: number;
  origin_country: string;
  target_country: string;
  city: string;
  gender: string;
  email: string;
  pic_url: string;
  created_at: string;
  online: boolean;
}

export interface MoodEntry {
  date: string;
  anxiety: number;
  sleep: number;
  note: string;
  ts: unknown;
}

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export interface PeerUser {
  uid: string;
  name: string;
  age: number;
  origin_country: string;
  target_country: string;
  gender: string;
  online: boolean;
  pic_url: string;
}

export interface PeerChatMessage {
  uid: string;
  name: string;
  text: string;
  ts: unknown;
  pic_url: string;
}

export type NavSection =
  | "home"
  | "mood"
  | "ptsd"
  | "saha"
  | "coping"
  | "peers"
  | "translate"
  | "hotels"
  | "profile";
