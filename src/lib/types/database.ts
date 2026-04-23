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
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      detalle_pedido: {
        Row: {
          cantidad: number
          id: string
          pedido_id: string
          platillo_id: string
          precio_unitario: number
          subtotal: number
        }
        Insert: {
          cantidad?: number
          id?: string
          pedido_id: string
          platillo_id: string
          precio_unitario: number
          subtotal: number
        }
        Update: {
          cantidad?: number
          id?: string
          pedido_id?: string
          platillo_id?: string
          precio_unitario?: number
          subtotal?: number
        }
        Relationships: [
          {
            foreignKeyName: "detalle_pedido_pedido_id_fkey"
            columns: ["pedido_id"]
            isOneToOne: false
            referencedRelation: "pedidos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "detalle_pedido_platillo_id_fkey"
            columns: ["platillo_id"]
            isOneToOne: false
            referencedRelation: "platillos"
            referencedColumns: ["id"]
          },
        ]
      }
      guarnicion_ingredientes: {
        Row: {
          cantidad: number
          guarnicion_id: string
          id: string
          ingrediente_id: string
        }
        Insert: {
          cantidad: number
          guarnicion_id: string
          id?: string
          ingrediente_id: string
        }
        Update: {
          cantidad?: number
          guarnicion_id?: string
          id?: string
          ingrediente_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "guarnicion_ingredientes_guarnicion_id_fkey"
            columns: ["guarnicion_id"]
            isOneToOne: false
            referencedRelation: "guarniciones"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "guarnicion_ingredientes_ingrediente_id_fkey"
            columns: ["ingrediente_id"]
            isOneToOne: false
            referencedRelation: "ingredientes"
            referencedColumns: ["id"]
          },
        ]
      }
      guarniciones: {
        Row: {
          activo: boolean | null
          costo_total: number | null
          created_at: string | null
          descripcion: string | null
          id: string
          nombre: string
          updated_at: string | null
        }
        Insert: {
          activo?: boolean | null
          costo_total?: number | null
          created_at?: string | null
          descripcion?: string | null
          id?: string
          nombre: string
          updated_at?: string | null
        }
        Update: {
          activo?: boolean | null
          costo_total?: number | null
          created_at?: string | null
          descripcion?: string | null
          id?: string
          nombre?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      ingredientes: {
        Row: {
          activo: boolean | null
          costo_por_unidad: number
          created_at: string | null
          id: string
          nombre: string
          notas: string | null
          porcentaje_merma: number
          proveedor: string | null
          unidad_id: string
          updated_at: string | null
        }
        Insert: {
          activo?: boolean | null
          costo_por_unidad?: number
          created_at?: string | null
          id?: string
          nombre: string
          notas?: string | null
          porcentaje_merma?: number
          proveedor?: string | null
          unidad_id: string
          updated_at?: string | null
        }
        Update: {
          activo?: boolean | null
          costo_por_unidad?: number
          created_at?: string | null
          id?: string
          nombre?: string
          notas?: string | null
          porcentaje_merma?: number
          proveedor?: string | null
          unidad_id?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ingredientes_unidad_id_fkey"
            columns: ["unidad_id"]
            isOneToOne: false
            referencedRelation: "unidades_medida"
            referencedColumns: ["id"]
          },
        ]
      }
      pedidos: {
        Row: {
          cliente_nombre: string | null
          created_at: string | null
          estado: string | null
          id: string
          mesa_numero: number | null
          notas: string | null
          total: number | null
          updated_at: string | null
        }
        Insert: {
          cliente_nombre?: string | null
          created_at?: string | null
          estado?: string | null
          id?: string
          mesa_numero?: number | null
          notas?: string | null
          total?: number | null
          updated_at?: string | null
        }
        Update: {
          cliente_nombre?: string | null
          created_at?: string | null
          estado?: string | null
          id?: string
          mesa_numero?: number | null
          notas?: string | null
          total?: number | null
          updated_at?: string | null
        }
        Relationships: []
      }
      platillos: {
        Row: {
          activo: boolean | null
          categoria: string | null
          costo_agua: number | null
          created_at: string | null
          descripcion: string | null
          foto_url: string | null
          guarnicion_id: string | null
          id: string
          incluye_agua: boolean | null
          nombre: string
          precio_publico: number
          updated_at: string | null
        }
        Insert: {
          activo?: boolean | null
          categoria?: string | null
          costo_agua?: number | null
          created_at?: string | null
          descripcion?: string | null
          foto_url?: string | null
          guarnicion_id?: string | null
          id?: string
          incluye_agua?: boolean | null
          nombre: string
          precio_publico?: number
          updated_at?: string | null
        }
        Update: {
          activo?: boolean | null
          categoria?: string | null
          costo_agua?: number | null
          created_at?: string | null
          descripcion?: string | null
          foto_url?: string | null
          guarnicion_id?: string | null
          id?: string
          incluye_agua?: boolean | null
          nombre?: string
          precio_publico?: number
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "platillos_guarnicion_id_fkey"
            columns: ["guarnicion_id"]
            isOneToOne: false
            referencedRelation: "guarniciones"
            referencedColumns: ["id"]
          },
        ]
      }
      receta_ingredientes: {
        Row: {
          cantidad: number
          id: string
          ingrediente_id: string
          notas: string | null
          platillo_id: string
        }
        Insert: {
          cantidad: number
          id?: string
          ingrediente_id: string
          notas?: string | null
          platillo_id: string
        }
        Update: {
          cantidad?: number
          id?: string
          ingrediente_id?: string
          notas?: string | null
          platillo_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "receta_ingredientes_ingrediente_id_fkey"
            columns: ["ingrediente_id"]
            isOneToOne: false
            referencedRelation: "ingredientes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "receta_ingredientes_platillo_id_fkey"
            columns: ["platillo_id"]
            isOneToOne: false
            referencedRelation: "platillos"
            referencedColumns: ["id"]
          },
        ]
      }
      unidades_medida: {
        Row: {
          abreviatura: string
          created_at: string | null
          id: string
          nombre: string
        }
        Insert: {
          abreviatura: string
          created_at?: string | null
          id?: string
          nombre: string
        }
        Update: {
          abreviatura?: string
          created_at?: string | null
          id?: string
          nombre?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      calcular_costo_guarnicion: {
        Args: { p_guarnicion_id: string }
        Returns: number
      }
      calcular_costo_platillo: {
        Args: { p_platillo_id: string }
        Returns: number
      }
      costeo_produccion: {
        Args: { p_cantidad: number; p_platillo_id: string }
        Returns: {
          costo_total_produccion: number
          costo_unitario: number
          ganancia: number
          ingreso_total: number
          margen_porcentaje: number
          nombre_platillo: string
          precio_publico: number
        }[]
      }
    }
    Enums: {
      [_ in never]: never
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
    Enums: {},
  },
} as const
