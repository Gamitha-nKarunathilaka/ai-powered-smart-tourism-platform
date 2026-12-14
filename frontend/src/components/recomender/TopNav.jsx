import { Compass, Search, Settings } from 'lucide-react'

export default function TopNav({ onReset }) {
  return (
    <header className="h-16 shrink-0 border-b border-line bg-panel2 flex items-center px-6 gap-8">
      <div className="flex items-center gap-2 text-cyan">
        <Compass className="h-5 w-5" strokeWidth={2} />
        <span className="font-display font-semibold tracking-wide text-ink text-sm">
          TravelAgent
        </span>
      </div>

      <nav className="hidden lg:flex items-center gap-6 text-xs font-medium tracking-wide text-muted">
        {['Home', 'Destinations', 'Experiences', 'Blog', 'Travel Info', 'About Us'].map((item) => (
          <span key={item} className="hover:text-ink transition-colors cursor-default">
            {item.toUpperCase()}
          </span>
        ))}
      </nav>

      <div className="ml-auto flex items-center gap-4">
        <Search className="h-4 w-4 text-muted" strokeWidth={1.75} />
        <Settings className="h-4 w-4 text-muted" strokeWidth={1.75} />
        <button onClick={onReset} className="rounded-lg bg-cyan text-panel2 text-xs font-semibold px-4 py-2 hover:bg-cyan/90 transition-colors">
          New Chat
        </button>
      </div>
    </header>
  )
}
