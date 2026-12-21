/* =========================================================
   GrowthMint — interactions
   ========================================================= */

const SITE = {
  // WhatsApp click-to-chat short link; each button appends &text=<its message>.
  whatsappUrl:
    "https://api.whatsapp.com/message/EQQGGSGTJUFJO1?autoload=1&app_absent=0",
  defaultMessage: "مرحباً GrowthMint، أرغب بالاستفسار عن خدماتكم."
};

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- WhatsApp links: one place to edit the link ---------- */
document.querySelectorAll("[data-wa]").forEach((link) => {
  const message = link.getAttribute("data-wa") || SITE.defaultMessage;
  link.setAttribute(
    "href",
    `${SITE.whatsappUrl}&text=${encodeURIComponent(message)}`
  );
  link.setAttribute("target", "_blank");
  link.setAttribute("rel", "noopener");
});

/* ---------- Sticky header + mobile menu ---------- */
const header = document.getElementById("siteHeader");
const navToggle = document.getElementById("navToggle");
const mainNav = document.getElementById("mainNav");
const navScrim = document.getElementById("navScrim");

const setMenu = (open) => {
  document.body.classList.toggle("menu-open", open);
  navToggle?.setAttribute("aria-expanded", String(open));
  navToggle?.setAttribute("aria-label", open ? "إغلاق القائمة" : "فتح القائمة");
};

navToggle?.addEventListener("click", () => {
  setMenu(!document.body.classList.contains("menu-open"));
});

navScrim?.addEventListener("click", () => setMenu(false));

mainNav?.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => setMenu(false));
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && document.body.classList.contains("menu-open")) {
    setMenu(false);
    navToggle?.focus();
  }
});

window.matchMedia("(min-width: 961px)").addEventListener("change", (event) => {
  if (event.matches) setMenu(false);
});

const onHeaderScroll = () => {
  header?.classList.toggle("is-scrolled", window.scrollY > 8);
};
onHeaderScroll();
window.addEventListener("scroll", onHeaderScroll, { passive: true });

/* ---------- Active nav link ---------- */
const navLinks = [...document.querySelectorAll('.main-nav a[href^="#"]')];
const navSections = navLinks
  .map((link) => document.querySelector(link.getAttribute("href")))
  .filter(Boolean);

let navFrame = null;
const updateActiveLink = () => {
  navFrame = null;
  if (!header || navSections.length === 0) return;

  const marker = window.scrollY + header.offsetHeight + 130;
  let current = navSections[0];

  navSections.forEach((section) => {
    if (section.offsetTop <= marker) current = section;
  });

  if (window.innerHeight + window.scrollY >= document.body.offsetHeight - 4) {
    current = navSections[navSections.length - 1];
  }

  navLinks.forEach((link) => {
    link.classList.toggle(
      "is-active",
      link.getAttribute("href") === `#${current.id}`
    );
  });
};

const requestActiveUpdate = () => {
  if (navFrame) return;
  navFrame = requestAnimationFrame(updateActiveLink);
};

updateActiveLink();
window.addEventListener("scroll", requestActiveUpdate, { passive: true });
window.addEventListener("resize", requestActiveUpdate);

/* ---------- Carousels ---------- */
document.querySelectorAll("[data-carousel]").forEach((carousel) => {
  const track = carousel.querySelector(".carousel-track");
  if (!track) return;

  const prevBtn = carousel.querySelector('[data-dir="prev"]');
  const nextBtn = carousel.querySelector('[data-dir="next"]');

  // Detect the scroll direction model (negative values in RTL for modern browsers).
  const prevBehavior = track.style.scrollBehavior;
  const prevSnap = track.style.scrollSnapType;
  track.style.scrollBehavior = "auto";
  track.style.scrollSnapType = "none";
  track.scrollLeft = -1;
  const directionSign = track.scrollLeft < 0 ? -1 : 1;
  track.scrollLeft = 0;
  track.style.scrollSnapType = prevSnap;
  track.style.scrollBehavior = prevBehavior;

  const getStep = () => {
    const firstCard = track.firstElementChild;
    const gap = parseFloat(getComputedStyle(track).columnGap) || 18;
    const width = firstCard ? firstCard.getBoundingClientRect().width : track.clientWidth * 0.8;
    return width + gap;
  };

  const scrollByDirection = (direction) => {
    const offset = getStep() * (direction === "next" ? directionSign : -directionSign);
    track.scrollBy({ left: offset, behavior: reduceMotion ? "auto" : "smooth" });
  };

  prevBtn?.addEventListener("click", () => scrollByDirection("prev"));
  nextBtn?.addEventListener("click", () => scrollByDirection("next"));

  const updateButtons = () => {
    const max = track.scrollWidth - track.clientWidth;
    const isStatic = max <= 24;
    carousel.classList.toggle("is-static", isStatic);
    const position = Math.abs(track.scrollLeft);
    if (prevBtn) prevBtn.disabled = isStatic || position < 4;
    if (nextBtn) nextBtn.disabled = isStatic || position > max - 4;
  };

  let scrollFrame = null;
  track.addEventListener(
    "scroll",
    () => {
      if (scrollFrame) return;
      scrollFrame = requestAnimationFrame(() => {
        scrollFrame = null;
        updateButtons();
      });
    },
    { passive: true }
  );

  window.addEventListener("resize", updateButtons);
  window.addEventListener("load", updateButtons);
  if ("ResizeObserver" in window) {
    new ResizeObserver(updateButtons).observe(track);
  }
  updateButtons();

  // Keyboard navigation when the track is focused.
  track.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      scrollByDirection("next");
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      scrollByDirection("prev");
    }
  });
});

/* ---------- FAQ accordion ---------- */
const faqButtons = [...document.querySelectorAll(".faq-question")];

faqButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const wasOpen = button.getAttribute("aria-expanded") === "true";
    const item = button.closest(".faq-item");

    faqButtons.forEach((other) => {
      const panel = document.getElementById(other.getAttribute("aria-controls"));
      other.setAttribute("aria-expanded", "false");
      other.closest(".faq-item")?.classList.remove("is-open");
      if (panel) panel.hidden = true;
    });

    if (!wasOpen) {
      const panel = document.getElementById(button.getAttribute("aria-controls"));
      button.setAttribute("aria-expanded", "true");
      item?.classList.add("is-open");
      if (panel) panel.hidden = false;
    }
  });
});

/* ---------- Service details dialogs ---------- */
const serviceDialogs = [...document.querySelectorAll("dialog.service-dialog")];

const syncDialogScroll = () => {
  document.body.classList.toggle("dialog-open", serviceDialogs.some((dialog) => dialog.open));
};

const closeDialog = (dialog) => {
  if (typeof dialog.close === "function") dialog.close();
  else {
    dialog.removeAttribute("open");
    syncDialogScroll();
  }
};

document.querySelectorAll("[data-dialog-open]").forEach((trigger) => {
  trigger.addEventListener("click", () => {
    const dialog = document.getElementById(trigger.dataset.dialogOpen);
    if (!dialog) return;
    if (typeof dialog.showModal === "function") dialog.showModal();
    else dialog.setAttribute("open", "");
    syncDialogScroll();
  });
});

serviceDialogs.forEach((dialog) => {
  dialog.querySelectorAll("[data-dialog-close]").forEach((button) => {
    button.addEventListener("click", () => closeDialog(dialog));
  });

  // A click on the backdrop (outside the dialog box itself) closes it.
  dialog.addEventListener("click", (event) => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    const inside =
      event.clientX >= rect.left &&
      event.clientX <= rect.right &&
      event.clientY >= rect.top &&
      event.clientY <= rect.bottom;
    if (!inside) closeDialog(dialog);
  });

  dialog.addEventListener("close", syncDialogScroll);
});

/* ---------- Reveal on scroll ---------- */
const revealItems = [...document.querySelectorAll(".reveal")];

if (reduceMotion || !("IntersectionObserver" in window)) {
  revealItems.forEach((item) => item.classList.add("is-visible"));
} else {
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
  );

  revealItems.forEach((item) => revealObserver.observe(item));
}

/* ---------- Number count-up ---------- */
const counters = [...document.querySelectorAll("[data-count]")];

const animateCounter = (el) => {
  if (el.dataset.counted === "1") return;
  el.dataset.counted = "1";
  const target = Number(el.dataset.count);
  if (!Number.isFinite(target)) return;

  if (reduceMotion) {
    el.textContent = String(target);
    return;
  }

  const duration = 1400;
  let startTime = null;

  const tick = (now) => {
    if (startTime === null) startTime = now;
    const progress = Math.min(1, (now - startTime) / duration);
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = String(Math.round(target * eased));
    if (progress < 1) requestAnimationFrame(tick);
  };

  requestAnimationFrame(tick);
};

if (reduceMotion || !("IntersectionObserver" in window)) {
  counters.forEach((el) => {
    el.textContent = el.dataset.count;
  });
} else {
  const counterObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        animateCounter(entry.target);
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.6 }
  );

  counters.forEach((el) => counterObserver.observe(el));
}

/* ---------- Current year ---------- */
const yearEl = document.getElementById("year");
if (yearEl) yearEl.textContent = String(new Date().getFullYear());
