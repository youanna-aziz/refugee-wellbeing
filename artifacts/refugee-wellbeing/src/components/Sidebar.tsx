import type { NavSection } from "../types";
import { useApp } from "../context/AppContext";

const NAV_ITEMS: { id: NavSection; label: string }[] = [
  { id: "home",      label: "Dashboard" },
  { id: "mood",      label: "Mood Tracker" },
  { id: "ptsd",      label: "PTSD Check-in" },
  { id: "saha",      label: "Saha AI" },
  { id: "coping",    label: "Coping Tools" },
  { id: "peers",     label: "Peer Support" },
  { id: "translate", label: "Translator" },
  { id: "hotels",    label: "Find Hotels" },
  { id: "profile",   label: "Profile" },
];

function initials(name: string) {
  return name.split(" ").map(w => w[0]).slice(0, 2).join("").toUpperCase() || "?";
}

interface SidebarProps {
  active: NavSection;
  onNav: (s: NavSection) => void;
  lightMode: boolean;
  onToggleLight: () => void;
  open: boolean;
}

export default function Sidebar({ active, onNav, lightMode, onToggleLight, open }: SidebarProps) {
  const { profile } = useApp();

  return (
    <aside className={`app-sidebar ${open ? "open" : ""}`}>
      <div className="sb-user-row">
        <div className="sb-avatar">
          {profile.pic_url
            ? <img src={profile.pic_url} alt={profile.name} />
            : <span>{initials(profile.name || "?")}</span>}
        </div>
        <div>
          <div className="sb-user-name">{profile.name || "Friend"}</div>
          <div className="sb-user-sub">
            {[profile.city, profile.target_country].filter(Boolean).join(" · ") || "Welcome"}
          </div>
        </div>
      </div>

      <div className="sb-section-label">Navigation</div>

      <nav>
        {NAV_ITEMS.map(item => (
          <button
            key={item.id}
            className={`sb-nav-btn ${active === item.id ? "active" : ""}`}
            onClick={() => onNav(item.id)}
          >
            {item.label}
          </button>
        ))}
      </nav>

      <div className="sb-resources-block">
        <strong>Crisis Support</strong><br />
        IRC: rescue.org<br />
        UNHCR: unhcr.org<br />
        Hotline: 08008880700
      </div>

      <div className="sb-bottom">
        <div className="sb-dark-row">
          <span>{lightMode ? "Light Mode" : "Dark Mode"}</span>
          <label className="toggle-switch">
            <input type="checkbox" checked={lightMode} onChange={onToggleLight} />
            <div className="toggle-track"></div>
            <div className="toggle-thumb"></div>
          </label>
        </div>
      </div>
    </aside>
  );
}
