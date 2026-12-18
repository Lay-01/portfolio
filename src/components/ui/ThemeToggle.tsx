import { Moon, Sun } from 'lucide-react'
import { useTheme } from '../../hooks/useTheme'

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme()
  const isDark = theme === 'dark'
  const label = isDark ? 'Switch to light mode' : 'Switch to dark mode'

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isDark}
      aria-label={label}
      title={label}
      onClick={toggleTheme}
      className="group inline-flex items-center justify-center p-1.5 rounded-[8px] min-h-[40px] min-w-[44px] hover:bg-elevated transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-focus-ring"
    >
      <span
        className={
          'relative flex items-center w-[44px] h-[24px] rounded-full border transition-colors duration-200 ' +
          (isDark
            ? 'bg-[rgb(var(--accent-rgb)/0.25)] border-accent/60'
            : 'bg-[var(--search-bg)] border-border group-hover:border-accent/60')
        }
        aria-hidden="true"
      >
        {/* Static background cues: sun on the left, moon on the right */}
        <Sun
          size={11}
          strokeWidth={1.5}
          className={'absolute left-[5px] transition-opacity duration-200 ' + (isDark ? 'opacity-0' : 'opacity-70 text-[var(--muted)]')}
        />
        <Moon
          size={11}
          strokeWidth={1.5}
          className={'absolute right-[5px] transition-opacity duration-200 ' + (isDark ? 'opacity-70 text-accent' : 'opacity-0')}
        />
        {/* Sliding knob */}
        <span
          className={
            'absolute top-[3px] w-[16px] h-[16px] rounded-full flex items-center justify-center shadow transition-all duration-200 ' +
            (isDark
              ? 'left-[24px] bg-[var(--accent-solid)] text-white'
              : 'left-[3px] bg-[var(--accent-solid)] text-white')
          }
        >
          {isDark ? (
            <Moon size={10} strokeWidth={1.75} />
          ) : (
            <Sun size={10} strokeWidth={1.75} />
          )}
        </span>
      </span>
    </button>
  )
}
