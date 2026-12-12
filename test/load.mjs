// Evaluates src/alarm-card/ (assembled, test/source.mjs) (a classic script, bundled as is by scripts/build.mjs) in a sandbox with
// minimal DOM stand-ins and returns the names the tests need. No dependency, no browser: the shadow DOM
// update (morph) is replaced by keeping the last HTML.
import vm from "node:vm";
import { cardSource } from "./source.mjs";

const source = cardSource;

export const load = () => {
  const registry = new Map();
  class HTMLElement {
    attachShadow() {
      this.shadowRoot = { innerHTML: "", addEventListener() {}, querySelector: () => null };
      return this.shadowRoot;
    }
    dispatchEvent(ev) {
      (this.events ||= []).push(ev);
    }
    appendChild() {}
  }
  class CustomEvent {
    constructor(type, init = {}) {
      this.type = type;
      this.detail = init.detail;
    }
  }
  const sandbox = {
    HTMLElement,
    CustomEvent,
    Intl,
    console: { info() {}, warn() {} },
    customElements: { get: (t) => registry.get(t), define: (t, c) => registry.set(t, c) },
    document: { createElement: (t) => (registry.has(t) ? new (registry.get(t))() : {}), addEventListener() {}, removeEventListener() {} },
    addEventListener() {},
    removeEventListener() {},
    setInterval: () => 0,
    clearInterval() {},
    setTimeout,
    clearTimeout,
  };
  sandbox.window = sandbox;
  vm.createContext(sandbox);
  // The DOM morphing needs a real DOM: the tests swap it for a plain innerHTML replacement. Fail loudly if
  // a refactor moved the block out of the pattern's reach, instead of running the real morph and failing
  // every DOM test in confusing ways.
  const patched = source.replace(/const morph = \(root, html\) => \{[\s\S]*?\n\};/, "const morph = (root, html) => { root.innerHTML = html; };");
  if (patched === source) throw new Error("test/load.mjs: the morph block was not found in the card source (src/alarm-card/) — update the replacement pattern.");
  return vm.runInContext(
    `${patched}
    ({ stateClass, supportedModes, remaining, fmtCountdown, fmtDuration, parseTime, entityList, esc, STRINGS, intlLang, ago, activityChangedBy,
       AlarmCard: customElements.get("alarm-card"), AlarmMiniCard: customElements.get("alarm-mini-card"),
       AlarmCardEditor: customElements.get("alarm-card-editor"), AlarmMiniCardEditor: customElements.get("alarm-mini-card-editor") })`,
    sandbox,
  );
};
