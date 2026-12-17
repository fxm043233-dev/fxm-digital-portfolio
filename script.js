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

// Subtle pointer-responsive 3D tilt for the hero illustration (desktop only).
const heroVisual = document.querySelector(".hero-visual");
const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
const finePointer = window.matchMedia("(pointer: fine)");

if (heroVisual && !motionPreference.matches && finePointer.matches) {
  heroVisual.style.transition = "transform 180ms ease-out";
  heroVisual.addEventListener("pointermove", (event) => {
    const bounds = heroVisual.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;
    heroVisual.style.transform = `rotateX(${(-y * 5).toFixed(2)}deg) rotateY(${(x * 6).toFixed(2)}deg)`;
  });
  heroVisual.addEventListener("pointerleave", () => {
    heroVisual.style.transform = "rotateX(0deg) rotateY(0deg)";
  });
}

// Animate factual FXM capability figures once they enter the viewport.
const impactNumbers = document.querySelectorAll(".impact-number[data-count]");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const animateImpactNumber = (element) => {
  const target = Number(element.dataset.count);
  if (!Number.isFinite(target)) return;
  if (reduceMotion || !("IntersectionObserver" in window)) {
    element.textContent = String(target);
    return;
  }
  const duration = 900;
  const start = performance.now();
  const tick = (now) => {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    element.textContent = String(Math.round(target * eased));
    if (progress < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
};

if (impactNumbers.length && "IntersectionObserver" in window && !reduceMotion) {
  const impactObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        animateImpactNumber(entry.target);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });
  impactNumbers.forEach((number) => impactObserver.observe(number));
} else {
  impactNumbers.forEach(animateImpactNumber);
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


// Turn the project enquiry into a WhatsApp message for the visitor to review.
const enquiryForm = document.getElementById("enquiry-form");
const formStatus = document.getElementById("form-status");

if (enquiryForm) {
  enquiryForm.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!enquiryForm.reportValidity()) return;

    const formData = new FormData(enquiryForm);
    const fields = [
      ["Name", formData.get("name")],
      ["Business / organisation", formData.get("business") || "Not provided"],
      ["Email", formData.get("email")],
      ["Country", formData.get("country")],
      ["Service", formData.get("service")],
      ["Estimated budget", formData.get("budget") || "Not sure yet"],
      ["Project details", formData.get("details")]
    ];
    const message = [
      "Hello FXM Digital Services, I would like to make a project enquiry.",
      "",
      ...fields.map(([label, value]) => label + ": " + String(value).trim())
    ].join("\\n");
    const whatsappUrl = "https://wa.me/2347065500711?text=" + encodeURIComponent(message);

    if (formStatus) {
      formStatus.textContent = "Your enquiry is ready. WhatsApp will open so you can review and send it.";
    }
    window.open(whatsappUrl, "_blank", "noopener,noreferrer");
  });
}
