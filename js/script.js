/* ===== Theme toggle ===== */
const root = document.documentElement;
const themeToggle = document.getElementById("themeToggle");

themeToggle.addEventListener("click", () => {
  const next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
  root.setAttribute("data-theme", next);
  localStorage.setItem("theme", next);
});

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
  window.location.href = `mailto:aadilrazashaik@gmail.com?subject=${subject}&body=${body}`;

  status.textContent = "Thanks! Opening your email app…";
  status.className = "form-status ok";
  form.reset();
});

/* ===== Footer year ===== */
document.getElementById("year").textContent = new Date().getFullYear();
