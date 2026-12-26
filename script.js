const menuToggle = document.querySelector(".menu-toggle");
const siteNav = document.getElementById("site-nav");
if (menuToggle && siteNav) {
  const setMenu = (open) => {
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    siteNav.dataset.open = String(open);
  };
  menuToggle.addEventListener("click", () => setMenu(menuToggle.getAttribute("aria-expanded") !== "true"));
  siteNav.addEventListener("click", (event) => { if (event.target.closest("a")) setMenu(false); });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") { setMenu(false); menuToggle.focus(); }
  });
  window.matchMedia("(min-width: 900px)").addEventListener("change", () => setMenu(false));
}

document.querySelectorAll("[data-option-group]").forEach((group) => {
  const card = group.closest(".card");
  const price = card?.querySelector(".price [data-price]");
  const size = card?.querySelector(".price [data-size]");
  const options = group.querySelectorAll(".opt");
  options.forEach((button) => {
    button.addEventListener("click", () => {
      options.forEach((other) => other.setAttribute("aria-pressed", String(other === button)));
      if (price) price.textContent = button.dataset.price;
      if (size) size.textContent = button.dataset.size;
    });
  });
});

const springTargets = document.querySelectorAll("main > section, .wrap > section, .wrap > .panel, .foot");
const calmMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
if (springTargets.length > 0 && !calmMotion.matches) {
  const root = document.documentElement;
  springTargets.forEach((element, index) => {
    element.setAttribute("data-spring", "");
    element.style.setProperty("--spring-depth", String(0.7 + (index % 3) * 0.35));
  });
  let lastY = window.scrollY;
  let settleTimer = 0;
  const hasScrollEnd = "onscrollend" in window;
  const settle = () => root.style.setProperty("--scroll-lag", "0px");
  window.addEventListener("scroll", () => {
    const y = window.scrollY;
    const lag = Math.max(-70, Math.min(70, (y - lastY) * 1.5));
    lastY = y;
    root.style.setProperty("--scroll-lag", `${lag.toFixed(1)}px`);
    if (!hasScrollEnd) {
      clearTimeout(settleTimer);
      settleTimer = setTimeout(settle, 120);
    }
  }, { passive: true });
  if (hasScrollEnd) window.addEventListener("scrollend", settle);
}

const contactForm = document.querySelector("[data-form]");
if (contactForm) {
  const status = contactForm.querySelector('[role="status"]');
  contactForm.addEventListener("submit", (event) => {
    event.preventDefault();
    let firstInvalid = null;
    contactForm.querySelectorAll("input[required], textarea[required]").forEach((field) => {
      field.value = field.value.trim();
      const error = document.getElementById(`${field.id}-error`);
      const valid = field.checkValidity();
      field.setAttribute("aria-invalid", String(!valid));
      if (error) {
        error.hidden = valid;
        error.textContent = valid ? "" : (field.name === "email" ? "Enter an email like name@example.com." : "Fill in this field.");
      }
      if (!valid && !firstInvalid) firstInvalid = field;
    });
    if (firstInvalid) { firstInvalid.focus(); return; }
    const name = contactForm.elements.namedItem("name")?.value.split(" ")[0];
    if (status) status.textContent = name ? `Thanks, ${name}. We reply within one working day.` : "Thanks. We reply within one working day.";
    contactForm.reset();
  });
}