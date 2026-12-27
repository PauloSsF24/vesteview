import { connection } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { uuid } from "@/lib/vesteview/favorite-key"
import { bucket,avatarPath,validPhoto } from "@/lib/vesteview/profile"

const headers={
  "Cache-Control":"private, no-store",
  "X-Content-Type-Options":"nosniff",
  "Cross-Origin-Resource-Policy":"same-origin",
}
const missing=()=>new Response(null,{status:404,headers})

export async function GET(request:Request) {
  await connection()
  const version=new URL(request.url).searchParams.get("v")
  if (!uuid(version)) return missing()
  const db=await createClient()
  const {data,error}=await db.auth.getUser()
  if (error || !data.user) return new Response(null,{status:401,headers})
  const owner=data.user.id
  const {data:row}=await db.from("profiles").select("avatar_id").eq("id",owner).maybeSingle()
  if (row?.avatar_id!==version) return missing()
  const {data:file}=await db.storage.from(bucket).download(avatarPath(owner,version))
  if (!file || !await validPhoto(file)) return missing()
  return new Response(file,{headers:{...headers,"Content-Type":"image/jpeg"}})
}
