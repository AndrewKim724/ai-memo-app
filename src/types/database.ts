export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  __InternalSupabase: {
    PostgrestVersion: '14.4'
  }
  public: {
    Tables: {
      memos: {
        Row: {
          category: string
          content: string
          createdAt: string
          id: string
          tags: string[]
          title: string
          updatedAt: string
        }
        Insert: {
          category?: string
          content: string
          createdAt?: string
          id?: string
          tags?: string[]
          title: string
          updatedAt?: string
        }
        Update: {
          category?: string
          content?: string
          createdAt?: string
          id?: string
          tags?: string[]
          title?: string
          updatedAt?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}
