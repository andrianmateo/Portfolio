// Theme toggle (persisted, applied early in <head> to avoid flash)
const root = document.documentElement;
const themeBtn = document.getElementById("themeBtn");
function setTheme(t) {
  root.dataset.theme = t;
  themeBtn.textContent = t === "dark" ? "☀ Light" : "☾ Dark";
  try { localStorage.setItem("theme", t); } catch (e) {}
}
setTheme(root.dataset.theme || "light");
themeBtn.addEventListener("click", () => setTheme(root.dataset.theme === "dark" ? "light" : "dark"));

// Documentation tabs
const tabs = document.querySelectorAll(".tab");
const panels = document.querySelectorAll(".doc-panel");
tabs.forEach((tab) => tab.addEventListener("click", () => {
  tabs.forEach((t) => t.setAttribute("aria-selected", t === tab));
  panels.forEach((p) => p.classList.toggle("active", p.id === tab.dataset.panel));
}));

// Contact form: opens the visitor's email app with the message pre-filled
// (works on any static host; swap for Formspree/Netlify Forms if you prefer).
document.getElementById("contactForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const f = new FormData(e.target);
  const body = `${f.get("message")}\n\n— ${f.get("name")} (${f.get("email")})`;
  window.location.href = `mailto:andrianmateo28@gmail.com?subject=${encodeURIComponent(f.get("subject") || "Hello from your portfolio")}&body=${encodeURIComponent(body)}`;
});
document.getElementById("year").textContent = new Date().getFullYear();
