import { maxUpload,sourceLimit } from "@/lib/vesteview/profile"

export async function preparePhoto(file:File) {
  if (!["image/jpeg","image/png","image/webp"].includes(file.type) || !file.size)
    throw new Error("Escolha uma imagem JPG, PNG ou WebP.")
  if (file.size>sourceLimit) throw new Error("Escolha uma foto de até 5 MB.")
  const bitmap=await createImageBitmap(file).catch(()=>null)
  if (!bitmap) throw new Error("Não foi possível abrir essa foto. Escolha outra imagem.")
  try {
    const canvas=document.createElement("canvas")
    const size=512
    canvas.width=canvas.height=size
    const ctx=canvas.getContext("2d")
    if (!ctx) throw new Error("O navegador não conseguiu preparar a foto.")
    const side=Math.min(bitmap.width,bitmap.height)
    ctx.fillStyle="#f2eefb"
    ctx.fillRect(0,0,size,size)
    ctx.drawImage(bitmap,(bitmap.width-side)/2,(bitmap.height-side)/2,side,side,0,0,size,size)
    const photo=await new Promise<Blob|null>(resolve=>canvas.toBlob(resolve,"image/jpeg",0.89))
    if (!photo || photo.size>maxUpload) throw new Error("Não foi possível reduzir essa imagem. Tente outra foto.")
    return photo
  } finally {
    bitmap.close()
  }
}
