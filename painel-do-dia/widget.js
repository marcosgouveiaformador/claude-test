// Painel do dia: tarefas urgentes, próxima aula e prazo fixo mais próximo, lidos de painel.txt (Google Drive). Só lê.
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o }), pill = (label, color, { icon, font = 15, ...o }) => HStack({ spacing: 6, clip: "capsule", ...o }, icon ? Icon(icon, { font: 17, weight: "semibold", color }) : null, t(label, font, "semibold", { color, padding: { trailing: icon ? 4 : 0 } }));
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    main: (label, action, args, o = {}) => Button({ action, args }, pill(label, ground, { height: 40, padding: { horizontal: 16 }, background: ink, ...o })),
    quiet: (label, action, args, o = {}) => Button({ action, args }, pill(label, ink, { height: 32, padding: { horizontal: 12 }, border: { color: { color: ink, opacity: 0.2 }, width: 1 }, ...o })),
    round: (icon, label, action, args, o = {}) => Button({ action, args }, Icon(icon, { label, font: 17, color: gray, width: 32, height: 32, ...o })),
    tile: (name, o = {}) => Icon(name, { font: 20, color: accent, width: 36, height: 36, background: well, cornerRadius: 12, ...o }),
    hero: (label, value, font = 34, o = {}) => VStack({ align: "leading", spacing: 2 }, t(label, 15, "regular", { color: gray }), t(value, font, "bold", { contentTransition: "numericText", accentable: true, ...o })),
    pair: (title, line, font = 15, o = {}) => VStack({ align: "leading", spacing: font > 13 ? 6 : 4, maxWidth: "infinity", frameAlign: "leading" }, t(title, font, "semibold", o), line ? t(line, font, "regular", { color: gray, ...o }) : null),
    chip: (value, font = 15, o = {}) => t(value, font, "bold", { color: ground, background: accent, cornerRadius: 10, height: 36, padding: { horizontal: 8 }, ...o }),
    box: (o, ...kids) => VStack({ align: "leading", spacing: 6, padding: 12, background: well, cornerRadius: 16, ...o }, kids),
    root: { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, lineGap: 3, padding: 4, ...FULL } }; };

const { gray, accent, t, second, round, root } = system({ ground: { light: "#9E0117", dark: "#69040D" }, well: { light: "#810010", dark: "#4F0107" }, ink: "#FFFFFF", gray: { light: "#FFFFFFC7", dark: "#FFFFFFB8" }, accent: "#FFD57B", muted: { light: "#FFFFFFBF", dark: "#FFFFFF9E" } });

const DAY = 86400000;
const dayAt = (year, month, day) => Date.UTC(year, month - 1, day) / DAY;
const FORMATS = new Map(), formatOf = (locale, options) => { const key = locale + JSON.stringify(options); if (!FORMATS.has(key)) FORMATS.set(key, new Intl.DateTimeFormat(locale, options)); return FORMATS.get(key); };
const dayOf = (when, zone) => {
  if (typeof when === "string" && /^\d{4}-\d{2}-\d{2}([T ][\d:.]+)?$/.test(when)) return dayAt(+when.slice(0, 4), +when.slice(5, 7), +when.slice(8, 10));
  if (typeof when === "number" && Math.abs(when) < 1e7) return when;
  const date = new Date(typeof when === "number" && when >= 1e9 && when < 4e9 ? when * 1000 : when ?? NaN), p = {};
  if (isNaN(date)) return NaN;
  for (const { type, value } of formatOf("en-US", { timeZone: zone, year: "numeric", month: "numeric", day: "numeric" }).formatToParts(date)) p[type] = +value;
  return dayAt(p.year, p.month, p.day);
};
const partsOf = day => { const d = new Date(day * DAY); return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, n: d.getUTCDate(), weekday: d.getUTCDay() }; };
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });

const FOLDER = "1vygqubhHSpcCASmxpAv0sItgGQNc1YJX";
const EVERY = 30, LEFT = { maxWidth: "infinity", frameAlign: "leading" };
const DIAS = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"], MESES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];

// base64 e UTF-8 à mão: o motor não tem atob nem TextDecoder.
const B64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
const unbase64 = s => { const out = []; let buf = 0, bits = 0;
  for (const ch of s) { const v = B64.indexOf(ch === "-" ? "+" : ch === "_" ? "/" : ch); if (v < 0) continue;
    buf = (buf << 6) | v; bits += 6; if (bits >= 8) { bits -= 8; out.push((buf >> bits) & 255); buf &= (1 << bits) - 1; } }
  return out; };
const utf8 = b => { let s = "", i = 0;
  while (i < b.length) { const c = b[i++]; let cp;
    if (c < 0x80) cp = c; else if (c < 0xE0) cp = ((c & 31) << 6) | (b[i++] & 63);
    else if (c < 0xF0) cp = ((c & 15) << 12) | ((b[i++] & 63) << 6) | (b[i++] & 63);
    else cp = ((c & 7) << 18) | ((b[i++] & 63) << 12) | ((b[i++] & 63) << 6) | (b[i++] & 63);
    s += String.fromCodePoint(cp); }
  return s; };

const str = v => (typeof v === "string" ? v.trim() : typeof v === "number" ? String(v) : "");
const arr = v => (Array.isArray(v) ? v : []);
const hm = v => (/^\d{1,2}:\d{2}/.test(str(v)) ? str(v).slice(0, 5) : "");
const msAt = (d, h) => { if (!/^\d{4}-\d{2}-\d{2}/.test(d)) return NaN; const [hh, mm] = (h || "00:00").split(":").map(Number); return new Date(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8, 10), hh, mm).getTime(); };
const startOf = a => msAt(a.data, a.inicio), endOf = a => msAt(a.data, a.fim || a.inicio) || startOf(a);
const dia = (day, today) => { if (day === today) return "Hoje"; if (day === today + 1) return "Amanhã"; const p = partsOf(day); return DIAS[p.weekday] + ", " + p.n + " " + MESES[p.month - 1]; };
const curto = day => { const p = partsOf(day); return p.n + "/" + p.month; };
const prazoDe = (iso, today) => { const d = dayOf(iso); if (isNaN(d)) return "Sem prazo";
  if (d < today) return today - d === 1 ? "Atrasada 1 dia" : "Atrasada " + (today - d) + " dias";
  return d === today ? "Até hoje" : d === today + 1 ? "Até amanhã" : "Até " + dia(d, today).toLowerCase(); };
const urgentes = n => (n === 1 ? "1 tarefa urgente" : n + " tarefas urgentes");

// O que mostrar agora, calculado a cada imagem pelo relógio.
const agora = ctx => { const s = ctx.state, today = dayOf(ctx.now, ctx.timeZone);
  const aulas = s.aulas.filter(a => endOf(a) > ctx.now);
  const g = { today, aula: aulas[0] || null, depois: aulas.slice(1), prazos: s.prazos.filter(p => dayOf(p.data) >= today) };
  g.aulaTxt = aulaTxt(g.aula, ctx.now, today); return g; };

const stamp = (n, d, font) => ZStack({ width: d, height: d, label: "Tarefas urgentes" },
  Circle({ stroke: accent, lineWidth: d > 40 ? 4 : 2.5 }),
  n > 0 ? t(n > 99 ? "99+" : n, font, "bold", { color: accent, contentTransition: "numericText", accentable: true, minScale: 0.7 }) : Icon("check", { font: Math.round(font * 0.8), weight: "bold", color: accent }));

// Próxima aula numa linha: "Seg, 4 jan, 10:00 · 26.0225"; prazo fixo: a data e o texto em até 3 linhas.
const aulaTxt = (a, now, today) => !a ? "Sem aulas marcadas" : (startOf(a) <= now ? "Agora, até " + a.fim : dia(dayOf(a.data), today) + ", " + a.inicio) + (a.curso ? " · " + a.curso : "");
const info = g => { const p = g.prazos[0];
  return VStack({ align: "leading", spacing: 10, ...LEFT },
    HStack({ spacing: 8, ...LEFT }, t("Aula", 13, "regular", { color: gray, width: 44, frameAlign: "leading" }), t(g.aulaTxt, 13, "semibold", LEFT)),
    HStack({ spacing: 8, align: "top", height: 70, ...LEFT }, t("Prazo", 13, "regular", { color: gray, width: 44, frameAlign: "leading" }),
      VStack({ align: "leading", spacing: 6, ...FULL, frameAlign: "topLeading" }, t(p ? dia(dayOf(p.data), g.today) : "Sem prazos à vista", 13, "semibold", LEFT),
        p ? t(p.o, 13, "regular", { privacy: true, lineLimit: 3, textAlign: "leading", ...LEFT }) : null))); };

const refresh = (o = {}) => round("arrow-clockwise", "Atualizar", "refresh", {}, o);
const curtoPrazo = (iso, today) => { const d = dayOf(iso); if (isNaN(d)) return "—"; if (d < today) return "Atrasada"; if (d === today) return "Hoje"; if (d === today + 1) return "Amanhã"; const p = partsOf(d); return p.n + " " + MESES[p.month - 1]; };

// style: "small" (título em 3 linhas e prazo por baixo), "chip" (prazo curto à esquerda), "full" (título em 2 linhas, prazo e curso por baixo).
const tarefas = (ctx, head, rh, style) => { const s = ctx.state, today = dayOf(ctx.now, ctx.timeZone);
  if (!s.tasks.length) { const [ic, a, b] = !s.at ? ["hourglass", ctx.loadError ? "Sem dados agora" : "A abrir", "Painel do dia"] : s.missing ? ["file", "Sem painel.txt", "Na pasta do Drive"] : ["check-circle", "Nada urgente", "Bom trabalho"];
    return VStack({ align: "leading", spacing: 4, ...FULL, frameAlign: "leading" }, Icon(ic, { font: 20, color: accent }), t(a, 15, "semibold"), second(b, 13)); }
  const row = x => { const late = !isNaN(dayOf(x.prazo)) && dayOf(x.prazo) <= today, ink = { color: late ? accent : gray };
    const title = n => t(x.titulo, 13, "semibold", { privacy: true, lineLimit: n, textAlign: "leading", ...LEFT });
    if (style === "chip") return HStack({ spacing: 8, align: "top", height: rh, ...LEFT }, t(curtoPrazo(x.prazo, today), 13, "semibold", { ...ink, width: 64, frameAlign: "leading" }), title(2));
    return VStack({ align: "leading", spacing: 6, height: rh, ...LEFT, frameAlign: "topLeading" }, title(style === "small" ? 3 : 2),
      t(prazoDe(x.prazo, today) + (style === "full" && x.curso ? " · " + x.curso : ""), 13, late ? "semibold" : "regular", { ...ink, ...LEFT })); };
  return List({ id: "tarefas", spacing: 0 }, head, s.tasks.map(row)); };

const topo = (n, withRefresh) => HStack({ spacing: 12, height: 48, ...LEFT }, stamp(n, 48, 20),
  t(n === 1 ? "Tarefa urgente" : "Tarefas urgentes", 17, "semibold", LEFT),
  withRefresh ? refresh({ frameAlign: "topTrailing", height: 48 }) : null);

const seguintes = (g, n) => VStack({ align: "leading", spacing: 4, ...LEFT }, t("Aulas seguintes", 13, "regular", { color: gray }),
  g.depois.length ? g.depois.slice(0, n).map(a => t(dia(dayOf(a.data), g.today) + ", " + a.inicio + " · " + a.curso, 13, "regular", LEFT)) : t("Nada marcado", 13, "regular", LEFT));

widget = {
  layout: 2,
  initialState: { tasks: [], n: 0, aulas: [], prazos: [], at: 0, missing: false },
  refreshMinutes: EVERY,
  leftOut: { small: ["refresh"] },
  async load(ctx) {
    const r = await connector.call("search_files", { query: "parentId = '" + FOLDER + "' and title contains 'painel.txt' and trashed = false", orderBy: "modifiedTime desc", pageSize: 1, excludeContentSnippets: true });
    const files = r.data && JSON.stringify(r.data) === "{}" ? [] : r.data && r.data.files;
    if (!Array.isArray(files)) throw new Error("search_files gave another shape");
    const f = files.find(x => x && x.id);
    if (!f) { Object.assign(ctx.state, { tasks: [], n: 0, aulas: [], prazos: [], missing: true, at: ctx.now }); return; }
    const c = await connector.call("read_file_content", { fileId: String(f.id) });
    const raw = c.data && typeof c.data.fileContent === "string" ? c.data.fileContent.trim() : null;
    if (raw === null) throw new Error("read_file_content gave another shape");
    const j = JSON.parse(raw[0] === "{" ? raw : utf8(unbase64(raw)));
    if (!j || typeof j !== "object") throw new Error("painel.txt has another shape");
    const today = dayOf(ctx.now, ctx.timeZone), key = x => { const d = dayOf(x.prazo); return isNaN(d) ? 1e9 : d; };
    const urg = arr(j.tarefas).filter(x => x && str(x.urgencia).toLowerCase() === "alta" && str(x.titulo))
      .map(x => ({ titulo: str(x.titulo), curso: str(x.curso), prazo: str(x.prazo).slice(0, 10) })).sort((a, b) => key(a) - key(b));
    const aulas = arr(j.aulas).filter(a => a && /^\d{4}-\d{2}-\d{2}$/.test(str(a.data)) && hm(a.inicio))
      .map(a => ({ data: str(a.data), inicio: hm(a.inicio), fim: hm(a.fim), curso: str(a.curso), uc: str(a.uc) }))
      .filter(a => endOf(a) > ctx.now).sort((a, b) => startOf(a) - startOf(b)).slice(0, 8);
    const prazos = arr(j.prazos).filter(p => p && !isNaN(dayOf(str(p.data).slice(0, 10))) && dayOf(str(p.data).slice(0, 10)) >= today)
      .map(p => ({ data: str(p.data).slice(0, 10), o: str(p.o) })).sort((a, b) => dayOf(a.data) - dayOf(b.data)).slice(0, 5);
    Object.assign(ctx.state, { tasks: urg.slice(0, 3), n: urg.length, aulas, prazos, missing: false, at: ctx.now });
  },
  timeline(ctx) { const out = [];
    for (const a of ctx.state.aulas.slice(0, 2)) for (const at of [startOf(a) - 3600000, startOf(a), endOf(a)]) if (at > ctx.now) out.push({ at, state: {} });
    return out.concat(midnights(ctx.now, 2)).sort((x, y) => x.at - y.at).slice(0, 6); },
  relevantNow(ctx) { const a = agora(ctx).aula; return !!a && startOf(a) - 3600000 <= ctx.now && ctx.now < endOf(a); },
  actions: { async refresh(ctx) { await widget.load(ctx); } },
  extraWide: ctx => widget.render(ctx),
  lockScreen: {
    circular: ctx => VStack({ spacing: 0 }, Icon("warning", { font: 15 }), Text(String(ctx.state.n), { font: 22, weight: "bold", lineLimit: 1, minScale: 0.6 })),
    rectangular: ctx => { const g = agora(ctx), l1 = g.aulaTxt;
      return VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" },
        Text("Painel do dia", { font: 15, weight: "semibold", lineLimit: 1 }),
        Text(urgentes(ctx.state.n), { font: 15, lineLimit: 1, minScale: 0.6 }),
        Text(g.aula ? "Aula: " + l1 : "Sem aulas marcadas", { font: 15, lineLimit: 1, minScale: 0.6, color: "secondary" })); },
    inline: ctx => { const a = agora(ctx).aula; return Text(ctx.state.n + " urgentes" + (a ? " · aula " + curto(dayOf(a.data)) : "")); },
  },
  render(ctx) {
    const f = ctx.family, s = ctx.state, H = ctx.height, W = ctx.width, g = agora(ctx);
    const pitch = avail => Math.min(56, Math.floor(avail / Math.max(1, Math.floor(avail / 48))));
    if (f === "small") {
      // Small: 1 página de cada vez — o resumo, cada tarefa urgente e o prazo fixo.
      const a = g.aula, quando = !a ? "Sem aulas" : startOf(a) <= ctx.now ? "Aula agora" : "Aula " + curto(dayOf(a.data)) + ", " + a.inicio;
      const rh = H - 40 - 24, p = g.prazos[0], page = (label, body, o = {}) => VStack({ align: "leading", spacing: 4, height: rh, ...LEFT, frameAlign: "topLeading" },
        t(label, 13, "semibold", { color: accent, ...LEFT }), t(body, 13, "regular", { lineLimit: 5, minScale: 0.85, textAlign: "leading", ...LEFT, ...o }));
      const resumo = VStack({ align: "leading", spacing: 6, height: rh, ...LEFT, frameAlign: "topLeading" }, stamp(s.n, 44, 20),
        t(s.n === 1 ? "Urgente" : "Urgentes", 15, "semibold", LEFT), t(quando, 13, "regular", { color: gray, ...LEFT }));
      return VStack({ ...root, spacing: 0 }, List({ id: "tarefas", spacing: 0 }, resumo,
        s.tasks.map(x => page(curtoPrazo(x.prazo, g.today), x.titulo, { privacy: true })),
        p ? page("Prazo " + curto(dayOf(p.data)), p.o, { privacy: true }) : null));
    }
    if (f === "medium") {
      const head = Header({ height: 32, padding: { trailing: 32 } }, HStack({ spacing: 8, ...LEFT }, stamp(s.n, 28, 15), t(s.n === 1 ? "Tarefa urgente" : "Tarefas urgentes", 15, "semibold", LEFT)));
      return ZStack({ ...root, align: "topTrailing" }, VStack({ spacing: 0, ...FULL }, tarefas(ctx, head, Math.floor((H - 40 - 32) / 2), "chip")), refresh({ height: 32, frameAlign: "trailing" }));
    }
    if (f === "extraWide") {
      const col = (W - 40 - 32) / 2, head = Header({ height: 32 }, t("A tratar primeiro", 17, "semibold", LEFT), refresh({ frameAlign: "trailing" }));
      return HStack({ ...root, spacing: 32, align: "top" },
        VStack({ align: "leading", spacing: 12, width: col, maxHeight: "infinity", frameAlign: "top" }, topo(s.n, false), info(g), seguintes(g, 6), Spacer({ minLength: 0 })),
        VStack({ align: "leading", spacing: 0, width: col, maxHeight: "infinity" }, tarefas(ctx, head, pitch(H - 40 - 32), "chip")));
    }
    const xl = f === "extraLarge", head = Header({ height: 32 }, t("A tratar primeiro", 17, "semibold", LEFT));
    const rh = pitch(H - 40 - 48 - 96 - 24 - 32 - (xl ? 12 + 116 : 0));
    return VStack({ ...root, spacing: 12, align: "leading" }, topo(s.n, true), info(g), xl ? seguintes(g, 5) : null, tarefas(ctx, head, rh, "chip"));
  },
};
