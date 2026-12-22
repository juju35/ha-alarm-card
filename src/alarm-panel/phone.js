// ── Phones: the header ──
// Home Assistant keeps a panel clear of the screen's edges (the status bar, a camera or a status capsule at the side) by
// padding around it. The header, the tabs and the folded bar are drawn up to the edges all the same, their content
// staying clear: the padding is measured on the element around the panel and handed to the styles as `--ph-t`, `--ph-r`
// and `--ph-l` (0 where there is none). With `phone_header: tall`, a panel under 600 px gets a 118 px header, the scene
// under the title and the buttons (`ph-tall` on the panel).
export const alarmPanelPhone = (host, choice) => {
  const around = host.parentElement;
  const style = around && typeof getComputedStyle === "function" ? getComputedStyle(around) : null;
  const px = (side) => Math.max(0, Math.round(Number.parseFloat(style?.[`padding${side}`]) || 0));
  // Not laid out yet (its first render): the page's width, until the next measure
  const width = host.clientWidth || globalThis.innerWidth || 0;
  for (const [name, side] of [["t", "Top"], ["r", "Right"], ["l", "Left"]]) host.style?.setProperty?.(`--ph-${name}`, `${px(side)}px`);
  host.toggleAttribute?.("ph-tall", choice === "tall" && width > 0 && width < 600);
};

/** Keeps the header measured: when the panel comes in, when the window changes, and on `_phone()` after a new setting. */
export const alarmPanelPhoneWatch = (Panel, choice) => {
  const { connectedCallback, disconnectedCallback } = Panel.prototype;
  Panel.prototype._phone = function () {
    alarmPanelPhone(this, choice(this));
  };
  Panel.prototype.connectedCallback = function (...args) {
    this._onPhone ??= () => this._phone();
    globalThis.addEventListener?.("resize", this._onPhone);
    this._phone();
    return connectedCallback?.apply(this, args);
  };
  Panel.prototype.disconnectedCallback = function (...args) {
    globalThis.removeEventListener?.("resize", this._onPhone);
    return disconnectedCallback?.apply(this, args);
  };
};

export const ALARM_PHONE_CSS = `
  .bannerwrap { margin:calc(-1 * var(--ph-t,0px)) calc(-1 * var(--ph-r,0px)) 0 calc(-1 * var(--ph-l,0px)); }
  /* A see-through border at the sides: the row's background runs under it, no tab does. */
  .tabbar, .pf-fold { margin-inline:calc(-1 * var(--ph-l,0px)) calc(-1 * var(--ph-r,0px)); border-inline:0 solid transparent;
    border-left-width:var(--ph-l,0px); border-right-width:var(--ph-r,0px); }
  .pf-fold { padding-top:var(--ph-t,0px); }
  .bannerwrap .banner { height: calc(90px + var(--ph-t,0px)); }
  .bannerwrap .htext { top: var(--ph-t,0px); left: calc(8px + var(--ph-l,0px)); }
  .hbtns { top: calc(24px + var(--ph-t,0px)); }
  .bannerwrap .al-shield { top: calc(4px + var(--ph-t,0px)); right: calc(4px + var(--ph-r,0px)); }
  .modes-row { padding-inline: calc(16px + var(--ph-l,0px)) calc(16px + var(--ph-r,0px)); }
  @container al-panel (max-width: 600px) { .bannerwrap .banner .htext { right: calc(84px + var(--ph-r,0px)); } }
  :host([ph-tall]) .bannerwrap .banner { height: calc(118px + var(--ph-t,0px)); }
  :host([ph-tall]) .bannerwrap .banner .htext { bottom: 48px; right: calc(12px + var(--ph-r,0px)); }
  :host([ph-tall]) .bannerwrap .banner :is(.al-scene, .al-grid) { display: block; }
  :host([ph-tall]) .bannerwrap .banner .al-scene { right: var(--ph-r,0px); width: 182px; height: 56px; }
  :host([ph-tall]) .bannerwrap .banner .al-scene svg { width: 182px; height: 56px; }
  :host([ph-tall]) .bannerwrap .banner :is(.al-node-window, .al-link-window, .al-node-motion, .al-link-motion, .al-node-door, .al-link-door, .al-node-siren, .al-link-siren) { display: inline; }
  :host([ph-tall]) .bannerwrap .banner :is(.al-cam, .al-rec) { display: none; }
  :host([ph-tall]) .bannerwrap .al-shield { top: auto; bottom: 13px; right: calc(3px + var(--ph-r,0px)); width: 50px; height: 50px; }
`;
