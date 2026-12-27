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

const splash = document.getElementById("splash");
const rainCanvas = document.querySelector("[data-rain]");
const mainRain = document.createElement("canvas");
mainRain.className = "page-rain";
mainRain.setAttribute("aria-hidden", "true");
document.body.prepend(mainRain);
const pageRainCtx = mainRain.getContext ? mainRain.getContext("2d") : null;
if (pageRainCtx && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  let mw = 0;
  let mh = 0;
  let mdrops = [];
  let ripples = [];
  let bubbles = [];
  const mdpr = Math.min(window.devicePixelRatio || 1, 2);
  const fillMs = 75000;
  const startTime = performance.now();
  const mSpawn = (anywhere) => {
    const z = 0.45 + Math.random() * 0.55;
    return {
      x: Math.random() * (mw + 40),
      y: anywhere ? Math.random() * mh : -10 - Math.random() * 60,
      z,
      len: (8 + Math.random() * 10) * z,
      speed: (6 + Math.random() * 4) * z + 2,
      drift: 0.6 * z,
      alpha: 0.25 + 0.45 * z,
      radius: 0.9 + 0.9 * z,
    };
  };
  const waterLevel = (now) => {
    const t = Math.min(1, Math.max(0, (now - startTime) / fillMs));
    return mh - t * (mh - 4);
  };
  const surfaceAt = (x, base, now) => base + Math.sin(x * 0.012 + now * 0.0016) * 4 + Math.sin(x * 0.031 - now * 0.0023) * 2;
  const mResize = () => {
    mw = window.innerWidth;
    mh = window.innerHeight;
    mainRain.width = mw * mdpr;
    mainRain.height = mh * mdpr;
    mainRain.style.width = `${mw}px`;
    mainRain.style.height = `${mh}px`;
    pageRainCtx.setTransform(mdpr, 0, 0, mdpr, 0, 0);
    const count = Math.round(Math.min(110, Math.max(40, mw / 12)));
    mdrops = Array.from({ length: count }, () => mSpawn(true));
  };
  const drawWater = (base, now) => {
    if (base >= mh - 1) return;
    pageRainCtx.beginPath();
    pageRainCtx.moveTo(0, mh);
    for (let x = 0; x <= mw + 16; x += 16) pageRainCtx.lineTo(x, surfaceAt(x, base, now));
    pageRainCtx.lineTo(mw + 16, mh);
    pageRainCtx.closePath();
    const body = pageRainCtx.createLinearGradient(0, base, 0, mh);
    body.addColorStop(0, "rgba(160,205,255,0.18)");
    body.addColorStop(0.3, "rgba(90,140,255,0.13)");
    body.addColorStop(1, "rgba(40,60,190,0.22)");
    pageRainCtx.fillStyle = body;
    pageRainCtx.fill();
    const sheen = pageRainCtx.createLinearGradient(0, base, 0, base + 44);
    sheen.addColorStop(0, "rgba(255,255,255,0.12)");
    sheen.addColorStop(1, "rgba(255,255,255,0)");
    pageRainCtx.fillStyle = sheen;
    pageRainCtx.fillRect(0, base + 3, mw, 44);
    pageRainCtx.beginPath();
    for (let x = 0; x <= mw + 16; x += 16) {
      const y = surfaceAt(x, base, now);
      if (x === 0) pageRainCtx.moveTo(x, y); else pageRainCtx.lineTo(x, y);
    }
    pageRainCtx.strokeStyle = "rgba(235,245,255,0.55)";
    pageRainCtx.lineWidth = 1.5;
    pageRainCtx.stroke();
  };
  const drawDrop = (d) => {
    const streak = pageRainCtx.createLinearGradient(d.x, d.y - d.len, d.x, d.y);
    streak.addColorStop(0, "rgba(205,228,255,0)");
    streak.addColorStop(1, `rgba(205,228,255,${d.alpha})`);
    pageRainCtx.strokeStyle = streak;
    pageRainCtx.lineWidth = 0.8 + 0.6 * d.z;
    pageRainCtx.lineCap = "round";
    pageRainCtx.beginPath();
    pageRainCtx.moveTo(d.x + d.drift * 1.5, d.y - d.len);
    pageRainCtx.lineTo(d.x, d.y);
    pageRainCtx.stroke();
    pageRainCtx.fillStyle = `rgba(190,220,255,${d.alpha})`;
    pageRainCtx.beginPath();
    pageRainCtx.ellipse(d.x, d.y, d.radius * 0.8, d.radius * 1.25, 0, 0, Math.PI * 2);
    pageRainCtx.fill();
    pageRainCtx.fillStyle = `rgba(255,255,255,${Math.min(1, d.alpha + 0.3)})`;
    pageRainCtx.beginPath();
    pageRainCtx.arc(d.x - d.radius * 0.3, d.y - d.radius * 0.4, d.radius * 0.4, 0, Math.PI * 2);
    pageRainCtx.fill();
  };
  const mFrame = (now) => {
    pageRainCtx.clearRect(0, 0, mw, mh);
    const base = waterLevel(now);
    drawWater(base, now);
    if (base < mh - 30 && bubbles.length < 40 && Math.random() < 0.15) {
      bubbles.push({ x: Math.random() * mw, y: mh - 4, r: 1 + Math.random() * 2.5, speed: 0.4 + Math.random() * 0.8, phase: Math.random() * 6.28 });
    }
    bubbles = bubbles.filter((b) => {
      b.y -= b.speed;
      b.x += Math.sin(now * 0.002 + b.phase) * 0.3;
      if (b.y <= surfaceAt(b.x, base, now) + b.r) {
        ripples.push({ x: b.x, r: 0.6, a: 0.3 });
        return false;
      }
      pageRainCtx.strokeStyle = "rgba(220,240,255,0.35)";
      pageRainCtx.lineWidth = 1;
      pageRainCtx.beginPath();
      pageRainCtx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      pageRainCtx.stroke();
      pageRainCtx.fillStyle = "rgba(255,255,255,0.55)";
      pageRainCtx.beginPath();
      pageRainCtx.arc(b.x - b.r * 0.35, b.y - b.r * 0.35, b.r * 0.3, 0, Math.PI * 2);
      pageRainCtx.fill();
      return true;
    });
    mdrops.forEach((d, i) => {
      d.y += d.speed;
      d.x -= d.drift;
      if (d.y >= surfaceAt(d.x, base, now)) {
        if (ripples.length < 80) ripples.push({ x: d.x, r: 1, a: 0.45 * d.z });
        mdrops[i] = mSpawn(false);
        return;
      }
      drawDrop(d);
    });
    ripples = ripples.filter((r) => r.a > 0.02);
    ripples.forEach((r) => {
      r.r += 0.6;
      r.a *= 0.93;
      pageRainCtx.strokeStyle = `rgba(225,240,255,${r.a})`;
      pageRainCtx.lineWidth = 1;
      pageRainCtx.beginPath();
      pageRainCtx.ellipse(r.x, surfaceAt(r.x, base, now), r.r * 2.2, r.r * 0.55, 0, 0, Math.PI * 2);
      pageRainCtx.stroke();
    });
    requestAnimationFrame(mFrame);
  };
  mResize();
  window.addEventListener("resize", mResize);
  requestAnimationFrame(mFrame);
}
if (splash && rainCanvas && rainCanvas.getContext && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const ctx = rainCanvas.getContext("2d");
  let width = 0;
  let height = 0;
  let drops = [];
  let splashes = [];
  let running = true;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const resize = () => {
    width = window.innerWidth;
    height = window.innerHeight;
    rainCanvas.width = width * dpr;
    rainCanvas.height = height * dpr;
    rainCanvas.style.width = `${width}px`;
    rainCanvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.round(Math.min(220, Math.max(70, width / 7)));
    drops = Array.from({ length: count }, () => spawnDrop(true));
  };
  const spawnDrop = (anywhere) => ({
    x: Math.random() * width,
    y: anywhere ? Math.random() * height : -20 - Math.random() * 80,
    len: 12 + Math.random() * 16,
    speed: 5 + Math.random() * 7,
    drift: 0.6 + Math.random() * 0.6,
    alpha: 0.35 + Math.random() * 0.4,
    radius: 1.3 + Math.random() * 1.1,
  });
  const drawDrop = (d) => {
    const grad = ctx.createLinearGradient(d.x, d.y - d.len, d.x, d.y);
    grad.addColorStop(0, "rgba(255,255,255,0)");
    grad.addColorStop(1, `rgba(200,225,255,${d.alpha})`);
    ctx.strokeStyle = grad;
    ctx.lineWidth = 1.4;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(d.x, d.y - d.len);
    ctx.lineTo(d.x - d.drift * 1.5, d.y);
    ctx.stroke();
    ctx.fillStyle = `rgba(190,220,255,${d.alpha})`;
    ctx.beginPath();
    ctx.ellipse(d.x - d.drift * 1.5, d.y, d.radius * 0.8, d.radius * 1.25, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = `rgba(255,255,255,${Math.min(1, d.alpha + 0.3)})`;
    ctx.beginPath();
    ctx.arc(d.x - d.drift * 1.5 - d.radius * 0.3, d.y - d.radius * 0.4, d.radius * 0.4, 0, Math.PI * 2);
    ctx.fill();
  };
  const frame = () => {
    if (!running) return;
    ctx.clearRect(0, 0, width, height);
    drops.forEach((d, i) => {
      d.y += d.speed;
      d.x -= d.drift;
      if (d.y > height) {
        splashes.push({ x: d.x, y: height - 2, r: 2, a: 0.5 });
        drops[i] = spawnDrop(false);
        return;
      }
      drawDrop(d);
    });
    splashes = splashes.filter((s) => s.a > 0.02);
    splashes.forEach((s) => {
      s.r += 0.9;
      s.a *= 0.9;
      ctx.strokeStyle = `rgba(200,225,255,${s.a})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(s.x, s.y, s.r * 2, s.r * 0.5, 0, 0, Math.PI * 2);
      ctx.stroke();
    });
    requestAnimationFrame(frame);
  };
  const endSplash = () => {
    if (!running) return;
    running = false;
    splash.classList.add("is-done");
    setTimeout(() => splash.remove(), 900);
  };
  resize();
  window.addEventListener("resize", resize);
  requestAnimationFrame(frame);
  setTimeout(endSplash, 4200);
  splash.querySelector("[data-splash-skip]")?.addEventListener("click", endSplash);
} else if (splash) {
  splash.remove();
}

const titleWater = document.querySelector(".splash-title");
if (titleWater && splash && rainCanvas && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const letters = Array.from(titleWater.textContent);
  titleWater.setAttribute("aria-label", titleWater.textContent);
  titleWater.textContent = "";
  const spans = letters.map((char, index) => {
    const span = document.createElement("span");
    span.className = "water-letter";
    span.setAttribute("aria-hidden", "true");
    span.textContent = char === " " ? "\u00a0" : char;
    span.style.setProperty("--wi", String(index));
    titleWater.appendChild(span);
    return span;
  });
  const beads = [];
  spans.forEach((span, index) => {
    for (let k = 0; k < 4; k++) {
      const bead = document.createElement("i");
      bead.className = "water-bead";
      bead.style.setProperty("--bx", `${20 + Math.random() * 60}%`);
      bead.style.setProperty("--bd", `${(Math.random() * 3.2).toFixed(2)}s`);
      bead.style.setProperty("--bs", `${(3 + Math.random() * 2).toFixed(2)}s`);
      span.appendChild(bead);
      beads.push(bead);
    }
    span.classList.add("is-filling");
    span.style.setProperty("--wi", String(index));
  });
  const drip = () => {
    const span = spans[Math.floor(Math.random() * spans.length)];
    if (!span) return;
    span.classList.add("is-overflow");
    setTimeout(() => span.classList.remove("is-overflow"), 1400);
  };
  const dripTimer = setInterval(drip, 900);
  setTimeout(() => clearInterval(dripTimer), 4200);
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