import { HashRouter, NavLink, Route, Routes } from 'react-router-dom'
import HomePage from './pages/HomePage.jsx'
import InboxPage from './pages/InboxPage.jsx'
import ActionLogPage from './pages/ActionLogPage.jsx'
import './styles.css'

export default function App() {
  return (
    <HashRouter>
      <div className="app">
        <header className="topbar">
          <span className="brand">Capture Desk</span>
          <nav className="nav">
            <NavLink to="/">Home</NavLink>
            <NavLink to="/inbox">Inbox</NavLink>
            <NavLink to="/log">Action log</NavLink>
          </nav>
        </header>
        <main className="page">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/inbox" element={<InboxPage />} />
            <Route path="/log" element={<ActionLogPage />} />
          </Routes>
        </main>
      </div>
    </HashRouter>
  )
}
