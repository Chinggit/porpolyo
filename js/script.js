(function () {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const sectionIds = [
    "about",
    "experience",
    "education",
    "skills",
    "projects",
    "contributions",
    "certifications",
    "contact",
  ];

  // --- Page-load intro animation ---
  function runIntro() {
    if (reduceMotion.matches) {
      document.body.classList.add("intro-done");
      return;
    }

    const sidebar = document.querySelector("aside");
    const main = document.querySelector("main");
    const topHeader = document.querySelector(".top");

    if ((!sidebar && !topHeader) || !main) {
      document.body.classList.add("intro-done");
      return;
    }

    // Sidebar elements to stagger (desktop)
    const sidebarChildren = sidebar
      ? [
          sidebar.querySelector(".photo"),
          sidebar.querySelector("h1"),
          sidebar.querySelector(".role"),
          sidebar.querySelector(".tag"),
          sidebar.querySelector("nav.side"),
          sidebar.querySelector(".soc"),
        ].filter(Boolean)
      : [];

    // Mobile header elements to stagger
    const topChildren = topHeader
      ? [
          topHeader.querySelector(".id"),
          topHeader.querySelector("nav"),
          topHeader.querySelector(".tg"),
        ].filter(Boolean)
      : [];

    // Main: first section children to stagger
    const firstSection = main.querySelector("section");
    const mainChildren = firstSection
      ? [
          firstSection.querySelector("h2"),
          firstSection.querySelector(".lead"),
          firstSection.querySelector(".cta"),
          firstSection.querySelector(".mob-soc"),
        ].filter(Boolean)
      : [];

    const allIntroElements = [...sidebarChildren, ...topChildren, ...mainChildren];

    // Apply intro-hidden initially
    allIntroElements.forEach((el) => {
      el.classList.add("intro-hidden");
    });

    // Stagger sidebar (desktop)
    sidebarChildren.forEach((el, i) => {
      el.style.animationDelay = `${0.05 + i * 0.07}s`;
      el.classList.add("intro-reveal");
    });

    // Stagger mobile header
    topChildren.forEach((el, i) => {
      el.style.animationDelay = `${0.05 + i * 0.07}s`;
      el.classList.add("intro-reveal");
    });

    // Stagger main (starts slightly after sidebar/header)
    mainChildren.forEach((el, i) => {
      el.style.animationDelay = `${0.35 + i * 0.07}s`;
      el.classList.add("intro-reveal");
    });

    // Mark interactive as soon as nav/sidebar finishes entrance (~0.55s)
    const navEntranceDuration = 0.55;
    setTimeout(() => {
      document.body.classList.add("intro-done");
    }, navEntranceDuration * 1000);

    // Full cleanup after all staggers finish visually (~1.2s)
    const totalDuration = 0.9 + 0.35 + mainChildren.length * 0.07;
    setTimeout(() => {
      allIntroElements.forEach((el) => {
        el.style.animationDelay = "";
        el.classList.remove("intro-hidden", "intro-reveal");
      });
      initScrollReveal();
    }, totalDuration * 1000);
  }

  function initScrollReveal() {
    if ("IntersectionObserver" in window) {
      const sections = sectionIds.map((id) => document.getElementById(id)).filter(Boolean);

      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) entry.target.classList.add("in");
          });
        },
        { threshold: 0.15 },
      );

      sections.forEach((section) => {
        section.classList.add("reveal");
        observer.observe(section);
      });
    } else {
      const sections = sectionIds.map((id) => document.getElementById(id)).filter(Boolean);
      sections.forEach((section) => {
        section.classList.add("reveal", "in");
      });
    }
  }

  // Run intro on load
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", runIntro);
  } else {
    runIntro();
  }

  // --- Navigation & scroll spy (existing) ---
  const sections = sectionIds.map((id) => document.getElementById(id));
  const navLinks = document.querySelectorAll("nav a");

  let navigating = false;
  let scrollTimer;
  let activeFrame;

  function navigateToSection(id) {
    const section = document.getElementById(id);
    if (!section) return;

    navigating = true;
    clearTimeout(scrollTimer);
    scrollTimer = setTimeout(finishNavigation, 180);

    section.scrollIntoView({
      behavior: reduceMotion.matches ? "auto" : "smooth",
      block: "start",
    });
    history.replaceState(null, "", `#${id}`);
    setActiveNav(id);
  }

  function setActiveNav(id) {
    navLinks.forEach((link) => {
      link.classList.toggle("on", link.getAttribute("href") === `#${id}`);
    });
  }

  function updateActiveNav() {
    const viewportCenter = window.innerHeight / 2;
    let closestSection = null;
    let closestDistance = Infinity;

    sections.forEach((section) => {
      if (!section) return;

      const bounds = section.getBoundingClientRect();
      const distance =
        viewportCenter < bounds.top
          ? bounds.top - viewportCenter
          : viewportCenter > bounds.bottom
            ? viewportCenter - bounds.bottom
            : 0;

      if (distance < closestDistance) {
        closestDistance = distance;
        closestSection = section;
      }
    });

    if (closestSection) setActiveNav(closestSection.id);
  }

  function finishNavigation() {
    navigating = false;
    updateActiveNav();
  }

  function handleScroll() {
    if (navigating) {
      clearTimeout(scrollTimer);
      scrollTimer = setTimeout(finishNavigation, 180);
      return;
    }

    if (!activeFrame) {
      activeFrame = requestAnimationFrame(() => {
        activeFrame = 0;
        updateActiveNav();
      });
    }
  }

  navLinks.forEach((link) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      navigateToSection(link.getAttribute("href").slice(1));
    });
  });

  window.addEventListener("scroll", handleScroll, { passive: true });

  updateActiveNav();
})();

(function () {
  const root = document.documentElement;
  const themeButtons = document.querySelectorAll(".tg");

  function currentTheme() {
    return (
      root.getAttribute("data-theme") ||
      (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light")
    );
  }

  function updateThemeButtons() {
    const theme = currentTheme();
    themeButtons.forEach((button) => button.setAttribute("data-mode", theme));
  }

  try {
    const savedTheme = localStorage.getItem("theme");
    if (savedTheme === "dark" || savedTheme === "light") {
      root.setAttribute("data-theme", savedTheme);
    }
  } catch (error) {
    // The theme still works for the current page when storage is unavailable.
  }

  themeButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const nextTheme = currentTheme() === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", nextTheme);

      try {
        localStorage.setItem("theme", nextTheme);
      } catch (error) {
        // The selected theme remains applied until the page is reloaded.
      }

      updateThemeButtons();
    });
  });

  updateThemeButtons();
})();
