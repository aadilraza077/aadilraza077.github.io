const EMAIL = "aadilrazashaik@gmail.com";
const GITHUB_USER = "aadilraza077";

/* ===== Theme toggle ===== */
const root = document.documentElement;
function toggleTheme() {
  const next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
  root.setAttribute("data-theme", next);
  localStorage.setItem("theme", next);
}
document.getElementById("themeToggle").addEventListener("click", toggleTheme);

/* ===== Navbar background on scroll ===== */
const navbar = document.getElementById("navbar");
const onScroll = () => navbar.classList.toggle("scrolled", window.scrollY > 24);
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

/* ===== Mobile menu ===== */
const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");
const closeMenu = () => {
  menuToggle.classList.remove("open");
  navLinks.classList.remove("open");
};
menuToggle.addEventListener("click", () => {
  menuToggle.classList.toggle("open");
  navLinks.classList.toggle("open");
});
navLinks.querySelectorAll("a").forEach((a) => a.addEventListener("click", closeMenu));

/* ===== Scroll reveal (subtle, runs once) ===== */
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.1 }
);
document.querySelectorAll(".reveal").forEach((el) => revealObserver.observe(el));

/* ===== Active nav link ===== */
const navAnchors = document.querySelectorAll(".nav-links a");
const spyObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      navAnchors.forEach((a) =>
        a.classList.toggle("active", a.getAttribute("href") === `#${entry.target.id}`)
      );
    });
  },
  { rootMargin: "-45% 0px -50% 0px" }
);
document.querySelectorAll("section[id]").forEach((s) => spyObserver.observe(s));

/* ===== Toast ===== */
let toastEl, toastTimer;
function toast(msg) {
  if (!toastEl) {
    toastEl = document.createElement("div");
    toastEl.className = "toast";
    toastEl.setAttribute("role", "status");
    document.body.appendChild(toastEl);
  }
  toastEl.textContent = msg;
  toastEl.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2200);
}

/* ===== Command palette ===== */
const cmdk = document.getElementById("cmdk");
const cmdkInput = document.getElementById("cmdkInput");
const cmdkList = document.getElementById("cmdkList");

const commands = [
  { label: "Go to Home", hint: "Navigate", run: () => (location.hash = "#home") },
  { label: "Go to About", hint: "Navigate", run: () => (location.hash = "#about") },
  { label: "Go to Projects", hint: "Navigate", run: () => (location.hash = "#projects") },
  { label: "Go to Skills", hint: "Navigate", run: () => (location.hash = "#skills") },
  { label: "Go to Contact", hint: "Navigate", run: () => (location.hash = "#contact") },
  { label: "Toggle light / dark theme", hint: "Action", run: toggleTheme },
  {
    label: "Copy email address",
    hint: "Action",
    run: () => navigator.clipboard.writeText(EMAIL).then(() => toast("Email copied ✓")),
  },
  {
    label: "Open GitHub profile",
    hint: "Link",
    run: () => window.open(`https://github.com/${GITHUB_USER}`, "_blank", "noopener"),
  },
  {
    label: "View this site's source",
    hint: "Link",
    run: () => window.open(`https://github.com/${GITHUB_USER}/${GITHUB_USER}.github.io`, "_blank", "noopener"),
  },
];

let filtered = commands;
let activeIndex = 0;

function renderCmdk() {
  if (!filtered.length) {
    cmdkList.innerHTML = `<li class="empty">No matching commands</li>`;
    return;
  }
  cmdkList.innerHTML = filtered
    .map(
      (c, i) =>
        `<li class="${i === activeIndex ? "active" : ""}" data-i="${i}" role="option" aria-selected="${i === activeIndex}">
          <span>${c.label}</span><span class="cmd-hint">${c.hint}</span>
        </li>`
    )
    .join("");
}

function filterCmdk(q) {
  const query = q.trim().toLowerCase();
  filtered = commands.filter((c) => c.label.toLowerCase().includes(query));
  activeIndex = 0;
  renderCmdk();
}

function openCmdk() {
  cmdk.hidden = false;
  cmdkInput.value = "";
  filterCmdk("");
  cmdkInput.focus();
  document.body.style.overflow = "hidden";
}

function closeCmdk() {
  cmdk.hidden = true;
  document.body.style.overflow = "";
}

function runActive() {
  const cmd = filtered[activeIndex];
  if (!cmd) return;
  closeCmdk();
  cmd.run();
}

document.getElementById("cmdkBtn").addEventListener("click", openCmdk);
cmdkInput.addEventListener("input", (e) => filterCmdk(e.target.value));

cmdk.addEventListener("click", (e) => {
  if (e.target.hasAttribute("data-close")) closeCmdk();
  const li = e.target.closest("li[data-i]");
  if (li) {
    activeIndex = +li.dataset.i;
    runActive();
  }
});

window.addEventListener("keydown", (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
    e.preventDefault();
    cmdk.hidden ? openCmdk() : closeCmdk();
    return;
  }
  if (cmdk.hidden) return;
  if (e.key === "Escape") closeCmdk();
  else if (!filtered.length) return;
  else if (e.key === "ArrowDown") {
    e.preventDefault();
    activeIndex = (activeIndex + 1) % filtered.length;
    renderCmdk();
  } else if (e.key === "ArrowUp") {
    e.preventDefault();
    activeIndex = (activeIndex - 1 + filtered.length) % filtered.length;
    renderCmdk();
  } else if (e.key === "Enter") {
    e.preventDefault();
    runActive();
  }
});

/* ===== Live GitHub repos (client-side, fails silently) ===== */
const escapeHtml = (s) =>
  s.replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));

function relTime(iso) {
  const mins = Math.floor((Date.now() - new Date(iso)) / 60000);
  if (mins < 60) return "just now";
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  const months = Math.floor(days / 30);
  return months < 12 ? `${months}mo ago` : `${Math.floor(months / 12)}y ago`;
}

fetch(`https://api.github.com/users/${GITHUB_USER}/repos?sort=pushed&per_page=8`)
  .then((r) => (r.ok ? r.json() : Promise.reject()))
  .then((repos) => {
    const top = repos
      .filter((r) => !r.fork && r.name !== `${GITHUB_USER}.github.io`)
      .slice(0, 3);
    if (!top.length) return;
    document.getElementById("ghRepos").innerHTML = top
      .map(
        (r) => `
        <a class="gh-repo" href="${r.html_url}" target="_blank" rel="noopener">
          <h4>${escapeHtml(r.name)}</h4>
          <p>${r.description ? escapeHtml(r.description) : "No description yet."}</p>
          <div class="gh-meta">
            ${r.language ? `<span>● ${escapeHtml(r.language)}</span>` : ""}
            <span>★ ${r.stargazers_count}</span>
            <span>pushed ${relTime(r.pushed_at)}</span>
          </div>
        </a>`
      )
      .join("");
    document.getElementById("ghLive").hidden = false;
  })
  .catch(() => {}); // offline or rate-limited — section stays hidden

/* ===== Contact form (front-end only) ===== */
const form = document.getElementById("contactForm");
const status = document.getElementById("formStatus");
const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const name = form.name.value.trim();
  const email = form.email.value.trim();
  const message = form.message.value.trim();

  if (!name || !email || !message) {
    status.textContent = "Please fill in all fields.";
    status.className = "form-status err";
    return;
  }
  if (!isEmail(email)) {
    status.textContent = "Please enter a valid email address.";
    status.className = "form-status err";
    return;
  }

  const subject = encodeURIComponent(`Portfolio message from ${name}`);
  const body = encodeURIComponent(`${message}\n\n— ${name} (${email})`);
  window.location.href = `mailto:${EMAIL}?subject=${subject}&body=${body}`;

  status.textContent = "Thanks! Opening your email app…";
  status.className = "form-status ok";
  form.reset();
});

/* ===== Footer year ===== */
document.getElementById("year").textContent = new Date().getFullYear();

/* ===== Console easter egg for fellow devs ===== */
console.log(
  "%cWell hello there, fellow dev 👋" +
    "%c\n\nPoking around the source? I like you already." +
    "\nPress Ctrl+K on the page for the command palette," +
    `\nor just say hi: ${EMAIL}`,
  "font-size:15px;font-weight:700;color:#7c5cff",
  "font-size:12px;color:#888"
);
