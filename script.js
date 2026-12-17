// FXM Digital Services — accessible navigation and lightweight interactions
const yearElement = document.getElementById("year");
if (yearElement) yearElement.textContent = new Date().getFullYear();

// Mobile navigation
const menuToggle = document.getElementById("menu-toggle");
const mainNav = document.getElementById("main-nav");

if (menuToggle && mainNav) {
  menuToggle.addEventListener("click", () => {
    const isOpen = mainNav.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.setAttribute("aria-label", isOpen ? "Close navigation menu" : "Open navigation menu");
  });

  mainNav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      mainNav.classList.remove("open");
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.setAttribute("aria-label", "Open navigation menu");
    });
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && mainNav.classList.contains("open")) {
      mainNav.classList.remove("open");
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.focus();
    }
  });
}

// Reveal sections as they enter the viewport. Keep content visible if the API is unavailable.
const revealItems = document.querySelectorAll(
  ".about, .service-card, .project-card, .process-step, .values-list article"
);

if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  revealItems.forEach((item) => {
    item.classList.add("reveal");
    revealObserver.observe(item);
  });
}

// WhatsApp enquiry link. Confirm this remains the official FXM business number before launch.
const whatsappButton = document.getElementById("whatsapp-link");
const whatsappNumber = "2347065500711";
const enquiryMessage = encodeURIComponent(
  "Hello FXM Digital Services, I found your website and would like to discuss a project."
);

if (whatsappButton) {
  whatsappButton.href = `https://wa.me/${whatsappNumber}?text=${enquiryMessage}`;
}

// Hide the loading screen after the page has loaded, with a fallback for slow resources.
const loader = document.getElementById("page-loader");
const hideLoader = () => {
  if (!loader) return;
  loader.classList.add("loader-hidden");
  window.setTimeout(() => loader.remove(), 650);
};
window.addEventListener("load", hideLoader, { once: true });
window.setTimeout(hideLoader, 3500);
