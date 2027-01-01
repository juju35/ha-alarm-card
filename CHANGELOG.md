# Changelog

## 2.8.0 - 2027-01-01

### Features
- **Alarm panel**, adding sensors: the doors, windows, motion, tamper, smoke, gas and leak sensors come first, by type. The other binary sensors (updates, connections, problems…) are behind a *Show all* button, and a search still finds them. The list no longer stops at 60 sensors.
- **`animations: false`**: stops everything that moves in one card, its animations and its transitions, and keeps its states and its buttons. In YAML and in the visual editor, for the full card and the mini card. Nothing changes without it, and the reduced motion setting of the system still stops them everywhere.

## 2.7.3 - 2026-12-30

### Fixes
- **Cards**: shown after the Alarm panel was opened on a page that had already loaded more than 250 files, they are in your language instead of staying in English

### Performance
- The JavaScript files of the release are minified: they are about a quarter smaller, so dashboards download and read them faster.

## 2.7.2 - 2026-12-30

### Fixes
- **Alarm panel**: when a sensor or Alarmo changes, only what changed is drawn again: a button keeps its focus, and the animations go on
- **Alarm panel**: a sensor that changed while a field was being typed in is shown at once, instead of staying out of date
- **Alarm panel**: the panel title, the arming code and the search being typed are no longer lost when Alarmo's settings change

### Performance
- The panel opens faster the first time after an update, away from home above all: Home Assistant now sends the files of the integration compressed, 100 KB instead of 350 KB

## 2.7.1 - 2026-12-27

### Fixes
- With the classic header (`illustration: false`), a page scrolled to its end no longer moves up when the card is drawn again.

## 2.7.0 - 2026-12-25

### Features
- **Cards**: a round button at the top right of the header opens the panel. Only the administrators see it, like the panel.
- **Cards without the panel**: a *Show the Alarm panel in the sidebar* option, when adding the integration and in its options (Settings → Devices & services → Alarm Card → Configure). On by default; turned off, the cards stay and their button to the panel goes. The panel's settings are kept.
- **New illustrated header**, on the cards and the panel: the big state shield in a garden, with a camera on its mast, by day or by night. The state colours, the title, the pill and the buttons stay as they were. Once armed the padlock closes, the shield sends out its waves and the camera turns; while the alarm is triggered, the shield flashes.

## 2.6.0 - 2026-12-22

### Features
- Add **Header on phones** to Settings: Tall gives phones a 118 px header, with the scene under the title and the buttons.
- Draw the header, the tabs and the folded bar up to the edges of the screen on phones with a status bar, a camera or a status capsule, their content staying clear of it.

## 2.5.0 - 2026-12-22

### Features
- Add detail to the alarm indicators in the illustrated header.

## 2.4.0 - 2026-12-18

### Features
- **Locks section**: new optional `locks` list (configurable in YAML and the visual editor, with display names) showing connected locks in a collapsible section with status pill (`All locked`, `{n} unlocked`, `Lock jammed`), smart lock device picture, lock/unlock actions, two-tap door opening (unlatch) when supported, `confirm_unlock` option for two-tap unlocking, and `more-info` fallback for locks with a code (#119).

## 2.3.1 - 2026-12-14

### Fixes
- **Alarm panel, sensor groups**: before Alarmo 1.10.20, **New group…** moves the sensor to the new group as soon as it is created (warning first about the group it leaves), and offers only sensors in no group yet, so that no sensor is ever in two groups; the new group is removed again if the move fails.
- **Alarm panel, sensor groups**: saving a sensor keeps the groups it was added to elsewhere while its editor was open (the Sensor groups box, a new group) and leaves out the groups deleted meanwhile.
- **Alarm panel, sensor groups**: while a new group is being created the sensor's Save waits; the new group popup closes only once the group is created, keeps what was typed when Alarmo refuses it, and asks for a name when it has none.
- **Alarm panel, sensor groups**: a group saved from the Sensor groups box gets an event count no higher than its sensors; an event count that fails to be lowered after a sensor's save keeps its editor open with the error, and Alarmo's data is read once after these writes.
- **Alarm panel, accessibility**: the **Add to group** select no longer adds a group while it is browsed with the arrow keys (Enter or a pick from its list adds it), and the focus comes back to it after a group is added or taken out; the group warnings are announced, the new group popup's locked sensor tells it is in and cannot be changed, and a group without a name is listed by its id.

## 2.3.0 - 2026-12-14

### Features
- **Alarm panel, sensor groups**: a sensor can now be put in several sensor groups from its editor (Alarmo 1.10.20 and later). Its groups show as chips — × takes it out of one — with an **Add to group** chip listing the other groups and **New group…**, which opens a new group popup with the sensor already in it. Before Alarmo 1.10.20 the same field holds the sensor's single group, with **Change group**. The sensor list shows a tag for each group of a sensor.
- **Alarm panel, sensor groups**: a group needs at least 2 sensors, in the new group popup and in the Sensor groups box. Taking a sensor out of a group of 2 warns, before saving, that Alarmo will delete the group (also in the sensor's Remove confirmation); a group left with fewer sensors than its event count gets its event count lowered to the sensors left, so that it can still trigger.

## 2.2.1 - 2026-12-14

### Fixes
- **Alarm panel, arming modes**: switching a mode on or off, or saving its delays (General → Arming modes), no longer removes the other modes of the area — Alarmo replaces the area's whole list of modes with the one it is sent, so the panel now sends every mode as stored, with only the edited one changed; a delay left empty in Alarmo stays empty (#115).
- **Alarm panel, sensors**: switching a sensor on or off, or saving it, keeps it in its sensor groups (Alarmo takes a sensor out of its groups on any update that does not name them); with Alarmo 1.10.20 a sensor is saved with its `groups` list, which that version expects: it refused the former `group` and the save failed.
- **Alarm panel, actions**: saving an automation edited in the panel keeps its other triggers and actions and the other data of its first action (push options, for instance), which the panel's editor does not show.

## 2.2.0 - 2026-12-13

### Features
- New icon, in the shared style of the ha-* integrations: a rounded tile in the colour of its family, a white pictogram that says what it does and a round badge for the detail (mdi:shield-home + mdi:alarm-light).

## 2.1.13 - 2026-12-12

### Fixes
- **Activity: who armed or disarmed**: each arm / disarm entry now names the user the panel recorded (its `changed_by`, the user of the Alarmo code), read from the panel's history, rather than the automation that relayed the order — a keypad driven by an automation (the Zigbee2MQTT keypad blueprint) showed *by Alarmo Keypad Sync* for everyone. Without a `changed_by`, the logbook's user or automation as before; a trigger keeps its logbook origin (#110).

## 2.1.12 - 2026-12-12

### Fixes
- Translations: a card built before its language had loaded (masonry view, a cached view, a cold start of the Home Assistant app) now switches to its language once the file is in, instead of staying in English; a language file that fails to load is fetched again a few times; the language picked in Home Assistant is fetched at once too. The Alarm panel is still redrawn in its language once the file is in, and the visual editor's labels and options follow as well.
- Buttons (modes, keypad, popup Cancel / confirm, the panel's buttons and segmented controls): an outline on a see-through face instead of a tinted face, the main action outlined and written in its color, as on the other ha-* cards; same size.
- Folded top bar: the tab pills and the round buttons look as in the other ha-* panels — a thin grey outline at rest, the selected tab and the active button outlined in the accent (1.5 px) with the icon in the accent, without a tinted fill.

## 2.1.11 - 2026-12-10

### Fixes
- Status pill: placed again whenever the card's width changes, even by a fraction of a pixel. The width was rounded, so a card crossing a CSS breakpoint by a quarter of a pixel kept the old placement, the title cut beside the pill.

## 2.1.10 - 2026-12-09

### Fixes
- The page background a theme sets behind every page (`ha-panel-background`, e.g. the ha-christmas scenery) now really shows behind the panel: Home Assistant paints the custom panel's wrapper with the page color, which hid it; the panel makes that wrapper transparent.

## 2.1.9 - 2026-12-09

### Fixes
- The panel page is transparent, so the background a theme sets behind every page (`ha-panel-background`, Home Assistant 2026.12+, e.g. the ha-christmas scenery) shows behind the panel instead of being hidden by a flat color. Unchanged with themes that set no such background.

## 2.1.8 - 2026-12-03

### Fixes
- **Child devices** (Home Assistant 2026.12 splits multi-outlet and multi-channel devices of Matter, ZHA, HomeKit and UniFi into child devices): an entity whose child device has no area of its own takes the area of its parent device in the Alarm panel, so it no longer drops out of its room.

## 2.1.7 - 2026-11-29

### Fixes
- Contrast: the panel's cards stand out from the page with a deeper soft shadow (raised cards with a thin edge in a dark theme) and their rows from the cards, as in the other ha-* panels.

## 2.1.6 - 2026-11-29

### Fixes
- Actions: the target of a notification now offers the notify **entities** as well as the `notify.<name>` services. A Telegram bot (`telegram_bot`) registers a notify entity and no service, so it could not be picked at all, and Alarmo had nothing to send to. Such a target is saved as `notify.send_message` on that entity, and the *test* button sends the same way; a service target keeps the previous behaviour. A target that is not loaded while it is edited (the bot's integration down) stays listed as *unavailable* and is saved with the same shape as before.

## 2.1.5 - 2026-11-28

### Fixes
- A repair in **Settings → Repairs** while the Marketplace still holds this repository as the **Dashboard** entry it was before it became an integration — from its files in `www/community/`, or from the Marketplace's records when nothing is left there (an install that failed, or one uninstalled and installed again, which keeps its category). Every install and update of that entry fails with *"The installed content has no alarm_card.zip"*; the repair says to remove the repository under **Add from link → Added from links** and add it again as an **Integration**.

## 2.1.4 - 2026-11-27

### Fixes
- Idle states use the theme's secondary text colour (`--secondary-text-color`), like every ha-* card.
- Tiles have the 10 px corner radius shared by the ha-* cards.
- Open sensors: the tile background stays neutral, the tinted icon and the state line show the state (card charter).

## 2.1.3 - 2026-11-24

### Maintenance
- The card and the Alarm panel sources are split into ES modules: `src/alarm-card/` and `src/alarm-panel/` (entry `index.js`), cut at their sections, with the translations in one file per language (`i18n/<lang>.js`). `scripts/bundle.mjs` concatenates them back, in their original order, into the same single files as before for `scripts/build.mjs`; the built frontend and the release zip are unchanged, and the tests evaluate the assembled sources.

## 2.1.2 - 2026-11-22

### Performance
- Card picker: the previews are back (`preview: true`), and light. Each card's preview is drawn only once it scrolls into view of Home Assistant's card picker, which otherwise builds the preview of every card at once: until then it holds Home Assistant's state (no render, no history request, no animation). On a dashboard or in the card editor the card is drawn as before.

## 2.1.1 - 2026-11-22

### Performance
- Card picker: the cards no longer ask Home Assistant for a live preview (`preview: false` in `window.customCards`). The picker drew every card at once (history requests, animations), which made the list slow to open; it now shows each card's description instead.

## 2.1.0 - 2026-11-21

### Features
- Panel: past 24 px of scroll the top bar folds into one sticky bar, as on the dashboards' illustrated headers (ha-dashboard-header) — the icon, title and line, the tabs as round icon pills with their counts, the status pill and the round buttons; back at the top it unfolds. The content does not move. On a narrow panel the pills get a row of their own under the bar, the status turns to a dot and only the first round button is kept. The mode buttons follow into the folded bar; on a narrow panel only the current mode shows, and opens the others.

## 2.0.4 - 2026-11-20

### Fixes
- Alarm panel: leaving the panel closes a popup left open (the arming code, a delete to confirm) without acting, as the cards do.
- Alarm panel: back on the panel after leaving it, Alarmo's data is read again — the changes made meanwhile (in Alarmo's own panel, another browser) were not followed while it was away.
- Alarm panel: the sidebar title is limited to 50 characters (Settings tab, Configure and the websocket command), as the sidebar would cut it anyway.

### Maintenance
- The card, badge, panel and translation files are served with cache headers: their URLs already carry the file's hash (or the version), so the browser keeps them until a new release instead of asking again on every load.
- New tests: the dashboard resource is updated to the new version and its duplicates removed, a failing resource store falls back to loading the card on every page.
- New lifecycle tests of the panel element that run without a browser.
- New browser test: state updates leave the cards' DOM and height alone (no rewrite, nothing for entities the card does not show), with a frame stand-in that renders late like Home Assistant's.

## 2.0.3 - 2026-11-20

### Fixes
- **Upgrading from 1.x**: the README now explains the *"The installed content has no alarm_card.zip"* error shown when the old dashboard plugin is updated to 2.x, and how to switch it over to the integration (remove the dashboard plugin first, then add the repository again as an Integration). Every 2.x release note now carries these steps (#79).

## 2.0.2 - 2026-11-19

### Fixes
- **Sidebar badge**: placed over the Alarm icon when the sidebar is collapsed, like Home Assistant's own badges, instead of beside it, cut off.

## 2.0.1 - 2026-11-19

### Fixes
- **Alarm panel**: blank under its tabs in any language but English. Home Assistant could set the panel's properties before its definition, which waits for the language file, so the panel never got them. It is now defined at once and redraws itself when its language file is in.
- **Alarm panel**: loads faster. The card's picture, the panel's settings and Alarmo's data are fetched together instead of one after the other, and the tabs and header are drawn as soon as the settings are in.

## 2.0.0 - 2026-11-19

### Features
- **Alarm panel**: the repository becomes an integration (`alarm_card`) that serves the cards and adds an **Alarm** panel to the sidebar, for administrators, to set up [Alarmo](https://github.com/nielsfaber/alarmo) in the cards' style. It has the same tabs and settings as Alarmo's own panel — **General** (the modes of each area with their exit / entry delays and alarm duration, the areas, the master alarm, disarming after triggering, ignoring blocking sensors, MQTT), **Sensors** (every sensor with its live state and why it blocks arming, filtered by area or searched, with every Alarmo option; adding binary sensors, their type taken from the device class; sensor groups), **Codes** (code to arm / disarm / change mode, code format, users with their code, rights and areas) and **Actions** (notifications with Alarmo's wildcards and a **Try it** button, actions on an entity) — then **Settings**. Everything goes through Alarmo's own API, so its entities, panel, cards and automations are unchanged, and changes made elsewhere show up at once.
- The panel's header is the card's illustrated surveillance radar across the page, following the alarm's state, with a round button per arm mode and Disarm (the code is asked first, at the top of the panel, when the alarm needs one); on a phone the buttons move under the header. Tabs under the header as on the other ha-* panels, the tab in the address; tiles in the cards' style (round tinted icon, coloured state line, state pill), unfoldable editors, popups at the top.
- Panel settings, in its Settings tab and in **Configure**: sidebar title, hiding the top bar (never, for non-admins, for everyone — the tabs and the menu button stay, hidden from the very first display), tabs shown, sidebar badge, the alarm shown in the header, illustration theme.
- **Timeline** tab: the activity of the alarm's sensors over 6 h, 24 h or 3 days from Home Assistant's history — summary tiles (events, triggers, most active sensor, longest opening), the alarm's state as a band on top, then one row per room (a thin lane per sensor, unfolding into a row per sensor), per sensor type, or ungrouped, sorted by recent activity, activity or name. Armed periods shade the rows, entry delays and triggers are drawn through every row, grid lines every few hours with midnight marked, a tooltip per opening (times, duration, the alarm's state then); filters by room and sensor type. The grouping, the sort and the filters are remembered by the browser.
- **Sidebar badge**: the number of sensors keeping the alarm from arming on the Alarm panel's sidebar item, like Home Assistant's notifications count; red (with "!" when no sensor is to blame) while an Alarmo alarm is triggered.
- The panel and the integration's settings in the 22 languages; the panel's translations are loaded on demand like the cards'.

### Breaking changes
- The Marketplace type changes from **Dashboard** to **Integration** and Home Assistant 2024.12 is now the minimum: install the integration, add it in **Settings → Devices & services**, then remove the old dashboard plugin and its `/local/community/ha-alarm-card/alarm-card.js` resource (see the README). The cards' YAML is unchanged.

## 1.15.0 - 2026-11-18

### Features
- **Mini card buttons beside the radar**: on the illustrated header, the compact mini card's round arm / disarm buttons now stand under the expand button, as 24 px frosted discs like it, in columns of two added to the left (up to three columns for six buttons) — the compact card is the 90 px banner alone. The shield, the radar and its glow move left to make room while the text keeps its width; the camera and the sensors that would come too close to the text are left out. At phone width (300 px and less) with more than two buttons, they go back to a row under the banner. The zoomed view keeps its buttons under the header, as before. The surveillance camera sits 4 px further right.

## 1.14.0 - 2026-11-18

### Features
- **Surveillance radar header**: the illustrated header's house, garden wall and sky give way to a surveillance radar around the big state shield, on a grid fading out towards the text: range rings, ticks and a crosshair, a sweep with a fading trail, a counter-rotating outer ring, viewfinder corners and a scan line; four sensors (door, motion, window, siren) linked to the centre; a surveillance camera hanging at the top with its field of view and a REC light. Disarmed, everything is grey and still and the camera looks down. Armed, everything takes the state colour: the sweep turns, data flows to the centre, each sensor pings as the sweep passes it and the camera pans (infrared LEDs at night). During the exit / entry delay it turns amber, faster, the sensors blinking in turn. Triggered, it turns red with a fast sweep, the window sensor filled and pulsing and a red glow behind the shield. The ground strip becomes a graduated scale with a lit edge. Narrow cards leave out the camera and the sensors closest to the text. New wording of the option's helper in the 22 languages. Honours `prefers-reduced-motion`.

## 1.13.0 - 2026-11-18

### Features
- **Security-themed header background**: the frosted-glass background gives way to a guarded garden wall under the day / night sky. Far trees and a hedge stand behind a stone wall; its pillar carries a lantern (lit at night), an alarm sign with a shield in the state colour and a surveillance camera. Disarmed, the camera looks down; armed, it pans over the garden with its field of view in the state colour and a scan line running through it, its infrared LEDs glowing at night; during the exit / entry delay its view and light blink amber; when triggered it sweeps fast in red, the lantern blinks red and the wall flashes red. The ground strip becomes a paved sidewalk. The house, the tree and the shield are unchanged; narrow cards leave out the pillar and the camera (like the tree) and fade the wall in. Honours `prefers-reduced-motion`.

## 1.12.0 - 2026-11-18

### Features
- **Frosted-glass header background**: the illustrated header's sky, sun, clouds and hills give way to a Liquid Glass background matching the state shield — blurred colour blobs drifting slowly (the one behind the shield in the state colour, pulsing red when triggered), a light sheen sliding across now and then, and a frosted glass ground strip. The house, the tree and the shield are unchanged; the night version keeps the moon and dimmed stars. Honours `prefers-reduced-motion`.

## 1.11.1 - 2026-11-18

### Fixes
- Illustrated header: `auto` now follows the Home Assistant theme alone — a light theme keeps the day picture after sunset, a dark theme still shows the night one.

## 1.11.0 - 2026-11-17

### Features
- **Illustrated header**: both cards open on a 90 px banner: a house on a lawn with the big state shield standing beside it (never over the house; a picture too narrow for the whole house leaves it out), and the title, the state and a round state icon (Home Assistant's alarm icons, in the state colour) on the sky. The house follows the state with its lights: a small steady light by the door once armed, blinking amber during the exit / entry delay; while the alarm is triggered the windows glow red with a slow pulse and a red beacon lights up on the roof; the windows are lit while someone is home and dark when the house is empty. Day and night skies follow `sun.sun` or the dark theme, `illustration_theme: day | night` forces one, `illustration: false` keeps the classic header. Honours `prefers-reduced-motion`. New options in both visual editors, in the 22 languages.
- **Status pill**: the state is back in a pill right after the title, in the state icon's color, on the banner and in the classic header, as long as the title stays whole and the pill keeps its whole label beside it (measured by the card in every language, no fixed width threshold); otherwise on its own line under a one-line subtitle, its dot alone when even that does not fit the banner, and at 200 px or less; the subtitle keeps the since / by / open sensor details. The mini card's expand / collapse button is a 24 px frosted disc in the banner's top-right corner.
- **Night picture with the dark theme even while the sun is up**: in `auto`, the banner shows the night sky when the sun is below the horizon or Home Assistant's theme is dark.

## 1.10.3 - 2026-11-15

### Fixes
- **Compact mini icon size**: the state shield on the compact mini card is shown a bit larger (50 px), to line up with the illustration size on the other ha-* mini cards. The logo badge (`show_logo: true`) keeps its 40 px.

## 1.10.2 - 2026-11-15

### Fixes
- **Compact mini card icon**: the mini card now shows the state shield (in the state colour, with its animations) as its header icon instead of the fixed-red brand logo, so a glance already tells you the alarm's state. Set `show_logo: true` to keep the brand logo there.

## 1.10.1 - 2026-11-15

### Fixes
- **Larger state emblem**: the frosted-glass shield sat small inside a wide view box; it is now scaled up (~45%) to fill its badge, while the trigger shockwaves stay contained within it.

## 1.10.0 - 2026-11-15

### Features
- **New state illustration**: the central shield is now a frosted-glass emblem in the state colour — a specular highlight glides across the glass and a padlock at its heart opens when disarmed and locks when armed. It reacts to the alarm's state: slow and quiet when disarmed, a faster gleam with a thin ring that draws itself while arming, a brighter glow and a soft "secured" halo that breathes out when armed, and a swelling glow with shockwaves bursting past the shield when triggered. Accent colours are set in CSS (the only gradients are plain white) for reliable WebKit/Safari rendering, and every animation is disabled under `prefers-reduced-motion`.

## 1.9.2 - 2026-11-13

### Fixes
- **Clicks lost under an update**: Home Assistant updates the card several times a second. The card is patched in place, but an element appearing in front of the one pressed (a chip, a row) shifted its siblings between the press and the release, so that the click could land on another element or nowhere (a mode button, a section or a key of the code pad that did not react). The card is no longer updated while a press is in progress; the pending update is drawn right after the click, or after the release when no click follows.

## 1.9.1 - 2026-11-13

### Fixes
- Folding back on a tap elsewhere now works on iOS (Safari and the companion app): a tap on something that is not clickable sent no click to the page, so the unfolded sections, the confirmation popup, the code pad and the detailed view of the mini card stayed open. The press and the release are caught instead; a press in the card released outside of it and a scroll do not close anything.
- Leaving the card (another dashboard view, a conditional card hidden) brings it back in its default state: sections folded as configured, popup and pad closed (the code typed is cleared), mini card compact.

## 1.9.0 - 2026-11-12

### Features
- `show_title` and `show_subtitle` options (also in the visual editor) hide the header's title and its subtitle, separately, for a card placed under a section heading of its own (asked in juju35/ha-vehicle-card#72).

## 1.8.0 - 2026-11-11

### Features
- **Buttons**: `buttons` adds a Buttons section with switches, lights, fans, input booleans and sirens (their state shown, a tap on the icon toggles them) and buttons, scripts and scenes (a tap runs them); a tap on the name opens the entity. For example the smart plugs of the cameras, to turn them on while at home ([#52](https://github.com/juju35/ha-alarm-card/issues/52)).
- **Display names in the visual editor**: a **Display names** fold lists the sensors, cameras and buttons picked, each with its name, empty for the entity's own; saved as `{ entity, name }` ([#53](https://github.com/juju35/ha-alarm-card/issues/53)). Cameras take a name too.

## 1.7.1 - 2026-11-09

### Maintenance
- No code change: released again to check the installation from the Marketplace.

## 1.7.0 - 2026-11-09

### Features
- **Cameras**: `cameras` lists camera entities whose latest snapshots show in a Cameras section while the alarm is triggered or its entry delay runs (`cameras_on_alarm: false` shows them always); a tap opens the camera's live view. Picked in the visual editor.

## 1.6.1 - 2026-11-09

### Fixes
- Translations: the cards are defined once the page's language file has arrived (at most 1.5 s; Home Assistant builds a card when its element gets defined), so the first render is already translated instead of English then redrawn; until a language file is in, a missing text reads the English one wherever the card has no fallback of its own.

## 1.6.0 - 2026-11-09

### Performance
- **Translations load on demand**: the bundle keeps English only (141 KB → 87 KB) and each other language is its own `alarm-card.i18n.<lang>.js` file next to it, fetched the first time a card needs it. Home Assistant loads every dashboard resource on every dashboard, so each page used to download and parse all 22 languages to use one. Until a language file has arrived (a few milliseconds), texts fall back to English, and the cards redraw once it is there.

### Maintenance
- Build: `scripts/i18n-split.mjs` splits the built bundle and rebuilds every table from the split files to check them (the build fails on any difference); `src/` keeps every language as before.
- Release: every file of `dist/` is attached. Manual installation copies the translation files too.

## 1.5.2 - 2026-11-08

### Fixes
- Cancelling an exit delay (panel arming) no longer asks "Disarm the alarm?": Cancel stops the arming at once (the code pad still opens when the panel needs a code).
- Alarmo: when Alarmo refuses to arm, the "Arm anyway" popup opens on one card only, the one that sent the arming, instead of on every card showing the panel.
- Accessibility: the confirmation popup is described by its message for screen readers, and closing the popup or the code pad gives the focus back to the button that opened it.

## 1.5.1 - 2026-11-07

### Fixes
- Confirmation popup: with several open sensors, the mini card grows to show the whole message, and the Cancel and OK buttons no longer fall outside the popup (they wrap to two rows when the card is narrow).
- Accessibility: the code pad tells screen readers how many digits were typed (translated); the logo's spoken name follows the card's language; the activity tooltip uses the 12 / 24 h clock of the user's profile.

## 1.5.0 - 2026-11-07

### Changes
- New optional activity section (`show_activity: true`) on the full card and the zoomed mini card: the panel's latest arm, disarm and trigger changes from the logbook, with when and who (the person linked to the user, or the automation), set with `activity_count` (default 5) and `activity_hours` (default 24, up to 168).
- Alarmo: when Alarmo refuses to arm because sensors are open (`alarmo_failed_to_arm` event), the card lists them in a popup at the top of the card, and "Arm anyway" arms again with `alarmo.arm` and `force: true`, reusing the code just typed.

## 1.4.10 - 2026-11-07

### Fixes
- Behaviour change: on a panel that needs no code, disarming now asks for confirmation by default (popup at the top of the card), on the mini card and the full card, so one tap on the disarm button no longer disarms the alarm. `confirm_disarm: false` restores the immediate disarm; with a code, the code entry still protects it without an extra confirmation.

## 1.4.9 — 2026-11-04

### Documentation
- README: images and links use absolute URLs, so the screenshots, icons, badges and links display in HACS (relative paths broke there).
- README: screenshots get a display size, so cards no longer show oversized in HACS and on GitHub.

## 1.4.8 — 2026-11-04
### Changes
- Added Romanian, Danish, Swedish, Bulgarian, Russian, Ukrainian, Hungarian, Slovak, Czech, Slovenian, Latvian and Greek translations (`ro`, `da`, `sv`, `bg`, `ru`, `uk`, `hu`, `sk`, `cs`, `sl`, `lv`, `el`), offered in the visual editor's language list ("Română", "Dansk", "Svenska", "Български", "Русский", "Українська", "Magyar", "Slovenčina", "Čeština", "Slovenščina", "Latviešu", "Ελληνικά").

### Maintenance
- Tests: language resolution of the new languages (`ro-RO` → ro, `da-DK` → da, `sv-SE` → sv, `ru-RU` → ru, `uk-UA` → uk, `el-GR` → el, …), editor labels of the new languages; the Serbian script test still covers only `sr` and `sr-Latn`.

## 1.4.7 - 2026-11-02
### Fixes
- Mini card: the header icon keeps its full size (40 px) in the compact view, like the full card.

## 1.4.6 — 2026-11-01
### Fixes
- Mini card at its default size (6 columns) with every arm mode: the name, the state and the detail button disappeared behind the row of buttons, so the full card could no longer be opened. When the buttons do not fit beside the name, they now move to a second row under it, right-aligned, with the detail button; the name always keeps a few characters.
- Full card at its narrowest (6 columns on a phone, about 160-240 px): the header chip keeps only its colored dot (the state is written right below, and stays in the chip's tooltip and screen-reader label), so the title is no longer cut to one letter. From 245 px up, the chip shows its whole label: the title gives way first, and a long label (Polish "Uzbrojony (poza domem)") goes onto two lines instead of ending in "…".
- Full card on a phone (about 160 px): the state moves under a smaller shield and gets the card's whole width, the sensor tiles take one column, and the sensors heading wraps, so nothing is cut or pushed out of the card.
- Cards placed in a parent sized by its content (layout-card, button-card, a grid with an `auto` column) no longer collapse to a sliver, and two cards side by side in a `1fr 1fr` grid or a horizontal stack shrink with it instead of overflowing it.
- Opening the code pad or the confirm popup brings the whole of it on screen, even when the top of the card is scrolled out (the popup sits at the top of the card) or the pad opens below the screen; the focus itself never scrolls the page, so updates from Home Assistant leave the page where it is.
- Mini card on a phone (6 columns, about 156-178 px): the state under the name wraps instead of being cut ("Uzbrojony (p…", "Aktiviran u odsus…").
- The header chip of the full card sits on the title's line instead of straddling the title and the subtitle.
- The line naming what set the alarm off ("Open: Kitchen window, Front door") wraps (up to three lines) instead of being cut after a few characters.
- Number code pad: the keyboard's digits, Backspace and Enter now work, as in Home Assistant's own dialog. The pad takes the focus when it opens, so Enter sends the code instead of pressing the mode button again.
- Serbian: the triggered state, the last trigger and "never triggered" no longer use the word for "armed" ("Узбуна / Uzbuna", "Последње окидање / Poslednje okidanje", "Никада није окинут / Nikada nije okinut"), and the open sensor count reads "Отворено: 2 / Otvoreno: 2".
- Dutch: the subtitle reads "al 2 u 05" (for 2 h 05) instead of "sinds 2 u 05", which read as a time of day.

### Maintenance
- Tests: layout at narrow widths measured in Chromium (mini card with every mode at 240 and 360 px, full card at 240 px, in English, Polish and Serbian Latin, light and dark), physical keyboard on the number pad, Serbian and Dutch strings. The Validate workflow installs Chromium for them.
- Tests: full card, mini card and zoomed mini card at phone width (156, 168, 178 and 245 px) in every state including unavailable, the mini card's state under its name, header chip label from 245 to 500 px, cards in an inline-block, an `auto` grid column, a `1fr 1fr` grid (with and without a wrapper) and a horizontal stack at 320, 360 and 500 px, the page not scrolling on Home Assistant updates with the focus in the card, and the popup and the pad opening on screen.
- README: the feature list names the 10 languages.
- Screenshots: the script only rewrites a file whose decoded pixels changed, so an unchanged render no longer shows up as a new commit.

## 1.4.5 — 2026-11-01
### Changes
- Added Italian, Dutch, European Portuguese and Polish translations (`it`, `nl`, `pt`, `pl`), offered in the visual editor's language list ("Italiano", "Nederlands", "Português (Portugal)", "Polski"). A Home Assistant set to `pt-BR` now uses European Portuguese instead of English. Relative times use European Portuguese formats (`pt` → `pt-PT` for Intl; `pt-BR` keeps Brazilian formats).

### Maintenance
- Tests: language resolution (`it-IT` → it, `nl-BE` → nl, `pt` and `pt-BR` → pt, `pl-PL` → pl, `ja` → en), no empty translation, editor labels of the new languages.

## 1.4.4 — 2026-11-01
### Changes
- Serbian translations by @cpmarexel2f (#14): Cyrillic (`sr`, "Српски") and Latin (`sr-Latn`, "Srpski (latinica)"), offered in the visual editor's language list. A Home Assistant set to `sr-Latn` picks the Latin script automatically.

### Maintenance
- Tests: language resolution (`fr-FR` → fr, `sr-Latn` → sr-Latn, `sr` → sr, `pt-BR` → en), script check of the Serbian strings (no Latin letter in `sr`, no Cyrillic in `sr-Latn`), editor language list matching the card's languages.

## 1.4.3 — 2026-10-29
### Fixes
- Text drawn in a state color (header chip, big state label, active mode button, sensor values, alerts) is now readable in light and dark themes: it mixes the state color with the theme's text color and reaches at least 4.5:1, while dots, icons and tints keep the pure color. The orange "Armed home" text on a white card was at 2.1:1 and the purple "Armed night" chip at 2.7:1 in a dark theme.
- The Home, Night, Vacation and Custom mode colors follow Home Assistant's palette (`--orange-color`, `--deep-purple-color`, `--cyan-color`, `--purple-color`), so a theme can change them.
- The "Sensors" section header can be reached with Tab and folded or unfolded with Enter or Space.
- Smoke detectors show a smoke detector icon (with its alert variant when smoke is detected) instead of a "no entry" sign.
- With reduced motion requested, the shield's color change and the section chevron no longer animate.

### Maintenance
- Screenshots are reproducible: fixed clock and time zone, mock timestamps relative to one instant, animations frozen (in the card's shadow DOM too) and bit-exact GIF encoding, so a run on another day no longer commits new images.
- CI: Biome 2.6.3 everywhere; the Lint workflow reads the Biome version from `.pre-commit-config.yaml`.

## 1.4.2 — 2026-10-29
### Fixes
- The visual editor now ticks the arm modes written without the `arm_` prefix (`modes: [away, home]`, as in the README example) and they can be unticked; ticking another mode no longer adds a second button for a mode already listed.
- A mode listed twice in `modes` (for example `away` and `arm_away`) shows a single button.
- Sensors that Alarmo reports because they are unavailable (or were deleted or renamed since they were added to Alarmo) are listed on their own "Unavailable" line instead of being shown as open.

## 1.4.1 — 2026-10-29
### Fixes
- With no `entity` set and several alarm panels, the visual editor now shows the same panel as the card (the first one alphabetically) and its arm modes; editing an option no longer silently switches the card to another panel.

## 1.4.0 — 2026-10-29
### Changes
- German labels use Home Assistant's own alarm terminology ("Aktiviert (Abwesend)", "Deaktiviert", "Wird aktiviert", "Anstehend", "Mit Bypass"…) instead of "scharf / unscharf", so the card matches the more-info dialog; Spanish "Armada de vacaciones" likewise.
- The mini card's visual editor offers "Show sensors" and "Fold the sensors by default", which apply to its zoomed view.

### Fixes
- "Arm anyway" with an open sensor in **Custom** mode on Alarmo now actually arms (Alarmo's `custom` mode is sent instead of `custom_bypass`, which its service refused).
- The visual editor's "Show arm / disarm buttons" toggle is labelled in every language instead of showing `show_controls`.
- Long state labels (German) in the full card's header shrink with an ellipsis instead of squeezing the title out.
- Only known arm modes are used as the state's color class.

### Maintenance
- CI: screenshots workflow safe on fork pull requests, apt retries fail explicitly; after pushing refreshed screenshots it re-runs Lint, Validate and HACS on the pull request branch (a GITHUB_TOKEN push does not trigger them); Playwright range aligned on 1.64.1.

## 1.3.0 — 2026-10-28
### Changes
- German and Spanish translations: both cards and the visual editor in `de` and `es` (auto-detected from Home Assistant or forced with `language`), with Deutsch and Español in the editor's language selector.
- In German, the arm mode inside the code pad title and the open-sensor confirmation keeps its capital letter, quoted, instead of being lowercased.

## 1.2.1 — 2026-10-28
### Fixes
- Disarm confirmation followed by the code pad: the first tap on a digit right after the popup closes is no longer swallowed by the double-click guard.
- "Open: ..." line when the alarm goes off: every open sensor is now its own more-info link, not only the first one.
- No more error when Home Assistant asks for the card size before the configuration is set.

### Maintenance
- Lighter refresh: the card re-checks its state every second only while an exit / entry delay counts down (every minute otherwise), and the auto-chosen alarm panel is remembered instead of rescanning every entity.
- Animated GIFs of the arming pulse and the triggered flash in the README, regenerated by a Screenshots workflow on pull requests.
- CI: release gated on tests, HACS action pinned to a release, sturdier apt / ffmpeg installs, unused Ruff tooling removed, changelog sections dated.

## 1.2.0 — 2026-10-26
### Fixes
- Code pad with a text code field (non-numeric `code_format`): typing a code now re-renders the pad, so the **OK** button enables and can be clicked instead of only responding to the Enter key. The numeric keypad was already re-rendering through its click handler.

## 1.1.0 — 2026-10-26
### Changes
- Header logo on a round tinted badge (40 px, 32 px on the mini card) in the card's accent color, like the other ha-* cards; the mini card's state shield (`show_logo: false`) is 32 px too.
- Active and confirm buttons (the current arm mode, Disarm while triggered, OK in the code pad and the confirmation popup) are tinted with their color instead of filled, like the other ha-* cards.
- The state under the shield is 22 px (was 20 px), like the other cards' main state.
- Header spacing like the other cards: icon 12 px from the card's top and left edges (the mini card's icon was 1.5 px lower), the content 8 px under the header.

### Maintenance
- Screenshots: 16 px frame on the theme background, shared theme tokens, 460 px cards and 380 px mini cards, English everywhere (mock data included).

## 1.0.2 — 2026-10-26

### Changes
- Mini card on a single row: the state shows in color under the name (with the exit / entry delay countdown, or the open sensor when the alarm goes off), next to the round arm / disarm buttons and the detail button. No more state pill and state line repeating each other. With `show_logo: false`, the state shield takes the logo's place.

### Maintenance
- Test for the compact layout (18 in all); screenshots regenerated.

## 1.0.1 — 2026-10-26

### Changes
- New card logo: a red shield sending out radar waves on a slate background, lighter so that it stands out on dark themes.

### Maintenance
- Screenshots regenerated.

## 1.0.0 — 2026-10-25

### Changes
- First release: **Alarm Card** and **Alarm Mini Card** for any alarm control panel (Alarmo, Manual…).
- State shield colored by state and mode, pulsing during the exit / entry delay and flashing when triggered.
- Arm buttons from the panel's supported features (`modes` to narrow them), Disarm / Cancel.
- Exit and entry delay countdown with a progress bar.
- Code pad (digits or text field) when the panel needs a code.
- Sensors section; arming with a sensor open asks first and forces the arming with Alarmo.
- Open and bypassed sensors, last trigger and who changed the state (Alarmo).
- Optional confirmation before disarming, collapsible sensors, detail button on the mini card.
- Visual editors, English and French.

### Maintenance
- Build, unit tests (17), Biome, jscpd, pre-commit, HACS validation and release workflows.
