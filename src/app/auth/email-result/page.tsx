import { Suspense } from "react"
import Link from "next/link"

export const metadata={title:"Confirmar e-mail",robots:{index:false,follow:false},referrer:"no-referrer" as const}
type Props={searchParams:Promise<{state?:string|string[]}>}

async function Status({searchParams}:Props) {
  const {state}=await searchParams
  return <div className="max-w-md space-y-5 rounded-3xl border bg-card p-7">
    <h1 className="text-2xl font-semibold">Alteração de e-mail</h1>
    <p className="text-sm leading-6 text-muted-foreground">
      {state==="invalid" ? "Não foi possível validar este link. Confira o endereço no perfil. Se a troca ainda estiver pendente, abra o link mais recente no navegador em que fez o pedido." :
       state==="verified" ? "Link validado. Confira o e-mail de acesso no seu perfil e conclua a outra confirmação, se houver." :
       "Confira as duas caixas de entrada. Se houver outro link de confirmação, abra-o neste mesmo navegador. O endereço atualizado aparece no seu perfil."}
    </p>
    <Link href="/profile" prefetch={false} className="inline-flex min-h-11 items-center rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground">Conferir meu perfil</Link>
  </div>
}

export default function ResultPage(props:Props) {
  return <main className="grid min-h-dvh place-items-center p-5">
    <Suspense fallback={<p role="status">Verificando…</p>}><Status {...props}/></Suspense>
  </main>
}
