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

const TAB_LABELS: Record<NavSection, string> = {
  home: "Dashboard",
  mood: "Mood",
  ptsd: "PTSD Check",
  saha: "Saha AI",
  coping: "Coping",
  peers: "Peers",
  translate: "Translate",
  hotels: "Hotels",
  profile: "Profile",
};

function AppShell() {
  const { user, uid, loading } = useApp();
  const [section, setSection] = useState<NavSection>("home");
  const [lightMode, setLightMode] = useState(() => localStorage.getItem("rwh_light") === "true");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const isLoggedIn = !loading && (user || uid);

  useEffect(() => {
    if (lightMode) {
      document.documentElement.setAttribute("data-light", "true");
    } else {
      document.documentElement.removeAttribute("data-light");
    }
    localStorage.setItem("rwh_light", String(lightMode));
  }, [lightMode]);

  if (loading) {
    return (
      <div className="rw-loader">
        <div className="loader-hg">
          <div className="hg-tri-top"></div>
          <div className="hg-waist"></div>
          <div className="hg-tri-bot"></div>
        </div>
        <div className="loader-label">Loading Wellbeing Hub</div>
      </div>
    );
  }

  if (!isLoggedIn) return <AuthPage />;

  return (
    <div id="screen-app">
      <nav className="rw-nav">
        <div className="rw-nav-logo">Wellbeing Hub</div>
        <div className="rw-nav-right">
          <button
            id="hamburger-btn"
            className="rw-nav-icon-btn"
            onClick={() => setSidebarOpen(o => !o)}
            style={{ display: "none" }}
          >
            ☰
          </button>
          <button
            className="rw-nav-pill"
            onClick={() => setLightMode(l => !l)}
          >
            {lightMode ? "Dark" : "Light"}
          </button>
        </div>
      </nav>

      <div className="app-layout">
        {sidebarOpen && (
          <div className="sidebar-overlay" onClick={() => setSidebarOpen(false)} />
        )}
        <Sidebar
          active={section}
          onNav={(s) => { setSection(s); setSidebarOpen(false); }}
          lightMode={lightMode}
          onToggleLight={() => setLightMode(l => !l)}
          open={sidebarOpen}
        />

        <main className="app-main">
          <div className="app-topbar">
            {(Object.keys(TAB_LABELS) as NavSection[]).map(tab => (
              <button
                key={tab}
                className={`app-tab-btn ${section === tab ? "active" : ""}`}
                onClick={() => setSection(tab)}
              >
                {TAB_LABELS[tab]}
              </button>
            ))}
          </div>

          <div className="app-content">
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
        </main>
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
