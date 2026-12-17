/* ==========================================================================
   Hisamhub — Interactive Behavior
   ========================================================================== */

(() => {
  // 1. Mobile Navigation Drawer
  const menuToggle = document.querySelector(".menu-toggle");
  const drawer = document.getElementById("mobile-drawer");
  const drawerClose = document.querySelector(".mobile-drawer__close");

  function setDrawerOpen(isOpen) {
    if (!drawer || !menuToggle) return;
    drawer.classList.toggle("is-open", isOpen);
    drawer.setAttribute("aria-hidden", String(!isOpen));
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    document.body.style.overflow = isOpen ? "hidden" : "";
  }

  menuToggle?.addEventListener("click", () => setDrawerOpen(true));
  drawerClose?.addEventListener("click", () => setDrawerOpen(false));

  drawer?.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => setDrawerOpen(false));
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && drawer?.classList.contains("is-open")) {
      setDrawerOpen(false);
    }
  });

  // 2. Hero Scroll-Driven Zoom & Altitude Telemetry
  const heroTrack = document.querySelector(".hero-track");
  const heroPhoto = document.querySelector(".hero-photo");
  const altitudeReadout = document.getElementById("hero-altitude-readout");
  const progressBar = document.getElementById("hero-progress-bar");

  function updateHeroOnScroll() {
    if (!heroTrack || !heroPhoto) return;
    const rect = heroTrack.getBoundingClientRect();
    const scrollable = Math.max(1, heroTrack.offsetHeight - window.innerHeight);
    const rawProgress = Math.min(1, Math.max(0, -rect.top / scrollable));

    // Scale zooms out from 1.38 down to 1.0
    const scale = 1.38 - rawProgress * 0.38;
    const yOffset = -53 - rawProgress * 4;
    heroPhoto.style.setProperty("--hero-scale", scale.toFixed(4));
    heroPhoto.style.setProperty("--hero-y", `${yOffset.toFixed(2)}%`);

    // Interpolate altitude 0012 M -> 2400 M
    const meters = Math.round(12 + rawProgress * (2400 - 12));
    if (altitudeReadout) {
      altitudeReadout.textContent = `${String(meters).padStart(4, "0")} M`;
    }

    if (progressBar) {
      progressBar.style.width = `${(rawProgress * 100).toFixed(1)}%`;
    }

    heroTrack.classList.toggle("is-zoomed", rawProgress >= 0.42);
  }

  window.addEventListener("scroll", updateHeroOnScroll, { passive: true });
  window.addEventListener("resize", updateHeroOnScroll, { passive: true });
  updateHeroOnScroll();

  // 3. Thesis Inline Pill Reveal
  const pills = document.querySelectorAll("[data-pill]");
  if ("IntersectionObserver" in window && pills.length) {
    const pillObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            pillObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.3 }
    );
    pills.forEach((pill) => pillObserver.observe(pill));
  } else {
    pills.forEach((pill) => pill.classList.add("is-in"));
  }

  // 4. Outcomes Count-Up Animation
  const outcomesGrid = document.getElementById("outcomes-grid");
  const countEls = document.querySelectorAll("[data-count]");

  function animateCounters() {
    countEls.forEach((el) => {
      const target = parseFloat(el.dataset.count || "0");
      const decimals = parseInt(el.dataset.decimals || "0", 10);
      const duration = 900;
      const start = performance.now();

      function tick(now) {
        const t = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        el.textContent = (target * eased).toFixed(decimals);
        if (t < 1) {
          requestAnimationFrame(tick);
        } else {
          el.textContent = target.toFixed(decimals);
        }
      }

      requestAnimationFrame(tick);
    });
  }

  if ("IntersectionObserver" in window && outcomesGrid) {
    const counterObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCounters();
            counterObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.25 }
    );
    counterObserver.observe(outcomesGrid);
  }

  // 5. Approach Survey Reticle Cursor
  const approachCards = document.getElementById("approach-cards");
  const reticle = document.getElementById("survey-reticle");
  const coordsEl = document.getElementById("survey-coords");

  if (approachCards && reticle && coordsEl) {
    const siteNav = document.querySelector(".site-nav");
    approachCards.addEventListener("mouseleave", () => {
      reticle.classList.remove("is-visible");
      reticle.setAttribute("data-lock", "0");
    });

    approachCards.addEventListener("mousemove", (event) => {
      const navBottom = siteNav ? siteNav.getBoundingClientRect().bottom : 80;
      reticle.style.transform = `translate3d(${event.clientX}px, ${event.clientY}px, 0)`;
      reticle.classList.toggle("is-visible", event.clientY >= navBottom);

      const rect = approachCards.getBoundingClientRect();
      const nx = (event.clientX - rect.left) / Math.max(1, rect.width);
      const ny = (event.clientY - rect.top) / Math.max(1, rect.height);
      const lat = (40.76 - ny * 0.65).toFixed(4);
      const lon = (113.89 - nx * 0.72).toFixed(4);
      coordsEl.textContent = `${lat}° N  ${lon}° W`;

      const overCard = Boolean(event.target.closest(".approach-card"));
      reticle.setAttribute("data-lock", overCard ? "1" : "0");
    });
  }

  // 6. Newsletter Form Confirmation
  const newsletterForm = document.getElementById("newsletter-form");
  const newsletterEmail = document.getElementById("newsletter-email");
  const newsletterStatus = document.getElementById("newsletter-status");

  newsletterForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    const email = newsletterEmail?.value.trim();
    if (!email) return;

    if (newsletterStatus) {
      newsletterStatus.textContent = `Subscribed ${email} to monthly Field Notes.`;
    }
    newsletterForm.reset();
  });
})();
