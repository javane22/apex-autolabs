document.querySelectorAll(".card").forEach((card) => {
  card.addEventListener("pointermove", (event) => {
    const rect = card.getBoundingClientRect();
    card.style.setProperty("--glow-x", `${((event.clientX - rect.left) / rect.width) * 100}%`);
    card.style.setProperty("--glow-y", `${((event.clientY - rect.top) / rect.height) * 100}%`);
  });
});

const liquidSelector = ".btn,.pill,.links > a,.foot a,.menu-toggle,.faq-item summary,.card .opt,.field input,.field textarea,h1,h2,h3,.lede,.eyebrow,.mark,.values-title span,.faq-closing span,.card,.values-list li,.benefit-list li,.safety-card,.product-text,.story-card,.faq-help,.contact-box,.panel .g";
const liquidPress = (element, x, y) => {
  element.style.setProperty("--lg-x", `${x}%`);
  element.style.setProperty("--lg-y", `${y}%`);
  element.style.setProperty("--lg-sheen", `${x}%`);
  element.classList.add("is-lit");
};
const liquidRelease = (element) => element.classList.remove("is-lit");
const liquidAt = (event, element) => {
  const rect = element.getBoundingClientRect();
  return [((event.clientX - rect.left) / Math.max(rect.width, 1)) * 100, ((event.clientY - rect.top) / Math.max(rect.height, 1)) * 100];
};
document.querySelectorAll(liquidSelector).forEach((element) => {
  element.classList.add("lg");
  element.addEventListener("pointerenter", (event) => {
    if (event.pointerType === "mouse") { const [x, y] = liquidAt(event, element); liquidPress(element, x, y); }
  });
  element.addEventListener("pointermove", (event) => {
    if (event.pointerType !== "mouse") return;
    const [x, y] = liquidAt(event, element);
    element.style.setProperty("--lg-x", `${x}%`);
    element.style.setProperty("--lg-y", `${y}%`);
    element.style.setProperty("--lg-sheen", `${x}%`);
  });
  element.addEventListener("pointerleave", () => liquidRelease(element));
  element.addEventListener("pointerdown", (event) => {
    const [x, y] = liquidAt(event, element);
    liquidPress(element, x, y);
  });
  const release = () => setTimeout(() => liquidRelease(element), 600);
  element.addEventListener("pointerup", release);
  element.addEventListener("pointercancel", () => liquidRelease(element));
  element.addEventListener("touchend", release, { passive: true });
});
const readingBar = document.createElement("div");
readingBar.className = "reading-progress";
readingBar.setAttribute("aria-hidden", "true");
document.body.prepend(readingBar);
const updateReadingBar = () => {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  const ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
  readingBar.style.transform = `scaleX(${ratio.toFixed(4)})`;
  readingBar.style.setProperty("--progress-hue", String(Math.round(150 + (270 - 150) * ratio)));
};
window.addEventListener("scroll", updateReadingBar, { passive: true });
window.addEventListener("resize", updateReadingBar);
updateReadingBar();

const revealItems = document.querySelectorAll("main > section > *, main > section > .section-head, .card, .values-list li, .benefit-list li, .faq-item, .panel .g, .foot");
if (revealItems.length > 0 && "IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  document.documentElement.classList.add("reveal-ready");
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-revealed");
      revealObserver.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
  revealItems.forEach((element, index) => {
    element.classList.add("reveal");
    element.style.setProperty("--reveal-delay", `${Math.min(index % 4, 3) * 80}ms`);
    revealObserver.observe(element);
  });
}

const siteHeader = document.querySelector(".site-header");
if (siteHeader) {
  const updateHeaderFloat = () => siteHeader.classList.toggle("is-floating", window.scrollY > 24);
  window.addEventListener("scroll", updateHeaderFloat, { passive: true });
  updateHeaderFloat();
}

const menuToggle = document.querySelector(".menu-toggle");
const siteNav = document.getElementById("site-nav");
if (menuToggle && siteNav) {
  const setMenu = (open) => {
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    siteNav.dataset.open = String(open);
    siteNav.querySelectorAll("a").forEach((link, index) => {
      link.style.setProperty("--menu-delay", `${open ? 60 + index * 55 : 0}ms`);
    });
  };
  menuToggle.addEventListener("click", () => setMenu(menuToggle.getAttribute("aria-expanded") !== "true"));
  siteNav.addEventListener("click", (event) => { if (event.target.closest("a")) setMenu(false); });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") { setMenu(false); menuToggle.focus(); }
  });
  const wideScreen = window.matchMedia("(min-width: 901px)");
  if (wideScreen.addEventListener) wideScreen.addEventListener("change", () => setMenu(false));
  else if (wideScreen.addListener) wideScreen.addListener(() => setMenu(false));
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

const springTargets = Array.prototype.slice.call(document.querySelectorAll("main > section, .wrap > section, .wrap > .panel, .foot"));
const calmMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
if (springTargets.length > 0 && !calmMotion.matches && finePointer.matches) {
  const depths = springTargets.map((element, index) => {
    element.setAttribute("data-spring", "");
    return 0.7 + (index % 3) * 0.35;
  });
  let lastY = window.scrollY;
  let lag = 0;
  let frame = 0;
  let settleTimer = 0;
  const hasScrollEnd = "onscrollend" in window;
  const apply = () => {
    frame = 0;
    springTargets.forEach((element, index) => {
      element.style.translate = `0 ${(lag * depths[index]).toFixed(1)}px`;
    });
  };
  const queue = () => { if (!frame) frame = window.requestAnimationFrame(apply); };
  const settle = () => { lag = 0; lastY = window.scrollY; queue(); };
  window.addEventListener("scroll", () => {
    const y = window.scrollY;
    lag = Math.max(-70, Math.min(70, (y - lastY) * 1.5));
    lastY = y;
    queue();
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
    const fullName = contactForm.elements.namedItem("name")?.value || "";
    const email = contactForm.elements.namedItem("email")?.value || "";
    const message = contactForm.elements.namedItem("message")?.value || "";
    const to = contactForm.dataset.mailto || "aide@apexautolabs.store";
    const subject = `Website message from ${fullName}`;
    const body = `${message}\n\nName: ${fullName}\nEmail: ${email}`;
    window.location.href = `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    const firstName = fullName.split(" ")[0];
    if (status) status.textContent = `${firstName ? `Thanks, ${firstName}. ` : "Thanks. "}Your email app should now be open with your message to ${to}. Send it there to reach us. If nothing opened, email ${to} directly.`;
  });
}