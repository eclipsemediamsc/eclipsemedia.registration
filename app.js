import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { SUPABASE_URL, SUPABASE_ANON_KEY } from "./config.js";

const configured = SUPABASE_URL.startsWith("https://") && !SUPABASE_URL.includes("PASTE_") && SUPABASE_ANON_KEY && !SUPABASE_ANON_KEY.includes("PASTE_");
const form = document.querySelector("#artist-form");
const errorBox = document.querySelector("#error");
const success = document.querySelector("#success");
document.querySelector("#year").textContent = new Date().getFullYear();

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  errorBox.hidden = true;
  if (!configured) {
    errorBox.textContent = "The registration form is not connected yet. Please try again later.";
    errorBox.hidden = false;
    return;
  }
  const button = document.querySelector("#submit");
  button.disabled = true;
  button.textContent = "Submitting...";
  const data = new FormData(form);
  const record = {
    legal_full_name: String(data.get("legal_full_name") || "").trim(),
    artist_name: String(data.get("artist_name") || "").trim(),
    email: String(data.get("email") || "").trim(),
    spotify_link: String(data.get("spotify_link") || "").trim() || null,
    apple_music_link: String(data.get("apple_music_link") || "").trim() || null
  };
  const validUrl = value => !value || /^https:\/\/(open\.spotify\.com|music\.apple\.com)\//i.test(value);
  if (!validUrl(record.spotify_link) || !validUrl(record.apple_music_link)) {
    errorBox.textContent = "Please enter a valid Spotify or Apple Music artist URL, or leave the field blank.";
    errorBox.hidden = false; button.disabled = false; button.innerHTML = 'Submit artist details <span>↗</span>'; return;
  }
  try {
    const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    const { error } = await supabase.from("artists").insert(record);
    if (error) throw error;
    form.reset(); form.hidden = true; success.hidden = false;
  } catch (error) {
    console.error(error);
    errorBox.textContent = "We couldn't submit your details. Please check your connection and try again.";
    errorBox.hidden = false;
  } finally {
    button.disabled = false;
    if (!success.hidden) return;
    button.innerHTML = 'Submit artist details <span>↗</span>';
  }
});
document.querySelector("#another").addEventListener("click", () => { success.hidden = true; form.hidden = false; });
