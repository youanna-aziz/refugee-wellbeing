import { useState, useEffect } from "react";
import { AppProvider, useApp } from "./context/AppContext";
import AuthPage from "./pages/AuthPage";
import HomePage from "./pages/HomePage";
import MoodPage from "./pages/MoodPage";
import PTSDPage from "./pages/PTSDPage";
import SahaPage from "./pages/SahaPage";
import CopingPage from "./pages/CopingPage";
import PeersPage from "./pages/PeersPage";
import TranslatePage from "./pages/TranslatePage";
import HotelsPage from "./pages/HotelsPage";
import ProfilePage from "./pages/ProfilePage";
import Sidebar from "./components/Sidebar";
import type { NavSection } from "./types";

function AppShell() {
  const { user, uid, loading } = useApp();
  const [section, setSection] = useState<NavSection>("home");
  const [dark, setDark] = useState(() => localStorage.getItem("rwh_dark") === "true");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const isLoggedIn = !loading && (user || uid);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    localStorage.setItem("rwh_dark", String(dark));
  }, [dark]);

  if (loading) {
    return (
      <div className="loading-full">
        <div className="loading-logo">🕊️</div>
        <div className="loading-text">Loading Wellbeing Hub…</div>
      </div>
    );
  }

  if (!isLoggedIn) return <AuthPage />;

  return (
    <div className={`app-shell ${dark ? "dark" : ""}`}>
      <Sidebar
        active={section}
        onNav={setSection}
        dark={dark}
        onToggleDark={() => setDark(d => !d)}
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />
      <div className="main-content">
        <header className="mobile-header">
          <button className="hamburger" onClick={() => setSidebarOpen(o => !o)}>☰</button>
          <div className="mobile-title">🕊️ Wellbeing Hub</div>
        </header>
        <div className="page-content">
          {section === "home" && <HomePage />}
          {section === "mood" && <MoodPage />}
          {section === "ptsd" && <PTSDPage />}
          {section === "saha" && <SahaPage />}
          {section === "coping" && <CopingPage />}
          {section === "peers" && <PeersPage />}
          {section === "translate" && <TranslatePage />}
          {section === "hotels" && <HotelsPage />}
          {section === "profile" && <ProfilePage />}
        </div>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}
