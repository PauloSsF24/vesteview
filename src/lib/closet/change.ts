export type ChangeStatus = "ok" | "conflict" | "failed" | "setup" | "unknown" | "upload"
type Operations = {
  upload: (path: string) => Promise<boolean>
  commit: (path: string | null) => Promise<ChangeStatus>
  clean: (path: string) => Promise<boolean>
}
export async function change(old: string | null, next: string | null, ops: Operations) {
  const cleanup = async (path: string | null) => {
    if (!path) return true
    try { return await ops.clean(path) } catch { return false }
  }
  const fresh = next !== old ? next : null
  try {
    if (fresh && !await ops.upload(fresh)) return { status:"upload", warning:false } as const
    const status = await ops.commit(next)
    // Sem confirmação de gravação, nenhuma das duas imagens pode ser descartada.
    if (status === "unknown") return { status, warning:false }
    if (status !== "ok") return { status, warning: !await cleanup(fresh) }
    return { status, warning: next !== old && !await cleanup(old) }
  } catch {
    return { status:"unknown", warning:false } as const
  }
}
