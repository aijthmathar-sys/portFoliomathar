(() => {
  const prefersReducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;

  function setTheme(theme) {
    const root = document.documentElement;
    const isDark = theme === "dark";
    root.classList.toggle("dark", isDark);
    localStorage.setItem("theme", theme);
    updateThemeIcon(theme);
  }

  function updateThemeIcon(theme) {
    const icon = document.getElementById("themeIcon");
    if (!icon) return;
    // Simple, professional glyphs; not emoji so it stays consistent.
    icon.textContent = theme === "dark" ? "☀" : "☾";
  }

  function initTheme() {
    const stored = localStorage.getItem("theme");
    if (stored === "dark" || stored === "light") {
      setTheme(stored);
      return;
    }

    const systemPrefersDark = window.matchMedia?.("(prefers-color-scheme: dark)")?.matches;
    setTheme(systemPrefersDark ? "dark" : "light");
  }

  function initMobileMenu() {
    const btn = document.getElementById("mobileMenuBtn");
    const menu = document.getElementById("mobileMenu");
    if (!btn || !menu) return;

    const setExpanded = (expanded) => {
      btn.setAttribute("aria-expanded", expanded ? "true" : "false");
      menu.hidden = !expanded;
    };

    btn.addEventListener("click", () => {
      const expanded = btn.getAttribute("aria-expanded") === "true";
      setExpanded(!expanded);
    });

    // Close menu after clicking a nav link.
    menu.addEventListener("click", (e) => {
      const link = e.target?.closest?.("[data-nav-link]");
      if (!link) return;
      setExpanded(false);
    });
  }

  function smoothScrollToSection(targetId) {
    const el = document.getElementById(targetId);
    if (!el) return;
    el.scrollIntoView({
      behavior: prefersReducedMotion ? "auto" : "smooth",
      block: "start",
    });
  }

  function initSmoothNavigation() {
    document.addEventListener("click", (e) => {
      const link = e.target?.closest?.("[data-nav-link]");
      if (!link) return;

      const href = link.getAttribute("href") || "";
      if (!href.startsWith("#")) return;
      const id = href.slice(1);

      e.preventDefault();
      smoothScrollToSection(id);

      // Update active state immediately for responsiveness.
      setActiveNav(id);
    });
  }

  function setActiveNav(activeId) {
    const links = Array.from(document.querySelectorAll("[data-nav-link]"));
    for (const a of links) {
      const section = a.getAttribute("data-section");
      a.setAttribute("data-active", section === activeId ? "true" : "false");
    }
  }

  function initSectionObserver() {
    const sections = ["home", "about", "projects", "skills", "experience", "certificates", "contact"]
      .map((id) => document.getElementById(id))
      .filter(Boolean);

    if (!sections.length) return;

    const headerOffsetRootMargin = "-35% 0px -60% 0px";
    const observer = new IntersectionObserver(
      (entries) => {
        // Find the most visible intersecting section.
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => (b.intersectionRatio || 0) - (a.intersectionRatio || 0))[0];

        if (!visible) return;
        const id = visible.target.id;
        setActiveNav(id);
      },
      { root: null, threshold: [0.01, 0.1, 0.25], rootMargin: headerOffsetRootMargin }
    );

    sections.forEach((s) => observer.observe(s));
  }

  function initRevealAnimations() {
    const revealEls = Array.from(document.querySelectorAll(".reveal[data-reveal]"));
    if (!revealEls.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add("in-view");
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.12 }
    );

    revealEls.forEach((el) => observer.observe(el));
  }

  function initContactForm() {
    const form = document.getElementById("contactForm");
    if (!form) return;

    form.addEventListener("submit", (e) => {
      e.preventDefault();

      const to = "aijthmathar@gmail.com";
      const name = document.getElementById("name")?.value?.trim() || "";
      const email = document.getElementById("email")?.value?.trim() || "";
      const message = document.getElementById("message")?.value?.trim() || "";

      const subject = `Portfolio message from ${name || "a visitor"}`;
      const body = `Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}\n`;

      const mailto = `mailto:${encodeURIComponent(to)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      window.location.href = mailto;
    });
  }

  function initYear() {
    const yearEl = document.getElementById("year");
    if (!yearEl) return;
    yearEl.textContent = String(new Date().getFullYear());
  }

  // Boot
  document.addEventListener("DOMContentLoaded", () => {
    initTheme();
    initYear();
    initMobileMenu();
    initSmoothNavigation();
    initSectionObserver();
    initRevealAnimations();
    initContactForm();

    const toggle = document.getElementById("themeToggle");
    if (toggle) {
      toggle.addEventListener("click", () => {
        const currentlyDark = document.documentElement.classList.contains("dark");
        setTheme(currentlyDark ? "light" : "dark");
      });
    }

    // Set initial active nav based on hash (if user opens a deep link).
    const hash = (window.location.hash || "").replace("#", "");
    if (hash) setActiveNav(hash);
  });
})();

