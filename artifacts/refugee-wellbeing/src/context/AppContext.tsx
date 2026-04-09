import React, { createContext, useContext, useState, useEffect } from "react";
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  type User,
} from "firebase/auth";
import {
  doc,
  getDoc,
  setDoc,
  collection,
  query,
  orderBy,
  limit,
  getDocs,
} from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { auth, db, storage } from "../firebase";
import type { UserProfile, MoodEntry, ChatMessage } from "../types";

interface AppState {
  user: User | null;
  uid: string | null;
  profile: Partial<UserProfile>;
  moods: MoodEntry[];
  chatHistory: ChatMessage[];
  blockedUsers: string[];
  loading: boolean;
  demoMode: boolean;
}

interface AppContextType extends AppState {
  login: (email: string, pwd: string) => Promise<void>;
  register: (
    data: Partial<UserProfile> & { email: string; pwd: string; picFile?: File }
  ) => Promise<void>;
  logout: () => Promise<void>;
  enterDemo: (profile?: Partial<UserProfile>) => void;
  saveProfile: (updated: Partial<UserProfile>, picFile?: File) => Promise<void>;
  addMood: (entry: MoodEntry) => Promise<void>;
  setChatHistory: (history: ChatMessage[]) => void;
  saveChatHistory: (history: ChatMessage[]) => Promise<void>;
  addBlockedUser: (uid: string) => Promise<void>;
  uploadPic: (file: File) => Promise<string>;
  openaiKey: string;
  setOpenaiKey: (k: string) => void;
}

const AppContext = createContext<AppContextType | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>({
    user: null,
    uid: null,
    profile: {},
    moods: [],
    chatHistory: [],
    blockedUsers: [],
    loading: true,
    demoMode: false,
  });
  const [openaiKey, setOpenaiKey] = useState(
    () => localStorage.getItem("rwh_openai_key") || ""
  );

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      if (user) {
        await loadUserData(user);
      } else {
        setState((s) => ({ ...s, user: null, uid: null, loading: false }));
      }
    });
    return unsub;
  }, []);

  async function loadUserData(user: User) {
    const profileDoc = await getDoc(doc(db, "users", user.uid));
    const profile = profileDoc.exists() ? (profileDoc.data() as UserProfile) : {};

    const moodsQ = query(
      collection(db, "moods", user.uid, "logs"),
      orderBy("ts", "desc"),
      limit(30)
    );
    const moodsSnap = await getDocs(moodsQ);
    const moods = moodsSnap.docs
      .map((d) => d.data() as MoodEntry)
      .filter((d) => d.date);

    const chatDoc = await getDoc(doc(db, "chat_history", user.uid));
    const chatHistory = chatDoc.exists()
      ? ((chatDoc.data().history as ChatMessage[]) || [])
      : [];

    const blockDoc = await getDoc(doc(db, "blocks", user.uid));
    const blockedUsers = blockDoc.exists()
      ? ((blockDoc.data().blocked as string[]) || [])
      : [];

    setState({
      user,
      uid: user.uid,
      profile,
      moods,
      chatHistory,
      blockedUsers,
      loading: false,
      demoMode: false,
    });
  }

  async function login(email: string, pwd: string) {
    await signInWithEmailAndPassword(auth, email, pwd);
  }

  async function register(
    data: Partial<UserProfile> & { email: string; pwd: string; picFile?: File }
  ) {
    const { email, pwd, picFile, ...profileData } = data;
    const cred = await createUserWithEmailAndPassword(auth, email, pwd);
    const uid = cred.user.uid;
    let pic_url = "";
    if (picFile) {
      const r = ref(storage, `avatars/${uid}`);
      await uploadBytes(r, picFile);
      pic_url = await getDownloadURL(r);
    }
    const profile: UserProfile = {
      name: profileData.name || "",
      age: profileData.age || 18,
      origin_country: profileData.origin_country || "",
      target_country: profileData.target_country || "",
      city: profileData.city || "",
      gender: profileData.gender || "",
      email,
      pic_url,
      created_at: new Date().toISOString(),
      online: true,
    };
    await setDoc(doc(db, "users", uid), profile);
  }

  async function logout() {
    await signOut(auth);
    setState({
      user: null, uid: null, profile: {}, moods: [], chatHistory: [],
      blockedUsers: [], loading: false, demoMode: false,
    });
  }

  function enterDemo(profile?: Partial<UserProfile>) {
    const demoProfile: Partial<UserProfile> = profile || {
      name: "Demo User", age: 25, origin_country: "Syria",
      target_country: "Germany", city: "Cairo", gender: "Other",
      email: "demo@demo.com", pic_url: "", online: true,
    };
    const storedMoods = localStorage.getItem("rwh_moods_demo");
    const moods = storedMoods ? JSON.parse(storedMoods) : [];
    const storedChat = localStorage.getItem("rwh_saha_demo");
    const chatHistory = storedChat ? JSON.parse(storedChat) : [];
    setState({
      user: null, uid: "demo-" + Date.now(), profile: demoProfile,
      moods, chatHistory, blockedUsers: [], loading: false, demoMode: true,
    });
  }

  async function saveProfile(updated: Partial<UserProfile>, picFile?: File) {
    let pic_url = updated.pic_url || state.profile.pic_url || "";
    if (picFile && state.uid && !state.demoMode) {
      const r = ref(storage, `avatars/${state.uid}`);
      await uploadBytes(r, picFile);
      pic_url = await getDownloadURL(r);
    }
    const merged = { ...state.profile, ...updated, pic_url };
    setState((s) => ({ ...s, profile: merged }));
    if (!state.demoMode && state.uid) {
      await setDoc(doc(db, "users", state.uid), merged, { merge: true });
    }
  }

  async function addMood(entry: MoodEntry) {
    const newMoods = [entry, ...state.moods].slice(0, 60);
    setState((s) => ({ ...s, moods: newMoods }));
    if (!state.demoMode && state.uid) {
      await setDoc(doc(collection(db, "moods", state.uid, "logs")), entry);
    } else {
      localStorage.setItem("rwh_moods_demo", JSON.stringify(newMoods));
    }
  }

  function setChatHistory(history: ChatMessage[]) {
    setState((s) => ({ ...s, chatHistory: history }));
  }

  async function saveChatHistory(history: ChatMessage[]) {
    setState((s) => ({ ...s, chatHistory: history }));
    if (!state.demoMode && state.uid) {
      await setDoc(doc(db, "chat_history", state.uid), {
        history: history.slice(-40),
      });
    } else {
      localStorage.setItem("rwh_saha_demo", JSON.stringify(history.slice(-40)));
    }
  }

  async function addBlockedUser(uid: string) {
    const updated = [...state.blockedUsers, uid];
    setState((s) => ({ ...s, blockedUsers: updated }));
    if (!state.demoMode && state.uid) {
      await setDoc(doc(db, "blocks", state.uid), { blocked: updated });
    }
  }

  async function uploadPic(file: File): Promise<string> {
    if (!state.uid || state.demoMode) return "";
    const r = ref(storage, `avatars/${state.uid}`);
    await uploadBytes(r, file);
    return getDownloadURL(r);
  }

  return (
    <AppContext.Provider
      value={{
        ...state,
        login,
        register,
        logout,
        enterDemo,
        saveProfile,
        addMood,
        setChatHistory,
        saveChatHistory,
        addBlockedUser,
        uploadPic,
        openaiKey,
        setOpenaiKey: (k: string) => {
          setOpenaiKey(k);
          localStorage.setItem("rwh_openai_key", k);
        },
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}
