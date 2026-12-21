/* Efek "Swarm" di sini ditulis sendiri, terinspirasi dari Swarm karya Joel Califa:
   beberapa kursor ber-nama membangun halaman elemen demi elemen saat di-scroll. */
document.addEventListener("DOMContentLoaded", () => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const rm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(hover:hover) and (pointer:fine)").matches;

  /* Menu HP, menu aktif, tahun */
  const nav = $("#nav"), btn = $("#burger");
  const set = (o) => { nav.classList.toggle("open", o); btn.setAttribute("aria-expanded", o); btn.textContent = o ? "Tutup" : "Menu"; };
  btn.addEventListener("click", () => set(!nav.classList.contains("open")));
  $$("a", nav).forEach((a) => a.addEventListener("click", () => set(false)));
  document.addEventListener("keydown", (e) => e.key === "Escape" && set(false));
  $("#yr").textContent = new Date().getFullYear();
  const links = $$("a", nav);
  const navIO = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) links.forEach((l) => l.classList.toggle("on", l.hash === "#" + e.target.id));
  }), { rootMargin: "-40% 0px -55% 0px" });
  links.forEach((l) => { const s = $(l.hash); s && navIO.observe(s); });

  /* Tema terang/gelap */
  const root = document.documentElement;
  $("#mode").addEventListener("click", () => {
    const dark = root.dataset.theme !== "light";
    const n = dark ? "light" : "dark";
    root.dataset.theme = n;
    try { localStorage.setItem("tema", n); } catch (e) {}
  });

  if (rm) return; // gerakan dikurangi: halaman tampil biasa

  /* Pita keahlian */
  const tags = $(".tags");
  tags.innerHTML += tags.innerHTML;
  tags.classList.add("mq");
  const wrap = document.createElement("div");
  wrap.className = "tagwrap";
  tags.parentNode.insertBefore(wrap, tags);
  wrap.appendChild(tags);
  $$("li", tags).slice(tags.children.length / 2).forEach((li) => li.setAttribute("aria-hidden", "true"));

  /* Bar scroll + garis waktu */
  const bar = document.createElement("div");
  bar.className = "bar";
  document.body.prepend(bar);
  const steps = $(".steps"), items = $$(".steps>li");
  let tick = false;
  const onScroll = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? Math.min(1, scrollY / max) : 0})`;
    const r = steps.getBoundingClientRect(), mid = innerHeight * 0.6;
    steps.style.setProperty("--p", Math.max(0, Math.min(1, (mid - r.top) / r.height)));
    items.forEach((li) => li.classList.toggle("on", li.getBoundingClientRect().top < mid));
    tick = false;
  };
  addEventListener("scroll", () => { if (!tick) { tick = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  /* ===== SWARM ===== */
  const TEXT = ".mega,.chip,.hello,h1,.slogan,.lead,h2,.about .cols p,.contact p,.eyebrow,.approach-card h3,.approach-card p";
  const SEL = ".mega,.chip,.hello,h1,.slogan,.lead,.actions,.photo,h2,.about .cols p,.edu li,.p,.stats li,.steps>li,.tagwrap,.contact p,.links a,.eyebrow,.approach-card";
  const wrapChars = (el) => {
    const out = [];
    const walk = (n) => [...n.childNodes].forEach((k) => {
      if (k.nodeType === 3) {
        const f = document.createDocumentFragment();
        [...k.textContent].forEach((ch) => {
          if (/\s/.test(ch)) return f.append(" ");
          const s = document.createElement("span"); s.className = "c"; s.textContent = ch; f.append(s); out.push(s);
        });
        k.replaceWith(f);
      } else if (k.nodeType === 1) walk(k);
    });
    walk(el);
    return out;
  };
  const tasks = $$(SEL).map((el) => {
    const text = el.matches(TEXT);
    const t = { el, text, st: 0, chars: text ? wrapChars(el) : [] };
    if (!text) el.classList.add("sw-h", "sw-t");
    return t;
  });
  document.documentElement.classList.add("sw-ready");

  const layer = document.createElement("div");
  layer.className = "sw"; layer.setAttribute("aria-hidden", "true");
  document.body.append(layer);
  const WHO = [["Adrian", "#ff5a36", "#fff"], ["Barista", "#f4f1ec", "#111"], ["Kode", "#4da3ff", "#04203d"], ["Kopi", "#ffb199", "#3a1206"]];
  const cs = WHO.slice(0, innerWidth < 700 ? 2 : 4).map(([name, col, tx], i) => {
    const el = document.createElement("div");
    el.className = "sw-c"; el.style.setProperty("--c", col); el.style.setProperty("--t", tx);
    el.innerHTML = '<svg width="20" height="20" viewBox="0 0 20 20"><path d="M2 1l15 7-6.5 2L8 17z" fill="var(--c)" stroke="#fff" stroke-width="1.4" stroke-linejoin="round"/></svg><b></b>';
    el.lastChild.textContent = name; layer.append(el);
    const x = innerWidth + 40, y = scrollY + 120 + i * 90;
    return { el, col, tx, x, y, ttx: x, tty: y, busy: false, res: null };
  });
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const go = (c, x, y) => new Promise((r) => { c.ttx = x; c.tty = y; c.res = r; setTimeout(() => { if (c.res === r) { c.res = null; r(); } }, 900); });
  let gen = 0;

  const reveal = (t) => {
    if (t.text) t.chars.forEach((s) => s.classList.add("on"));
    else {
      t.el.classList.remove("sw-h");
      setTimeout(() => { t.el.classList.remove("sw-t"); t.el.classList.add("done"); }, 700);
    }
  };
  async function run(c, t, g) {
    const dead = () => g !== gen, el = t.el;
    if (el.getBoundingClientRect().bottom < 0) return reveal(t); // sudah terlewat: langsung jadi
    const pos = () => { const r = el.getBoundingClientRect(); return { x: r.left + scrollX, y: r.top + scrollY, w: r.width, h: r.height }; };
    let p = pos();
    await go(c, p.x - 4, p.y - 4); if (dead()) return;
    p = pos();
    const box = document.createElement("div");
    box.className = "sw-box";
    box.style.cssText = `--c:${c.col};--t:${c.tx};left:${p.x}px;top:${p.y}px;width:0;height:0`;
    box.innerHTML = "<i></i>"; box.lastChild.textContent = `${Math.round(p.w)} × ${Math.round(p.h)}`;
    layer.append(box);
    requestAnimationFrame(() => { box.style.width = p.w + "px"; box.style.height = p.h + "px"; });
    await go(c, p.x + p.w, p.y + p.h); if (dead()) return box.remove();
    if (t.text) {
      const n = t.chars.length, per = Math.max(4, Math.min(35, 1400 / n));
      for (let i = 0; i < n; i += 3) {
        t.chars.slice(i, i + 3).forEach((s) => s.classList.add("on"));
        const q = t.chars[Math.min(i + 2, n - 1)].getBoundingClientRect();
        c.ttx = q.right + scrollX + 2; c.tty = q.bottom + scrollY;
        await wait(per * 3); if (dead()) return box.remove();
      }
    } else { reveal(t); await wait(450); }
    box.classList.add("out"); setTimeout(() => box.remove(), 400);
    c.ttx += 30 + Math.random() * 70; c.tty += Math.random() * 40;
  }
  (function frame() {
    cs.forEach((c) => {
      const dx = c.ttx - c.x, dy = c.tty - c.y;
      c.x += dx * 0.16; c.y += dy * 0.16;
      c.el.style.transform = `translate(${c.x}px,${c.y}px) rotate(${Math.max(-25, Math.min(25, dx * 0.08))}deg)`;
      if (c.res && Math.hypot(dx, dy) < 3) { const r = c.res; c.res = null; r(); }
    });
    const c = cs.find((c) => !c.busy), t = tasks.find((t) => t.st === 0);
    if (c && t && t.el.getBoundingClientRect().top < innerHeight - 30) {
      const g = gen; t.st = 1; c.busy = true;
      run(c, t, g).then(() => { if (g === gen) { t.st = 2; c.busy = false; } });
    }
    requestAnimationFrame(frame);
  })();

  const rebuild = () => {
    gen++;
    $$(".sw-box").forEach((b) => b.remove());
    tasks.forEach((t) => {
      t.st = 0;
      if (t.text) t.chars.forEach((s) => s.classList.remove("on"));
      else { t.el.classList.remove("done"); t.el.classList.add("sw-h", "sw-t"); }
    });
    cs.forEach((c, i) => { c.busy = false; c.res = null; c.x = c.ttx = innerWidth + 40; c.y = c.tty = 120 + i * 90; });
    scrollTo(0, 0);
  };
  const again = document.createElement("button");
  again.className = "sw-btn"; again.type = "button"; again.textContent = "Bangun ulang halaman";
  again.addEventListener("click", rebuild);
  document.body.append(again);
  document.addEventListener("keydown", (e) => { if (e.altKey && e.shiftKey && e.key.toLowerCase() === "s") rebuild(); });

  if (!fine) return; // efek di bawah hanya untuk mouse/trackpad

  /* Kursor sendiri: cincin, lampu sorot, tilt kartu, tombol magnet */
  const spot = document.createElement("div"), ring = document.createElement("div");
  spot.className = "spot"; ring.className = "ring";
  spot.setAttribute("aria-hidden", "true"); ring.setAttribute("aria-hidden", "true");
  document.body.append(spot, ring);
  let tx = 0, ty = 0, x = 0, y = 0;
  addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") return;
    tx = e.clientX; ty = e.clientY;
    ring.classList.add("show");
    spot.style.setProperty("--sx", tx + "px"); spot.style.setProperty("--sy", ty + "px");
    ring.classList.toggle("big", !!e.target.closest("a,button,.p"));
  }, { passive: true });
  document.addEventListener("pointerleave", () => ring.classList.remove("show"));
  (function loop() { x += (tx - x) * 0.18; y += (ty - y) * 0.18; ring.style.transform = `translate(${x}px,${y}px)`; requestAnimationFrame(loop); })();
  $$(".p").forEach((p) => {
    p.addEventListener("pointermove", (e) => {
      const r = p.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      p.style.setProperty("--mx", px * 100 + "%"); p.style.setProperty("--my", py * 100 + "%");
      if (p.classList.contains("done")) p.style.transform = `perspective(900px) rotateX(${(0.5 - py) * 5}deg) rotateY(${(px - 0.5) * 6}deg)`;
    });
    p.addEventListener("pointerleave", () => { p.style.transform = ""; });
  });
  $$(".btn,.links a").forEach((b) => {
    b.addEventListener("pointermove", (e) => {
      const r = b.getBoundingClientRect();
      b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.22}px,${(e.clientY - r.top - r.height / 2) * 0.3}px)`;
    });
    b.addEventListener("pointerleave", () => { b.style.transform = ""; });
  });
});
