import sharp from "sharp"

// Apenas os dois tamanhos de exibição recebem uma versão derivada.
export async function thumbnail(file: Blob, preset: string | null): Promise<Blob> {
  const side = preset === "card" ? 640 : preset === "small" ? 256 : 0
  if (!side || file.size <= 12 * 1024 || file.size > 5 * 1024 * 1024) return file
  try {
    const image = sharp(Buffer.from(await file.arrayBuffer()), {
      limitInputPixels: 24_000_000,
      failOn: "error",
    })
    const meta = await image.metadata()
    if (!["jpeg", "png", "webp"].includes(meta.format) || (meta.pages ?? 1) > 1) return file
    const bytes = await image.rotate()
      .resize(side, side, {fit:"inside", withoutEnlargement:true})
      .webp({quality:82, effort:3})
      .toBuffer()
    if (bytes.length >= file.size) return file
    return new Blob([new Uint8Array(bytes)], {type:"image/webp"})
  } catch {
    // Arquivos incompatíveis continuam acessíveis pela mesma rota autenticada.
    return file
  }
}
