/* =========================================================
   CONFIGURACIÓN PERSONALIZABLE
   Cambia aquí el nombre de tu novia, tu nombre, tu número de
   WhatsApp (con código de país, sin + ni espacios) y tus JPGs.
   ========================================================= */
const CONFIG = {
  girlfriendName: "mi herbosa",
  myName: "tu gordo",
  whatsappNumber: "", // Ejemplo: "5215512345678" (opcional; si queda vacío igual abre WhatsApp para elegir chat)
  stage2NoAttemptsNeeded: 3, // Cuántas veces intenta presionar "No" en la fase 2 antes de desbloquear el "Sí"
  photos: [
    {
      src: "assets/fotos/oso-ella.jpg",
      caption: "Mi herbosa 💖",
      placeholderLabel: "Oso blanco (oso-ella.jpg)",
      fit: "contain"
    },
    {
      src: "assets/fotos/oso-yo.jpg",
      caption: "Yo queriendo que me perdones 🥺",
      placeholderLabel: "Oso negro (oso-yo.jpg)",
      fit: "contain"
    }
  ]
};

/* =========================================================
   ESTADO DE LA PÁGINA
   ========================================================= */
const state = {
  selectedReasons: new Set(),
  moodLevel: 5,
  wrongMessage: "",
  // Etapas de "¿Me perdonas?":
  // 1 = Inicial: "No" imposible de presionar, "Sí" se puede presionar
  // 2 = "¿Por qué tan rápido?": "Sí" bloqueado, solo intenta presionar "No" (y NO se puede)
  // 3 = "Sí" desbloqueado para presionar finalmente ("No" sigue escapando)
  // 4 = Celebración final
  forgiveStage: 1,
  stage1NoDodges: 0,
  stage2NoAttempts: 0,
  lastDodgeTimestamp: 0
};

/* =========================================================
   ELEMENTOS DEL DOM
   ========================================================= */
const els = {
  gfName: document.getElementById("gf-name"),
  myName: document.getElementById("my-name"),
  ambientBg: document.getElementById("ambient-bg"),
  polaroidGrid: document.getElementById("polaroid-grid"),
  reasonChips: document.querySelectorAll(".chip"),
  moodSlider: document.getElementById("mood-slider"),
  moodDisplay: document.getElementById("mood-display"),
  wrongText: document.getElementById("wrong-text"),
  formFeedback: document.getElementById("form-feedback"),
  btnSaveFeelings: document.getElementById("btn-save-feelings"),

  secPerdon: document.getElementById("sec-perdon"),
  forgiveInteractive: document.getElementById("forgive-interactive"),
  forgiveCelebration: document.getElementById("forgive-celebration"),
  forgiveBadge: document.getElementById("forgive-badge"),
  forgiveTitle: document.getElementById("forgive-title"),
  forgiveSubtitle: document.getElementById("forgive-subtitle"),
  reactionToast: document.getElementById("reaction-toast"),
  forgiveArena: document.getElementById("forgive-arena"),
  btnYes: document.getElementById("btn-yes"),
  btnNo: document.getElementById("btn-no"),
  stageHint: document.getElementById("stage-hint"),

  summaryContent: document.getElementById("summary-content"),
  btnSendWhatsapp: document.getElementById("btn-send-whatsapp"),
  btnCopySummary: document.getElementById("btn-copy-summary"),
  copyStatus: document.getElementById("copy-status"),
  btnReplay: document.getElementById("btn-replay"),

  lightbox: document.getElementById("lightbox"),
  lightboxImg: document.getElementById("lightbox-img"),
  lightboxCaption: document.getElementById("lightbox-caption"),
  lightboxClose: document.getElementById("lightbox-close"),
  confettiCanvas: document.getElementById("confetti-canvas")
};

/* =========================================================
   INICIALIZACIÓN
   ========================================================= */
function init() {
  els.gfName.textContent = CONFIG.girlfriendName;
  els.myName.textContent = CONFIG.myName;

  createAmbientHearts();
  renderPolaroids();
  setupScrollReveal();
  setupFeelingsForm();
  setupForgiveGame();
  setupLightbox();
}

/* ---------- Corazones flotantes de fondo ---------- */
function createAmbientHearts() {
  const icons = ["💕", "💗", "🌸", "✨", "🤍", "💖"];
  const count = 16;
  for (let i = 0; i < count; i++) {
    const span = document.createElement("span");
    span.className = "floating-heart";
    span.textContent = icons[i % icons.length];
    span.style.left = `${Math.random() * 96}%`;
    span.style.fontSize = `${14 + Math.random() * 14}px`;
    span.style.animationDuration = `${11 + Math.random() * 10}s`;
    span.style.animationDelay = `${-Math.random() * 16}s`;
    els.ambientBg.appendChild(span);
  }
}

/* ---------- Galería Polaroid (JPGs con fallback lindo) ---------- */
function renderPolaroids() {
  els.polaroidGrid.innerHTML = "";

  CONFIG.photos.forEach((photo) => {
    const card = document.createElement("figure");
    card.className = "polaroid";

    const frame = document.createElement("div");
    frame.className = "polaroid-frame";

    const img = document.createElement("img");
    img.src = photo.src;
    img.alt = photo.caption;
    img.loading = "lazy";
    if (photo.fit === "contain") {
      img.classList.add("fit-contain");
    }

    img.addEventListener("error", () => {
      // Si todavía no se ha colocado el JPG, mostramos un espacio Polaroid tierno
      frame.innerHTML = `
        <div class="polaroid-placeholder">
          <span class="ph-icon">📷</span>
          <span class="ph-title">Espacio para tu foto JPG</span>
          <span class="ph-file">${photo.placeholderLabel}</span>
        </div>
      `;
      card.dataset.hasPhoto = "false";
    });

    img.addEventListener("load", () => {
      card.dataset.hasPhoto = "true";
    });

    frame.appendChild(img);

    const caption = document.createElement("figcaption");
    caption.className = "polaroid-caption";
    caption.textContent = photo.caption;

    card.appendChild(frame);
    card.appendChild(caption);

    card.addEventListener("click", () => {
      if (card.dataset.hasPhoto === "true") {
        openLightbox(photo.src, photo.caption);
      }
    });

    els.polaroidGrid.appendChild(card);
  });
}

/* ---------- Lightbox ---------- */
function setupLightbox() {
  els.lightboxClose.addEventListener("click", closeLightbox);
  els.lightbox.addEventListener("click", (e) => {
    if (e.target === els.lightbox) closeLightbox();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !els.lightbox.classList.contains("hidden")) {
      closeLightbox();
    }
  });
}

function openLightbox(src, caption) {
  els.lightboxImg.src = src;
  els.lightboxCaption.textContent = caption;
  els.lightbox.classList.remove("hidden");
}

function closeLightbox() {
  els.lightbox.classList.add("hidden");
  els.lightboxImg.src = "";
}

/* ---------- Animación suave al hacer scroll ---------- */
function setupScrollReveal() {
  const sections = document.querySelectorAll(".reveal");
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
        }
      });
    },
    { threshold: 0.12 }
  );

  sections.forEach((sec) => observer.observe(sec));
}

/* =========================================================
   SECCIÓN: DIME QUÉ HICE MAL
   ========================================================= */
function setupFeelingsForm() {
  const moodDescriptions = {
    1: "🙂 Casi nada (1 de 10)",
    2: "😕 Un poquito incómoda (2 de 10)",
    3: "🥺 Un poco sentida (3 de 10)",
    4: "😔 Me dolió un poco (4 de 10)",
    5: "🥺 Un poquito triste (5 de 10)",
    6: "😢 Bastante sentida (6 de 10)",
    7: "😠 Molesta contigo (7 de 10)",
    8: "😤 Muy molesta (8 de 10)",
    9: "💔 Me dolió mucho (9 de 10)",
    10: "😭 Demasiado triste o enojada (10 de 10)"
  };

  els.reasonChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      const reason = chip.dataset.reason;
      if (state.selectedReasons.has(reason)) {
        state.selectedReasons.delete(reason);
        chip.classList.remove("selected");
      } else {
        state.selectedReasons.add(reason);
        chip.classList.add("selected");
      }
      els.formFeedback.textContent = "";
    });
  });

  els.moodSlider.addEventListener("input", () => {
    const val = Number(els.moodSlider.value);
    state.moodLevel = val;
    els.moodDisplay.textContent = moodDescriptions[val] || `${val} de 10`;
  });

  els.wrongText.addEventListener("input", () => {
    state.wrongMessage = els.wrongText.value.trim();
    if (state.wrongMessage) {
      els.formFeedback.textContent = "";
    }
  });

  els.btnSaveFeelings.addEventListener("click", () => {
    state.wrongMessage = els.wrongText.value.trim();

    if (!state.wrongMessage && state.selectedReasons.size === 0) {
      els.formFeedback.textContent =
        "Cuéntame aunque sea una cosita o elige una opción arriba para poder mejorar por ti 🥺";
      els.wrongText.focus();
      return;
    }

    els.formFeedback.textContent =
      "Gracias por abrir tu corazón conmigo. Prometo leerlo y mejorar por ti 🤍";

    // Baja suavemente a la sección "¿Me perdonas?"
    setTimeout(() => {
      els.secPerdon.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 350);
  });
}

/* =========================================================
   SECCIÓN: ¿ME PERDONAS? (MECÁNICA EXACTA EN 3 FASES + FINAL)
   Fase 1: "¿Me perdonas?" -> "No" NO se puede presionar. "Sí" sí se puede.
   Fase 2: Al dar "Sí" -> Pregunta "¿Por qué tan rápido?" ->
           "Sí" queda bloqueado y solo intenta presionar el "No",
           pero el "No" tampoco se deja presionar.
   Fase 3: Tras intentar presionar el "No" -> Ahora SÍ se desbloquea
           el botón "Sí" para poder presionarlo y celebrar.
   ========================================================= */
function setupForgiveGame() {
  // Evitar que "No" pueda presionarse jamás (desktop + móvil + teclado)
  els.btnNo.addEventListener("mouseenter", (e) => {
    evadeNoButton(e, "hover");
  });

  els.btnNo.addEventListener(
    "pointerdown",
    (e) => {
      e.preventDefault();
      e.stopPropagation();
      evadeNoButton(e, "press");
    },
    { passive: false }
  );

  els.btnNo.addEventListener(
    "touchstart",
    (e) => {
      e.preventDefault();
      e.stopPropagation();
      evadeNoButton(e, "touch");
    },
    { passive: false }
  );

  els.btnNo.addEventListener("click", (e) => {
    e.preventDefault();
    e.stopPropagation();
    evadeNoButton(e, "click");
  });

  // También evitamos que puedan seleccionarlo con Tab y darle Enter
  els.btnNo.setAttribute("tabindex", "-1");

  // Reacomodar el botón "No" si se redimensiona la ventana o se gira el teléfono
  window.addEventListener("resize", keepNoButtonInBounds);
  window.addEventListener("orientationchange", keepNoButtonInBounds);

  // Clic en el botón "Sí"
  els.btnYes.addEventListener("click", handleYesClick);

  // Botones del final
  els.btnSendWhatsapp.addEventListener("click", sendSummaryViaWhatsApp);
  els.btnCopySummary.addEventListener("click", copySummaryToClipboard);
  els.btnReplay.addEventListener("click", resetForgiveGame);
}

function showToast(message) {
  els.reactionToast.textContent = message;
  els.reactionToast.classList.remove("pop");
  void els.reactionToast.offsetWidth; // Reinicia animación
  els.reactionToast.classList.add("pop");
}

function evadeNoButton(event) {
  const now = Date.now();
  // Evita doble conteo si un dispositivo táctil dispara touchstart + pointerdown juntos
  if (now - state.lastDodgeTimestamp < 220) return;
  state.lastDodgeTimestamp = now;

  moveNoButtonSafely(event);

  if (state.forgiveStage === 1) {
    state.stage1NoDodges += 1;
    const msgs = [
      "¡Nop! Ese botón no se puede presionar 😜",
      "¡Uy, casi! Pero el 'No' está descompuesto 🙈",
      "¿En serio intentaste decir que no? 🥺 Prueba el otro 💕",
      "¡Demasiado lenta! Ese 'No' no funciona 😋",
      "El botón 'No' se fue corriendo de la pena 💨"
    ];
    showToast(msgs[(state.stage1NoDodges - 1) % msgs.length]);
  } else if (state.forgiveStage === 2) {
    state.stage2NoAttempts += 1;
    const remaining = CONFIG.stage2NoAttemptsNeeded - state.stage2NoAttempts;

    if (remaining > 0) {
      const stage2Msgs = [
        "¡Jaja! ¡Que tampoco se puede presionar el No! 😜",
        "¡Nop! Por más que lo intentes, no se deja atrapar 🙈",
        "¡Casi! Intenta una vez más... 😏"
      ];
      showToast(stage2Msgs[(state.stage2NoAttempts - 1) % stage2Msgs.length]);
      els.stageHint.textContent = `Intentos de presionar "No": ${state.stage2NoAttempts}/${CONFIG.stage2NoAttemptsNeeded} (¡no se deja! 👀)`;
    } else {
      // Desbloqueamos el "Sí" -> Fase 3
      enterStage3();
    }
  } else if (state.forgiveStage === 3) {
    showToast("¡Que el 'No' sigue sin poderse presionar! Dale al Sí 💖");
  }
}

function moveNoButtonSafely(event) {
  const arenaRect = els.forgiveArena.getBoundingClientRect();
  const btnRect = els.btnNo.getBoundingClientRect();
  const yesRect = els.btnYes.getBoundingClientRect();

  // Posición relativa del botón "Sí" dentro del arena para no chocar con él
  const yesBox = {
    left: yesRect.left - arenaRect.left - 14,
    right: yesRect.right - arenaRect.left + 14,
    top: yesRect.top - arenaRect.top - 14,
    bottom: yesRect.bottom - arenaRect.top + 14
  };

  // Posición actual del puntero relativa al arena (si existe)
  let pointerX = arenaRect.width / 2;
  let pointerY = arenaRect.height / 2;
  if (event && typeof event.clientX === "number") {
    pointerX = event.clientX - arenaRect.left;
    pointerY = event.clientY - arenaRect.top;
  } else if (event && event.touches && event.touches[0]) {
    pointerX = event.touches[0].clientX - arenaRect.left;
    pointerY = event.touches[0].clientY - arenaRect.top;
  }

  const padding = 14;
  const maxX = Math.max(padding, arenaRect.width - btnRect.width - padding);
  const maxY = Math.max(padding, arenaRect.height - btnRect.height - padding);

  let bestX = padding;
  let bestY = padding;
  let bestScore = -1;

  // Buscamos entre varios candidatos el que esté más lejos del puntero y sin tapar el botón "Sí"
  for (let i = 0; i < 30; i++) {
    const candX = padding + Math.random() * (maxX - padding);
    const candY = padding + Math.random() * (maxY - padding);

    const overlapsYes =
      candX < yesBox.right &&
      candX + btnRect.width > yesBox.left &&
      candY < yesBox.bottom &&
      candY + btnRect.height > yesBox.top;

    if (overlapsYes) continue;

    const centerX = candX + btnRect.width / 2;
    const centerY = candY + btnRect.height / 2;
    const distPointer = Math.hypot(centerX - pointerX, centerY - pointerY);

    if (distPointer > bestScore) {
      bestScore = distPointer;
      bestX = candX;
      bestY = candY;
    }
  }

  els.btnNo.classList.add("evading");
  els.btnNo.style.left = `${Math.round(bestX)}px`;
  els.btnNo.style.top = `${Math.round(bestY)}px`;
}

function keepNoButtonInBounds() {
  if (!els.btnNo.classList.contains("evading")) return;
  const arenaRect = els.forgiveArena.getBoundingClientRect();
  const btnRect = els.btnNo.getBoundingClientRect();
  const padding = 12;
  const maxX = Math.max(padding, arenaRect.width - btnRect.width - padding);
  const maxY = Math.max(padding, arenaRect.height - btnRect.height - padding);
  const currentX = parseFloat(els.btnNo.style.left) || padding;
  const currentY = parseFloat(els.btnNo.style.top) || padding;

  els.btnNo.style.left = `${Math.round(Math.min(Math.max(currentX, padding), maxX))}px`;
  els.btnNo.style.top = `${Math.round(Math.min(Math.max(currentY, padding), maxY))}px`;
}

function handleYesClick() {
  if (state.forgiveStage === 1) {
    // Fase 1 -> Fase 2: "¿Por qué tan rápido?"
    enterStage2();
  } else if (state.forgiveStage === 2) {
    // En Fase 2 el "Sí" está bloqueado hasta que intente presionar el "No"
    els.btnYes.classList.remove("shake");
    void els.btnYes.offsetWidth;
    els.btnYes.classList.add("shake");
    showToast("¡Ey, espera! Primero intenta presionar el botón 'No' 👀");
  } else if (state.forgiveStage === 3) {
    // Fase 3 -> Celebración final!
    enterStage4Celebration();
  }
}

function enterStage2() {
  state.forgiveStage = 2;
  state.stage2NoAttempts = 0;

  // Reseteamos la posición del "No" al centro-junto para que parezca que ahora sí puede presionarlo
  els.btnNo.classList.remove("evading");
  els.btnNo.style.left = "";
  els.btnNo.style.top = "";
  els.btnNo.classList.add("stage2-focus");
  els.btnNo.textContent = "No 😠";

  // Bloqueamos el "Sí" temporalmente
  els.btnYes.classList.add("is-locked");
  els.btnYes.classList.remove("is-unlocked");
  els.btnYes.textContent = "🔒 Sí (bloqueado)";

  els.forgiveBadge.textContent = "¡Alto ahí! 🤨💕";
  els.forgiveTitle.textContent = "¿Por qué tan rápido? 😳";
  els.forgiveSubtitle.textContent =
    "¿Tan rápido me perdonaste? A ver... primero intenta presionar el 'No' a ver si de verdad puedes 😏";
  showToast("El 'Sí' se bloqueó... intenta presionar el 'No' primero 👀");
  els.stageHint.textContent = `Intenta presionar el botón "No" (0/${CONFIG.stage2NoAttemptsNeeded})`;
}

function enterStage3() {
  state.forgiveStage = 3;

  // Desbloqueamos el botón "Sí"
  els.btnYes.classList.remove("is-locked");
  els.btnYes.classList.add("is-unlocked");
  els.btnYes.textContent = "¡Sí, ahora sí te perdono! 💖";

  els.btnNo.classList.remove("stage2-focus");
  els.btnNo.textContent = "No 😜";

  els.forgiveBadge.textContent = "¡Te lo dije! 😌💘";
  els.forgiveTitle.textContent = "¿Ves que no puedes decirme que no? 🥺💖";
  els.forgiveSubtitle.textContent =
    "Ni intentándolo se deja presionar... ¡Ahora SÍ puedes presionar el botón de Sí!";
  showToast("🔓 ¡Botón 'Sí' desbloqueado! Ahora sí presiónalo 💕");
  els.stageHint.textContent = "✨ Ya puedes presionar el botón 'Sí' ✨";
}

function enterStage4Celebration() {
  state.forgiveStage = 4;
  els.forgiveInteractive.classList.add("hidden");
  els.forgiveCelebration.classList.remove("hidden");

  renderSummary();
  launchConfetti();

  els.secPerdon.scrollIntoView({ behavior: "smooth", block: "center" });
}

function resetForgiveGame() {
  state.forgiveStage = 1;
  state.stage1NoDodges = 0;
  state.stage2NoAttempts = 0;

  els.forgiveCelebration.classList.add("hidden");
  els.forgiveInteractive.classList.remove("hidden");

  els.btnNo.classList.remove("evading", "stage2-focus");
  els.btnNo.style.left = "";
  els.btnNo.style.top = "";
  els.btnNo.textContent = "No 😤";

  els.btnYes.classList.remove("is-locked", "is-unlocked");
  els.btnYes.textContent = "Sí, te perdono 💖";

  els.forgiveBadge.textContent = "La pregunta más importante 💘";
  els.forgiveTitle.textContent = "Ahora que me escuchaste... ¿me perdonas? 🥺";
  els.forgiveSubtitle.textContent =
    "Prometo esforzarme cada día para hacerte feliz y cuidar tu corazón.";
  showToast("Elige con el corazón... 💕");
  els.stageHint.textContent = "";
}

/* =========================================================
   RESUMEN DEL MENSAJE + WHATSAPP / COPIAR
   ========================================================= */
function buildSummaryText() {
  const reasons = Array.from(state.selectedReasons);
  const msg = els.wrongText.value.trim() || state.wrongMessage;

  const lines = [];
  lines.push("💌 Mi respuesta de la página de perdón:");
  lines.push(`• Nivel de tristeza o enojo: ${state.moodLevel} de 10`);
  if (reasons.length > 0) {
    lines.push(`• Lo que me hizo sentir mal: ${reasons.join(", ")}`);
  }
  if (msg) {
    lines.push(`• Lo que quiero decirte: "${msg}"`);
  } else {
    lines.push("• Lo que quiero decirte: (Te lo cuento en persona 💕)");
  }
  lines.push("• ¿Te perdono?: ¡Sí, te perdono! 💖");

  return lines.join("\n");
}

function renderSummary() {
  els.summaryContent.textContent = buildSummaryText();
  els.copyStatus.textContent = "";
}

function sendSummaryViaWhatsApp() {
  const text = encodeURIComponent(buildSummaryText());
  const base = CONFIG.whatsappNumber
    ? `https://wa.me/${CONFIG.whatsappNumber}?text=${text}`
    : `https://wa.me/?text=${text}`;
  window.open(base, "_blank", "noopener,noreferrer");
}

async function copySummaryToClipboard() {
  const text = buildSummaryText();
  try {
    await navigator.clipboard.writeText(text);
    els.copyStatus.textContent = "¡Mensaje copiado! Ya puedes pegármelo en el chat 💖";
  } catch {
    // Fallback para navegadores sin clipboard API
    const temp = document.createElement("textarea");
    temp.value = text;
    document.body.appendChild(temp);
    temp.select();
    document.execCommand("copy");
    document.body.removeChild(temp);
    els.copyStatus.textContent = "¡Mensaje copiado! Ya puedes pegármelo en el chat 💖";
  }
}

/* =========================================================
   CONFETI Y CORAZONES DE CELEBRACIÓN
   ========================================================= */
function launchConfetti() {
  const canvas = els.confettiCanvas;
  const ctx = canvas.getContext("2d");
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  const colors = ["#e25575", "#ff8fa3", "#ffd166", "#ffb3c6", "#c77dff", "#ff758f"];
  const pieces = Array.from({ length: 110 }, () => ({
    x: Math.random() * canvas.width,
    y: -20 - Math.random() * canvas.height * 0.5,
    size: 6 + Math.random() * 8,
    color: colors[Math.floor(Math.random() * colors.length)],
    vx: (Math.random() - 0.5) * 4,
    vy: 2.5 + Math.random() * 4.5,
    angle: Math.random() * Math.PI * 2,
    spin: (Math.random() - 0.5) * 0.2,
    isHeart: Math.random() > 0.55
  }));

  let frame = 0;
  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    let active = false;

    pieces.forEach((p) => {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.04;
      p.angle += p.spin;

      if (p.y < canvas.height + 30) {
        active = true;
      }

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);
      ctx.fillStyle = p.color;

      if (p.isHeart) {
        const s = p.size * 0.6;
        ctx.beginPath();
        ctx.moveTo(0, s * 0.3);
        ctx.bezierCurveTo(-s, -s * 0.6, -s * 1.4, s * 0.6, 0, s * 1.4);
        ctx.bezierCurveTo(s * 1.4, s * 0.6, s, -s * 0.6, 0, s * 0.3);
        ctx.fill();
      } else {
        ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.6);
      }

      ctx.restore();
    });

    frame += 1;
    if (active && frame < 240) {
      requestAnimationFrame(animate);
    } else {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }

  requestAnimationFrame(animate);
}

/* Arranca todo cuando el DOM esté listo */
document.addEventListener("DOMContentLoaded", init);
