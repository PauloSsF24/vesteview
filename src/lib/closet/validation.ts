export const limit = 5 * 1024 * 1024
const types = new Map([["image/jpeg","jpg"],["image/png","png"],["image/webp","webp"]])
export const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export function photoError(file: File) {
  if (!types.has(file.type)) return "Use uma imagem JPEG, PNG ou WebP."
  if (!file.size || file.size > limit) return "Escolha uma imagem de até 5 MB que não esteja vazia."
  return ""
}

async function checkPhoto(file: File) {
  const message = photoError(file)
  if (message) throw new Error(message)
  const bytes = new Uint8Array(await file.slice(0,16).arrayBuffer())
  const starts = (...values: number[]) => values.every((value,index) => value === bytes[index])
  const ext = types.get(file.type)
  const valid = ext === "jpg" ? starts(255,216,255) : ext === "png" ? starts(137,80,78,71,13,10,26,10)
    : starts(82,73,70,70) && String.fromCharCode(...bytes.slice(8,12)) === "WEBP"
  if (!valid || file.size < 24) throw new Error("Formato da foto inválido. Selecione outra imagem.")
  return ext
}

export async function parseItem(form: FormData) {
  function value(key: string, max: number) {
    const raw = form.get(key) ?? ""
    if (typeof raw !== "string" || raw.trim().length > max) throw new Error("Confira o tamanho dos campos.")
    return raw.trim()
  }
  function temperature(key: string) {
    const raw = value(key,12).replace(",",".")
    if (!raw) return null
    if (!/^-?\d{1,3}(\.\d)?$/.test(raw)) throw new Error("Informe temperaturas com até uma casa decimal.")
    return Number(raw)
  }
  const name = value("name",100)
  const category_id = value("category_id",36)
  const occasions = [...new Set(form.getAll("occasions").map(String))]
  const min_temperature = temperature("min_temperature")
  const max_temperature = temperature("max_temperature")
  if (!name) throw new Error("Informe o nome da peça.")
  if (!uuid.test(category_id)) throw new Error("Selecione uma categoria.")
  if (occasions.length > 100 || occasions.some(id => !uuid.test(id))) throw new Error("Confira as ocasiões selecionadas.")
  if (min_temperature !== null && max_temperature !== null && min_temperature > max_temperature)
    throw new Error("A temperatura mínima deve ser menor ou igual à máxima.")
  const photo = form.get("photo")
  if (typeof photo === "string") throw new Error("Foto inválida.")
  const ext = photo ? await checkPhoto(photo) : null
  return { photo, ext, occasions, item: {
    name, category_id, description: value("description",600) || null,
    color: value("color",50) || null, fabric: value("fabric",80) || null,
    min_temperature, max_temperature, rain_suitable: form.get("rain_suitable") === "on",
  } }
}

export type Entry = Awaited<ReturnType<typeof parseItem>>
