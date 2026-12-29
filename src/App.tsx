import { Moon, Sun } from 'lucide-react'
import { useState } from 'react'
import Checker from './pages/Checker'
function Brand() {
  return (
    <a className="brand flex items-center gap-2.5" href="#home">
      <img alt="" width="33" height="36" src="/logo.svg" />
      CIN &amp; LLPIN Checker
    </a>
  )
}
export default function App() {
  const [dark, setDark] = useState(() => {
    try {
      return localStorage.getItem('theme') === 'dark'
    } catch {
      return false
    }
  })
  function toggle() {
    setDark(!dark)
    try {
      localStorage.setItem('theme', dark ? 'light' : 'dark')
    } catch {
      /* Preferences are optional. */
    }
  }
  return (
    <div id="home" className={dark ? 'app dark' : 'app'}>
      <a className="sr-only focus:not-sr-only" href="#identifiers">
        Skip to input
      </a>
      <header>
        <div className="wrap flex justify-between items-center">
          <Brand />
          <nav className="flex items-center">
            <a className="home-link" href="#home">
              Home
            </a>
            <a className="guide-link" href="#guide">
              How It Works
            </a>
            <button
              className="theme"
              aria-label={dark ? 'Use light mode' : 'Use dark mode'}
              onClick={toggle}
            >
              {dark ? <Sun /> : <Moon />}
            </button>
          </nav>
        </div>
      </header>
      <Checker />
      <footer>
        <div className="wrap flex items-center justify-between flex-wrap gap-4">
          <Brand />
          <span>Independent format checker · Not affiliated with MCA</span>
          <a href="#home">Back to top ↑</a>
        </div>
      </footer>
    </div>
  )
}
