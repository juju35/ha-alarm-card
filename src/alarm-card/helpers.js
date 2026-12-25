// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
import { ICONS } from "./header.js";
import { MODES, MODE_ICON } from "./core.js";
import { STRINGS } from "./i18n/strings.js";

export const esc = (v) =>
  String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

export const lang = (hass, config) => {
  const l = config?.language || (hass && (hass.locale?.language || hass.language)) || "en";
  return STRINGS[l] ? l : STRINGS[l.split("-")[0]] ? l.split("-")[0] : "en";
};

// Locale for Intl: Home Assistant's full locale when it is the card's language (pt-BR keeps Brazilian formats),
// else the card's language. A bare "pt" is Home Assistant's European Portuguese: Intl reads it as Brazilian.
export const intlLang = (hass, config) => {
  const l = lang(hass, config);
  const full = config?.language ? "" : (hass && (hass.locale?.language || hass.language)) || "";
  const base = l.split("-")[0];
  let out = l;
  if (full && full.split("-")[0] === base && !(l === "sr" && /-Latn\b/.test(full))) out = full;
  return out === "pt" ? "pt-PT" : out;
};

// 12 / 24 h clock from the Home Assistant profile (time_format): "12", "24", "system" (the browser's own
// locale) or "language" (the card's language, the Intl default: undefined).
export const hour12Of = (hass) => {
  const tf = hass?.locale?.time_format;
  if (tf === "12") return true;
  if (tf === "24") return false;
  if (tf === "system") return new Intl.DateTimeFormat(undefined, { hour: "numeric" }).resolvedOptions().hour12;
  return undefined;
};

export const t = (hass, config, key, vars = {}) =>
  String(STRINGS[lang(hass, config)][key] ?? STRINGS.en[key] ?? key).replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? "");

export const svgIcon = (path, cls = "") => `<svg class="icon ${cls}" viewBox="0 0 24 24"><path d="${path}"/></svg>`;

// Seconds → "45 s" / "1:05" countdown.
export const fmtCountdown = (sec) => {
  const s = Math.max(0, Math.ceil(sec));
  return s < 60 ? `${s} s` : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};

// Seconds → "12 min", "3 h 05", "2 d" (units from the strings).
export const fmtDuration = (sec, tr) => {
  const m = Math.floor(sec / 60);
  if (m < 60) return `${Math.max(1, m)} ${tr("min")}`;
  const h = Math.floor(m / 60);
  if (h < 24) return m % 60 ? `${h} ${tr("h")} ${String(m % 60).padStart(2, "0")}` : `${h} ${tr("h")}`;
  return `${Math.floor(h / 24)} ${tr("d")}`;
};

// Alarmo writes "2026-08-09 19:28:27" (local time, no zone): read it as local time.
export const parseTime = (v) => {
  if (!v) return NaN;
  return Date.parse(/^\d{4}-\d\d-\d\d \d/.test(v) ? v.replace(" ", "T") : v);
};

export const RTF = {};
export const ago = (l, ms, now = Date.now()) => {
  if (!Number.isFinite(ms)) return null;
  const diff = (ms - now) / 1000;
  const rtf = (RTF[l] ??= new Intl.RelativeTimeFormat(l, { numeric: "auto" }));
  const abs = Math.abs(diff);
  if (abs < 3600) return rtf.format(Math.round(diff / 60), "minute");
  if (abs < 86400) return rtf.format(Math.round(diff / 3600), "hour");
  return rtf.format(Math.round(diff / 86400), "day");
};

// State → color class: off (disarmed), the mode of an armed panel, wait (arming / pending), alarm, idle.
export const stateClass = (state) => {
  const s = String(state || "");
  if (s === "disarmed") return "off";
  if (s === "triggered") return "alarm";
  if (/^(arming|pending|disarming)$/.test(s)) return "wait";
  // Only the known modes: the result goes unescaped into class attributes.
  const mode = s.startsWith("armed_") ? s.slice(6).replace("custom_bypass", "custom") : "";
  return /^(home|away|night|vacation|custom)$/.test(mode) ? mode : "idle";
};

// The `modes` option with the optional arm_ prefix added and duplicates removed ("away" and "arm_away" are one
// mode). Anything but a list is returned as is.
export const armModes = (modes) =>
  Array.isArray(modes) ? [...new Set(modes.map((m) => (String(m).startsWith("arm_") ? String(m) : `arm_${m}`)))] : modes;

// Arm modes the panel supports, in button order, narrowed to `modes` when set.
export const supportedModes = (stateObj, modes) => {
  const f = Number(stateObj?.attributes?.supported_features) || 0;
  const all = MODES.filter(([, bit]) => f & bit).map(([m]) => m);
  const wanted = Array.isArray(modes) ? armModes(modes) : [];
  return wanted.length ? wanted.filter((m) => all.includes(m)) : all;
};

// Seconds left of the exit (arming) or entry (pending) delay: Alarmo's `delay` from the last change, or the
// `expiration` attribute some integrations set ({ left, total } in seconds, total null when unknown). null
// when no delay is known.
export const remaining = (stateObj, now = Date.now()) => {
  if (!stateObj || !/^(arming|pending)$/.test(stateObj.state)) return null;
  const a = stateObj.attributes || {};
  const exp = parseTime(a.expiration);
  if (Number.isFinite(exp)) return { left: Math.max(0, (exp - now) / 1000), total: null };
  const delay = Number(a.delay);
  const start = Date.parse(stateObj.last_changed);
  if (!(delay > 0) || !Number.isFinite(start)) return null;
  return { left: Math.max(0, delay - (now - start) / 1000), total: delay };
};

// Sensor device class → [group, closed/clear icon, open/detected icon].
export const SENSOR_KIND = {
  door: ["opening", ICONS.door, ICONS.door_open],
  window: ["opening", ICONS.window, ICONS.window_open],
  garage_door: ["opening", ICONS.garage, ICONS.garage],
  opening: ["opening", ICONS.door, ICONS.door_open],
  motion: ["motion", ICONS.motion, ICONS.motion],
  occupancy: ["motion", ICONS.motion, ICONS.motion],
  presence: ["motion", ICONS.motion, ICONS.motion],
  smoke: ["problem", ICONS.smoke, ICONS.smoke_alert],
  moisture: ["problem", ICONS.water, ICONS.water],
};

// `sensors`, `cameras` and `buttons` items: "domain.x" or { entity, name }.
export const normalize = (items) =>
  (Array.isArray(items) ? items : [])
    .map((e) => (typeof e === "string" ? { entity: e } : e))
    .filter((e) => e?.entity);

// The `buttons` a tap acts on: [service domain, service] per entity domain. The ones that toggle show their state.
export const BUTTON_ACTIONS = {
  switch: ["homeassistant", "toggle"],
  light: ["homeassistant", "toggle"],
  fan: ["homeassistant", "toggle"],
  input_boolean: ["homeassistant", "toggle"],
  siren: ["homeassistant", "toggle"],
  button: ["button", "press"],
  input_button: ["input_button", "press"],
  script: ["script", "turn_on"],
  scene: ["scene", "turn_on"],
};
export const BUTTON_RUNS = new Set(["button", "input_button", "script", "scene"]);

// Lock features (LockEntityFeature.OPEN = 1) and states.
export const LOCK_OPEN = 1;
export const LOCK_UNSAFE = new Set(["unlocked", "open", "opening", "unlocking", "jammed"]);
export const LOCK_MOVING = new Set(["locking", "unlocking", "opening"]);

// Alarmo's open_sensors / bypassed_sensors: { entity_id: state } or a list of entity ids.
// The panel used when the config names none: the first alarm_control_panel alphabetically. Shared by the
// card and the visual editor, so both show the same panel whatever the order of hass.states.
export const firstPanel = (hass) =>
  hass?.states
    ? Object.keys(hass.states)
        .filter((id) => id.startsWith("alarm_control_panel."))
        .sort()[0]
    : undefined;

export const entityList = (v) => (Array.isArray(v) ? v : v && typeof v === "object" ? Object.keys(v) : []);

// The arm mode of an `alarmo_failed_to_arm` event: its `command` ("arm_away"), or its `mode` ("away"). null
// when it names no known mode (the result goes into class attributes).
export const failedMode = (d) => {
  const cmd = String(d?.command || "");
  const m = cmd.startsWith("arm_") ? cmd : d?.mode ? `arm_${String(d.mode).replace(/^armed_/, "")}` : "";
  const mode = m === "arm_custom" ? "arm_custom_bypass" : m;
  return MODE_ICON[mode] ? mode : null;
};

// An `alarmo_failed_to_arm` event is answered with the code just typed only this long after the card sent
// the arming: later, the code pad asks again.
export const FAILED_ARM_MS = 15000;

// The same refusal reaches every card showing the panel: one card only shows its popup. The card that sent
// the arming takes it (from another card that showed it first); else the first card to get it. Keyed on the
// event's time (`time_fired`), the last few kept.
export const failedClaims = new Map();
export const claimFailure = (key, card, mine) => {
  const other = failedClaims.get(key);
  if (other && other !== card) {
    if (!mine || other.mine) return false;
    if (other.card._confirm?.failKey === key) other.card._closeConfirm(false);
  }
  failedClaims.set(key, { card, mine });
  while (failedClaims.size > 20) failedClaims.delete(failedClaims.keys().next().value);
  return true;
};

// Activity: the panel's arm / disarm / trigger changes from the logbook, newest first. Entries are
// { when (s), state, context_user_id, context_name }.
export const ACTIVITY_STATES = /^(armed_\w+|disarmed|triggered)$/;
export const activityEntries = (list, count) =>
  (Array.isArray(list) ? list : [])
    .filter((e) => ACTIVITY_STATES.test(String(e?.state ?? "")) && Number.isFinite(Number(e.when)))
    .sort((a, b) => b.when - a.when)
    .slice(0, count);

// Who armed or disarmed, as the panel recorded it (changed_by: the user of the code, Alarmo's), matched to each
// logbook entry by state and time (within 5 s), from the panel's history with attributes ({ s, a, lc, lu }). A
// trigger keeps its logbook origin: changed_by still names who armed it then.
export const CHANGED_BY_STATES = /^(armed_\w+|disarmed)$/;
export const activityChangedBy = (list, history) => {
  const points = (Array.isArray(history) ? history : [])
    .map((p) => ({ when: Number(p?.lc ?? p?.lu), state: String(p?.s ?? ""), by: p?.a?.changed_by }))
    .filter((p) => p.by && Number.isFinite(p.when) && CHANGED_BY_STATES.test(p.state));
  if (!points.length) return list;
  return list.map((e) => {
    if (!CHANGED_BY_STATES.test(String(e?.state ?? ""))) return e;
    const hit = points.find((p) => p.state === e.state && Math.abs(p.when - Number(e.when)) < 5);
    return hit ? { ...e, changed_by: String(hit.by) } : e;
  });
};

// Same values, compared by identity: used to skip a render when nothing the card shows has changed.
export const sameSig = (a, b) => !!a && !!b && a.length === b.length && a.every((v, i) => v === b[i]);

// Patch the shadow DOM in place from the new HTML (as in ha-presence-card): nodes whose tag is unchanged are
// kept, so keyboard focus, hover, the code input and CSS animations survive an update. Rows carry a data-key
// and are matched by it, other nodes by position.
export const patchAttrs = (cur, next) => {
  for (const { name } of [...cur.attributes]) if (!next.hasAttribute(name)) cur.removeAttribute(name);
  for (const { name, value } of next.attributes) if (cur.getAttribute(name) !== value) cur.setAttribute(name, value);
};
export const keyOf = (n) => (n.nodeType === 1 ? n.getAttribute("data-key") : null);
export const sameNode = (a, b) => !!a && a.nodeType === b.nodeType && a.nodeName === b.nodeName;
export const patchChildren = (cur, next) => {
  const old = [...cur.childNodes];
  const fresh = [...next.childNodes];
  const byKey = new Map();
  for (const o of old) {
    const k = keyOf(o);
    if (k !== null && !byKey.has(k)) byKey.set(k, o);
  }
  const used = new Set();
  fresh.forEach((n, i) => {
    const k = keyOf(n);
    let o = k !== null ? byKey.get(k) : old[i];
    if (!sameNode(o, n) || used.has(o) || (k === null && keyOf(o) !== null)) o = null;
    const ref = cur.childNodes[i] ?? null;
    if (!o) {
      cur.insertBefore(n, ref);
      return;
    }
    used.add(o);
    if (o !== ref) cur.insertBefore(o, ref);
    if (n.nodeType === 1) {
      patchAttrs(o, n);
      patchChildren(o, n);
    } else if (o.nodeValue !== n.nodeValue) o.nodeValue = n.nodeValue;
  });
  while (cur.childNodes.length > fresh.length) cur.removeChild(cur.lastChild);
};
// See .strut in BASE_STYLE: sizes the card in parents sized by their content.
export const STRUT = `<div class="strut" aria-hidden="true">${"<i></i>".repeat(10)}</div>`;
// The width of an element's whole text in fractional pixels, even while an ellipsis cuts it.
export const textWidth = (el) => {
  const range = document.createRange();
  range.selectNodeContents(el);
  return range.getBoundingClientRect().width || el.scrollWidth;
};

export const morph = (root, html) => {
  const tpl = document.createElement("template");
  tpl.innerHTML = html;
  patchChildren(root, tpl.content);
};

// Card logo: a shield sending out radar waves, drawn in the accent color on a round tinted badge like the other
// ha-* cards.
export const logo = (label) => `<div class="badge"><svg class="icon" viewBox="6 6 36 36" role="img" aria-label="${esc(label)}">
  <path d="M24 8 11 13.5v9c0 8.3 5.5 15.4 13 17.5 7.5-2.1 13-9.2 13-17.5v-9Z" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round"/>
  <circle cx="24" cy="24" r="2.6"/>
  <path d="M20.3 20.3a5.2 5.2 0 0 0 0 7.4M27.7 20.3a5.2 5.2 0 0 1 0 7.4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
  <path d="M17.2 17.2a9.6 9.6 0 0 0 0 13.6M30.8 17.2a9.6 9.6 0 0 1 0 13.6" fill="none" stroke="currentColor" stroke-opacity=".55" stroke-width="2" stroke-linecap="round"/>
</svg></div>`;

// Big state shield of the full card (and the small one of the mini card): an enamelled shield in the state colour, light
// at the top left and deep at the bottom right, its padlock open while disarmed. A gleam glides across; while a delay runs
// a thin ring draws itself, when armed a soft "secured" halo breathes out, and when the alarm goes off the shield flashes,
// its glow swells and shockwaves burst past it. The state colours are set in CSS (WebKit/Safari-safe). The gradient/clip
// ids carry `uid` (the card instance), so that they stay unique even outside a shadow root.
const SC_PATH = "M60 20 32 32v20c0 18.4 12 34.2 28 38.8 16-4.6 28-20.4 28-38.8V32Z";
export const shield = (state, uid = 0) => `<div class="shield ${stateClass(state)}"><svg class="sc" viewBox="0 0 120 120" aria-hidden="true">
  <defs>
    <clipPath id="sc-clip-${uid}"><path d="${SC_PATH}"/></clipPath>
    <linearGradient id="sc-fill-${uid}" x1="0" y1="0" x2="1" y2="1"><stop class="sc-light" offset="0"/><stop class="sc-main" offset=".45"/><stop class="sc-deep" offset="1"/></linearGradient>
    <linearGradient id="sc-gleam-${uid}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".5"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
  </defs>
  <g transform="translate(60 56) scale(1.45) translate(-60 -56)"><g class="sc-body">
    <path d="${SC_PATH}" fill="url(#sc-fill-${uid})"/>
    <g clip-path="url(#sc-clip-${uid})">
      <path class="sc-half" d="M60 20h28v72H60Z"/>
      <circle class="sc-secure" cx="60" cy="56" r="22"/>
      <circle class="sc-ringdraw" cx="60" cy="56" r="25" stroke-dasharray="170" pathLength="170" transform="rotate(-90 60 56)"/>
      <rect class="sc-gleam" x="40" y="14" width="16" height="92" fill="url(#sc-gleam-${uid})" transform="skewX(-16)"/>
    </g>
    <path class="sc-ring" d="${SC_PATH}"/>
    <path class="sc-highlight" d="M36.5 34.5 56 26"/>
    <path class="sc-lock-shackle" d="M53.6 53v-5.4a6.4 6.4 0 0 1 12.8 0V53"/>
    <rect class="sc-lock" x="49.5" y="52" width="21" height="17" rx="3.6"/>
    <path class="sc-keyhole" d="M60 59.4v4.4"/>
  </g></g>
  <circle class="sc-shock s1" cx="60" cy="56" r="22"/>
  <circle class="sc-shock s2" cx="60" cy="56" r="22"/>
</svg></div>`;

// ---------------------------------------------------------------------------
// Illustrated header: a watched garden at the right of a 90 px banner, around the big state shield. The left of the
// banner stays calm: the card's text sits there. The garden is drawn in a 260 × 80 picture (the 10 px of grass under it
// are CSS, edge to edge); what follows the state takes its colour from var(--c), set in CSS only (WebKit/Safari-safe).
// ---------------------------------------------------------------------------

// The badge's MDI icon for each state (Home Assistant's own alarm icons).
export const STATE_ICON = {
  off: ICONS.shield_off,
  home: ICONS.shield_home,
  away: ICONS.shield_lock,
  night: ICONS.shield_moon,
  vacation: ICONS.shield_airplane,
  custom: ICONS.security,
  wait: ICONS.shield_sync,
  alarm: ICONS.bell_ring,
  idle: ICONS.shield_off,
};

// Night picture: forced by illustration_theme, else Home Assistant's dark mode alone (a light theme keeps the day
// picture after sunset).
export const isNight = (hass, config) => {
  const theme = config?.illustration_theme;
  if (theme === "night") return true;
  if (theme === "day") return false;
  return !!hass?.themes?.darkMode;
};

// The banner picture: the big state shield in a garden, sending out its waves, and a camera on its mast. Hills and clouds
// (stars and the moon at night) behind. Drawn in a 260 × 80 picture anchored at the banner's right, its centre on the
// shield, clipped at the text's right edge (parts too close to the text are left out on narrow cards).
// Disarmed: still, the camera looking down. Armed: in the state colour, the shield's waves going out, the camera filming and
// turning (infrared LEDs at night). Delay: amber, faster waves. Triggered: red, the shield flashing, the camera restless.
const AL_CX = 220;
const AL_CY = 40;
const alTree = (x, k) => `<g transform="translate(${x} 80) scale(${k})"><path d="M-2.4 0L-1.6 -30H1.6L2.4 0Z" fill="#6e4027"/><path d="M0 -22L-8 -29M0 -18L8 -26" stroke="#6e4027" stroke-width="2.2" stroke-linecap="round"/><ellipse cy="-41" rx="20" ry="18" fill="#6fae28"/><ellipse cx="-3" cy="-44" rx="16" ry="14" fill="#a8cf3f" opacity=".75"/></g>`;
const alHedge = (x) => `<g transform="translate(${x} 80)">${[0, 1, 2, 3, 4].map((i) => `<circle cx="${i * 4}" cy="-3" r="3.6" fill="${i % 2 ? "#5f9c39" : "#71b044"}"/>`).join("")}</g>`;
const alCloud = (x, y, k) => `<path transform="translate(${x} ${y}) scale(${k})" d="M8 30C1 30 -1 22 6 20C5 13 14 10 18 14C20 5 33 3 37 11C43 6 53 9 53 17C61 16 65 23 61 27C60 29 57 30 54 30Z" fill="#fff"/>`;
const AL_STARS = Array.from({ length: 16 }, (_, i) => `<circle cx="${(i * 67 + 12) % 258}" cy="${4 + ((i * 23) % 38)}" r="${i % 3 ? 0.6 : 1}"/>`).join("");

export const alarmGarden = (uid) => {
  const id = (n) => `al-${n}-${uid}`;
  const wave = (r) => `<path class="al-wave" d="M${AL_CX - r * 0.8} ${AL_CY - r * 0.6}A${r} ${r} 0 0 0 ${AL_CX - r * 0.8} ${AL_CY + r * 0.6}M${AL_CX + r * 0.8} ${AL_CY - r * 0.6}A${r} ${r} 0 0 1 ${AL_CX + r * 0.8} ${AL_CY + r * 0.6}"/>`;
  return `<div class="al-land" aria-hidden="true"><svg viewBox="0 0 460 80" preserveAspectRatio="none" focusable="false"><path d="M0 74Q90 48 190 58T360 50T460 46V80H0Z" fill="#c3dc98"/><path d="M0 78Q120 60 240 68T460 62V80H0Z" fill="#9fca6c"/></svg></div><div class="al-scene" aria-hidden="true"><svg viewBox="0 0 260 80" focusable="false">
    <g class="al-day">${alCloud(96, 2, 0.6)}${alCloud(160, 12, 0.36)}</g>
    <g class="al-night" fill="#fff">${AL_STARS}<path d="M166 7.3A8 8 0 1 0 171.7 17.6A7 7 0 0 1 166 7.3Z" fill="#f4efd8"/></g>
  </svg><svg class="al-plants" viewBox="0 0 260 80" focusable="false"><g class="al-tree">${alTree(86, 0.8)}</g>${[142, 166, 236].map(alHedge).join("")}</svg><svg viewBox="0 0 260 80" focusable="false">
    <defs>
      <radialGradient id="${id("halo")}" cx="${AL_CX}" cy="${AL_CY}" r="54" gradientUnits="userSpaceOnUse"><stop class="al-rc" offset="0" stop-opacity=".5"/><stop class="al-rc" offset="1" stop-opacity="0"/></radialGradient>
      <linearGradient id="${id("fov")}" x1="0" y1="0" x2="1" y2="0"><stop class="al-rc" offset="0" stop-opacity=".5"/><stop class="al-rc" offset="1" stop-opacity="0"/></linearGradient>
      <linearGradient id="${id("steel")}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fdfefe"/><stop offset="1" stop-color="#c3cdd8"/></linearGradient>
    </defs>
    <circle class="al-halo" cx="${AL_CX}" cy="${AL_CY}" r="54" fill="url(#${id("halo")})"/>
    ${[38, 46].map(wave).join("")}
    <g class="al-cam"><path d="M118.4 80V20h3.2v60Z" fill="#8a97a6"/><path d="M113 80h14v-3h-14Z" fill="#6b7684"/><g class="al-cam-head">
      <path class="al-fov" d="M147 18 184 4v36L147 26Z" fill="url(#${id("fov")})"/>
      <path class="al-cam-body" d="M112 14h28q4 0 4 4v7q0 4-4 4h-25q-6 0-6-6v-6q0-3 3-3Z" fill="url(#${id("steel")})"/><path class="al-cam-hood" d="M108 12h40l2.6 3.6H108Z"/>
      <rect class="al-lens-o" x="142.6" y="15.4" width="7" height="12" rx="2.6"/><circle class="al-lens" cx="148.4" cy="21.4" r="2.9"/><circle class="al-lens-w" cx="147.8" cy="20.4" r=".9"/>
      <circle class="al-cam-led" cx="134" cy="19" r="1.6"/><g class="al-ir"><circle cx="144.6" cy="17.4" r=".7"/><circle cx="144.6" cy="25.4" r=".7"/></g>
    </g><circle cx="120" cy="21" r="3.4" fill="#6b7684"/></g>
  </svg></div>`;
};

// The banner's colours and animations, day and night. Calm: a steady light while armed, a blinking one
// during a delay, a soft red pulse when the alarm goes off.
export const SCENE_STYLE = `
  .banner { position: relative; overflow: hidden; height: 90px; flex: none; color: #10283f; --al-scene-w: min(190px, 100cqw - 232px); --rc: var(--c, #8ea3b8);
            background: linear-gradient(#cfe1f5, #fbeedd); }
  .banner.dark { color: #fff; background: linear-gradient(#0e1a38, #30487a); }
  /* The grass, edge to edge, and the hills behind, fading out towards the text. */
  .al-ground { position: absolute; left: 0; right: 0; bottom: 0; height: 10px; background: linear-gradient(#b4d984 1px, #8cbf5a 1px 40%, #7fae4a 40%); }
  .al-land { position: absolute; inset: 0 0 10px 0; -webkit-mask-image: linear-gradient(90deg, transparent 20%, #000 70%); mask-image: linear-gradient(90deg, transparent 20%, #000 70%); }
  .al-land svg { display: block; width: 100%; height: 100%; }
  /* On whole elements only: Safari ignores a filter on a part of an SVG. */
  .dark :is(.al-ground, .al-land, .al-plants) { filter: brightness(.55) saturate(.8); }
  .al-night, .dark .al-day { display: none; } .dark .al-night { display: inline; }
  /* The picture stops at the text's right edge; it keeps its scale (1 px per unit), its centre on the shield. */
  .al-scene { position: absolute; right: 0; bottom: 10px; height: 80px; width: calc(var(--al-scene-w) + 4px); overflow: hidden; }
  .al-scene svg { position: absolute; right: 0; bottom: 0; width: 260px; height: 80px; }
  .banner.has-zoom .al-scene { width: calc(var(--al-scene-w) + 30px); }
  .banner.has-zoom .al-scene svg { right: 16px; }
  /* Parts too close to the text on a narrow card are left out rather than cut. */
  @container al-card (max-width: 419px) { .banner:not(.has-zoom) .al-tree { display: none; } }
  @container al-card (max-width: 388px) { .banner:not(.has-zoom) .al-cam { display: none; } }
  @container al-card (max-width: 405px) { .banner.has-zoom .al-tree { display: none; } }
  @container al-card (max-width: 374px) { .banner.has-zoom .al-cam { display: none; } }
  /* What the shield sends out. */
  .al-rc { stop-color: var(--rc); }
  .al-halo { opacity: .55; }
  .al-wave { fill: none; stroke: var(--rc); stroke-width: 1.7; stroke-linecap: round; opacity: .55; transform-box: view-box; transform-origin: 220px 40px; }
  .banner:is(.home, .away, .night, .vacation, .custom) .al-wave { animation: al-wave 3s ease-out infinite; }
  .banner.wait .al-wave { animation: al-wave 1.2s ease-out infinite; } .banner.alarm .al-wave { animation: al-wave 1s ease-out infinite; }
  .banner.alarm::before { content: ""; position: absolute; inset: 0; animation: al-pulse 1.4s ease-in-out infinite;
                          background: radial-gradient(circle at calc(100% - 40px) 40px, color-mix(in srgb, var(--c) 35%, transparent), transparent 70%); }
  .banner.alarm.has-zoom::before { background: radial-gradient(circle at calc(100% - 56px) 40px, color-mix(in srgb, var(--c) 35%, transparent), transparent 70%); }
  /* The camera. */
  .al-cam-body { stroke: #8b99a8; } .al-cam-hood { fill: #8a97a6; }
  .al-lens-o { fill: #232b36; } .al-lens { fill: #3b6ea8; } .al-lens-w { fill: #cfe6ff; }
  .al-cam-led { fill: var(--rc); }
  .banner.wait .al-cam-led, .banner.alarm .al-cam-led { animation: al-blink .8s ease-in-out infinite; }
  .al-ir { display: none; fill: #ff5a5f; } .banner.dark:is(.home, .away, .night, .vacation, .custom, .wait, .alarm) .al-ir { display: inline; }
  .al-cam-head { transform-box: view-box; transform-origin: 120px 21px; transform: rotate(32deg); }
  .banner:is(.home, .away, .night, .vacation, .custom) .al-cam-head { animation: al-pan 8s ease-in-out infinite alternate; }
  .banner.wait .al-cam-head { transform: rotate(14deg); }
  .banner.alarm .al-cam-head { animation: al-pan 1.6s ease-in-out infinite alternate; }
  .al-fov { display: none; } .banner:is(.home, .away, .night, .vacation, .custom, .wait, .alarm) .al-fov { display: inline; }
  @keyframes al-wave { 0% { opacity: .7; transform: scale(.92); } 100% { opacity: 0; transform: scale(1.12); } }
  @keyframes al-pan { from { transform: rotate(4deg); } to { transform: rotate(24deg); } }
  @keyframes al-blink { 0%, 100% { opacity: 1; } 50% { opacity: .25; } }
  @keyframes al-pulse { 0%, 100% { opacity: 1; } 50% { opacity: .55; } }
  /* The big state shield stands at the right. */
  .banner .al-shield { position: absolute; top: 4px; right: 4px; width: 72px; height: 72px; z-index: 1; }
  .banner .al-shield .shield { width: 100%; height: 100%; }
  .banner.has-zoom .al-shield { right: 20px; }
  /* The text on the sky at the left: the round state icon, the title and the state. */
  .banner .htext { position: absolute; z-index: 2; left: 12px; top: 0; bottom: 10px; right: calc(var(--al-scene-w) + 4px);
                   display: flex; align-items: center; gap: 10px; padding: 0; min-width: 0; flex-wrap: nowrap; }
  .banner.has-zoom .htext { right: calc(var(--al-scene-w) + 30px); }
  /* Mini card: the picture beside the detail button. */
  .banner.has-zoom { --al-scene-w: min(190px, 100cqw - 228px); }
  .banner .htext .titles { container: al-titles / inline-size; flex: 1 1 0; align-self: stretch; min-width: 0; margin: 0; display: grid; grid-template-columns: minmax(0, 1fr); align-content: center; row-gap: 2px; }
  .banner .chip { box-sizing: border-box;
                  background: color-mix(in srgb, var(--c) 18%, rgba(255,255,255,.78)); color: color-mix(in srgb, var(--c) 45%, #0d2a45); }
  .banner.dark .chip { background: color-mix(in srgb, var(--c) 30%, rgba(8,18,38,.55)); color: color-mix(in srgb, var(--c) 35%, #ffffff); }
  .banner .chip .dot { width: 7px; height: 7px; }
  .banner .ibadge { width: 40px; height: 40px; border-radius: 50%; display: grid; place-items: center; flex: none; color: var(--c);
                    background: rgba(255,255,255,.62); box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--c) 22%, transparent); }
  .banner.dark .ibadge { color: color-mix(in srgb, var(--c) 72%, #ffffff); background: rgba(255,255,255,.12);
                         box-shadow: inset 0 0 0 1px rgba(255,255,255,.14); }
  .banner .ibadge .icon { width: 24px; height: 24px; }
  .banner .name { color: inherit; }
  .banner .sub { color: #3d5670; font-size: 13px; line-height: 16px; }
  .banner.dark .sub { color: rgba(255,255,255,.8); }
  /* The button to the panel and the mini card's expand / collapse button: 24 px glass discs in the banner's top-right corner. */
  .banner :is(.zoom, .open-panel) { position: absolute; z-index: 3; top: 5px; right: 5px; margin: 0; width: 24px; height: 24px; color: #33506b;
                  background: rgba(255,255,255,.55); box-shadow: inset 0 0 0 1px rgba(255,255,255,.7); backdrop-filter: blur(4px); }
  .banner.dark :is(.zoom, .open-panel) { color: #fff; background: rgba(255,255,255,.12); box-shadow: inset 0 0 0 1px rgba(255,255,255,.2); }
  .banner :is(.zoom, .open-panel):hover { background: rgba(255,255,255,.75); }
  .banner.dark :is(.zoom, .open-panel):hover { background: rgba(255,255,255,.22); }
  /* Both buttons: the one to the panel under the detail button, or at its left when the arm / disarm buttons are there. */
  .banner.has-two .open-panel { top: 33px; }
  /* Narrower card: the picture gives its room to the text, the shield stays; narrower still, the plain background alone. */
  @container (max-width: 300px) {
    .al-scene { display: none; }
    .banner .htext { right: 78px; } .banner.has-zoom .htext { right: 98px; }
  }
  @container (max-width: 230px) {
    .banner .al-shield { display: none; }
    .banner .htext { right: 12px; } .banner.has-zoom .htext { right: 36px; }
  }
  /* Phone width: the title keeps its room, the state is already in the text. */
  @container (max-width: 180px) { .banner .ibadge { display: none; } }
  /* The status pill right after the title, its whole label on one line, while the title stays whole beside it
     (measured by the card, see _fitPill); otherwise on its own line under a one-line subtitle, and with its dot alone
     when even that does not fit the header. */
  .tline { display: flex; align-items: center; gap: 8px; min-width: 0; }
  .tline > .name { flex: 0 1 auto; min-width: 0; }
  .tline > .chip { flex: none; max-width: none; }
  .tline > .chip .chip-text { white-space: nowrap; overflow: visible; }
  .banner .titles.below { display: grid; grid-template-columns: minmax(0, 1fr); align-content: center; }
  .banner .titles.below > .tline { display: contents; }
  .banner .titles.below > .tline > .chip { order: 3; justify-self: start; align-self: start; margin-top: 3px; }
  .banner .titles.below > .sub { order: 2; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .banner .titles.dot-only > .tline { display: flex; }
  .banner .titles.dot-only > .tline > .chip { order: 0; margin-top: 0; align-self: center; padding: 4px; }
  .banner .titles.dot-only > .tline > .chip .chip-text { display: none; }
  /* Narrow card: a smaller icon; below 200 px, the pill keeps its dot alone. */
  @container (max-width: 300px) {
    .banner .htext { gap: 6px; }
    .banner .ibadge { width: 32px; height: 32px; }
    .banner .ibadge .icon { width: 20px; height: 20px; }
    /* Mini card: a smaller shield next to the detail button leaves the pill its whole label. */
    .banner.has-zoom .al-shield { width: 70px; height: 70px; top: 9px; }
  }
  @container al-card (max-width: 200px) { .banner .chip { padding: 4px; } .banner .chip .chip-text { display: none; } }
  @media (prefers-reduced-motion: reduce) { .banner, .banner * { animation: none !important; transition: none !important; } }
`;
