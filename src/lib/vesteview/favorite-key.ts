export type Favorite = { id: string; name: string; ids: string[] }
export const keyOf = (ids: string[]) => [...ids].sort().join(",")
export const uuid = (v: unknown): v is string => typeof v === "string" &&
  /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(v)
export function validLook(ids: string[], name: string, occasion: string | null) {
  return Array.isArray(ids) && ids.length > 0 && ids.length <= 5 && ids.every(uuid)
    && new Set(ids.map(x => x.toLowerCase())).size === ids.length
    && typeof name === "string" && !!name.trim() && name.trim().length <= 80
    && !Array.from(name).some(c => c.charCodeAt(0) < 32)
    && (occasion === null || uuid(occasion))
}
