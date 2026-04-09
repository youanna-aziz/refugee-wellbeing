import type { NavSection } from "../types";
import { useApp } from "../context/AppContext";

const NAV_ITEMS: { id: NavSection; emoji: string; label: string }[] = [
  { id: "home", emoji: "🏠", label: "Home" },
  { id: "mood", emoji: "😌", label: "Mood Tracker" },
  { id: "ptsd", emoji: "📋", label: "PTSD Check-in" },
  { id: "saha", emoji: "🕊️", label: "Saha AI" },
  { id: "coping", emoji: "🫁", label: "Coping Tools" },
  { id: "peers", emoji: "👥", label: "Peer Support" },
  { id: "translate", emoji: "🌐", label: "Translator" },
  { id: "hotels", emoji: "🏨", label: "Find Hotels" },
  { id: "profile", emoji: "👤", label: "Profile" },
];

function initials(name: string) {
  return name.split(" ").map(w => w[0]).slice(0, 2).join("").toUpperCase() || "?";
}

interface SidebarProps {
  active: NavSection;
  onNav: (s: NavSection) => void;
  dark: boolean;
  onToggleDark: () => void;
  open: boolean;
  onClose: () => void;
}

export default function Sidebar({ active, onNav, dark, onToggleDark, open, onClose }: SidebarProps) {
  const { profile } = useApp();

  return (
    <>
      {open && <div className="sidebar-overlay" onClick={onClose} />}
      <aside className={`sidebar ${open ? "sidebar-open" : ""}`}>
        <div className="sidebar-top">
          <div className="sidebar-logo">🕊️ Wellbeing Hub</div>
          <div className="sidebar-user">
            <div className="sb-avatar">
              {profile.pic_url
                ? <img src={profile.pic_url} alt={profile.name} />
                : <span>{initials(profile.name || "?")}</span>}
            </div>
            <div>
              <div className="sb-name">{profile.name || "Friend"}</div>
              <div className="sb-sub">{[profile.city, profile.target_country].filter(Boolean).join(" · ") || "Welcome"}</div>
            </div>
          </div>
        </div>

        <nav className="sidebar-nav">
          {NAV_ITEMS.map(item => (
            <button
              key={item.id}
              className={`nav-item ${active === item.id ? "active" : ""}`}
              onClick={() => { onNav(item.id); onClose(); }}
            >
              <span className="nav-emoji">{item.emoji}</span>
              <span className="nav-label">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <button className="nav-item" onClick={onToggleDark}>
            <span className="nav-emoji">{dark ? "☀️" : "🌙"}</span>
            <span className="nav-label">{dark ? "Light Mode" : "Dark Mode"}</span>
          </button>
        </div>
      </aside>
    </>
  );
}
