/* ════════════════════════════════════════════════
   AN HEADSPA & WELLNESS — interactions
   ════════════════════════════════════════════════ */
(function () {
  "use strict";
  document.body.classList.add("is-loading");

  /* ── Loader: photo slideshow ──────────────────── */
  const loader   = document.getElementById("loader");

  function runLoader() {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) { closeLoader(); return; }

    const slides   = Array.from(loader.querySelectorAll(".loader__slide"));
    const countEl  = document.getElementById("loaderCount");
    const total    = slides.length;
    let current    = 0;

    function showSlide(i) {
      slides.forEach((s, idx) => s.classList.toggle("is-active", idx === i));
      if (countEl) countEl.textContent = Math.round((i + 1) / total * 100);
    }

    showSlide(0);

    const iv = setInterval(() => {
      current++;
      if (current >= total) {
        clearInterval(iv);
        if (countEl) countEl.textContent = "100";
        setTimeout(closeLoader, 400);
        return;
      }
      showSlide(current);
    }, 400);
  }

  function closeLoader() {
    loader && loader.classList.add("is-done");
    document.body.classList.remove("is-loading");
    revealStart();
    setTimeout(() => loader && loader.remove(), 1200);
  }

  window.addEventListener("load", runLoader);
  // fail-safe in case load fires late
  setTimeout(() => { if (document.body.classList.contains("is-loading")) runLoader(); }, 3200);

  /* ── Scroll reveal ────────────────────────────── */
  const revealEls = Array.from(document.querySelectorAll("[data-reveal]"));
  let io;
  if ("IntersectionObserver" in window) {
    io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("is-in");
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });
  }

  function revealStart() {
    revealEls.forEach((el) => {
      // hero elements are above the fold — reveal immediately
      if (el.closest(".hero")) { el.classList.add("is-in"); return; }
      if (io) io.observe(el); else el.classList.add("is-in");
    });
  }

  /* ── Sticky nav ───────────────────────────────── */
  const nav = document.getElementById("nav");
  const onScroll = () => {
    if (window.scrollY > window.innerHeight * 0.6) nav.classList.add("is-stuck");
    else nav.classList.remove("is-stuck");
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ── Accordions ───────────────────────────────── */
  document.querySelectorAll("[data-accordion]").forEach((acc) => {
    const items = Array.from(acc.querySelectorAll(".acc__item"));

    items.forEach((item) => {
      const toggle = item.querySelector(".acc__toggle");
      toggle.addEventListener("click", () => {
        const open = item.classList.contains("is-open");
        // single-open accordion: close siblings
        items.forEach((i) => {
          i.classList.remove("is-open");
          i.querySelector(".acc__toggle").setAttribute("aria-expanded", "false");
        });
        if (!open) {
          item.classList.add("is-open");
          toggle.setAttribute("aria-expanded", "true");
        }
        syncExpandBtn(acc);
      });
    });

    // expand-all toggle in the section head
    const section = acc.closest(".menu");
    const expandBtn = section && section.querySelector("[data-expand-all]");
    if (expandBtn) {
      expandBtn.addEventListener("click", () => {
        const allOpen = items.every((i) => i.classList.contains("is-open"));
        items.forEach((i) => {
          i.classList.toggle("is-open", !allOpen);
          i.querySelector(".acc__toggle").setAttribute("aria-expanded", String(!allOpen));
        });
        syncExpandBtn(acc);
      });
    }
  });

  function syncExpandBtn(acc) {
    const section = acc.closest(".menu");
    const btn = section && section.querySelector("[data-expand-all]");
    if (!btn) return;
    const items = Array.from(acc.querySelectorAll(".acc__item"));
    const allOpen = items.every((i) => i.classList.contains("is-open"));
    btn.classList.toggle("is-all", allOpen);
    btn.querySelector("span").textContent = allOpen ? "Collapse all" : "Expand all";
  }
})();
