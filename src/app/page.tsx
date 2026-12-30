import Image from "next/image"
import Link from "next/link"
import { ArrowUpRight, Github, Instagram, Twitter } from "lucide-react"
import { ThemeToggle } from "@/components/theme-toggle"
import { apps, type AppConfig } from "@/config/apps"

function AppList({ items }: { items: AppConfig[] }) {
  return (
    <ul className="mt-3 divide-y divide-border">
      {items.map(({ name, icon: Icon, slug, description }) => {
        const external = slug.startsWith("https://")
        return (
          <li key={slug}>
            <Link
              href={external ? slug : `/${slug}`}
              target={external ? "_blank" : undefined}
              rel={external ? "noopener noreferrer" : undefined}
              className="group grid min-h-11 grid-cols-[20px_minmax(0,1fr)_16px] items-baseline gap-x-3 py-3 sm:grid-cols-[20px_minmax(8rem,0.55fr)_minmax(0,1fr)_16px] sm:gap-x-4"
            >
              <Icon className="mt-[3px] size-[18px] self-start text-muted-foreground group-hover:text-foreground" aria-hidden="true" />
              <span className="font-medium">{name}</span>
              <span className="col-start-2 row-start-2 text-[15px] leading-snug text-muted-foreground sm:col-start-3 sm:row-start-1">{description}</span>
              {external && (
                <span className="col-start-3 row-start-1 self-center text-muted-foreground group-hover:text-foreground sm:col-start-4">
                  <ArrowUpRight className="size-4" aria-hidden="true" />
                  <span className="sr-only"> (opens in a new tab)</span>
                </span>
              )}
            </Link>
          </li>
        )
      })}
    </ul>
  )
}

const socialLinks = [
  { name: "X", href: "https://x.com/alhrkn", icon: Twitter },
  { name: "Instagram", href: "https://instagram.com/alhrkn", icon: Instagram },
  { name: "GitHub", href: "https://github.com/alharkan7", icon: Github },
]

export default function HomePage() {
  return (
    <div className="min-h-dvh bg-background">
      <header className="sticky top-0 z-20 bg-background">
        <nav aria-label="Site" className="app-column flex min-h-14 items-center justify-between">
          <a href="https://raihankalla.id" className="inline-flex min-h-11 items-center gap-2 text-[15px] text-muted-foreground hover:text-foreground">
            <Image src="/profile-pic.jpg" alt="" width={20} height={20} className="size-5 shrink-0 rounded-full object-cover" />
            raihankalla.id <ArrowUpRight className="size-3.5" aria-hidden="true" />
          </a>
          <ThemeToggle />
        </nav>
      </header>
      <main className="app-column pt-14 sm:pt-20">
        <h1 className="app-title">Research and learning apps</h1>
        <p className="mt-3 max-w-[58ch] text-muted-foreground">Experimental tools by <a className="underline underline-offset-4 hover:text-foreground" href="https://raihankalla.id">al Harkan</a>.</p>

        <section className="mt-10" aria-label="Research and learning tools">
          <AppList items={apps.filter((app) => app.type === "academic")} />
        </section>
        <section className="mt-14" aria-labelledby="more-apps">
          <h2 id="more-apps" className="text-[22px] font-semibold leading-tight tracking-tight">More apps</h2>
          <AppList items={apps.filter((app) => app.type !== "academic")} />
        </section>
      </main>
      <footer className="app-column mt-20 flex flex-wrap items-center justify-between gap-x-4 pb-12 text-sm text-muted-foreground">
        <span>© {new Date().getFullYear()} al Harkan</span>
        <div className="flex items-center">
          {socialLinks.map(({ name, href, icon: Icon }) => (
            <a key={name} href={href} target="_blank" rel="noopener noreferrer" aria-label={name} className="grid size-11 place-items-center hover:text-foreground">
              <Icon className="size-[18px]" aria-hidden="true" />
            </a>
          ))}
        </div>
      </footer>
    </div>
  )
}
