export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.1";
  };
  public: {
    Tables: {
      applications: {
        Row: {
          applied_date: string | null;
          created_at: string;
          id: string;
          notes: string;
          reminder_date: string | null;
          scholarship_id: string;
          status: string;
          updated_at: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          applied_date?: string | null;
          created_at?: string;
          id?: string;
          notes?: string;
          reminder_date?: string | null;
          scholarship_id: string;
          status?: string;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          applied_date?: string | null;
          created_at?: string;
          id?: string;
          notes?: string;
          reminder_date?: string | null;
          scholarship_id?: string;
          status?: string;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "applications_scholarship_id_fkey";
            columns: ["scholarship_id"];
            isOneToOne: false;
            referencedRelation: "scholarships";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "applications_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      documents: {
        Row: {
          created_at: string;
          doc_type: string;
          file_name: string;
          file_path: string;
          file_size: number;
          id: string;
          mime_type: string | null;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          doc_type: string;
          file_name: string;
          file_path: string;
          file_size?: number;
          id?: string;
          mime_type?: string | null;
          user_id: string;
        };
        Update: {
          created_at?: string;
          doc_type?: string;
          file_name?: string;
          file_path?: string;
          file_size?: number;
          id?: string;
          mime_type?: string | null;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "documents_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      eligibility_results: {
        Row: {
          answers: NonNullable<Json>;
          created_at: string;
          id: string;
          results: NonNullable<Json>;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          answers: NonNullable<Json>;
          created_at?: string;
          id?: string;
          results: NonNullable<Json>;
          user_id: string;
        };
        Update: {
          answers?: NonNullable<Json>;
          created_at?: string;
          id?: string;
          results?: NonNullable<Json>;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "eligibility_results_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      notifications: {
        Row: {
          body: string;
          created_at: string;
          id: string;
          is_read: boolean;
          link: string | null;
          ref_key: string | null;
          title: string;
          type: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          body?: string;
          created_at?: string;
          id?: string;
          is_read?: boolean;
          link?: string | null;
          ref_key?: string | null;
          title: string;
          type?: string;
          user_id: string;
        };
        Update: {
          body?: string;
          created_at?: string;
          id?: string;
          is_read?: boolean;
          link?: string | null;
          ref_key?: string | null;
          title?: string;
          type?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "notifications_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      profiles: {
        Row: {
          academic_score: number | null;
          category: string | null;
          course: string | null;
          created_at: string;
          date_of_birth: string | null;
          district: string | null;
          education_level: string | null;
          email: string;
          family_income: number | null;
          full_name: string;
          gender: string | null;
          id: string;
          institution: string | null;
          is_active: boolean;
          is_disabled: boolean;
          phone: string | null;
          preferences: string[];
          score_type: string;
          skills: string[];
          state: string | null;
          updated_at: string;
          year_of_study: number | null;
        };
        ComputedFields: never;
        Insert: {
          academic_score?: number | null;
          category?: string | null;
          course?: string | null;
          created_at?: string;
          date_of_birth?: string | null;
          district?: string | null;
          education_level?: string | null;
          email?: string;
          family_income?: number | null;
          full_name?: string;
          gender?: string | null;
          id: string;
          institution?: string | null;
          is_active?: boolean;
          is_disabled?: boolean;
          phone?: string | null;
          preferences?: string[];
          score_type?: string;
          skills?: string[];
          state?: string | null;
          updated_at?: string;
          year_of_study?: number | null;
        };
        Update: {
          academic_score?: number | null;
          category?: string | null;
          course?: string | null;
          created_at?: string;
          date_of_birth?: string | null;
          district?: string | null;
          education_level?: string | null;
          email?: string;
          family_income?: number | null;
          full_name?: string;
          gender?: string | null;
          id?: string;
          institution?: string | null;
          is_active?: boolean;
          is_disabled?: boolean;
          phone?: string | null;
          preferences?: string[];
          score_type?: string;
          skills?: string[];
          state?: string | null;
          updated_at?: string;
          year_of_study?: number | null;
        };
        Relationships: [];
      };
      scholarships: {
        Row: {
          amount: number;
          amount_note: string | null;
          benefits: string;
          categories: string[];
          created_at: string;
          created_by: string | null;
          deadline: string | null;
          description: string;
          disability_only: boolean;
          education_levels: string[];
          eligibility_criteria: string;
          genders: string[];
          id: string;
          income_limit: number | null;
          is_demo: boolean;
          is_featured: boolean;
          is_published: boolean;
          min_score: number | null;
          official_link: string | null;
          provider: string;
          provider_type: string;
          required_documents: string[];
          states: string[];
          title: string;
          updated_at: string;
          verification_status: string;
        };
        ComputedFields: never;
        Insert: {
          amount?: number;
          amount_note?: string | null;
          benefits?: string;
          categories?: string[];
          created_at?: string;
          created_by?: string | null;
          deadline?: string | null;
          description?: string;
          disability_only?: boolean;
          education_levels?: string[];
          eligibility_criteria?: string;
          genders?: string[];
          id?: string;
          income_limit?: number | null;
          is_demo?: boolean;
          is_featured?: boolean;
          is_published?: boolean;
          min_score?: number | null;
          official_link?: string | null;
          provider: string;
          provider_type?: string;
          required_documents?: string[];
          states?: string[];
          title: string;
          updated_at?: string;
          verification_status?: string;
        };
        Update: {
          amount?: number;
          amount_note?: string | null;
          benefits?: string;
          categories?: string[];
          created_at?: string;
          created_by?: string | null;
          deadline?: string | null;
          description?: string;
          disability_only?: boolean;
          education_levels?: string[];
          eligibility_criteria?: string;
          genders?: string[];
          id?: string;
          income_limit?: number | null;
          is_demo?: boolean;
          is_featured?: boolean;
          is_published?: boolean;
          min_score?: number | null;
          official_link?: string | null;
          provider?: string;
          provider_type?: string;
          required_documents?: string[];
          states?: string[];
          title?: string;
          updated_at?: string;
          verification_status?: string;
        };
        Relationships: [];
      };
      user_roles: {
        Row: {
          id: string;
          role: Database["public"]["Enums"]["app_role"];
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          id?: string;
          role: Database["public"]["Enums"]["app_role"];
          user_id: string;
        };
        Update: {
          id?: string;
          role?: Database["public"]["Enums"]["app_role"];
          user_id?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      admin_stats: { Args: Record<PropertyKey, never>; Returns: Json };
      generate_deadline_notifications: {
        Args: Record<PropertyKey, never>;
        Returns: number;
      };
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"];
          _user_id: string;
        };
        Returns: boolean;
      };
    };
    Enums: {
      app_role: "admin" | "student";
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    keyof DefaultSchema["Enums"] | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    keyof DefaultSchema["CompositeTypes"] | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "student"],
    },
  },
} as const;
