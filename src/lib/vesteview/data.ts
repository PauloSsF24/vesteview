import { decode } from "./preferences"
import type { TaggedPiece } from "./occasions"
import { cache } from "react"
import { connection } from "next/server"
import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { forecast, searchPlaces, type Forecast } from "./weather"
import type { Category } from "./looks"

export const session = cache(async () => {
  await connection()
  const db = await createClient()
  const { data, error } = await db.auth.getUser()
  if (error || !data.user) redirect("/login")
  return { db, id: data.user.id }
})

export type WeatherState = { city: string; data: Forecast | null; message: string }
export const getWeather = cache(async (): Promise<WeatherState> => {
  const { db, id } = await session()
  const { data, error } = await db.from("profiles").select("city,country_code").eq("id", id).maybeSingle()
  const city = data?.city?.trim() || ""
  if (error || !data) return { city, data: null, message: "Não foi possível consultar o perfil." }
  if (!city) return { city, data: null, message: "Escolha sua cidade para ver a previsão e receber sugestões de looks." }
  try {
    const places = await searchPlaces(city.split(",")[0], data.country_code || "BR")
    const matches = places.filter(p => (city.includes(",") ? p.label : p.label.split(",")[0])
      .localeCompare(city, "pt-BR", { sensitivity: "base" }) === 0)
    if (matches.length !== 1) return { city, data: null, message: "Confirme a cidade e o estado na busca." }
    return { city, data: await forecast(matches[0]), message: "" }
  } catch {
    return { city, data: null, message: "Previsão indisponível agora. Tente atualizar em instantes." }
  }
})

export const wardrobe = cache(async (includeOccasions = false) => {
  const { db, id } = await session()
  const [clothes, categories, favorites, history, prefs] = await Promise.all([
    db.from("clothing_items").select(includeOccasions
      ? "id,name,category_id,color,fabric,min_temperature,max_temperature,rain_suitable,clothing_occasions(occasion_id)"
      : "id,name,category_id,color,fabric,min_temperature,max_temperature,rain_suitable", { count: "exact" })
      .eq("user_id", id).order("created_at", { ascending: false }).order("id", { ascending:false }).limit(1000),
    db.from("categories").select("id,slot,slug"),
    db.from("favorites").select("*", { count: "exact", head: true }).eq("user_id", id),
    db.from("outfit_history").select("*", { count: "exact", head: true }).eq("user_id", id),
    db.from("profiles").select("style_preferences").eq("id",id).maybeSingle(),
  ])
  return {
    preferences: decode(prefs.data?.style_preferences),
    pieces: (clothes.data ?? []) as unknown as TaggedPiece[], categories: (categories.data ?? []) as Category[],
    failed: Boolean(clothes.error || categories.error),
    counts: [clothes.count, favorites.count, history.count],
  }
})
