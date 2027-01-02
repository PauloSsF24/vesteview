import type { ReactNode } from "react"
import { Logo } from "@/components/brand/logo"
import { ThemeSwitcher } from "@/components/theme/theme-switcher"
import "./auth-view.css"

export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <main className="vv-auth">
      <header className="vv-auth-header">
        <div>
          <Logo className="vv-auth-logo" />
          <ThemeSwitcher compactOnMobile />
        </div>
      </header>
      <div className="vv-auth-body">
        <div className="vv-auth-photo" aria-hidden="true">
          <p>Do seu closet<br />para o seu dia.</p>
          <span>Combine suas peças de acordo com o clima e a ocasião.</span>
        </div>
        <section className="vv-auth-card">
          <div className="vv-auth-content">{children}</div>
        </section>
      </div>
    </main>
  )
}
