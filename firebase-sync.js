import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getFirestore, doc, getDoc, setDoc } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { getAuth, onAuthStateChanged, signInWithEmailAndPassword, signOut } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyCp1I8WyuwiG3Wqc6RU_lf3EdOSyLqCXtQ",
  authDomain: "rakibullah-portfolio.firebaseapp.com",
  projectId: "rakibullah-portfolio",
  storageBucket: "rakibullah-portfolio.firebasestorage.app",
  messagingSenderId: "126008586141",
  appId: "1:126008586141:web:eccf8fc16c8fe712308974"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

const SYNC_KEYS = [
  "portfolioAdminSections",
  "portfolioSkillCategories",
  "portfolioProjects",
  "portfolioEducation",
  "portfolioResearchEntries",
  "portfolioHeroImage",
  "portfolioContactSettings",
  "portfolioColors",
  "portfolioThemeBackgrounds"
];

const rawSet = Storage.prototype.setItem;

// Firestore theke data niye localStorage e rakhe
async function pullAll(seed) {
  await Promise.all(SYNC_KEYS.map(async key => {
    try {
      const snap = await getDoc(doc(db, "portfolio", key));
      if (snap.exists()) {
        rawSet.call(localStorage, key, snap.data().value);
      } else if (seed) {
        // Prothombar: tomar browser er purono data Firestore e upload
        const local = localStorage.getItem(key);
        if (local !== null) {
          await setDoc(doc(db, "portfolio", key), { value: local });
        }
      } else {
        localStorage.removeItem(key);
      }
    } catch (error) {
      console.error("Sync failed for", key, error);
    }
  }));
}

// Admin e save korle automatic Firestore e-o jabe
function enableMirror() {
  Storage.prototype.setItem = function (key, value) {
    rawSet.call(this, key, value);

    if (this === localStorage && SYNC_KEYS.includes(key)) {
      if (String(value).length > 900000) {
        alert("Data onek boro (image file?). Image URL use koro.");
        return;
      }
      setDoc(doc(db, "portfolio", key), { value: String(value) })
        .catch(error => {
          console.error(error);
          alert("Cloud e save hoyni: " + error.message);
        });
    }
  };
}

function addScript(src, onload) {
  const script = document.createElement("script");
  script.src = src;
  if (onload) script.onload = onload;
  document.body.appendChild(script);
}

// ---------- PUBLIC SITE ----------
export async function loadPublic(src) {
  await Promise.race([
    pullAll(false),
    new Promise(resolve => setTimeout(resolve, 5000))
  ]);
  addScript(src, () => document.documentElement.classList.remove("loading"));
}

// ---------- ADMIN ----------
function showLogin() {
  if (document.getElementById("loginOverlay")) return;

  const input = "padding:12px;border-radius:8px;border:1px solid #374151;background:#0b1120;color:#fff;";
  const box = document.createElement("div");
  box.id = "loginOverlay";
  box.style.cssText =
    "position:fixed;inset:0;z-index:99999;background:#0b1120;display:flex;align-items:center;justify-content:center;font-family:sans-serif;";
  box.innerHTML = `
    <form style="background:#111827;padding:32px;border-radius:14px;width:320px;color:#fff;display:flex;flex-direction:column;gap:12px;">
      <h2 style="margin:0 0 6px;">Admin Login</h2>
      <input id="loginEmail" type="email" placeholder="Email" required style="${input}">
      <input id="loginPassword" type="password" placeholder="Password" required style="${input}">
        <label style="display:flex;align-items:center;gap:8px;font-size:14px;cursor:pointer;">
        <input id="showPassword" type="checkbox"> Show password
        </label>
      <button type="submit" style="padding:12px;border:0;border-radius:8px;background:#6366f1;color:#fff;cursor:pointer;">Login</button>
      <p id="loginError" style="color:#f87171;margin:0;font-size:14px;"></p>
    </form>`;
  document.body.appendChild(box);
  box.querySelector("#showPassword").addEventListener("change", event => {
    document.getElementById("loginPassword").type =
      event.target.checked ? "text" : "password";
  });
  box.querySelector("form").addEventListener("submit", async event => {
    event.preventDefault();
    try {
      await signInWithEmailAndPassword(
        auth,
        document.getElementById("loginEmail").value,
        document.getElementById("loginPassword").value
      );
    } catch {
      document.getElementById("loginError").textContent = "Email ba password thik na.";
    }
  });
}

function hideLogin() {
  document.getElementById("loginOverlay")?.remove();
}

function addLogoutButton() {
  const button = document.createElement("button");
  button.textContent = "Logout";
  button.style.cssText =
    "position:fixed;bottom:16px;right:16px;z-index:9999;padding:8px 14px;border:0;border-radius:8px;background:#ef4444;color:#fff;cursor:pointer;";
  button.addEventListener("click", async () => {
    await signOut(auth);
    location.reload();
  });
  document.body.appendChild(button);
}

export function startAdmin(src) {
  let started = false;

  onAuthStateChanged(auth, async user => {
    if (!user) {
      showLogin();
      return;
    }

    hideLogin();
    if (started) return;
    started = true;

    await pullAll(true);
    enableMirror();
    addScript(src, () => document.dispatchEvent(new Event("DOMContentLoaded")));
    addLogoutButton();
  });
}

export function ready() {
  return new Promise(resolve => {
    let started = false;

    onAuthStateChanged(auth, async user => {
      if (!user) {
        showLogin();
        return;
      }

      hideLogin();
      if (started) return;
      started = true;

      await pullAll(true);
      enableMirror();
      addLogoutButton();
      resolve();
    });
  });
}