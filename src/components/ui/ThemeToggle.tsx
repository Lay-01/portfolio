import { Moon, Sun } from 'lucide-react'
import { useTheme } from '../../hooks/useTheme'

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme()
  const Icon = theme === 'dark' ? Moon : Sun
  const label = theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'

  return (
    <button
      onClick={toggleTheme}
      className="p-2 rounded-[8px] text-secondary-text hover:text-primary hover:bg-elevated transition-colors min-h-[40px] min-w-[40px] flex items-center justify-center focus-visible:outline focus-visible:outline-2 focus-visible:outline-focus-ring"
      aria-label={label}
      title={label}
    >
      <Icon size={18} strokeWidth={1.5} aria-hidden="true" />
    </button>
  )
}
