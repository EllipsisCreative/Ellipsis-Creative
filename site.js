// Ellipsis Creative — test site
document.documentElement.classList.add("js");

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

// Header border once the page scrolls
const header = document.querySelector(".site-header");
const onScroll = () => header && header.classList.toggle("scrolled", window.scrollY > 8);
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

// Mobile menu
const menuBtn = document.querySelector(".menu-btn");
if (menuBtn) {
  menuBtn.addEventListener("click", () => {
    const open = document.body.classList.toggle("menu-open");
    menuBtn.setAttribute("aria-expanded", open);
    menuBtn.textContent = open ? "Close" : "Menu";
  });
}

// Split big headlines into words that rise in
document.querySelectorAll(".split").forEach((el) => {
  let i = 0;
  const walk = (node) => {
    [...node.childNodes].forEach((child) => {
      if (child.nodeType === 3) {
        const frag = document.createDocumentFragment();
        child.textContent.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
          const w = document.createElement("span");
          w.className = "w";
          const inner = document.createElement("span");
          inner.style.setProperty("--i", i++);
          inner.textContent = part;
          w.appendChild(inner);
          frag.appendChild(w);
        });
        child.replaceWith(frag);
      } else if (child.nodeType === 1 && child.tagName !== "BR" && !child.classList.contains("orbit")) {
        walk(child);
      }
    });
  };
  walk(el);
});

// Reveal things as they scroll into view
const revealables = document.querySelectorAll(".reveal, .split");
if ("IntersectionObserver" in window && !reduceMotion) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    });
  }, { threshold: 0.15, rootMargin: "0px 0px -5% 0px" });
  revealables.forEach((el) => io.observe(el));
} else {
  revealables.forEach((el) => el.classList.add("in"));
}

// Hero dots drift towards the mouse
const orbit = document.querySelector(".orbit");
if (orbit && finePointer && !reduceMotion) {
  const dots = [...orbit.children];
  setTimeout(() => orbit.classList.add("ready"), 2300);
  window.addEventListener("mousemove", (e) => {
    if (!orbit.classList.contains("ready")) return;
    const dx = (e.clientX / window.innerWidth - 0.5) * 2;
    const dy = (e.clientY / window.innerHeight - 0.5) * 2;
    dots.forEach((d, n) => {
      const depth = (n + 1) * 5;
      d.style.setProperty("--x", `${dx * depth}px`);
      d.style.setProperty("--y", `${dy * depth}px`);
    });
  });
}

// Contact form: preview only, nothing is sent yet
const form = document.querySelector(".form");
if (form) {
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    let ok = true;
    form.querySelectorAll("[required]").forEach((input) => {
      const err = input.parentElement.querySelector(".error");
      let msg = "";
      if (!input.value.trim()) msg = "Please fill this in.";
      else if (input.type === "email" && !/^\S+@\S+\.\S+$/.test(input.value)) msg = "That email doesn't look right.";
      if (err) err.textContent = msg;
      input.setAttribute("aria-invalid", msg ? "true" : "false");
      if (msg && ok) { input.focus(); ok = false; }
    });
    const status = form.querySelector(".form-status");
    if (ok) {
      status.textContent = "Thanks! This is a preview, so nothing was sent yet.";
      status.classList.add("ok");
    } else {
      status.textContent = "";
      status.classList.remove("ok");
    }
  });
}

// How it works: each step number lights up when you scroll to it, and stays lit
const steps = document.querySelectorAll(".step");
if (steps.length && "IntersectionObserver" in window) {
  const stepIO = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("lit"); stepIO.unobserve(e.target); }
    });
  }, { rootMargin: "0px 0px -30% 0px" });
  steps.forEach((s) => stepIO.observe(s));
} else {
  steps.forEach((s) => s.classList.add("lit"));
}

// Simple page transition: fade out before moving to another page on this site
if (!reduceMotion) {
  document.addEventListener("click", (e) => {
    const a = e.target.closest("a");
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const href = a.getAttribute("href") || "";
    if (a.target === "_blank" || !/\.html(#.*)?$/.test(href) || /^[a-z]+:/i.test(href)) return;
    e.preventDefault();
    document.body.classList.add("leaving");
    setTimeout(() => { window.location.href = href; }, 250);
  });
  // Coming back with the browser's back button: show the page again
  window.addEventListener("pageshow", (e) => { if (e.persisted) document.body.classList.remove("leaving"); });
}
