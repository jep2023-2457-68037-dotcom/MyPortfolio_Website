/* =========================================================
   script.js: portfolio behavior
   ========================================================= */

const header   = document.getElementById("siteHeader");
const navToggle = document.getElementById("navToggle");
const navMenu  = document.getElementById("navMenu");
const navLinks = document.querySelectorAll(".nav__link");
const sections = document.querySelectorAll("main section[id]");

/* ---------- 1. Mobile menu toggle ---------- */
function setMenu(open) {
  navMenu.classList.toggle("open", open);
  navToggle.classList.toggle("open", open);
  navToggle.setAttribute("aria-expanded", String(open));
}

navToggle.addEventListener("click", () => {
  setMenu(!navMenu.classList.contains("open"));
});

// Close the menu after tapping a link, or when pressing Escape
navMenu.addEventListener("click", (e) => {
  if (e.target.closest("a")) setMenu(false);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") setMenu(false);
});

/* ---------- 2. Sticky header style after scrolling ---------- */
function onScroll() {
  header.classList.toggle("scrolled", window.scrollY > 20);
}
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

/* ---------- 3. Highlight the nav link of the section on screen ---------- */
const sectionObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      navLinks.forEach((link) => {
        link.classList.toggle("active", link.getAttribute("href") === "#" + entry.target.id);
      });
    });
  },
  // A section counts as "current" when it crosses the middle of the screen
  { rootMargin: "-45% 0px -50% 0px" }
);
sections.forEach((section) => sectionObserver.observe(section));

/* ---------- 4. Reveal animations ---------- */
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        revealObserver.unobserve(entry.target); // animate only once
      }
    });
  },
  { threshold: 0.15 }
);
document.querySelectorAll(".reveal").forEach((el) => revealObserver.observe(el));
/* ---------- 5. Project filter buttons ---------- */
const filterButtons = document.querySelectorAll(".filter-btn");
const projectCards  = document.querySelectorAll(".project-card");

filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    const filter = btn.dataset.filter;
    filterButtons.forEach((b) => b.classList.toggle("active", b === btn));
    projectCards.forEach((card) => {
      // Show the card if "All" is chosen or its category matches
      card.hidden = !(filter === "all" || card.dataset.category === filter);
    });
  });
});

/* ---------- 6. Project details pop-up ---------- */
const modal         = document.getElementById("projectModal");
const modalImg      = document.getElementById("modalImg");
const modalCategory = document.getElementById("modalCategory");
const modalTitle    = document.getElementById("modalTitle");
const modalDesc     = document.getElementById("modalDesc");
const modalTools    = document.getElementById("modalTools");
const modalVideo    = document.getElementById("modalVideo");
const modalEmbed    = document.getElementById("modalEmbed");

function openProject(card) {
  const img       = card.querySelector(".project-card__media img");     // may not exist
  const cardVideo = card.querySelector(".project-card__media video");   // may not exist
  modalCategory.textContent = card.querySelector(".project-card__category").textContent;
  modalTitle.textContent    = card.querySelector(".project-card__title").textContent;
  // Use the longer data-details text if present, otherwise the short description
  modalDesc.textContent     = card.dataset.details || card.querySelector(".project-card__desc").textContent;
  modalTools.innerHTML      = card.querySelector(".project-card__tools").innerHTML;

  // Video source: data-video if given, otherwise the card's own <video>. data-embed = YouTube/Vimeo.
  const videoSrc = card.dataset.video || (cardVideo ? cardVideo.getAttribute("src") : "");
  const embedSrc = card.dataset.embed;

  // Picture (only used when the card has an image and no video)
  if (img) { modalImg.src = img.getAttribute("src"); modalImg.alt = img.alt; }
  modalImg.hidden   = Boolean(videoSrc || embedSrc) || !img;
  modalVideo.hidden = !videoSrc;
  modalEmbed.hidden = !embedSrc;

  if (videoSrc) {
    const poster = img ? img.getAttribute("src") : (cardVideo ? cardVideo.getAttribute("poster") : "");
    if (poster) modalVideo.poster = poster; else modalVideo.removeAttribute("poster");
    modalVideo.src = videoSrc;
  } else {
    modalVideo.removeAttribute("src");
  }
  modalEmbed.src = embedSrc || "";

  modal.showModal();
  if (videoSrc) modalVideo.play().catch(() => {});   // start playing right away
}

// Stop the video whenever the pop-up closes (button, Esc, or click outside)
modal.addEventListener("close", () => {
  modalVideo.pause();
  modalVideo.removeAttribute("src");
  modalVideo.load();
  modalEmbed.src = "";
});

// Clicking anywhere on a card opens it. This also covers cards you add later.
document.getElementById("projectsGrid").addEventListener("click", (e) => {
  const card = e.target.closest(".project-card");
  if (card) openProject(card);
});

document.getElementById("modalClose").addEventListener("click", () => modal.close());

// Clicking the dark area outside the pop-up closes it (Esc works automatically)
modal.addEventListener("click", (e) => {
  if (e.target === modal) modal.close();
});