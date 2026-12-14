import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { SUPABASE_URL, SUPABASE_ANON_KEY } from "./config.js";

const configured = SUPABASE_URL.startsWith("https://") && !SUPABASE_URL.includes("PASTE_") && SUPABASE_ANON_KEY && !SUPABASE_ANON_KEY.includes("PASTE_");
const loginView = document.querySelector("#login-view");
const dashboard = document.querySelector("#dashboard");
const loginError = document.querySelector("#login-error");
const dashError = document.querySelector("#dash-error");
document.querySelector("#year").textContent = new Date().getFullYear();
let supabase;
let rows = [];

function showError(el, message) { el.textContent = message; el.hidden = false; }
function escapeHtml(value = "") {
  return String(value).replace(/[&<>"']/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[c]));
}
function safeLink(url) {
  try { const u = new URL(url); return ["https:"].includes(u.protocol) ? u.href : null; } catch { return null; }
}
function render() {
  const q = document.querySelector("#search").value.toLowerCase();
  const filtered = rows.filter(a => [a.artist_name, a.legal_full_name, a.email].join(" ").toLowerCase().includes(q));
  document.querySelector("#total").textContent = rows.length;
  document.querySelector("#spotify-count").textContent = rows.filter(a => a.spotify_link).length;
  document.querySelector("#apple-count").textContent = rows.filter(a => a.apple_music_link).length;
  const list = document.querySelector("#artist-list");
  list.replaceChildren();
  document.querySelector("#empty").hidden = filtered.length > 0;
  document.querySelector("#empty").textContent = filtered.length ? "" : "No artist submissions found.";
  for (const a of filtered) {
    const card = document.createElement("article");
    card.className = "artist-card";
    const spotify = safeLink(a.spotify_link);
    const apple = safeLink(a.apple_music_link);
    card.innerHTML = `<div class="artist-card-top"><div><h3>${escapeHtml(a.artist_name)}</h3><p>${escapeHtml(a.legal_full_name)}</p></div><time>${new Date(a.created_at).toLocaleDateString()}</time></div>
      <a class="email-link" href="mailto:${encodeURIComponent(a.email)}">${escapeHtml(a.email)}</a>
      <div class="profile-links">${spotify ? `<a href="${escapeHtml(spotify)}" target="_blank" rel="noopener noreferrer">Spotify ↗</a>` : "<span>Spotify —</span>"}${apple ? `<a href="${escapeHtml(apple)}" target="_blank" rel="noopener noreferrer">Apple Music ↗</a>` : "<span>Apple Music —</span>"}</div>
      <button class="delete" data-id="${escapeHtml(a.id)}">Delete submission</button>`;
    list.append(card);
  }
  list.querySelectorAll(".delete").forEach(button => button.addEventListener("click", () => removeArtist(button.dataset.id)));
}
async function loadArtists() {
  dashError.hidden = true;
  document.querySelector("#empty").hidden = false;
  document.querySelector("#empty").textContent = "Loading submissions...";
  const { data, error } = await supabase.from("artists").select("*").order("created_at", { ascending: false });
  if (error) { showError(dashError, "Could not load submissions. Check your admin UID and Supabase policies."); document.querySelector("#empty").textContent = ""; return; }
  rows = data || []; render();
}
async function removeArtist(id) {
  if (!confirm("Delete this artist submission? This cannot be undone.")) return;
  const { error } = await supabase.from("artists").delete().eq("id", id);
  if (error) { showError(dashError, "Could not delete this submission."); return; }
  rows = rows.filter(a => a.id !== id); render();
}
function showSession(session) {
  loginView.hidden = Boolean(session);
  dashboard.hidden = !session;
  if (session) loadArtists();
}
if (!configured) {
  showError(loginError, "Admin is not configured yet. Add your Supabase URL and public key in config.js.");
} else {
  supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  supabase.auth.getSession().then(({ data }) => showSession(data.session));
  supabase.auth.onAuthStateChange((_event, session) => showSession(session));
}
document.querySelector("#login-form").addEventListener("submit", async event => {
  event.preventDefault(); loginError.hidden = true;
  if (!configured) return;
  const data = new FormData(event.currentTarget);
  const button = document.querySelector("#login-button"); button.disabled = true; button.textContent = "Signing in...";
  const { error } = await supabase.auth.signInWithPassword({ email: data.get("email"), password: data.get("password") });
  if (error) showError(loginError, "Login failed. Check your email and password.");
  button.disabled = false; button.innerHTML = 'Sign in <span>↗</span>';
});
document.querySelector("#signout").addEventListener("click", async () => { await supabase.auth.signOut(); });
document.querySelector("#refresh").addEventListener("click", loadArtists);
document.querySelector("#search").addEventListener("input", render);
