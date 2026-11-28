import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth, onAuthStateChanged, createUserWithEmailAndPassword,
         signInWithEmailAndPassword, signOut } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFirestore, doc, setDoc, getDoc } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyBKrw_2kDa2xR29LV75q4G_CtXclawhkHE",
  authDomain: "lab-tootsoo.firebaseapp.com",
  projectId: "lab-tootsoo",
  storageBucket: "lab-tootsoo.firebasestorage.app",
  messagingSenderId: "39933642237",
  appId: "1:39933642237:web:81cdb12dcbcbee8ab10594"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

window.cloud = {
  user: null,
  async save(key, obj) {
    if (!auth.currentUser) return false;
    await setDoc(doc(db, "users", auth.currentUser.uid, "data", key),
      { json: JSON.stringify(obj), t: Date.now() });
    return true;
  },
  async load(key) {
    if (!auth.currentUser) return null;
    const snap = await getDoc(doc(db, "users", auth.currentUser.uid, "data", key));
    return snap.exists() ? JSON.parse(snap.data().json) : null;
  }
};

const bar = document.createElement("div");
bar.style.cssText = "background:#eef5ff;border:1px solid #1565c0;border-radius:6px;padding:8px;margin-bottom:12px;font-size:15px;";
bar.innerHTML =
  "<span id='cl_out'>" +
  "<input id='cl_email' type='email' placeholder='Имэйл' style='width:180px;padding:6px;'> " +
  "<input id='cl_pass' type='password' placeholder='Нууц үг (6+ тэмдэгт)' style='width:170px;padding:6px;'> " +
  "<button id='cl_login' style='padding:7px 12px;'>Нэвтрэх</button> " +
  "<button id='cl_reg' style='padding:7px 12px;'>Бүртгүүлэх</button></span>" +
  "<span id='cl_in' style='display:none'>Нэвтэрсэн: <b id='cl_name'></b> " +
  "<button id='cl_logout' style='padding:7px 12px;'>Гарах</button></span>" +
  "<div id='cl_msg' style='color:#c62828;margin-top:4px;'></div>";
document.body.insertBefore(bar, document.body.firstChild);

const $ = (id) => document.getElementById(id);
function msg(t) { $("cl_msg").textContent = t || ""; }
function errText(e) {
  const c = e.code || "";
  if (c.includes("invalid-email")) return "Имэйл буруу байна.";
  if (c.includes("weak-password")) return "Нууц үг хамгийн багадаа 6 тэмдэгт байх ёстой.";
  if (c.includes("email-already-in-use")) return "Энэ имэйл бүртгэлтэй байна. Нэвтрэх товч дарна уу.";
  if (c.includes("invalid-credential") || c.includes("wrong-password") || c.includes("user-not-found")) return "Имэйл эсвэл нууц үг буруу.";
  return "Алдаа: " + c;
}

$("cl_login").onclick = async () => {
  msg();
  try { await signInWithEmailAndPassword(auth, $("cl_email").value.trim(), $("cl_pass").value); }
  catch (e) { msg(errText(e)); }
};
$("cl_reg").onclick = async () => {
  msg();
  try { await createUserWithEmailAndPassword(auth, $("cl_email").value.trim(), $("cl_pass").value); }
  catch (e) { msg(errText(e)); }
};
$("cl_logout").onclick = () => signOut(auth);

onAuthStateChanged(auth, (u) => {
  window.cloud.user = u;
  $("cl_out").style.display = u ? "none" : "inline";
  $("cl_in").style.display = u ? "inline" : "none";
  if (u) $("cl_name").textContent = u.email;
  window.dispatchEvent(new CustomEvent("cloud-auth", { detail: u }));
});
