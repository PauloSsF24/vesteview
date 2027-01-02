import { thumbnail } from "@/lib/closet/thumbnail"
import { connection } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { uuid } from "@/lib/closet/validation"

const headers = {
  "Cache-Control": "private, no-store",
  "Cross-Origin-Resource-Policy": "same-origin",
  "X-Content-Type-Options": "nosniff",
}
const missing = () => new Response(null, { status: 404, headers })

export async function GET(request: Request) {
  await connection()
  const id = new URL(request.url).searchParams.get("id")
  if (!id || !uuid.test(id)) return missing()
  const db = await createClient()
  const { data: auth, error } = await db.auth.getUser()
  if (error || !auth.user) return new Response(null,{status:401,headers})
  const owner = auth.user.id
  const { data: piece } = await db.from("clothing_items").select("image_path")
    .eq("id", id).eq("user_id",owner).maybeSingle()
  const path = piece?.image_path
  if (!path || !path.startsWith(owner + "/") || path.includes("..")) return missing()
  const { data: file } = await db.storage.from("clothing-images").download(path)
  if (!file || !["image/png","image/jpeg","image/webp"].includes(file.type)) return missing()
  const photo = await thumbnail(file, new URL(request.url).searchParams.get("thumb"))
  return new Response(photo,{headers:{ ...headers, "Content-Type":photo.type }})
}
