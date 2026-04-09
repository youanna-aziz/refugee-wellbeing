import { useState, useEffect, useRef } from "react";
import { useApp } from "../context/AppContext";
import {
  collection, getDocs, doc, setDoc, addDoc, query, orderBy, limit, onSnapshot,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "../firebase";
import type { PeerUser, PeerChatMessage } from "../types";

const DEMO_PEERS: PeerUser[] = [
  { uid: "peer1", name: "Ahmed Al-Hassan", age: 28, origin_country: "Syria", target_country: "Germany", gender: "Male", online: true, pic_url: "" },
  { uid: "peer2", name: "Olena Kovalenko", age: 32, origin_country: "Ukraine", target_country: "Netherlands", gender: "Female", online: false, pic_url: "" },
  { uid: "peer3", name: "Fatima Zahra", age: 24, origin_country: "Morocco", target_country: "France", gender: "Female", online: true, pic_url: "" },
];

function initials(name: string) {
  return name.split(" ").map(w => w[0]).slice(0, 2).join("").toUpperCase();
}

export default function PeersPage() {
  const { uid, profile, demoMode, blockedUsers, addBlockedUser } = useApp();
  const [peers, setPeers] = useState<PeerUser[]>([]);
  const [loadingPeers, setLoadingPeers] = useState(true);
  const [view, setView] = useState<"list" | "chat">("list");
  const [selectedPeer, setSelectedPeer] = useState<PeerUser | null>(null);
  const [messages, setMessages] = useState<PeerChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [reportReason, setReportReason] = useState("");
  const peerRoom = useRef<string | null>(null);
  const unsubRef = useRef<(() => void) | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    loadPeers();
    return () => { if (unsubRef.current) unsubRef.current(); };
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function loadPeers() {
    setLoadingPeers(true);
    if (demoMode || !uid) {
      setPeers(DEMO_PEERS);
      setLoadingPeers(false);
      return;
    }
    try {
      const snap = await getDocs(collection(db, "users"));
      const matches: PeerUser[] = [];
      snap.forEach(d => {
        if (d.id === uid) return;
        if (blockedUsers.includes(d.id)) return;
        const data = d.data() as PeerUser;
        const ageOk = Math.abs((data.age || 0) - (profile.age || 0)) <= 5;
        const countryMatch = data.origin_country === profile.origin_country || data.target_country === profile.target_country;
        if (ageOk && countryMatch) matches.push({ uid: d.id, ...data });
      });
      setPeers(matches);
    } catch {
      setPeers([]);
    } finally {
      setLoadingPeers(false);
    }
  }

  async function openChat(peer: PeerUser) {
    setSelectedPeer(peer);
    setMessages([]);
    setView("chat");
    if (demoMode || !uid) return;
    const ids = [uid, peer.uid].sort();
    const room = ids[0] + "_" + ids[1];
    peerRoom.current = room;
    await setDoc(doc(db, "rooms", room), { members: [uid, peer.uid], created: serverTimestamp() }, { merge: true });
    if (unsubRef.current) unsubRef.current();
    const q = query(collection(db, "rooms", room, "messages"), orderBy("ts"), limit(100));
    unsubRef.current = onSnapshot(q, snap => {
      setMessages(snap.docs.map(d => d.data() as PeerChatMessage));
    });
  }

  async function sendMsg() {
    const text = input.trim();
    if (!text) return;
    setInput("");
    if (demoMode || !uid || !peerRoom.current) {
      setMessages(prev => [...prev, { uid: "me", name: profile.name || "Me", text, ts: new Date(), pic_url: "" }]);
      return;
    }
    await addDoc(collection(db, "rooms", peerRoom.current, "messages"), {
      uid, name: profile.name || "Me", text,
      ts: serverTimestamp(), pic_url: profile.pic_url || "",
    });
  }

  async function reportUser() {
    if (!reportReason.trim()) { alert("Please provide a reason."); return; }
    if (!demoMode && selectedPeer) {
      await addDoc(collection(db, "reports"), {
        reporter: uid, reported: selectedPeer.uid,
        reason: reportReason, ts: serverTimestamp(),
      });
    }
    setReportReason("");
    alert("Report submitted. Our team will review it. Thank you.");
  }

  async function blockUser() {
    if (!selectedPeer) return;
    await addBlockedUser(selectedPeer.uid);
    alert(`${selectedPeer.name} has been blocked.`);
    if (unsubRef.current) { unsubRef.current(); unsubRef.current = null; }
    setView("list");
    loadPeers();
  }

  return (
    <div>
      <div className="panel-title">Peer Support</div>
      <div className="panel-sub">Connect with others who understand your journey</div>

      {view === "list" && (
        <div className="rw-card">
          {loadingPeers ? (
            <div className="loading-row"><div className="spinner"></div> Loading peers…</div>
          ) : peers.length === 0 ? (
            <div className="empty-state">
              No matching peers found yet. As more users join, you'll be matched based on age and countries.
            </div>
          ) : (
            <div>
              {peers.map(peer => (
                <div key={peer.uid} className="peer-card">
                  <div className="peer-av">
                    {peer.pic_url ? <img src={peer.pic_url} alt={peer.name} /> : initials(peer.name || "?")}
                  </div>
                  <div className="peer-info">
                    <div className="peer-name-row">
                      <span className={peer.online ? "online-dot" : "offline-dot"}></span>
                      {peer.name || "Anonymous"}
                    </div>
                    <div className="peer-sub-row">
                      Age {peer.age || "?"} · {peer.origin_country || "?"} → {peer.target_country || "?"} · {peer.gender || ""}
                    </div>
                  </div>
                  <button className="btn-ghost" onClick={() => openChat(peer)}
                    style={{ fontSize: "0.72rem", padding: "0.4rem 0.9rem" }}>
                    Chat
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {view === "chat" && selectedPeer && (
        <div className="rw-card">
          <div className="peer-chat-hdr">
            <button className="btn-ghost" style={{ fontSize: "0.72rem", padding: "0.35rem 0.8rem" }}
              onClick={() => {
                if (unsubRef.current) { unsubRef.current(); unsubRef.current = null; }
                setView("list");
              }}>
              ← Back
            </button>
            <div className="peer-chat-hdr-title">Chat with {selectedPeer.name}</div>
            <button className="btn-danger" style={{ fontSize: "0.72rem", padding: "0.35rem 0.8rem" }}
              onClick={blockUser}>
              Block
            </button>
          </div>

          <div className="peer-chat-box">
            {!messages.length && (
              <div className="empty-state">No messages yet. Say hello!</div>
            )}
            {messages.map((m, i) => {
              const isMe = m.uid === uid || m.uid === "me";
              const ts = m.ts instanceof Date
                ? m.ts.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
                : "";
              return (
                <div key={i} className={`chat-bubble-row ${isMe ? "me" : ""}`}>
                  {!isMe && <div className="chat-sender">{m.name}</div>}
                  <div className={isMe ? "chat-bubble-me" : "chat-bubble-them"}>{m.text}</div>
                  <div className="chat-ts">{ts}</div>
                </div>
              );
            })}
            <div ref={messagesEndRef} />
          </div>

          <div className="chat-input-row">
            <input value={input} onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === "Enter" && sendMsg()}
              placeholder="Type a message…"
              className="rw-input"
              style={{ border: "0.5px solid var(--border)", padding: "0.6rem 0.8rem", background: "var(--card)", flex: 1 }}
            />
            <button className="btn-gold" onClick={sendMsg}>Send</button>
          </div>

          <div className="report-block">
            <input value={reportReason} onChange={e => setReportReason(e.target.value)}
              placeholder="Report reason (optional)"
              className="rw-input"
              style={{ border: "0.5px solid var(--border)", padding: "0.5rem 0.7rem", background: "var(--bg)", flex: 1, fontSize: "0.8rem" }}
            />
            <button className="btn-ghost" style={{ fontSize: "0.72rem" }} onClick={reportUser}>Report</button>
          </div>
        </div>
      )}
    </div>
  );
}
