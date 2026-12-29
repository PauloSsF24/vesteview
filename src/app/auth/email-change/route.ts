import { NextResponse, type NextRequest } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function GET(request:NextRequest) {
  const code=request.nextUrl.searchParams.get("code")
  let state="check"
  if (request.nextUrl.searchParams.has("error")) state="invalid"
  else if (code) {
    try {
      const {auth}=await createClient()
      const {data,error}=await auth.exchangeCodeForSession(code)
      state=!error && data.session && data.user ? "verified" : "invalid"
    } catch {state="invalid"}
  }
  const response=NextResponse.redirect(new URL("/auth/email-result?state="+state,request.url),303)
  response.headers.set("Cache-Control","private, no-store")
  response.headers.set("Referrer-Policy","no-referrer")
  return response
}
