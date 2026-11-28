// Field Notes · WPT-01 — interactions
(function () {
  "use strict";

  document.documentElement.classList.add("js");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Hero canvas: expanding field rings + scope trace ---------- */
  const canvas = document.getElementById("fieldCanvas");
  if (canvas) {
    const ctx = canvas.getContext("2d");
    let width = 0;
    let height = 0;
    let time = 0;

    function resize() {
      const ratio = window.devicePixelRatio || 1;
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    }

    function draw() {
      ctx.clearRect(0, 0, width, height);
      const cx = width * 0.78;
      const cy = height * 0.42;
      const maxRadius = Math.max(width, height) * 0.75;

      // expanding rings (the alternating field)
      for (let i = 0; i < 9; i++) {
        const radius = ((time * 0.6 + i * (maxRadius / 9)) % maxRadius);
        const alpha = 0.32 * (1 - radius / maxRadius);
        ctx.beginPath();
        ctx.ellipse(cx, cy, radius, radius * 0.62, 0, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(198, 255, 61, ${alpha})`;
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }

      // oscilloscope trace across the bottom
      const baseY = height * 0.80;
      ctx.beginPath();
      for (let x = 0; x <= width; x += 4) {
        const envelope = 0.6 + 0.4 * Math.sin(x * 0.004 + time * 0.01);
        const y = baseY + Math.sin(x * 0.045 - time * 0.09) * 18 * envelope;
        if (x === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      }
      ctx.strokeStyle = "rgba(198, 255, 61, 0.22)";
      ctx.lineWidth = 1.5;
      ctx.stroke();

      time += 1;
      if (!reduceMotion) {
        requestAnimationFrame(draw);
      }
    }

    resize();
    window.addEventListener("resize", resize);
    draw();
  }

  /* ---------- 01 Signal chain tabs ---------- */
  const stages = [
    {
      title: "A · The battery",
      body: "A plain 9 V battery provides steady direct current. Nothing flows until the push button is held down, so the coil only runs while someone is pressing it."
    },
    {
      title: "B · The transistor",
      body: "A single NPN transistor acts as a very fast switch. With feedback from the coil, it turns the steady DC into rapid pulses, hundreds of thousands per second, without any external clock."
    },
    {
      title: "C · The primary coil",
      body: "Only two or three turns of thick wire, but they carry the switched current. Each pulse makes a burst of magnetic field that passes straight into the coil it is wrapped around."
    },
    {
      title: "D · The secondary coil",
      body: "Hundreds of turns of thin enamelled copper. Its inductance and self-capacitance set a natural frequency, and at that frequency it rings strongly, surrounding itself with a powerful alternating field."
    },
    {
      title: "E · The free LED",
      body: "Hold a loose LED near the coil and it lights. Nothing connects it to the circuit. The changing field induces enough voltage across it to make it glow. This is wireless power transmission."
    }
  ];

  const stageButtons = document.querySelectorAll(".stage");
  const stageTitle = document.getElementById("stageTitle");
  const stageBody = document.getElementById("stageBody");

  stageButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      stageButtons.forEach(function (other) {
        other.classList.remove("is-on");
        other.setAttribute("aria-selected", "false");
      });
      button.classList.add("is-on");
      button.setAttribute("aria-selected", "true");
      const stage = stages[Number(button.dataset.stage)];
      stageTitle.textContent = stage.title;
      stageBody.textContent = stage.body;
    });
  });

  /* ---------- 02 Resonance calculator ---------- */
  const inductanceInput = document.getElementById("lIn");
  const capacitanceInput = document.getElementById("cIn");
  const inductanceOut = document.getElementById("lOut");
  const capacitanceOut = document.getElementById("cOut");
  const frequencyOut = document.getElementById("fOut");
  const scopeTrace = document.getElementById("scopeTrace");

  function formatFrequency(hz) {
    if (hz >= 1e6) {
      return (hz / 1e6).toFixed(2) + " MHz";
    }
    return Math.round(hz / 1e3) + " kHz";
  }

  function updateResonance() {
    const inductanceH = Number(inductanceInput.value) * 1e-3;
    const capacitanceF = Number(capacitanceInput.value) * 1e-12;
    const frequency = 1 / (2 * Math.PI * Math.sqrt(inductanceH * capacitanceF));

    inductanceOut.textContent = Number(inductanceInput.value).toFixed(1) + " mH";
    capacitanceOut.textContent = capacitanceInput.value + " pF";
    frequencyOut.textContent = formatFrequency(frequency);

    // draw cycles proportional to frequency (log-scaled for readability)
    const cycles = 1.5 + 6 * (Math.log10(frequency) - 5) / 1.6;
    let path = "";
    for (let x = 0; x <= 300; x += 2) {
      const y = 40 - 28 * Math.sin((x / 300) * cycles * Math.PI * 2);
      path += (x === 0 ? "M" : "L") + x + " " + y.toFixed(1) + " ";
    }
    scopeTrace.setAttribute("d", path);
  }

  if (inductanceInput) {
    inductanceInput.addEventListener("input", updateResonance);
    capacitanceInput.addEventListener("input", updateResonance);
    updateResonance();
  }

  /* ---------- 03 Interactive schematic ---------- */
  const partData = {
    B1: ["B1 · 9 V BATTERY", "Power source", "Supplies the DC that the oscillator converts into a high-frequency field. A fresh battery gives a noticeably brighter result."],
    S1: ["S1 · PUSH BUTTON", "Momentary switch", "The circuit only runs while the button is pressed. This keeps the transistor from overheating and saves the battery."],
    R1: ["R1 · ≈10–22 kΩ", "Base bias resistor", "Lets a small current reach the transistor's base so it can start conducting, which gives the oscillation its first push."],
    Q1: ["Q1 · NPN TRANSISTOR", "The switch", "Collector to the primary, emitter to ground, base driven by the secondary. It turns the primary current on and off at the coil's resonant frequency."],
    D1: ["D1 · RED LED", "Guard and indicator", "Wired across base and emitter. It clamps the reverse voltage swings that could damage Q1, and it glows to show the oscillator is running."],
    L1: ["L1 · PRIMARY", "2–3 turns, thick wire", "Carries the switched collector current and creates the changing magnetic field that drives the secondary."],
    L2: ["L2 · SECONDARY", "Hundreds of turns, thin wire", "Its bottom end feeds back to Q1's base. Its top end is left open. It resonates and produces the strong field that lights a nearby LED."]
  };

  const parts = document.querySelectorAll(".schem .part");
  const partRef = document.getElementById("piRef");
  const partName = document.getElementById("piName");
  const partBody = document.getElementById("piBody");

  function selectPart(element) {
    parts.forEach(function (other) {
      other.classList.remove("is-sel");
    });
    element.classList.add("is-sel");
    const info = partData[element.dataset.part];
    partRef.textContent = info[0];
    partName.textContent = info[1];
    partBody.textContent = info[2];
  }

  parts.forEach(function (part) {
    part.addEventListener("mouseenter", function () {
      selectPart(part);
    });
    part.addEventListener("focus", function () {
      selectPart(part);
    });
    part.addEventListener("click", function () {
      selectPart(part);
    });
  });

  /* ---------- 05 Gallery lightbox ---------- */
  const shots = Array.from(document.querySelectorAll(".shot"));
  const lightbox = document.getElementById("lightbox");
  const lightboxImage = document.getElementById("lbImg");
  const lightboxCaption = document.getElementById("lbCap");
  let currentShot = 0;
  let lastFocus = null;

  function showShot(index) {
    currentShot = (index + shots.length) % shots.length;
    const shot = shots[currentShot];
    lightboxImage.src = shot.dataset.full;
    lightboxImage.alt = shot.dataset.cap;
    lightboxCaption.textContent = String(currentShot + 1).padStart(2, "0") + " / " + String(shots.length).padStart(2, "0") + " · " + shot.dataset.cap;
  }

  function openLightbox(index) {
    lastFocus = document.activeElement;
    showShot(index);
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
    document.getElementById("lbClose").focus();
  }

  function closeLightbox() {
    lightbox.hidden = true;
    document.body.style.overflow = "";
    if (lastFocus) {
      lastFocus.focus();
    }
  }

  shots.forEach(function (shot, index) {
    shot.addEventListener("click", function () {
      openLightbox(index);
    });
  });

  if (lightbox) {
    document.getElementById("lbClose").addEventListener("click", closeLightbox);
    document.getElementById("lbPrev").addEventListener("click", function () {
      showShot(currentShot - 1);
    });
    document.getElementById("lbNext").addEventListener("click", function () {
      showShot(currentShot + 1);
    });
    lightbox.addEventListener("click", function (event) {
      if (event.target === lightbox) {
        closeLightbox();
      }
    });
    document.addEventListener("keydown", function (event) {
      if (lightbox.hidden) {
        return;
      }
      if (event.key === "Escape") {
        closeLightbox();
      } else if (event.key === "ArrowLeft") {
        showShot(currentShot - 1);
      } else if (event.key === "ArrowRight") {
        showShot(currentShot + 1);
      }
    });
  }

  /* ---------- Rail: active section + mobile menu ---------- */
  const railLinks = document.querySelectorAll(".rail-nav a");
  const sections = document.querySelectorAll("main > section");
  const rail = document.getElementById("rail");
  const menuButton = document.getElementById("mobileMenu");

  const sectionObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        railLinks.forEach(function (link) {
          link.classList.toggle("is-active", link.getAttribute("href") === "#" + entry.target.id);
        });
      }
    });
  }, { rootMargin: "-45% 0px -50% 0px" });

  sections.forEach(function (section) {
    sectionObserver.observe(section);
  });

  menuButton.addEventListener("click", function () {
    const open = rail.classList.toggle("is-open");
    menuButton.setAttribute("aria-expanded", String(open));
  });

  railLinks.forEach(function (link) {
    link.addEventListener("click", function () {
      rail.classList.remove("is-open");
      menuButton.setAttribute("aria-expanded", "false");
    });
  });

  /* ---------- Scroll reveal ---------- */
  const revealTargets = document.querySelectorAll(".block-head, .eq-card, .calc, .loop, .schem-wrap, .tl-item, .bom, .debug, .proof, .world-grid, .crew, .takeaways, .verdict");
  revealTargets.forEach(function (element) {
    element.classList.add("reveal");
  });

  const revealObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-in");
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  revealTargets.forEach(function (element) {
    revealObserver.observe(element);
  });
})();
