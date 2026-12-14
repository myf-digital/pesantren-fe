import type { DefaultSession, DefaultUser } from "next-auth"

import type { PermissionMap } from "./permission"

declare module "next-auth" {
  interface Session {
    access_token?: string
    dashboard_khodimul_roles?: string[]
    userdata?: {
      resource_id?: string
      username?: string
      full_name?: string
      email?: string
      role_name?: string
      id_resource_role?: string
      cabang_name?: string
      id_cabang?: string | null
      pegawai?: any
      active_role?: any
      available_roles?: any[]
    } & DefaultSession["user"]
  }

  interface User extends DefaultUser {
    access_token?: string
    permissions?: PermissionMap
    dashboard_khodimul_roles?: string[]
    userdata?: {
      resource_id?: string
      username?: string
      full_name?: string
      email?: string
      role_name?: string
      id_resource_role?: string
      cabang_name?: string
      id_cabang?: string | null
      pegawai?: any
      active_role?: any
      available_roles?: any[]
    }
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    access_token?: string
    permissions?: PermissionMap
    dashboard_khodimul_roles?: string[]
    userdata?: {
      resource_id?: string
      username?: string
      full_name?: string
      email?: string
      role_name?: string
      id_resource_role?: string
      cabang_name?: string
      id_cabang?: string | null
      pegawai?: any
      active_role?: any
      available_roles?: any[]
    }
  }
}
