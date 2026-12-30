import { ThemeToggle } from "@/components/theme-toggle"

export default function AppsFooter() {
  return (
    <footer className="mx-auto flex min-h-11 max-w-6xl items-center justify-between gap-3 px-4 text-sm text-muted-foreground sm:px-6">
      <span>© {new Date().getFullYear()} <a href="https://raihankalla.id" className="hover:text-foreground">al Harkan</a></span>
      <ThemeToggle />
    </footer>
  )
}
