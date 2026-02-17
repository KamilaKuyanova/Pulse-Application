export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      daily_data: {
        Row: {
          id: string;
          user_id: string;
          date: string;
          sleep: number;
          focus: number;
          movement: number;
          hydration: number;
          nutrition: number;
          mood: number | null;
          note: string | null;
          tasks: Json;
          activities: Json;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          date: string;
          sleep?: number;
          focus?: number;
          movement?: number;
          hydration?: number;
          nutrition?: number;
          mood?: number | null;
          note?: string | null;
          tasks?: Json;
          activities?: Json;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          date?: string;
          sleep?: number;
          focus?: number;
          movement?: number;
          hydration?: number;
          nutrition?: number;
          mood?: number | null;
          note?: string | null;
          tasks?: Json;
          activities?: Json;
          created_at?: string;
          updated_at?: string;
        };
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
  };
}
