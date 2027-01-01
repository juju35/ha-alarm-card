// The Alarm panel (src/alarm-panel/ (assembled, test/source.mjs)) in Chromium, with a stand-in for Home Assistant: Alarmo's mock data behind
// the websocket calls, and every write recorded. Each test clicks through a tab the way a user would and checks
// what the panel sends to Alarmo's API (the same payloads as Alarmo's own panel).
// Needs Playwright's Chromium: skipped locally without it, failing in CI (CI=true).
import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { alarmo, areas, armedAwayNow, entities, history, NOW, states, withCode } from "../scripts/mock-states.mjs";
import { cardSource, panelSource } from "./source.mjs";

const cardJs = cardSource.replace("__VERSION__", "test");
const panelJs = panelSource.replace("__VERSION__", "test");
const strings = panelSource;

let browser;
let skip = false;
before(async () => {
  try {
    const { chromium } = await import("playwright");
    browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
  } catch (e) {
    if (process.env.CI) throw e;
    skip = "Chromium not installed (npx playwright install chromium)";
  }
});
after(() => browser?.close());

// Mounts the panel on `tab` and returns the page; window.calls records { kind, path, data } of every write.
// data: replaces some of Alarmo's mock answers (by command, e.g. automations).
// late: the element is created, given its properties and attached before the panel's script defines it (as when
// the definition waits for a language file).
const mount = async ({ tab = "general", width = 1100, ov = {}, options = {}, data = {}, page: reuse, late = false } = {}) => {
  const page = reuse || (await browser.newPage({ viewport: { width, height: 900 } }));
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.errors = errors;
  await page.clock.setFixedTime(NOW);
  await page.route("http://ha.local/**", (r) => r.fulfill({ contentType: "text/html", body: "<!doctype html><html><body style='margin:0'><div id=root></div></body></html>" }));
  await page.goto(`http://ha.local/alarm-panel/${tab}`);
  await page.addScriptTag({ content: cardJs });
  if (!late) await page.addScriptTag({ content: panelJs });
  await page.evaluate(
    ({ states, entities, areas, history, alarmo, ov, options }) => {
      const all = structuredClone(states);
      for (const [id, o] of Object.entries(ov)) all[id] = { ...all[id], ...o };
      window.calls = [];
      window.opts = { panel_title: "Alarm", hide_header: "off", panel_tabs: ["general", "sensors", "codes", "actions", "timeline"], sidebar_badge: true, entity: "", illustration_theme: "auto", ...options };
      const el = document.createElement("alarm-card-panel");
      el.panel = { config: {} };
      el.hass = {
        states: all, entities, areas, devices: {}, language: "en", locale: { language: "en" }, themes: { darkMode: false }, user: { is_admin: true },
        services: { notify: { mobile_app_phone: {} } },
        callService: async (domain, service, data) => window.calls.push({ kind: "service", path: `${domain}.${service}`, data }),
        callApi: async (_method, path, data) => {
          window.calls.push({ kind: "api", path, data });
          return { success: true };
        },
        callWS: async (msg) => {
          if (msg.type === "alarm_card/settings") return { options: window.opts, admin: true, alarmo: true };
          if (msg.type === "history/history_during_period") {
            window.calls.push({ kind: "ws", path: msg.type, data: msg.entity_ids });
            return history;
          }
          if (msg.type === "alarm_card/update_settings") {
            window.calls.push({ kind: "ws", path: msg.type, data: msg.options });
            window.opts = { ...window.opts, ...msg.options };
            return { options: window.opts };
          }
          return structuredClone(alarmo[msg.type.replace("alarmo/", "")]);
        },
        connection: { subscribeMessage: async () => () => {} },
      };
      document.getElementById("root").appendChild(el);
    },
    { states, entities, areas, history, alarmo: { ...alarmo, ...data }, ov, options },
  );
  if (late) await page.addScriptTag({ content: panelJs });
  await page.waitForFunction(() => document.querySelector("alarm-card-panel")?.shadowRoot?.querySelector(".tab.on"));
  await page.waitForTimeout(100);
  return page;
};
const $ = (page, sel) => page.locator(`alarm-card-panel >> css=${sel}`);
const calls = (page) => page.evaluate(() => window.calls);

test("the tabs of Alarmo's panel, then Settings; the Sensors tab counts the sensors keeping it from arming", async (t) => {
  if (skip) return t.skip(skip);
  const page = await mount();
  assert.deepEqual(await $(page, ".tab").allTextContents(), ["General", "Sensors1", "Codes", "Actions", "Timeline", "Settings"]);
  assert.match(await $(page, ".banner .sub").textContent(), /Kitchen window/);
  assert.deepEqual(page.errors, []);
  await page.close();
});

test("an element given its properties before it is defined still gets them (Home Assistant, a language file)", async (t) => {
  if (skip) return t.skip(skip);
  const page = await mount({ late: true });
  await page.waitForFunction(() => document.querySelector("alarm-card-panel").shadowRoot.querySelector(".banner .mbtn"));
  assert.ok(await $(page, ".page .box").count());
  assert.deepEqual(page.errors, []);
  await page.close();
});

// Alarmo replaces the area's whole `modes` map with the one it is sent (#115): every mode goes, as stored.
test("a mode switched on is sent with its delays, and every other mode as it was (General)", async (t) => {
  if (skip) return t.skip(skip);
  const page = await mount();
  await $(page, '[data-id="mode:armed_vacation"] .tg').click();
  await page.waitForTimeout(50);
  const [c] = await calls(page);
  assert.deepEqual(c, {
    kind: "api",
    path: "alarmo/area",
    data: { area_id: "home", modes: { ...alarmo.areas.home.modes, armed_vacation: { enabled: true, exit_time: 60, entry_time: 30, trigger_time: 180 } } },
  });
  await page.close();
});

test("a mode's delays saved keep the other modes and the delays left empty in Alarmo (General, #115)", async (t) => {
  if (skip) return t.skip(skip);
  const stored = {
    armed_away: { enabled: true, exit_time: 60, entry_time: 30, trigger_time: null },
    armed_home: { enabled: true, exit_time: null, entry_time: null, trigger_time: null },
    armed_night: { enabled: false, exit_time: 0, entry_time: 15, trigger_time: 120 },
  };
  const page = await mount({ data: { areas: { home: { area_id: "home", name: "Home", modes: stored } } } });
  await $(page, '[data-id="mode:armed_away"] .tx').click();
  await $(page, '[data-id="mode:armed_away"] [data-f="exit_time"]').fill("45");
  await $(page, '[data-id="mode:armed_away"] [data-f="exit_time"]').dispatchEvent("change");
  await $(page, '[data-id="mode:armed_away"] [data-a="mode-save"]').click();
  await page.waitForTimeout(50);
  const [c] = await calls(page);
  assert.deepEqual(c.data, { area_id: "home", modes: { ...stored, armed_away: { ...stored.armed_away, exit_time: 45 } } });
  await page.close();
});

test("adding sensors: those of an alarm first, by type; the others with Show all or a search (Sensors)", async (t) => {
  if (skip) return t.skip(skip);
  const bs = (friendly_name, device_class) => ({ state: "off", attributes: { friendly_name, device_class }, last_changed: new Date(NOW).toISOString() });
  const many = Object.fromEntries(Array.from({ length: 70 }, (_, i) => [`binary_sensor.link_${i}`, bs(`Link ${i}`, "connectivity")]));
  const ov = { ...many, "binary_sensor.attic_leak": bs("Attic leak", "moisture"), "binary_sensor.a_printer": bs("A printer", "problem"), "binary_sensor.corner_shop": bs("Corner shop") };
  const page = await mount({ tab: "sensors", ov });
  const names = () => $(page, '[data-a="pick"] .tn').allTextContents();
  const first = await names();
  assert.equal(first[0], "Back door");
  assert.equal(first.at(-1), "Attic leak");
  assert.ok(!first.some((n) => /Link|printer|shop/.test(n)), first.join());
  const more = $(page, '[data-a="all-cands"]');
  assert.match(await more.textContent(), /^Show all · \d+$/);
  await more.click();
  const all = await names();
  assert.deepEqual(all.slice(0, first.length), first);
  for (const n of ["A printer", "Corner shop", "Link 69"]) assert.ok(all.includes(n), n);
  // Picked, it stays in sight once the others are put away.
  await $(page, '[data-a="pick"][data-v="binary_sensor.corner_shop"]').click();
  await more.click();
  assert.deepEqual(await names(), [...first, "Corner shop"]);
  await $(page, "[data-q]").fill("link 6");
  await page.waitForFunction(() => document.querySelector("alarm-card-panel").shadowRoot.querySelectorAll('[data-a="pick"]').length === 11);
  assert.equal(await more.count(), 0);
  assert.deepEqual(page.errors, []);
  await page.close();
});

test("a sensor's editor sends every setting, with the one changed (Sensors)", async (t) => {
  if (skip) return t.skip(skip);
  const page = await mount({ tab: "sensors" });
  await $(page, '[data-id="sensor:binary_sensor.kitchen_window"] .tx').click();
  await $(page, '[data-id="sensor:binary_sensor.kitchen_window"] [data-f="allow_open"]').click();
  await $(page, '[data-id="sensor:binary_sensor.kitchen_window"] [data-v="armed_home"]').click();
  await $(page, '[data-id="sensor:binary_sensor.kitchen_window"] [data-a="sensor-save"]').click();
  await page.waitForTimeout(50);
  const [c] = await calls(page);
  assert.equal(c.path, "alarmo/sensors");
  assert.equal(c.data.entity_id, "binary_sensor.kitchen_window");
  assert.equal(c.data.allow_open, true);
  assert.deepEqual(c.data.modes.sort(), ["armed_away", "armed_home", "armed_night"]);
  assert.equal(c.data.type, "window");
  await page.close();
});

// Alarmo sets a sensor's groups from every update (none sent: out of them): `group` up to 1.10.19, `groups` since.
test("a sensor switched off or saved keeps its sensor groups, in the shape of the Alarmo version (Sensors)", async (t) => {
  if (skip) return t.skip(skip);
  const eid = "binary_sensor.kitchen_window";
  const withGroup = (extra) => {
    const { group: _g, groups: _gs, ...s } = alarmo.sensors[eid];
    return { sensors: { ...alarmo.sensors, [eid]: { ...s, ...extra } } };
  };
  for (const [extra, sent] of [
    [{ group: "g1" }, { group: "g1" }],
    [{ groups: ["g1", "g2"] }, { groups: ["g1", "g2"] }],
  ]) {
    const page = await mount({ tab: "sensors", data: withGroup(extra) });
    await $(page, `[data-id="sensor:${eid}"] .tg`).first().click();
    await $(page, `[data-id="sensor:${eid}"] .tx`).click();
    await $(page, `[data-id="sensor:${eid}"] [data-a="sensor-save"]`).click();
    await page.waitForTimeout(50);
    const [off, saved] = await calls(page);
    assert.deepEqual(off.data, { entity_id: eid, enabled: false, ...sent });
    for (const k of ["group", "groups"]) assert.deepEqual(saved.data[k], sent[k], k);
    await page.close();
  }
});

// The editor's groups (Alarmo 1.10.20): `groups` is the sensor's whole membership, sent as edited.
const K = "binary_sensor.kitchen_window";
const openSensor = async (page, eid = K) => {
  await $(page, `[data-id="sensor:${eid}"] .tx`).click();
  return (sel) => $(page, `[data-id="sensor:${eid}"] ${sel}`);
};
const SIX = (n) => ["front_door", "patio_door", "kitchen_window", "bedroom_window", "hallway_motion", "kitchen_smoke"].slice(0, n).map((x) => `binary_sensor.${x}`);
const withGroups = (groups, legacy = false) => {
  const sensors = structuredClone(alarmo.sensors);
  for (const s of Object.values(sensors)) {
    const ids = Object.values(groups).filter((g) => g.entities.includes(s.entity_id)).map((g) => g.group_id);
    delete s.groups;
    if (legacy) s.group = ids[0] || null;
    else s.groups = ids;
  }
  return { sensors, sensor_groups: groups };
};

test("a sensor's groups show as chips and tags; one added and one removed are sent as its groups list (Sensors)", async (t) => {
  if (skip) return t.skip(skip);
  const groups = {
    ...alarmo.sensor_groups,
    g3: { group_id: "g3", name: "Upstairs", entities: ["binary_sensor.bedroom_window", "binary_sensor.hallway_motion"], event_count: 2, timeout: 60 },
  };
  const page = await mount({ tab: "sensors", data: withGroups(groups) });
  assert.deepEqual(await $(page, `[data-id="sensor:${K}"] .tag.g`).allTextContents(), ["Perimeter", "Ground floor"]);
  const q = await openSensor(page);
  assert.deepEqual(await q(".gchip").allTextContents(), ["Perimeter", "Ground floor"]);
  assert.deepEqual(await q("select[data-gadd] option").allTextContents(), ["Add to group", "Upstairs", "New group…"]);
  await q("select[data-gadd]").selectOption("g3");
  await q('[data-a="grp-rm"][data-v="g1"]').click();
  assert.deepEqual(await q(".gchip").allTextContents(), ["Ground floor", "Upstairs"]);
  assert.equal(await q(".gwarn").count(), 0);
  await q('[data-a="sensor-save"]').click();
  await page.waitForTimeout(50);
  const [c] = await calls(page);
  assert.deepEqual(c.data.groups, ["g2", "g3"]);
  assert.equal("group" in c.data, false);
  assert.deepEqual(page.errors, []);
  await page.close();
});

test("before Alarmo 1.10.20 a sensor has one group: Change group sends `group` (Sensors)", async (t) => {
  if (skip) return t.skip(skip);
  const page = await mount({ tab: "sensors", data: withGroups(alarmo.sensor_groups, true) });
  const q = await openSensor(page);
  assert.equal(await q(".frow.col .fl b").first().textContent(), "Group");
  assert.deepEqual(await q(".gchip").allTextContents(), ["Perimeter"]);
  assert.match(await q(".gadd").textContent(), /Change group/);
  await q("select[data-gadd]").selectOption("g2");
  assert.deepEqual(await q(".gchip").allTextContents(), ["Ground floor"]);
  await q('[data-a="sensor-save"]').click();
  await page.waitForTimeout(50);
  const [c] = await calls(page);
  assert.equal(c.data.group, "g2");
  assert.equal("groups" in c.data, false);
  await page.close();
});

test("leaving a group of 2 sensors warns it will be deleted, also in the Remove confirmation (Sensors)", async (t) => {
  if (skip) return t.skip(skip);
  const page = await mount({ tab: "sensors" });
  const q = await openSensor(page);
  await q('[data-a="grp-rm"][data-v="g2"]').click();
  assert.deepEqual(await q(".gwarn").allTextContents(), ["Ground floor will be deleted: Alarmo keeps a group only with 2 sensors or more."]);
  await q('[data-a="sensor-remove"]').click();
  assert.deepEqual(await $(page, ".popup .gwarn").allTextContents(), ["Ground floor will be deleted: Alarmo keeps a group only with 2 sensors or more."]);
  await page.close();
});

test("a group left with fewer sensors than its event count gets its event count lowered (Sensors)", async (t) => {
  if (skip) return t.skip(skip);
  const groups = { g1: { group_id: "g1", name: "Perimeter", entities: SIX(3), event_count: 3, timeout: 30 } };
  const page = await mount({ tab: "sensors", data: withGroups(groups) });
  const q = await openSensor(page);
  await q('[data-a="grp-rm"][data-v="g1"]').click();
  assert.match(await q(".gwarn").textContent(), /Perimeter keeps 2 sensors: its event count is lowered to 2/);
  await q('[data-a="sensor-save"]').click();
  await page.waitForTimeout(100);
  const [saved, clamp] = await calls(page);
  assert.deepEqual(saved.data.groups, []);
  assert.deepEqual(clamp, { kind: "api", path: "alarmo/sensor_groups", data: { group_id: "g1", event_count: 2 } });
  // Removing the sensor does the same.
  await page.evaluate(() => (window.calls = []));
  await openSensor(page);
  await q('[data-a="sensor-remove"]').click();
  assert.match(await $(page, ".popup .gwarn").textContent(), /lowered to 2/);
  await $(page, '[data-a="popup-ok"]').click();
  await page.waitForTimeout(100);
  const [removed, clamp2] = await calls(page);
  assert.deepEqual(removed.data, { entity_id: K, remove: true });
  assert.deepEqual(clamp2.data, { group_id: "g1", event_count: 2 });
  await page.close();
});

test("a group needs at least 2 sensors: the new group popup and the Sensor groups editor refuse fewer (Sensors)", async (t) => {
  if (skip) return t.skip(skip);
  const page = await mount({ tab: "sensors" });
  const q = await openSensor(page);
  await q("select[data-gadd]").selectOption("__new");
  assert.equal(await $(page, ".popup .locked").textContent(), "Kitchen window");
  await $(page, '.popup [data-f="name"]').fill("Back of house");
  await $(page, '[data-a="popup-ok"]').click();
  await page.waitForTimeout(50);
  assert.deepEqual(await calls(page), []);
  assert.match(await $(page, ".toast").textContent(), /at least 2 sensors/);
  await $(page, '.popup [data-a="chip"][data-v="binary_sensor.patio_door"]').click();
  await $(page, '[data-a="popup-ok"]').click();
  await page.waitForTimeout(50);
  const [c] = await calls(page);
  assert.deepEqual(c.data, { name: "Back of house", entities: [K, "binary_sensor.patio_door"], timeout: 10, event_count: 2 });
  assert.equal(await $(page, ".popup").count(), 0);
  // The Sensor groups box: a group cut down to 1 sensor is not saved.
  await page.evaluate(() => (window.calls = []));
  await $(page, '[data-id="group:g2"] .tx').click();
  await $(page, '[data-id="group:g2"] [data-a="chip"][data-v="binary_sensor.hallway_motion"]').click();
  await $(page, '[data-id="group:g2"] [data-a="group-save"]').click();
  await page.waitForTimeout(50);
  assert.deepEqual(await calls(page), []);
  assert.deepEqual(page.errors, []);
  await page.close();
});

// A stand-in for Alarmo's API that keeps what it is sent: sensor groups created, changed and removed, a sensor's
// groups set from each update (Alarmo 1.10.20: `groups`; legacy: `group`), a group left with fewer than 2 sensors
// deleted. fail: paths that refuse; delay: ms each write takes. window.db holds the state, window.loads counts reads.
const liveAlarmo = (page, { legacy = false, fail = [], delay = 0 } = {}) =>
  page.evaluate(
    async ({ legacy, fail, delay }) => {
      const h = document.querySelector("alarm-card-panel")._hass;
      const orig = h.callWS;
      const db = (window.db = { sensors: await orig({ type: "alarmo/sensors" }), groups: await orig({ type: "alarmo/sensor_groups" }) });
      window.loads = 0;
      let n = 1;
      const groupsOf = (eid) => Object.values(db.groups).filter((g) => g.entities.includes(eid)).map((g) => g.group_id);
      const assign = (eid, ids) => {
        for (const gid of groupsOf(eid)) {
          if (ids.includes(gid)) continue;
          const g = db.groups[gid];
          if (g.entities.length > 2) g.entities = g.entities.filter((e) => e !== eid);
          else delete db.groups[gid];
        }
        for (const gid of ids) if (db.groups[gid] && !db.groups[gid].entities.includes(eid)) db.groups[gid].entities.push(eid);
      };
      h.callWS = async (msg) => {
        if (msg.type === "alarmo/config") window.loads++;
        if (msg.type === "alarmo/sensor_groups") return structuredClone(db.groups);
        if (msg.type === "alarmo/sensors") {
          const out = structuredClone(db.sensors);
          for (const s of Object.values(out)) {
            delete s.group;
            delete s.groups;
            if (legacy) s.group = groupsOf(s.entity_id)[0] || null;
            else s.groups = groupsOf(s.entity_id);
          }
          return out;
        }
        return orig(msg);
      };
      h.callApi = async (_method, path, data) => {
        window.calls.push({ kind: "api", path, data: structuredClone(data) });
        if (delay) await new Promise((r) => setTimeout(r, delay));
        if (fail.includes(path)) return { success: false, error: "refused" };
        if (path === "alarmo/sensor_groups") {
          const { group_id, remove, ...rest } = data;
          if (remove) delete db.groups[group_id];
          else if (group_id) Object.assign(db.groups[group_id], rest);
          else db.groups[`n${n}`] = { group_id: `n${n++}`, timeout: 0, event_count: 2, ...rest, entities: [...rest.entities] };
        }
        if (path === "alarmo/sensors") {
          const { entity_id, remove, group, groups, ...rest } = data;
          if (remove) delete db.sensors[entity_id];
          else Object.assign(db.sensors[entity_id], rest);
          assign(entity_id, remove ? [] : legacy ? (group ? [group] : []) : groups || []);
        }
        return { success: true };
      };
    },
    { legacy, fail, delay },
  );
const db = (page) => page.evaluate(() => window.db);
const focused = (page, sel) => page.evaluate((sel) => !!document.querySelector("alarm-card-panel").shadowRoot.activeElement?.matches(sel), sel);

test("before Alarmo 1.10.20, New group… moves the sensor to the new group at once: never in two groups (Sensors)", async (t) => {
  if (skip) return t.skip(skip);
  const groups = { g1: { group_id: "g1", name: "Perimeter", entities: [K, "binary_sensor.hallway_motion"], event_count: 2, timeout: 30 } };
  const page = await mount({ tab: "sensors", data: withGroups(groups, true) });
  await liveAlarmo(page, { legacy: true });
  const q = await openSensor(page);
  await q("select[data-gadd]").selectOption("__new");
  // A sensor already in a group is not offered; leaving the former group is warned about.
  const offered = await $(page, '.popup [data-a="chip"]').evaluateAll((els) => els.map((e) => e.dataset.v));
  assert.ok(!offered.includes("binary_sensor.hallway_motion") && offered.includes("binary_sensor.front_door"));
  assert.deepEqual(await $(page, ".popup .gwarn").allTextContents(), ["Perimeter will be deleted: Alarmo keeps a group only with 2 sensors or more."]);
  await $(page, '.popup [data-f="name"]').fill("Back of house");
  await $(page, '.popup [data-a="chip"][data-v="binary_sensor.front_door"]').click();
  await $(page, '[data-a="popup-ok"]').click();
  await page.waitForTimeout(100);
  const [created, moved] = await calls(page);
  assert.deepEqual(created.data, { name: "Back of house", entities: ["binary_sensor.front_door"], timeout: 10, event_count: 2 });
  assert.deepEqual(moved.data, { entity_id: K, group: "n1" });
  const state = await db(page);
  assert.deepEqual(Object.keys(state.groups), ["n1"]);
  assert.deepEqual(state.groups.n1.entities, ["binary_sensor.front_door", K]);
  assert.equal(await $(page, ".popup").count(), 0);
  assert.deepEqual(await q(".gchip").allTextContents(), ["Back of house"]);
  // Saving the editor afterwards keeps it there.
  await q('[data-a="sensor-save"]').click();
  await page.waitForTimeout(50);
  assert.equal((await calls(page)).at(-1).data.group, "n1");
  assert.deepEqual(page.errors, []);
  await page.close();
});

test("before Alarmo 1.10.20, a move that fails removes the new group again and keeps the popup (Sensors)", async (t) => {
  if (skip) return t.skip(skip);
  const page = await mount({ tab: "sensors", data: withGroups(alarmo.sensor_groups, true) });
  await liveAlarmo(page, { legacy: true, fail: ["alarmo/sensors"] });
  const q = await openSensor(page);
  await q("select[data-gadd]").selectOption("__new");
  await $(page, '.popup [data-f="name"]').fill("Back of house");
  await $(page, '.popup [data-a="chip"][data-v="binary_sensor.bedroom_window"]').click();
  await $(page, '[data-a="popup-ok"]').click();
  await page.waitForTimeout(100);
  assert.deepEqual(
    (await calls(page)).map((c) => c.path),
    ["alarmo/sensor_groups", "alarmo/sensors", "alarmo/sensor_groups"],
  );
  assert.deepEqual((await calls(page)).at(-1).data, { group_id: "n1", remove: true });
  assert.deepEqual(Object.keys((await db(page)).groups), ["g1", "g2"]);
  assert.equal(await $(page, '.popup [data-f="name"]').inputValue(), "Back of house");
  assert.match(await $(page, ".toast").textContent(), /refused/);
  await page.close();
});

test("a sensor saved keeps the groups it joined elsewhere meanwhile and leaves out the groups deleted (Sensors)", async (t) => {
  if (skip) return t.skip(skip);
  const groups = {
    g1: { group_id: "g1", name: "Perimeter", entities: SIX(3), event_count: 2, timeout: 30 },
    g2: { group_id: "g2", name: "Ground floor", entities: [K, "binary_sensor.hallway_motion"], event_count: 2, timeout: 60 },
    g3: { group_id: "g3", name: "Upstairs", entities: ["binary_sensor.bedroom_window", "binary_sensor.hallway_motion"], event_count: 2, timeout: 60 },
    g4: { group_id: "g4", name: "Doors", entities: ["binary_sensor.front_door", "binary_sensor.patio_door"], event_count: 2, timeout: 60 },
  };
  const page = await mount({ tab: "sensors", data: withGroups(groups) });
  await liveAlarmo(page);
  const q = await openSensor(page);
  await q('[data-a="grp-rm"][data-v="g1"]').click();
  await q("select[data-gadd]").selectOption("g3");
  // Meanwhile, from the Sensor groups box: Upstairs deleted, the sensor added to Doors.
  await $(page, '[data-id="group:g3"] .tx').click();
  await $(page, '[data-id="group:g3"] [data-a="group-delete"]').click();
  await $(page, '[data-a="popup-ok"]').click();
  await page.waitForTimeout(50);
  await $(page, '[data-id="group:g4"] .tx').click();
  await $(page, `[data-id="group:g4"] [data-a="chip"][data-v="${K}"]`).click();
  await $(page, '[data-id="group:g4"] [data-a="group-save"]').click();
  await page.waitForTimeout(50);
  assert.deepEqual(await q(".gchip").allTextContents(), ["Ground floor", "Doors"]);
  await q('[data-a="sensor-save"]').click();
  await page.waitForTimeout(50);
  assert.deepEqual((await calls(page)).at(-1).data.groups, ["g2", "g4"]);
  assert.deepEqual(page.errors, []);
  await page.close();
});

test("while a group is being created the sensor's Save waits, and the popup closes only once it is created (Sensors)", async (t) => {
  if (skip) return t.skip(skip);
  const page = await mount({ tab: "sensors" });
  await liveAlarmo(page, { delay: 300 });
  const q = await openSensor(page);
  await q('[data-a="grp-rm"][data-v="g2"]').click();
  await q("select[data-gadd]").selectOption("__new");
  await $(page, '.popup [data-f="name"]').fill("Back of house");
  await $(page, '.popup [data-a="chip"][data-v="binary_sensor.bedroom_window"]').click();
  await $(page, '[data-a="popup-ok"]').click();
  await page.waitForTimeout(50);
  assert.equal(await $(page, ".popup").count(), 1);
  assert.ok(await $(page, '[data-a="popup-ok"]').isDisabled());
  assert.ok(await q('[data-a="sensor-save"]').isDisabled());
  await page.waitForTimeout(400);
  assert.equal(await $(page, ".popup").count(), 0);
  assert.ok(!(await q('[data-a="sensor-save"]').isDisabled()));
  await q('[data-a="sensor-save"]').click();
  await page.waitForTimeout(400);
  const saved = (await calls(page)).filter((c) => c.path === "alarmo/sensors");
  assert.equal(saved.length, 1);
  assert.deepEqual(saved[0].data.groups, ["g1", "n1"]);
  await page.close();
});

test("the new group popup asks for a name and keeps what was typed when Alarmo refuses the group (Sensors)", async (t) => {
  if (skip) return t.skip(skip);
  const page = await mount({ tab: "sensors" });
  await liveAlarmo(page, { fail: ["alarmo/sensor_groups"] });
  const q = await openSensor(page);
  await q("select[data-gadd]").selectOption("__new");
  await $(page, '.popup [data-a="chip"][data-v="binary_sensor.bedroom_window"]').click();
  await $(page, '[data-a="popup-ok"]').click();
  await page.waitForTimeout(50);
  assert.deepEqual(await calls(page), []);
  assert.equal(await $(page, ".toast").textContent(), "A group needs a name.");
  await $(page, '.popup [data-f="name"]').fill("Back of house");
  await $(page, '[data-a="popup-ok"]').click();
  await page.waitForTimeout(100);
  assert.equal((await calls(page)).length, 1);
  assert.equal(await $(page, ".popup").count(), 1);
  assert.equal(await $(page, '.popup [data-f="name"]').inputValue(), "Back of house");
  assert.equal(await $(page, '.popup [data-a="chip"][data-v="binary_sensor.bedroom_window"]').getAttribute("aria-pressed"), "true");
  assert.match(await $(page, ".toast").textContent(), /refused/);
  await page.close();
});

test("a group saved from the Sensor groups box gets an event count no higher than its sensors (Sensors)", async (t) => {
  if (skip) return t.skip(skip);
  const groups = { g1: { group_id: "g1", name: "Perimeter", entities: SIX(3), event_count: 3, timeout: 30 } };
  const page = await mount({ tab: "sensors", data: withGroups(groups) });
  await $(page, '[data-id="group:g1"] .tx').click();
  await $(page, '[data-id="group:g1"] [data-a="chip"][data-v="binary_sensor.front_door"]').click();
  await $(page, '[data-id="group:g1"] [data-a="group-save"]').click();
  await page.waitForTimeout(50);
  const [c] = await calls(page);
  assert.deepEqual(c.data.entities, ["binary_sensor.patio_door", K]);
  assert.equal(c.data.event_count, 2);
  await page.close();
});

test("event counts lowered after a save are read back once; one that fails keeps the editor open (Sensors)", async (t) => {
  if (skip) return t.skip(skip);
  const groups = {
    g1: { group_id: "g1", name: "Perimeter", entities: SIX(3), event_count: 3, timeout: 30 },
    g2: { group_id: "g2", name: "Ground floor", entities: [K, "binary_sensor.hallway_motion", "binary_sensor.bedroom_window"], event_count: 3, timeout: 60 },
  };
  for (const fail of [[], ["alarmo/sensor_groups"]]) {
    const page = await mount({ tab: "sensors", data: withGroups(groups) });
    await liveAlarmo(page, { fail });
    const q = await openSensor(page);
    await q('[data-a="grp-rm"][data-v="g1"]').click();
    await q('[data-a="grp-rm"][data-v="g2"]').click();
    await q('[data-a="sensor-save"]').click();
    await page.waitForTimeout(100);
    assert.deepEqual(
      (await calls(page)).map((c) => c.path),
      ["alarmo/sensors", "alarmo/sensor_groups", "alarmo/sensor_groups"],
    );
    assert.equal(await page.evaluate(() => window.loads), 1, "Alarmo's data read once");
    assert.equal(await $(page, `[data-id="sensor:${K}"].open`).count(), fail.length ? 1 : 0);
    if (fail.length) assert.match(await $(page, ".toast").textContent(), /refused/);
    await page.close();
  }
});

test("the Add to group select adds only on an explicit choice, not while browsing with the arrows; focus stays on it (Sensors)", async (t) => {
  if (skip) return t.skip(skip);
  const groups = {
    ...alarmo.sensor_groups,
    g3: { group_id: "g3", name: "", entities: ["binary_sensor.bedroom_window", "binary_sensor.hallway_motion"], event_count: 2, timeout: 60 },
  };
  const page = await mount({ tab: "sensors", data: withGroups(groups) });
  const q = await openSensor(page);
  // A group without a name is listed by its id.
  assert.deepEqual(await q("select[data-gadd] option").allTextContents(), ["Add to group", "g3", "New group…"]);
  await q("select[data-gadd]").focus();
  await page.keyboard.press("ArrowDown");
  await page.waitForTimeout(50);
  assert.deepEqual(await q(".gchip").allTextContents(), ["Perimeter", "Ground floor"]);
  assert.ok(await focused(page, "select[data-gadd]"));
  await page.keyboard.press("Enter");
  await page.waitForTimeout(50);
  assert.deepEqual(await q(".gchip").allTextContents(), ["Perimeter", "Ground floor", "g3"]);
  assert.ok(await focused(page, "select[data-gadd]"), "focus back on the select after adding");
  await q('[data-a="grp-rm"][data-v="g1"]').focus();
  await page.keyboard.press("Enter");
  await page.waitForTimeout(50);
  assert.deepEqual(await q(".gchip").allTextContents(), ["Ground floor", "g3"]);
  assert.ok(await focused(page, "select[data-gadd]"), "focus back on the select after removing");
  // The warning is announced; the locked sensor of the new group popup says it is in and cannot be changed.
  await q('[data-a="grp-rm"][data-v="g2"]').click();
  assert.equal(await q(".gwarn").getAttribute("role"), "status");
  await q("select[data-gadd]").selectOption("__new");
  const locked = $(page, ".popup .locked");
  assert.deepEqual([await locked.getAttribute("role"), await locked.getAttribute("aria-pressed"), await locked.getAttribute("aria-disabled")], ["button", "true", "true"]);
  assert.deepEqual(page.errors, []);
  await page.close();
});

test("sensors picked in Add sensors are added with a type from their device class", async (t) => {
  if (skip) return t.skip(skip);
  const page = await mount({ tab: "sensors" });
  await $(page, '[data-a="pick"][data-v="binary_sensor.garage_door"]').click();
  await $(page, '[data-a="sensors-add"]').click();
  await page.waitForTimeout(50);
  const [c] = await calls(page);
  assert.equal(c.data.entity_id, "binary_sensor.garage_door");
  assert.equal(c.data.type, "door");
  assert.equal(c.data.area, "home");
  assert.deepEqual(c.data.modes, ["armed_home", "armed_away", "armed_night"]);
  await page.close();
});

test("a new user needs a name and a code; an existing user's hashed code is never sent back (Codes)", async (t) => {
  if (skip) return t.skip(skip);
  const page = await mount({ tab: "codes" });
  await $(page, '[data-v="new-user"]').click();
  await $(page, '[data-id="new-user"] [data-f="name"]').fill("Pat");
  await $(page, '[data-id="new-user"] [data-a="user-save"]').click();
  assert.deepEqual(await calls(page), [], "no code: nothing sent");
  await $(page, '[data-id="new-user"] [data-f="code"]').fill("4321");
  await $(page, '[data-id="new-user"] [data-a="user-save"]').click();
  await page.waitForTimeout(50);
  const [c] = await calls(page);
  assert.deepEqual(c.data, { name: "Pat", can_arm: true, can_disarm: true, is_override_code: false, area_limit: [], code: "4321", enabled: true });
  await $(page, '[data-id="user:u1"] .tx').click();
  await $(page, '[data-id="user:u1"] [data-a="user-save"]').click();
  await page.waitForTimeout(50);
  const last = (await calls(page)).at(-1);
  assert.equal(last.data.user_id, "u1");
  assert.ok(!("code" in last.data) && !("old_code" in last.data));
  await page.close();
});

test("a notification is saved as Alarmo's automation, its wildcards kept as written (Actions)", async (t) => {
  if (skip) return t.skip(skip);
  const page = await mount({ tab: "actions" });
  await $(page, '[data-v="new-auto:notification"]').click();
  assert.match(await $(page, '[data-id="new-auto:notification"]').textContent(), /\{\{open_sensors\}\}/);
  await $(page, '[data-id="new-auto:notification"] [data-f="message"]').fill("Open: {{open_sensors}}");
  await $(page, '[data-id="new-auto:notification"] [data-a="auto-save"]').click();
  await page.waitForTimeout(50);
  const [c] = await calls(page);
  assert.equal(c.path, "alarmo/automations");
  assert.deepEqual(c.data.triggers, [{ event: "triggered", area: 0, modes: [] }]);
  assert.deepEqual(c.data.actions, [{ service: "notify.mobile_app_phone", data: { title: "", message: "Open: {{open_sensors}}" } }]);
  assert.equal(c.data.type, "notification");
  await page.close();
});

test("a notify entity (the Telegram bot) is offered and saved through notify.send_message (Actions)", async (t) => {
  if (skip) return t.skip(skip);
  const page = await mount({
    tab: "actions",
    ov: { "notify.telegram_parent": { entity_id: "notify.telegram_parent", state: "ok", attributes: { friendly_name: "Telegram Parent" } } },
  });
  await $(page, '[data-v="new-auto:notification"]').click();
  const target = $(page, '[data-id="new-auto:notification"] [data-f="service"]');
  assert.match(await target.textContent(), /Telegram Parent \(notify\.telegram_parent\)/);
  await target.selectOption("notify.telegram_parent");
  await $(page, '[data-id="new-auto:notification"] [data-f="message"]').fill("Alarme");
  await $(page, '[data-id="new-auto:notification"] [data-a="auto-test"]').click();
  await page.waitForTimeout(50);
  const tested = (await calls(page)).at(-1);
  assert.deepEqual(
    [tested.path, tested.data.entity_id, tested.data.message],
    ["notify.send_message", "notify.telegram_parent", "Alarme"],
  );
  await $(page, '[data-id="new-auto:notification"] [data-a="auto-save"]').click();
  await page.waitForTimeout(50);
  const [saved] = (await calls(page)).filter((c) => c.path === "alarmo/automations");
  assert.deepEqual(saved.data.actions, [
    { service: "notify.send_message", entity_id: "notify.telegram_parent", data: { title: "", message: "Alarme" } },
  ]);
  await page.close();
});

test("a notify entity not loaded while editing stays listed and is saved as an entity again (Actions)", async (t) => {
  if (skip) return t.skip(skip);
  const a4 = {
    automation_id: "a4", type: "notification", name: "Telegram", enabled: true,
    triggers: [{ event: "triggered", area: 0, modes: [] }],
    actions: [{ service: "notify.send_message", entity_id: "notify.telegram_parent", data: { title: "", message: "Alarme" } }],
  };
  const page = await mount({ tab: "actions", data: { automations: { ...alarmo.automations, a4 } } });
  await $(page, '[data-id="auto:a4"] .tx').click();
  const target = $(page, '[data-id="auto:a4"] [data-f="service"]');
  assert.equal(await target.inputValue(), "notify.telegram_parent");
  assert.match(await target.textContent(), /notify\.telegram_parent \(Unavailable\)/);
  await $(page, '[data-id="auto:a4"] [data-a="auto-save"]').click();
  await page.waitForTimeout(50);
  const [saved] = (await calls(page)).filter((c) => c.path === "alarmo/automations");
  assert.equal(saved.data.automation_id, "a4");
  assert.deepEqual(saved.data.actions, [
    { service: "notify.send_message", entity_id: "notify.telegram_parent", data: { title: "", message: "Alarme" } },
  ]);
  await page.close();
});

test("an automation saved keeps its other triggers and actions and the first action's other data (Actions)", async (t) => {
  if (skip) return t.skip(skip);
  const a5 = {
    automation_id: "a5", type: "notification", name: "Push", enabled: true,
    triggers: [{ event: "triggered", area: 0, modes: [] }, { event: "arm_failure", area: 0, modes: [] }],
    actions: [
      { service: "notify.mobile_app_phone", data: { title: "Alarm", message: "Triggered", data: { push: { sound: "alarm.caf" } } } },
      { service: "notify.mobile_app_tablet", data: { title: "Alarm", message: "Triggered" } },
    ],
  };
  const page = await mount({ tab: "actions", data: { automations: { a5 } } });
  await $(page, '[data-id="auto:a5"] .tx').click();
  await $(page, '[data-id="auto:a5"] [data-f="message"]').fill("Intrusion");
  await $(page, '[data-id="auto:a5"] [data-f="message"]').dispatchEvent("change");
  await $(page, '[data-id="auto:a5"] [data-a="auto-save"]').click();
  await page.waitForTimeout(50);
  const [saved] = (await calls(page)).filter((c) => c.path === "alarmo/automations");
  assert.deepEqual(saved.data.triggers, a5.triggers);
  assert.deepEqual(saved.data.actions, [{ ...a5.actions[0], data: { ...a5.actions[0].data, message: "Intrusion" } }, a5.actions[1]]);
  await page.close();
});

test("disarming from the header asks the code first, at the top of the panel", async (t) => {
  if (skip) return t.skip(skip);
  const page = await mount({ ov: withCode });
  await $(page, '.hbtns [data-v="disarm"]').click();
  await $(page, ".popup input").fill("1234");
  await $(page, '[data-a="popup-ok"]').click();
  await page.waitForTimeout(50);
  assert.deepEqual(await calls(page), [{ kind: "service", path: "alarm_control_panel.alarm_disarm", data: { entity_id: "alarm_control_panel.alarmo", code: "1234" } }]);
  await page.close();
});

test("the top bar hidden from the Settings tab: the tabs stay", async (t) => {
  if (skip) return t.skip(skip);
  const page = await mount({ tab: "settings" });
  await $(page, '[data-v="hide_header=all"]').click();
  await page.waitForTimeout(50);
  assert.deepEqual(await calls(page), [{ kind: "ws", path: "alarm_card/update_settings", data: { hide_header: "all" } }]);
  assert.equal(await page.locator("alarm-card-panel").getAttribute("bare"), "");
  assert.equal(await $(page, ".bannerwrap").isVisible(), false);
  assert.equal(await $(page, ".tabs").isVisible(), true);
  await page.close();
});

test("on a phone the mode buttons move under the header and nothing overflows", async (t) => {
  if (skip) return t.skip(skip);
  for (const tab of ["general", "sensors", "codes", "actions", "timeline", "settings"]) {
    const page = await mount({ tab, width: 380 });
    assert.equal(await $(page, ".hbtns").isVisible(), false, tab);
    assert.equal(await $(page, ".modes-row").isVisible(), true, tab);
    const over = await page.evaluate(() => document.documentElement.scrollWidth);
    assert.ok(over <= 380, `${tab}: page ${over}px wide`);
    await page.close();
  }
});

test("the timeline reads the history of the alarm and its sensors, one row per room, ungrouped when asked (remembered)", async (t) => {
  if (skip) return t.skip(skip);
  const page = await mount({ tab: "timeline", ov: armedAwayNow });
  await page.waitForFunction(() => document.querySelector("alarm-card-panel").shadowRoot.querySelector(".tl"));
  const [req] = (await calls(page)).filter((c) => c.path === "history/history_during_period");
  assert.deepEqual([...req.data].sort(), ["alarm_control_panel.alarmo", ...Object.keys(alarmo.sensors)].sort());
  assert.deepEqual(await $(page, ".tl-row.grp .tn").allTextContents(), ["Bedroom", "Hall", "Kitchen", "Living room"]);
  assert.match(await $(page, ".sums").textContent(), /Triggers1/);
  await $(page, '[data-a="tl-group"][data-v="none"]').click();
  assert.equal(await $(page, ".tl-row:not(.alarm):not(.grp)").count(), 6);
  // Hidden types and the grouping are kept by the browser: a new panel opens the same way.
  await $(page, '[data-a="tl-type"][data-v="motion"]').click();
  assert.equal(await $(page, ".tl-row:not(.alarm):not(.grp)").count(), 5);
  await page.evaluate(() => document.querySelector("alarm-card-panel").remove());
  await mount({ tab: "timeline", ov: armedAwayNow, page });
  await page.waitForFunction(() => document.querySelectorAll("alarm-card-panel").length === 1 && document.querySelector("alarm-card-panel").shadowRoot.querySelector(".tl"));
  assert.equal(await $(page, ".tl-row:not(.alarm):not(.grp)").count(), 5);
  await $(page, ".seg-s >> nth=0").hover();
  assert.match(await $(page, ".tip").textContent(), /Duration/);
  assert.deepEqual(page.errors, []);
  await page.close();
});

test("every panel text has a translation in every language", () => {
  const src = strings.slice(strings.indexOf("const PANEL_STRINGS"), strings.indexOf("const PANEL_TABS"));
  const table = new Function(`${src}; return PANEL_STRINGS;`)();
  const langs = ["en", "fr", "de", "es", "it", "nl", "pt", "pl", "sr", "sr-Latn", "ro", "da", "sv", "bg", "ru", "uk", "hu", "sk", "cs", "sl", "lv", "el"];
  assert.deepEqual(Object.keys(table).sort(), [...langs].sort());
  const keys = Object.keys(table.en).sort();
  for (const l of langs) {
    assert.deepEqual(Object.keys(table[l]).sort(), keys, l);
    for (const k of keys) {
      const ph = (s) => (s.match(/(?<!\{)\{\w+\}(?!\})|\{\{\w+\}\}/g) || []).sort();
      assert.deepEqual(ph(table[l][k]), ph(table.en[k]), `${l}.${k}: placeholders`);
    }
  }
});

// Drawn in place (src/alarm-panel/keep-drawn.js): what shows the same stays, with its focus and what is typed in it.
const toggle = (page, id, state) =>
  page.evaluate(
    ([id, state]) => {
      const el = document.querySelector("alarm-card-panel");
      el.hass = { ...el._hass, states: { ...el._hass.states, [id]: { ...el._hass.states[id], state } } };
    },
    [id, state],
  );
// Alarmo's settings changed elsewhere: its data read again, then drawn
const alarmoChanged = (page) => page.evaluate(() => document.querySelector("alarm-card-panel")._load().then(() => document.querySelector("alarm-card-panel")._render()));
const activeIs = (page, sel) => page.evaluate((sel) => document.querySelector("alarm-card-panel").shadowRoot.activeElement?.matches(sel) || false, sel);

test("a sensor that changes while the search is used is shown at once, and the search keeps its text", async (t) => {
  if (skip) return t.skip(skip);
  const page = await mount({ tab: "sensors" });
  await $(page, "[data-q]").click();
  await page.keyboard.type("window");
  await page.waitForTimeout(300);
  const shown = () => $(page, ".page").innerHTML();
  const before = await shown();
  await toggle(page, "binary_sensor.kitchen_window", "off");
  const after = await shown();
  assert.notEqual(after, before);
  assert.equal(await $(page, "[data-q]").inputValue(), "window");
  assert.ok(await activeIs(page, "[data-q]"));
  // The same page as a whole drawing
  await page.evaluate(() => {
    const el = document.querySelector("alarm-card-panel");
    el.shadowRoot.querySelector(".page").drawnHtml = undefined;
    el._renderPage();
  });
  assert.equal(await shown(), after);
  assert.deepEqual(await $(page, ".tab .cnt").allTextContents(), []);
  assert.deepEqual(page.errors, []);
  await page.close();
});

test("the panel title and the arming code being typed stay when Alarmo changes", async (t) => {
  if (skip) return t.skip(skip);
  const page = await mount({ tab: "settings" });
  await $(page, "[data-set-title]").fill("My home");
  await alarmoChanged(page);
  assert.equal(await $(page, "[data-set-title]").inputValue(), "My home");
  await page.evaluate(() => {
    const el = document.querySelector("alarm-card-panel");
    el._popup = { kind: "code", mode: "armed_away", format: "number" };
    el._render();
  });
  await $(page, ".popup input").fill("1234");
  await alarmoChanged(page);
  assert.equal(await $(page, ".popup input").inputValue(), "1234");
  assert.ok(await activeIs(page, ".popup input"));
  await page.close();
});

test("a button keeps its focus, and a message shown twice comes back", async (t) => {
  if (skip) return t.skip(skip);
  const page = await mount({ tab: "codes" });
  await $(page, ".page button").first().focus();
  await toggle(page, "binary_sensor.kitchen_window", "off");
  await alarmoChanged(page);
  assert.ok(await activeIs(page, ".page button"));
  for (let i = 0; i < 2; i++) {
    await page.evaluate(() => {
      const el = document.querySelector("alarm-card-panel");
      el._flash("Saved");
      el._render();
    });
    assert.equal(await $(page, ".toast").count(), 1);
    await page.evaluate(() => {
      const el = document.querySelector("alarm-card-panel");
      el._toast = "";
      el._renderOverlay();
    });
    assert.equal(await $(page, ".toast").count(), 0);
  }
  await page.close();
});
