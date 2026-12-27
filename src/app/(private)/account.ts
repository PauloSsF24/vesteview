import { cache } from "react"
import { connection } from "next/server"
import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { avatarUrl, displayName } from "@/lib/vesteview/profile"

export const profileInfo = cache(async () => {
  await connection()
  const client = await createClient()
  const { data, error } = await client.auth.getUser()
  if (error || !data.user) redirect("/login")
  const user = data.user
  const result = await client.from("profiles").select("full_name,avatar_id,updated_at").eq("id", user.id).maybeSingle()
  const profile=result.data
  const name=displayName(profile?.full_name,user.user_metadata?.full_name,user.email?.split("@")[0])
  return {
    id:user.id, name, email:user.email ?? "Não informado", created:user.created_at,
    avatar:avatarUrl(profile?.avatar_id), version:profile?.updated_at as string | undefined,
  }
})

export const account = cache(async () => (await profileInfo()).name)
