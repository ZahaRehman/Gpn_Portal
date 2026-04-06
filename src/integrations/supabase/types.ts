export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      admin_registration_codes: {
        Row: {
          code: string
          created_at: string | null
          created_by: string | null
          id: string
          is_used: boolean | null
          role: string
          updated_at: string | null
          used_by: string | null
        }
        Insert: {
          code: string
          created_at?: string | null
          created_by?: string | null
          id?: string
          is_used?: boolean | null
          role: string
          updated_at?: string | null
          used_by?: string | null
        }
        Update: {
          code?: string
          created_at?: string | null
          created_by?: string | null
          id?: string
          is_used?: boolean | null
          role?: string
          updated_at?: string | null
          used_by?: string | null
        }
        Relationships: []
      }
      admin_users: {
        Row: {
          created_at: string | null
          email: string | null
          id: string
          name: string | null
          role: string
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          email?: string | null
          id: string
          name?: string | null
          role?: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          email?: string | null
          id?: string
          name?: string | null
          role?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      agency_product_uploadsession: {
        Row: {
          action: string | null
          agency_id: string
          allow_reprocess: boolean | null
          created_at: string
          file_hash: string | null
          file_path: Json
          id: string
          status: Database["public"]["Enums"]["document_status"] | null
          updated_at: string | null
          upload_method: string
        }
        Insert: {
          action?: string | null
          agency_id: string
          allow_reprocess?: boolean | null
          created_at?: string
          file_hash?: string | null
          file_path: Json
          id?: string
          status?: Database["public"]["Enums"]["document_status"] | null
          updated_at?: string | null
          upload_method: string
        }
        Update: {
          action?: string | null
          agency_id?: string
          allow_reprocess?: boolean | null
          created_at?: string
          file_hash?: string | null
          file_path?: Json
          id?: string
          status?: Database["public"]["Enums"]["document_status"] | null
          updated_at?: string | null
          upload_method?: string
        }
        Relationships: [
          {
            foreignKeyName: "agency_product_uploadsession_agency_id_fkey"
            columns: ["agency_id"]
            isOneToOne: false
            referencedRelation: "agency_users"
            referencedColumns: ["id"]
          },
        ]
      }
      agency_users: {
        Row: {
          account_approved_at: string | null
          billing_day_of_month: number | null
          billing_model_type:
            | Database["public"]["Enums"]["billing_model_type"]
            | null
          billing_status: Database["public"]["Enums"]["billing_status"]
          contact_email: string
          contact_name: string
          contact_preference: string | null
          country: string | null
          created_at: string
          default_currency: string | null
          document_urls: Json | null
          documents_submitted: boolean | null
          email: string
          estimated_property_volume: string | null
          formatted_address: Json | null
          full_address: string
          id: string
          id_path: Json | null
          is_terms_and_conditions_selected: boolean
          last_billing_date: string | null
          name: string
          phone_number: string | null
          registered_date: string
          status: string
          updated_at: string | null
          website: string | null
        }
        Insert: {
          account_approved_at?: string | null
          billing_day_of_month?: number | null
          billing_model_type?:
            | Database["public"]["Enums"]["billing_model_type"]
            | null
          billing_status?: Database["public"]["Enums"]["billing_status"]
          contact_email: string
          contact_name: string
          contact_preference?: string | null
          country?: string | null
          created_at?: string
          default_currency?: string | null
          document_urls?: Json | null
          documents_submitted?: boolean | null
          email: string
          estimated_property_volume?: string | null
          formatted_address?: Json | null
          full_address: string
          id?: string
          id_path?: Json | null
          is_terms_and_conditions_selected?: boolean
          last_billing_date?: string | null
          name: string
          phone_number?: string | null
          registered_date?: string
          status?: string
          updated_at?: string | null
          website?: string | null
        }
        Update: {
          account_approved_at?: string | null
          billing_day_of_month?: number | null
          billing_model_type?:
            | Database["public"]["Enums"]["billing_model_type"]
            | null
          billing_status?: Database["public"]["Enums"]["billing_status"]
          contact_email?: string
          contact_name?: string
          contact_preference?: string | null
          country?: string | null
          created_at?: string
          default_currency?: string | null
          document_urls?: Json | null
          documents_submitted?: boolean | null
          email?: string
          estimated_property_volume?: string | null
          formatted_address?: Json | null
          full_address?: string
          id?: string
          id_path?: Json | null
          is_terms_and_conditions_selected?: boolean
          last_billing_date?: string | null
          name?: string
          phone_number?: string | null
          registered_date?: string
          status?: string
          updated_at?: string | null
          website?: string | null
        }
        Relationships: []
      }
      agents: {
        Row: {
          agency_id: string
          created_at: string
          email: string
          first_name: string
          id: string
          last_name: string
          phone: string
          type: string
          updated_at: string
        }
        Insert: {
          agency_id: string
          created_at?: string
          email: string
          first_name: string
          id?: string
          last_name: string
          phone: string
          type?: string
          updated_at?: string
        }
        Update: {
          agency_id?: string
          created_at?: string
          email?: string
          first_name?: string
          id?: string
          last_name?: string
          phone?: string
          type?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "agents_agency_id_fkey"
            columns: ["agency_id"]
            isOneToOne: false
            referencedRelation: "agency_users"
            referencedColumns: ["id"]
          },
        ]
      }
      billing_audit_log: {
        Row: {
          action_type: string
          agency_id: string
          billing_cycle_id: string | null
          calculated_by: string
          created_at: string
          formula_used: string | null
          id: string
          new_value: Json | null
          notes: string | null
          previous_value: Json | null
        }
        Insert: {
          action_type: string
          agency_id: string
          billing_cycle_id?: string | null
          calculated_by?: string
          created_at?: string
          formula_used?: string | null
          id?: string
          new_value?: Json | null
          notes?: string | null
          previous_value?: Json | null
        }
        Update: {
          action_type?: string
          agency_id?: string
          billing_cycle_id?: string | null
          calculated_by?: string
          created_at?: string
          formula_used?: string | null
          id?: string
          new_value?: Json | null
          notes?: string | null
          previous_value?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "billing_audit_log_agency_id_fkey"
            columns: ["agency_id"]
            isOneToOne: false
            referencedRelation: "agency_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "billing_audit_log_billing_cycle_id_fkey"
            columns: ["billing_cycle_id"]
            isOneToOne: false
            referencedRelation: "monthly_billing_cycles"
            referencedColumns: ["id"]
          },
        ]
      }
      billing_listing_snapshots: {
        Row: {
          billing_cycle_id: string
          created_at: string
          id: string
          listing_id: string
          property_listing_id: string | null
          snapshot_date: string
        }
        Insert: {
          billing_cycle_id: string
          created_at?: string
          id?: string
          listing_id: string
          property_listing_id?: string | null
          snapshot_date?: string
        }
        Update: {
          billing_cycle_id?: string
          created_at?: string
          id?: string
          listing_id?: string
          property_listing_id?: string | null
          snapshot_date?: string
        }
        Relationships: [
          {
            foreignKeyName: "billing_listing_snapshots_billing_cycle_id_fkey"
            columns: ["billing_cycle_id"]
            isOneToOne: false
            referencedRelation: "monthly_billing_cycles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "billing_listing_snapshots_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
        ]
      }
      listing_changelog: {
        Row: {
          created_at: string
          diff: string | null
          id: string
          listing_id: string | null
        }
        Insert: {
          created_at?: string
          diff?: string | null
          id?: string
          listing_id?: string | null
        }
        Update: {
          created_at?: string
          diff?: string | null
          id?: string
          listing_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "listing_changelog_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
        ]
      }
      listing_details: {
        Row: {
          address: string | null
          created_at: string | null
          id: string
          image: string | null
          listing_id: string | null
          listing_url: string | null
          price: string | null
          title: string
          type: string | null
          updated_at: string | null
        }
        Insert: {
          address?: string | null
          created_at?: string | null
          id?: string
          image?: string | null
          listing_id?: string | null
          listing_url?: string | null
          price?: string | null
          title: string
          type?: string | null
          updated_at?: string | null
        }
        Update: {
          address?: string | null
          created_at?: string | null
          id?: string
          image?: string | null
          listing_id?: string | null
          listing_url?: string | null
          price?: string | null
          title?: string
          type?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "listing_details_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
        ]
      }
      listing_edit_logs: {
        Row: {
          action: string
          agency_id: string
          created_at: string
          field_path: string | null
          id: string
          listing_id: string
          new_value: string | null
          old_value: string | null
          user_email: string
          xml_tag: string | null
        }
        Insert: {
          action: string
          agency_id: string
          created_at?: string
          field_path?: string | null
          id?: string
          listing_id: string
          new_value?: string | null
          old_value?: string | null
          user_email: string
          xml_tag?: string | null
        }
        Update: {
          action?: string
          agency_id?: string
          created_at?: string
          field_path?: string | null
          id?: string
          listing_id?: string
          new_value?: string | null
          old_value?: string | null
          user_email?: string
          xml_tag?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "listing_edit_logs_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
        ]
      }
      listing_pending_fields: {
        Row: {
          created_at: string | null
          current_value: string | null
          field_name: string
          field_path: string
          id: string
          is_critical: boolean | null
          listing_id: string
          raw_xml_snippet: string | null
          status: string | null
          suggested_value: string | null
          updated_at: string | null
          user_provided_value: string | null
        }
        Insert: {
          created_at?: string | null
          current_value?: string | null
          field_name: string
          field_path: string
          id?: string
          is_critical?: boolean | null
          listing_id: string
          raw_xml_snippet?: string | null
          status?: string | null
          suggested_value?: string | null
          updated_at?: string | null
          user_provided_value?: string | null
        }
        Update: {
          created_at?: string | null
          current_value?: string | null
          field_name?: string
          field_path?: string
          id?: string
          is_critical?: boolean | null
          listing_id?: string
          raw_xml_snippet?: string | null
          status?: string | null
          suggested_value?: string | null
          updated_at?: string | null
          user_provided_value?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "listing_pending_fields_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
        ]
      }
      listings: {
        Row: {
          agency_id: string
          created_at: string
          feedback_message: string | null
          formatted_content: string | null
          id: string
          is_active: boolean | null
          needs_rea_resubmission: boolean
          planning_strategy_response: Json | null
          planning_strategy_status: string | null
          price_extraction_status: string | null
          property_listing_id: string | null
          publish_intent: string | null
          raw_content: string
          sanity_check_response: string | null
          sanity_check_status: string | null
          sanity_price_validation: string | null
          semantic_completion_response: Json | null
          semantic_completion_status: string | null
          source: string | null
          structural_validation_status: string | null
          transformation_status:
            | Database["public"]["Enums"]["transformation_status"]
            | null
          updated_at: string
        }
        Insert: {
          agency_id: string
          created_at: string
          feedback_message?: string | null
          formatted_content?: string | null
          id?: string
          is_active?: boolean | null
          needs_rea_resubmission?: boolean
          planning_strategy_response?: Json | null
          planning_strategy_status?: string | null
          price_extraction_status?: string | null
          property_listing_id?: string | null
          publish_intent?: string | null
          raw_content?: string
          sanity_check_response?: string | null
          sanity_check_status?: string | null
          sanity_price_validation?: string | null
          semantic_completion_response?: Json | null
          semantic_completion_status?: string | null
          source?: string | null
          structural_validation_status?: string | null
          transformation_status?:
            | Database["public"]["Enums"]["transformation_status"]
            | null
          updated_at: string
        }
        Update: {
          agency_id?: string
          created_at?: string
          feedback_message?: string | null
          formatted_content?: string | null
          id?: string
          is_active?: boolean | null
          needs_rea_resubmission?: boolean
          planning_strategy_response?: Json | null
          planning_strategy_status?: string | null
          price_extraction_status?: string | null
          property_listing_id?: string | null
          publish_intent?: string | null
          raw_content?: string
          sanity_check_response?: string | null
          sanity_check_status?: string | null
          sanity_price_validation?: string | null
          semantic_completion_response?: Json | null
          semantic_completion_status?: string | null
          source?: string | null
          structural_validation_status?: string | null
          transformation_status?:
            | Database["public"]["Enums"]["transformation_status"]
            | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "listings_agency_id_fkey"
            columns: ["agency_id"]
            isOneToOne: false
            referencedRelation: "agency_users"
            referencedColumns: ["id"]
          },
        ]
      }
      monthly_billing_cycles: {
        Row: {
          active_listing_count: number
          additional_listing_fee: number
          agency_id: string
          base_fee: number
          billing_model_type: Database["public"]["Enums"]["billing_model_type"]
          billing_period_end: string
          billing_period_start: string
          calculation_formula: string | null
          created_at: string
          grace_period_ends_at: string | null
          id: string
          is_first_month: boolean
          setup_fee: number
          status: Database["public"]["Enums"]["billing_cycle_status"]
          stripe_invoice_id: string | null
          stripe_payment_intent_id: string | null
          total_amount: number
          updated_at: string
        }
        Insert: {
          active_listing_count?: number
          additional_listing_fee?: number
          agency_id: string
          base_fee?: number
          billing_model_type?: Database["public"]["Enums"]["billing_model_type"]
          billing_period_end: string
          billing_period_start: string
          calculation_formula?: string | null
          created_at?: string
          grace_period_ends_at?: string | null
          id?: string
          is_first_month?: boolean
          setup_fee?: number
          status?: Database["public"]["Enums"]["billing_cycle_status"]
          stripe_invoice_id?: string | null
          stripe_payment_intent_id?: string | null
          total_amount?: number
          updated_at?: string
        }
        Update: {
          active_listing_count?: number
          additional_listing_fee?: number
          agency_id?: string
          base_fee?: number
          billing_model_type?: Database["public"]["Enums"]["billing_model_type"]
          billing_period_end?: string
          billing_period_start?: string
          calculation_formula?: string | null
          created_at?: string
          grace_period_ends_at?: string | null
          id?: string
          is_first_month?: boolean
          setup_fee?: number
          status?: Database["public"]["Enums"]["billing_cycle_status"]
          stripe_invoice_id?: string | null
          stripe_payment_intent_id?: string | null
          total_amount?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "monthly_billing_cycles_agency_id_fkey"
            columns: ["agency_id"]
            isOneToOne: false
            referencedRelation: "agency_users"
            referencedColumns: ["id"]
          },
        ]
      }
      plan_limits: {
        Row: {
          monthly_listing_limit: number
          price_id: string
        }
        Insert: {
          monthly_listing_limit: number
          price_id: string
        }
        Update: {
          monthly_listing_limit?: number
          price_id?: string
        }
        Relationships: []
      }
      processing_file_summary: {
        Row: {
          agency_id: string
          created_at: string
          id: number
          metrics: Json | null
          notified_at: string | null
          updated_at: string | null
          upload_session_id: string | null
        }
        Insert: {
          agency_id: string
          created_at?: string
          id?: number
          metrics?: Json | null
          notified_at?: string | null
          updated_at?: string | null
          upload_session_id?: string | null
        }
        Update: {
          agency_id?: string
          created_at?: string
          id?: number
          metrics?: Json | null
          notified_at?: string | null
          updated_at?: string | null
          upload_session_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "processing_file_summary_agency_id_fkey"
            columns: ["agency_id"]
            isOneToOne: false
            referencedRelation: "agency_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "processing_file_summary_upload_session_id_fkey"
            columns: ["upload_session_id"]
            isOneToOne: false
            referencedRelation: "agency_product_uploadsession"
            referencedColumns: ["id"]
          },
        ]
      }
      sftp_users: {
        Row: {
          agency_id: string | null
          created_at: string
          id: number
          name: string | null
          password: string | null
          updated_at: string | null
        }
        Insert: {
          agency_id?: string | null
          created_at?: string
          id?: number
          name?: string | null
          password?: string | null
          updated_at?: string | null
        }
        Update: {
          agency_id?: string | null
          created_at?: string
          id?: number
          name?: string | null
          password?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "sftp_users_agency_id_fkey"
            columns: ["agency_id"]
            isOneToOne: false
            referencedRelation: "agency_users"
            referencedColumns: ["id"]
          },
        ]
      }
      single_listing_passes: {
        Row: {
          agency_id: string
          created_at: string
          expires_at: string
          extension_price: number
          extensions_count: number
          id: string
          is_active: boolean
          listing_id: string
          property_listing_id: string | null
          purchase_price: number
          purchased_at: string
          stripe_payment_intent_id: string | null
          updated_at: string
          valid_days: number
        }
        Insert: {
          agency_id: string
          created_at?: string
          expires_at: string
          extension_price?: number
          extensions_count?: number
          id?: string
          is_active?: boolean
          listing_id: string
          property_listing_id?: string | null
          purchase_price?: number
          purchased_at?: string
          stripe_payment_intent_id?: string | null
          updated_at?: string
          valid_days?: number
        }
        Update: {
          agency_id?: string
          created_at?: string
          expires_at?: string
          extension_price?: number
          extensions_count?: number
          id?: string
          is_active?: boolean
          listing_id?: string
          property_listing_id?: string | null
          purchase_price?: number
          purchased_at?: string
          stripe_payment_intent_id?: string | null
          updated_at?: string
          valid_days?: number
        }
        Relationships: [
          {
            foreignKeyName: "single_listing_passes_agency_id_fkey"
            columns: ["agency_id"]
            isOneToOne: false
            referencedRelation: "agency_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "single_listing_passes_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
        ]
      }
      subscriptions: {
        Row: {
          agency_id: string | null
          cancel_at_period_end: boolean | null
          canceled_at: string | null
          current_billing_cycle_id: string | null
          current_period_end: string | null
          current_period_start: string | null
          default_payment_method_id: string | null
          ended_at: string | null
          grace_period_active: boolean
          grace_period_ends_at: string | null
          id: string
          monthly_subscription_active: boolean | null
          price_id: string | null
          selected_tier: string | null
          setup_fee_amount_cents: number | null
          setup_paid: boolean | null
          setup_paid_at: string | null
          setup_payment_intent_id: string | null
          status: string | null
          stripe_customer_id: string
          stripe_subscription_id: string | null
          updated_at: string | null
        }
        Insert: {
          agency_id?: string | null
          cancel_at_period_end?: boolean | null
          canceled_at?: string | null
          current_billing_cycle_id?: string | null
          current_period_end?: string | null
          current_period_start?: string | null
          default_payment_method_id?: string | null
          ended_at?: string | null
          grace_period_active?: boolean
          grace_period_ends_at?: string | null
          id?: string
          monthly_subscription_active?: boolean | null
          price_id?: string | null
          selected_tier?: string | null
          setup_fee_amount_cents?: number | null
          setup_paid?: boolean | null
          setup_paid_at?: string | null
          setup_payment_intent_id?: string | null
          status?: string | null
          stripe_customer_id: string
          stripe_subscription_id?: string | null
          updated_at?: string | null
        }
        Update: {
          agency_id?: string | null
          cancel_at_period_end?: boolean | null
          canceled_at?: string | null
          current_billing_cycle_id?: string | null
          current_period_end?: string | null
          current_period_start?: string | null
          default_payment_method_id?: string | null
          ended_at?: string | null
          grace_period_active?: boolean
          grace_period_ends_at?: string | null
          id?: string
          monthly_subscription_active?: boolean | null
          price_id?: string | null
          selected_tier?: string | null
          setup_fee_amount_cents?: number | null
          setup_paid?: boolean | null
          setup_paid_at?: string | null
          setup_payment_intent_id?: string | null
          status?: string | null
          stripe_customer_id?: string
          stripe_subscription_id?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "fk_subscriptions_agency_id"
            columns: ["agency_id"]
            isOneToOne: true
            referencedRelation: "agency_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "subscriptions_agency_id_fkey"
            columns: ["agency_id"]
            isOneToOne: true
            referencedRelation: "agency_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "subscriptions_current_billing_cycle_id_fkey"
            columns: ["current_billing_cycle_id"]
            isOneToOne: false
            referencedRelation: "monthly_billing_cycles"
            referencedColumns: ["id"]
          },
        ]
      }
      team_queue: {
        Row: {
          agency_id: string
          created_at: string | null
          errors: Json | null
          failure_reason: string
          id: string
          listing_id: string
          raw_content: string | null
          status: string | null
          updated_at: string | null
        }
        Insert: {
          agency_id: string
          created_at?: string | null
          errors?: Json | null
          failure_reason: string
          id?: string
          listing_id: string
          raw_content?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Update: {
          agency_id?: string
          created_at?: string | null
          errors?: Json | null
          failure_reason?: string
          id?: string
          listing_id?: string
          raw_content?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "team_queue_agency_id_fkey"
            columns: ["agency_id"]
            isOneToOne: false
            referencedRelation: "agency_users"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      get_agency_id_by_email: { Args: never; Returns: string }
      get_current_admin_role: { Args: never; Returns: string }
      is_super_admin_simple: { Args: never; Returns: boolean }
      is_user_verified: { Args: never; Returns: boolean }
      is_verified_agency_user_by_email: { Args: never; Returns: boolean }
    }
    Enums: {
      billing_cycle_status:
        | "pending"
        | "invoiced"
        | "paid"
        | "failed"
        | "grace_period"
      billing_model_type: "subscription" | "single_listing_pass"
      billing_status: "active" | "grace_period" | "suspended" | "inactive"
      document_status: "pending" | "rejected" | "processed" | "validated"
      listing_verification_status:
        | "pending_verification"
        | "verified"
        | "rejected"
      transformation_status:
        | "pending"
        | "success"
        | "failed"
        | "inconsistent_state"
        | "not_processed"
        | "rejected"
        | "dropped"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      billing_cycle_status: [
        "pending",
        "invoiced",
        "paid",
        "failed",
        "grace_period",
      ],
      billing_model_type: ["subscription", "single_listing_pass"],
      billing_status: ["active", "grace_period", "suspended", "inactive"],
      document_status: ["pending", "rejected", "processed", "validated"],
      listing_verification_status: [
        "pending_verification",
        "verified",
        "rejected",
      ],
      transformation_status: [
        "pending",
        "success",
        "failed",
        "inconsistent_state",
        "not_processed",
        "rejected",
        "dropped",
      ],
    },
  },
} as const
