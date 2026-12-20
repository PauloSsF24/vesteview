import type { Entry } from "./validation"

type Operations = {
  upload: (path: string, photo: File) => Promise<boolean>
  insert: (path: string | null) => Promise<boolean>
  associate: (ids: string[]) => Promise<boolean>
  removeItem: () => Promise<boolean>
  removePhoto: (path: string) => Promise<boolean>
}

export async function saveEntry(entry: Entry, prefix: string, ops: Operations) {
  const path = entry.photo ? prefix + "." + entry.ext : null
  const uncertain = "Conexão interrompida. Confira a contagem no início antes de tentar de novo."
  const leftover = "Cadastro incompleto. Confira os registros e o armazenamento antes de repetir."
  try {
    if (path && entry.photo && !await ops.upload(path, entry.photo))
      return "Falha no envio da foto. Confira o arquivo ou tente sem foto."
    if (!await ops.insert(path)) {
      if (path && !await ops.removePhoto(path)) return leftover
      return "Não foi possível salvar a peça. Confira os dados e tente novamente."
    }
    if (entry.occasions.length && !await ops.associate(entry.occasions)) {
      if (!await ops.removeItem()) return leftover
      if (path && !await ops.removePhoto(path)) return leftover
      return "Não foi possível salvar as ocasiões. A inclusão foi desfeita."
    }
    return null
  } catch { return uncertain }
}
