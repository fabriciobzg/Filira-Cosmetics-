{
  // Violão que toca: cordas desenhadas em SVG e som sintetizado (Karplus-Strong)
  const svgNS = "http://www.w3.org/2000/svg";
  const group = document.getElementById("strings");
  const guitar = document.getElementById("guitar");
  const notesBox = document.getElementById("notes");
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Cordas soltas: Mi, Lá, Ré, Sol, Si, Mi
  const open = [82.41, 110.0, 146.83, 196.0, 246.94, 329.63];
  // Acorde de Sol maior
  const chordG = [98.0, 123.47, 146.83, 196.0, 246.94, 392.0];
  const widths = [3.2, 2.8, 2.4, 2, 1.6, 1.3];

  const lines = open.map((_, i) => {
    const xTop = 186 + i * 5.6;
    const xBottom = 172 + i * 11.2;
    const vis = document.createElementNS(svgNS, "line");
    const hit = document.createElementNS(svgNS, "line");
    for (const el of [vis, hit]) {
      el.setAttribute("x1", xTop); el.setAttribute("y1", 74);
      el.setAttribute("x2", xBottom); el.setAttribute("y2", 656);
    }
    vis.setAttribute("class", "string-line");
    vis.setAttribute("stroke-width", widths[i]);
    hit.setAttribute("class", "string-hit");
    hit.dataset.i = i;
    group.append(vis, hit);
    return vis;
  });

  let ctx = null;
  const audio = () => {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === "suspended") ctx.resume().catch(() => {});
    return ctx;
  };

  const pluckSound = (freq, when = 0) => {
    const ac = audio();
    if (!ac) return;
    const rate = ac.sampleRate;
    const len = Math.floor(rate * 2.2);
    const buf = ac.createBuffer(1, len, rate);
    const d = buf.getChannelData(0);
    const period = Math.round(rate / freq);
    for (let i = 0; i < period; i++) d[i] = Math.random() * 2 - 1;
    for (let i = period; i < len; i++) d[i] = 0.497 * (d[i - period] + d[i - period + 1]);
    const src = ac.createBufferSource();
    const gain = ac.createGain();
    src.buffer = buf;
    gain.gain.value = 0.35;
    src.connect(gain).connect(ac.destination);
    src.start(ac.currentTime + when);
  };

  const flyNote = (red) => {
    if (reduce) return;
    const n = document.createElement("span");
    n.className = "note" + (red ? " red" : "");
    n.textContent = Math.random() > 0.5 ? "♪" : "♫";
    n.style.left = 40 + Math.random() * 20 + "%";
    n.style.top = "48%";
    n.style.setProperty("--dx", (Math.random() * 160 - 80).toFixed(0) + "px");
    n.style.setProperty("--rot", (Math.random() * 40 - 20).toFixed(0) + "deg");
    notesBox.append(n);
    n.addEventListener("animationend", () => n.remove());
  };

  const vibrate = (i) => {
    const l = lines[i];
    l.classList.remove("on");
    void l.getBoundingClientRect();
    l.classList.add("on");
    setTimeout(() => l.classList.remove("on"), 700);
  };

  const pluck = (i, freq = open[i], when = 0) => {
    setTimeout(() => { vibrate(i); flyNote(i % 2 === 0); }, when * 1000);
    try { pluckSound(freq, when); } catch (e) {}
  };

  // Toque ou passar o dedo/mouse por cima das cordas
  let last = -1;
  const handle = (e) => {
    const t = e.target.closest ? e.target.closest(".string-hit") : null;
    if (!t) return;
    const i = Number(t.dataset.i);
    if (i === last && e.type !== "pointerdown") return;
    last = i;
    pluck(i);
  };
  group.addEventListener("pointerdown", handle);
  group.addEventListener("pointerover", (e) => { if (e.pointerType === "mouse" || e.buttons) handle(e); });
  group.addEventListener("pointerleave", () => { last = -1; });
  // No celular, arrastar o dedo pelas cordas
  guitar.addEventListener("touchmove", (e) => {
    const p = e.touches[0];
    const el = document.elementFromPoint(p.clientX, p.clientY);
    if (el && el.classList && el.classList.contains("string-hit")) {
      e.preventDefault();
      handle({ target: el, type: "touchmove" });
    }
  }, { passive: false });

  document.getElementById("strum").addEventListener("click", () => {
    chordG.forEach((f, i) => pluck(i, f, i * 0.045));
    guitar.classList.remove("shake");
    void guitar.getBoundingClientRect();
    guitar.classList.add("shake");
  });
}
