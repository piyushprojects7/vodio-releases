/**
 * Vodio Official Website Controller
 * Single Primary Motion Stack: GSAP 3 + ScrollTrigger
 * Auto-fetches latest Vodio-Setup.exe directly from vodio-releases
 */

(function () {
  const RELEASE_REPO = "piyushprojects7/vodio-releases";
  const FALLBACK_URL = `https://github.com/${RELEASE_REPO}/releases/latest`;
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // 1. Mobile Navigation Toggle
  const menuBtn = document.getElementById("navMenuBtn");
  const navLinks = document.getElementById("navLinks");
  if (menuBtn && navLinks) {
    menuBtn.addEventListener("click", () => {
      const isOpen = navLinks.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", String(isOpen));
    });
  }

  // 2. Auto-fetch latest Vodio-Setup.exe download link & version
  async function hydrateLatestRelease() {
    try {
      const res = await fetch(`https://api.github.com/repos/${RELEASE_REPO}/releases/latest`, {
        headers: { Accept: "application/vnd.github+json" },
      });
      if (!res.ok) return;
      const data = await res.json();
      const tag = data.tag_name || "";
      const setupAsset = (data.assets || []).find(
        (a) => a.name && a.name.toLowerCase() === "vodio-setup.exe"
      );

      if (setupAsset && setupAsset.browser_download_url) {
        document.querySelectorAll("[data-download-setup]").forEach((el) => {
          el.href = setupAsset.browser_download_url;
        });
        const mb = (setupAsset.size / (1024 * 1024)).toFixed(1);
        document.querySelectorAll("[data-setup-size]").forEach((el) => {
          el.textContent = `${mb} MB`;
        });
      }
      if (tag) {
        document.querySelectorAll("[data-latest-version]").forEach((el) => {
          el.textContent = tag;
        });
      }
    } catch (_) {
      document.querySelectorAll("[data-download-setup]").forEach((el) => {
        if (!el.getAttribute("href")) el.href = FALLBACK_URL;
      });
    }
  }
  hydrateLatestRelease();

  // Track Vodio-Setup.exe download button clicks in GA4
  document.querySelectorAll("[data-download-setup]").forEach((el) => {
    el.addEventListener("click", () => {
      if (typeof window.gtag === "function") {
        window.gtag("event", "file_download_click", {
          file_name: "Vodio-Setup.exe",
          link_url: el.href || FALLBACK_URL,
        });
      }
    });
  });

  // 3. Interactive Desktop Window Mockup (Format Switcher + Telemetry)
  const formatPresets = {
    mp4: {
      url: "https://youtube.com/watch?v=4k-showcase",
      badge: "YOUTUBE",
      title: "Cinematic 4K HDR Showcase • Master",
      meta: "3840×2160 • 60 fps • Auto-merge AAC",
      dur: "12:48",
      label: "4K MP4 • Merging Video + Audio (FFmpeg)",
      pct: 84,
      speed: "12.4 MB/s",
      eta: "00:06",
      engine: "FFmpeg OK",
    },
    mp3: {
      url: "https://youtube.com/watch?v=studio-session",
      badge: "MP3 320",
      title: "Midnight Lo-Fi Session (Studio Audio)",
      meta: "320 kbps Stereo • ID3 Cover Art",
      dur: "03:54",
      label: "MP3 320 kbps • Embedding Album Art",
      pct: 92,
      speed: "9.8 MB/s",
      eta: "00:02",
      engine: "ID3 Tagged",
    },
    reel: {
      url: "https://instagram.com/reel/Cx9VodioDemo/",
      badge: "INSTAGRAM",
      title: "Travel Reel • Original 1080p Vertical",
      meta: "1080×1920 • Direct CDN Stream",
      dur: "00:38",
      label: "1080p Reel • Direct Stream Capture",
      pct: 68,
      speed: "8.2 MB/s",
      eta: "00:04",
      engine: "Local Only",
    },
  };

  const mockButtons = document.querySelectorAll("[data-mock-fmt]");
  const mockUrl = document.getElementById("mockUrl");
  const mockBadge = document.getElementById("mockBadge");
  const mockTitle = document.getElementById("mockTitle");
  const mockMeta = document.getElementById("mockMeta");
  const mockDur = document.getElementById("mockDur");
  const mockLabel = document.getElementById("mockLabel");
  const mockPct = document.getElementById("mockPct");
  const mockFill = document.getElementById("mockFill");
  const mockSpeed = document.getElementById("mockSpeed");
  const mockEta = document.getElementById("mockEta");
  const mockEngine = document.getElementById("mockEngine");

  mockButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const cfg = formatPresets[btn.dataset.mockFmt];
      if (!cfg) return;
      mockButtons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      if (mockUrl) mockUrl.textContent = cfg.url;
      if (mockBadge) mockBadge.textContent = cfg.badge;
      if (mockTitle) mockTitle.textContent = cfg.title;
      if (mockMeta) mockMeta.textContent = cfg.meta;
      if (mockDur) mockDur.textContent = cfg.dur;
      if (mockLabel) mockLabel.textContent = cfg.label;
      if (mockPct) mockPct.textContent = `${cfg.pct}%`;
      if (mockFill) mockFill.style.width = `${cfg.pct}%`;
      if (mockSpeed) mockSpeed.textContent = cfg.speed;
      if (mockEta) mockEta.textContent = cfg.eta;
      if (mockEngine) mockEngine.textContent = cfg.engine;
    });
  });

  // Subtle 3D perspective tilt on hero mockup (PC pointer only)
  const mockup = document.getElementById("heroMockup");
  if (mockup && !prefersReducedMotion && window.matchMedia("(pointer: fine)").matches) {
    mockup.addEventListener("mousemove", (e) => {
      const r = mockup.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      mockup.style.transform = `rotateY(${px * 7}deg) rotateX(${-py * 6}deg)`;
    });
    mockup.addEventListener("mouseleave", () => {
      mockup.style.transform = "rotateY(0deg) rotateX(0deg)";
    });
  }

  // Bento mouse spotlight highlight
  document.querySelectorAll(".bento-card").forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${e.clientX - rect.left}px`);
      card.style.setProperty("--my", `${e.clientY - rect.top}px`);
    });
  });

  // 4. Accessible FAQ Accordion
  document.querySelectorAll(".faq-trigger").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const item = trigger.closest(".faq-item");
      const answer = item.querySelector(".faq-answer");
      const isOpen = item.classList.toggle("open");
      trigger.setAttribute("aria-expanded", String(isOpen));
      answer.style.maxHeight = isOpen ? `${answer.scrollHeight}px` : "0px";
    });
  });

  // 5. GSAP 3 + ScrollTrigger Animations
  if (!prefersReducedMotion && window.gsap) {
    gsap.registerPlugin(ScrollTrigger);

    // Above-the-fold hero entrance (single headline reveal + focal mockup)
    const heroReveal = document.querySelectorAll(".hero-reveal");
    if (heroReveal.length) {
      gsap.from(heroReveal, {
        y: 26,
        opacity: 0,
        duration: 0.75,
        stagger: 0.09,
        ease: "power3.out",
        clearProps: "transform",
      });
    }

    if (mockup) {
      gsap.from(mockup, {
        y: 34,
        scale: 0.96,
        opacity: 0,
        duration: 0.85,
        delay: 0.16,
        ease: "power3.out",
        clearProps: "transform",
      });
    }

    // Gentle ambient float on orbiting hero chips
    if (document.getElementById("floatChipTop")) {
      gsap.to("#floatChipTop", {
        y: -7,
        duration: 2.8,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });
    }
    if (document.getElementById("floatChipBottom")) {
      gsap.to("#floatChipBottom", {
        y: 7,
        duration: 3.1,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });
    }

    // Scroll-triggered card & section reveals
    gsap.utils.toArray(".reveal-card").forEach((el, idx) => {
      gsap.from(el, {
        y: 28,
        opacity: 0,
        duration: 0.65,
        delay: (idx % 3) * 0.06,
        ease: "power2.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: el,
          start: "top 95%",
          once: true,
        },
      });
    });
  }
})();
