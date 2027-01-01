# ha-alarm-card

<!-- ha-marketplace:exclude-start -->
[![Marketplace](https://img.shields.io/badge/Marketplace-Custom-41BDF5.svg)](https://www.home-assistant.io/integrations/marketplace/)
[![HACS Validation](https://github.com/juju35/ha-alarm-card/actions/workflows/hacs.yml/badge.svg)](https://github.com/juju35/ha-alarm-card/actions/workflows/hacs.yml)
[![Validate](https://github.com/juju35/ha-alarm-card/actions/workflows/validate.yml/badge.svg)](https://github.com/juju35/ha-alarm-card/actions/workflows/validate.yml)
[![Lint](https://github.com/juju35/ha-alarm-card/actions/workflows/lint.yml/badge.svg)](https://github.com/juju35/ha-alarm-card/actions/workflows/lint.yml)
[![Release](https://img.shields.io/github/v/release/juju35/ha-alarm-card)](https://github.com/juju35/ha-alarm-card/releases/latest)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://github.com/juju35/ha-alarm-card/blob/main/LICENSE)
[![Buy Me a Coffee](https://img.shields.io/badge/Buy%20Me%20a%20Coffee-FFDD00?logo=buymeacoffee&logoColor=black)](https://buymeacoffee.com/julienstep9)
<!-- ha-marketplace:exclude-end -->

<p align="center"><img src="https://raw.githubusercontent.com/juju35/ha-alarm-card/main/custom_components/alarm_card/brand/icon.png" alt="Alarm Card" width="120"></p>

<p align="center">💛 <b>Free and open source.</b> Support my work with a coffee or a <a href="https://github.com/juju35/ha-alarm-card">star on GitHub ⭐</a><br>
<a href="https://buymeacoffee.com/julienstep9"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me a Coffee" height="36"></a></p>

<p align="center">
  <img src="https://raw.githubusercontent.com/juju35/ha-alarm-card/main/images/alarmo.png" alt="Alarmo" width="64">
</p>

Lovelace cards for Home Assistant to arm and disarm an alarm: state, exit and entry delay countdown, code pad, open sensors and who changed it last. Since 2.0 it is an integration that also adds an **Alarm panel** to the sidebar, to set up Alarmo (modes, areas, sensors, codes, notifications and actions) in the cards' style.

The cards work with any [alarm control panel](https://www.home-assistant.io/integrations/alarm_control_panel/) ([Alarmo](https://github.com/nielsfaber/alarmo), [Manual](https://www.home-assistant.io/integrations/manual/), Verisure, Ajax…): the arm modes come from the panel's supported features and the keypad from its code format. Alarmo's extra information (delays, open and bypassed sensors, last trigger, who changed it) is shown when the panel provides it.

[![Open your Home Assistant instance and open a repository inside the Marketplace.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=juju35&repository=ha-alarm-card&category=integration)

| Alarm Card | Alarm Mini Card |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-alarm-card/main/screenshots/card.png" alt="alarm-card" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-alarm-card/main/screenshots/mini-card.png" alt="alarm-mini-card" width="400"> |

<p align="center"><img src="https://raw.githubusercontent.com/juju35/ha-alarm-card/main/screenshots/panel-general.png" alt="Alarm panel" width="800"></p>

## Features

- **Alarm panel** in the sidebar (administrators): the same tabs and settings as Alarmo's own panel — General (modes and their delays, areas, master alarm, behaviour after triggering, MQTT), Sensors (every Alarmo option per sensor, adding sensors, sensor groups), Codes (code use, users and their rights), Actions (notifications and actions) — plus a **Timeline** of the sensors' activity and the panel's Settings, under the cards' illustrated radar header with the arm / disarm buttons
- Sidebar badge on the Alarm panel: the sensors keeping the alarm from arming, red while it is triggered
- Two cards: a full **Alarm Card** and a compact, single-row **Alarm Mini Card** (state, countdown and one-tap buttons)
- Button to the panel at the top right of the header (administrators, like the panel)
- Detail button at the top right of the mini card: it switches to the full card and back; a click anywhere outside the card brings the compact view back. On the illustrated header, the compact view's round arm / disarm buttons stand under it, in columns of two added to the left (back to a row under the banner at phone width when there are more than two); the zoomed view keeps them under the header. On the classic header, when the card is too narrow for all its buttons (every arm mode at the default 6 columns), they move to a second row under the name
- Illustrated header: the big state shield in a garden, with a surveillance camera on its mast. Still when disarmed, the padlock open; once armed, the shield, its waves and the camera's beam take the state colour and the camera turns (infrared LEDs at night); amber and faster during the exit / entry delay; red, the shield flashing, when triggered. Day and night versions (stars and the moon with the dark theme), and a round state icon in the state colour
- State shield colored by state and mode (disarmed, home, away, night, vacation, custom), pulsing during the exit / entry delay, flashing when the alarm goes off
- One button per supported arm mode, and Disarm (Cancel during the exit delay)
- Exit and entry delay countdown with a progress bar (Alarmo's `delay`, or the `expiration` attribute)
- Code pad when the panel needs a code: digits for a number code (the keyboard's digits, Backspace and Enter work too), a password field otherwise
- Sensors of your choice (doors, windows, motion, smoke, leak) with their state; arming with a sensor open asks first ("Kitchen window: open. Arm away anyway?") and, with Alarmo, forces the arming
- Locks of your choice: smart lock picture matching the device and state, one-tap locking and unlocking (with optional second-tap confirmation), and two-tap door opening (unlatch) when supported
- Cameras of your choice: their latest snapshots show up while the alarm is triggered or counting down to it (or always), a tap opens the live view
- Buttons of your choice: switches, lights and the like toggled with a tap (the smart plugs of the cameras, say), buttons, scripts and scenes run
- Display names for the sensors, locks, cameras and buttons, set in the visual editor or in YAML
- Open and bypassed sensors reported by Alarmo, last trigger, who changed the state and since when
- Alarmo refusing to arm over open sensors: the card lists them in a popup and offers **Arm anyway** (forced arming)
- Optional activity section: the latest arm, disarm and trigger changes from the logbook, with when and who (the user the panel recorded, its `changed_by`, when it has one — a keypad's code relayed by an automation names its user, not the automation)
- Optional confirmation before disarming
- Collapsible sensors section
- Click the state or a sensor to open its more-info dialog
- Visual editor in the dashboard UI for both cards (no YAML needed)
- Light and dark mode, 22 languages (see [Translations](#translations)), reduced-motion aware
- No external dependency: the integration serves the cards, the panel and the badge itself

## Supported integrations

The Alarm panel sets up [Alarmo](https://github.com/nielsfaber/alarmo) through its own API (Alarmo keeps the configuration). The cards work with **any [alarm control panel](https://www.home-assistant.io/integrations/alarm_control_panel/)**: the arm modes come from the panel's supported features and the keypad from its code format.

| Integration | What the cards show |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-alarm-card/main/images/alarmo.png" alt="" width="16"> [Alarmo](https://github.com/nielsfaber/alarmo) (Marketplace, recommended) | Everything: state, arm modes, keypad, exit and entry delays, open and bypassed sensors, last trigger, who changed the state, forced arming with a sensor open, "Arm anyway" when Alarmo refuses to arm |
| <img src="https://raw.githubusercontent.com/juju35/ha-alarm-card/main/images/home_assistant.png" alt="" width="16"> [Manual](https://www.home-assistant.io/integrations/manual/) (built in), Verisure, Ajax and any other panel | State, arm modes, keypad, delays (`expiration` attribute), the sensors you list |

## Prerequisites

Home Assistant 2024.12 or later, with an alarm control panel (Alarmo recommended, and needed for the Alarm panel).

## Installation

<!-- ha-marketplace:exclude-start -->
### Via the Marketplace (recommended)

Click the button below to add the repository directly:

[![Add to the Marketplace](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=juju35&repository=ha-alarm-card&category=integration)

Then click **Install** and restart Home Assistant.

Or manually:

1. Open **Settings → Marketplace → Add from link** (top right; this needs a GitHub account connected)
2. Add `https://github.com/juju35/ha-alarm-card` — Type: **Integration**
3. Open **Alarm Card**, click **Install** and restart Home Assistant
<!-- ha-marketplace:exclude-end -->

Then add the integration: **Settings → Devices & services → Add integration → Alarm Card**. It adds the cards to your dashboard resources (in YAML mode they load on every page instead) and the **Alarm** panel to the sidebar. For the cards alone, see [Cards without the panel](#cards-without-the-panel).

### Upgrading from 1.x (dashboard plugin)

Up to 1.x the cards were a dashboard plugin; from 2.0 they come with the integration. The Marketplace cannot change the type of an installed repository, so updating the old dashboard plugin to 2.x fails with *"The installed content has no alarm_card.zip"*. Switch it over instead:

1. In the Marketplace, open **Alarm Card** (type Dashboard), **⋮ → Remove**, and remove it under **Add from link → Added from links** (uninstalling alone keeps it as a Dashboard repository; while it is there, Alarm Card shows a repair in **Settings → Repairs**)
2. Remove the `/local/community/ha-alarm-card/alarm-card.js` resource from **Settings → Dashboards → ⋮ → Resources** if it is still there
3. Add the repository again with the type **Integration** and install it, as above, then restart Home Assistant
4. Add the integration: **Settings → Devices & services → Add integration → Alarm Card**

Your cards keep their YAML.

<!-- ha-marketplace:exclude-start -->
### Manual

1. Download `alarm_card.zip` from the [latest release](https://github.com/juju35/ha-alarm-card/releases/latest)
2. Extract it to `/config/custom_components/alarm_card/`
3. Restart Home Assistant and add the integration: **Settings → Devices & services → Add integration → Alarm Card**
<!-- ha-marketplace:exclude-end -->

## Alarm panel

The **Alarm** panel (sidebar, administrators only) sets up Alarmo in the style of the cards. Its header is the card's illustrated garden across the page, with the alarm's state and one round button per arm mode and Disarm (the code is asked first when the alarm needs one). Underneath, the tabs of Alarmo's own panel:

| Tab | What you set |
|---|---|
| **General** | The modes (home, away, night, vacation, custom) of each area, with their exit and entry delays and alarm duration; the areas; the master alarm; disarming after triggering and ignoring blocking sensors; MQTT (topics, code) |
| **Sensors** | Every sensor of the alarm with its live state and why it blocks arming, filtered by area or searched; type, area, groups (a sensor can be in several sensor groups from Alarmo 1.10.20: chips to take it out of one, **Add to group** or **New group…** to put it in one, with a warning before a group of 2 sensors is deleted by Alarmo), modes and every Alarmo option (exit / entry delay, arm on close, allow open, auto bypass, trigger when unavailable, always on); adding binary sensors (the type follows the device class): doors, windows, motion, smoke, leaks… first, the others with **Show all** or a search; sensor groups |
| **Codes** | Code to arm, to disarm, to change mode, and the code format; users with their code, rights (arm, disarm, override) and areas |
| **Actions** | Notifications (event, area, modes, target, title and message with Alarmo's wildcards, a **Try it** button) and actions (an entity turned on or off on an event) |
| **Timeline** | The activity of the alarm's sensors over 6 h, 24 h or 3 days, from Home Assistant's history: summary tiles (events, triggers, most active sensor, longest opening), the alarm's state as a band on top, then one row per room — or per sensor type, or ungrouped, one row per sensor — sorted by recent activity, activity or name. Every room's row has a thin lane per sensor and unfolds into a row per sensor; armed periods shade the rows, the entry delays and triggers are drawn through every row, and a tooltip gives each opening's times and duration. Filter by room and by sensor type; the grouping, the sort and the filters are remembered by the browser |
| **Settings** | Sidebar title, hiding the top bar (never, for non-admins, for everyone: the tabs and the menu button stay), the header on phones (Normal, or Tall: 118 px, with the scene under the title), tabs shown, sidebar badge, the alarm shown in the header and the illustration theme |

Everything is read and written through Alarmo's API, so Alarmo's entities, its own panel, cards and automations keep working; changes made elsewhere show up at once. The same panel settings are in **Settings → Devices & services → Alarm Card → Configure**.

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-alarm-card/main/screenshots/panel-general.png" alt="panel general" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-alarm-card/main/screenshots/panel-general-dark.png" alt="panel general dark" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-alarm-card/main/screenshots/panel-sensors.png" alt="panel sensors" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-alarm-card/main/screenshots/panel-sensors-dark.png" alt="panel sensors dark" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-alarm-card/main/screenshots/panel-codes.png" alt="panel codes" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-alarm-card/main/screenshots/panel-codes-dark.png" alt="panel codes dark" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-alarm-card/main/screenshots/panel-actions.png" alt="panel actions" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-alarm-card/main/screenshots/panel-actions-dark.png" alt="panel actions dark" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-alarm-card/main/screenshots/panel-timeline.png" alt="panel timeline" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-alarm-card/main/screenshots/panel-timeline-dark.png" alt="panel timeline dark" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-alarm-card/main/screenshots/phone.png" alt="On a phone" width="260"> | <img src="https://raw.githubusercontent.com/juju35/ha-alarm-card/main/screenshots/phone-dark.png" alt="On a phone, dark" width="260"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-alarm-card/main/screenshots/phone-tall.png" alt="On a phone, tall header" width="260"> | <img src="https://raw.githubusercontent.com/juju35/ha-alarm-card/main/screenshots/phone-tall-dark.png" alt="On a phone, tall header, dark" width="260"> |

### Cards without the panel

Turn off **Show the Alarm panel in the sidebar** when adding the integration, or later in **Settings → Devices & services → Alarm Card → Configure**: the panel goes at once, with its sidebar badge, and the cards stay, without their button to the panel. The panel's settings are kept for when it is turned back on, and Alarmo's own panel is not affected.

## Configuration

### Visual editor

Edit a dashboard, click **Add card** and search for **Alarm Card** or **Alarm Mini Card**. The first alarm panel is preselected; pick the arm modes to show, the sensors to display and the options. Options left at their default are kept out of the generated YAML.

### Minimal

```yaml
type: custom:alarm-card
```

```yaml
type: custom:alarm-mini-card
```

### Full options

```yaml
type: custom:alarm-card
entity: alarm_control_panel.alarmo
title: Alarm
modes:
  - away
  - home
sensors:
  - binary_sensor.front_door
  - entity: binary_sensor.kitchen_window
    name: Kitchen
  - binary_sensor.hallway_motion
locks:
  - entity: lock.front_door
    name: Front door
buttons:
  - switch.camera_plugs
  - entity: script.lights_off
    name: All lights off
cameras:
  - entity: camera.garden
    name: Garden
illustration: true
illustration_theme: auto
show_logo: true
show_controls: true
show_sensors: true
show_info: true
confirm_disarm: true
collapsed: false
show_activity: true
activity_count: 5
activity_hours: 24
language: fr
```

```yaml
type: custom:alarm-mini-card
entity: alarm_control_panel.alarmo
sensors:
  - binary_sensor.front_door
  - binary_sensor.kitchen_window
confirm_disarm: true
zoom: true
```

### Options reference

| Option | Card | Default | Description |
|---|---|---|---|
| `entity` | both | First alarm panel | `alarm_control_panel` entity |
| `title` | both | Panel name | Card title |
| `show_title` | both | `true` | Show the title in the header (e.g. `false` under a section heading of your own) |
| `show_subtitle` | both | `true` | Show the subtitle under the title |
| `modes` | both | All supported | Arm modes to show, among `home`, `away`, `night`, `vacation`, `custom_bypass` (`arm_` prefix optional); modes the panel does not support are ignored |
| `sensors` | both | — | Binary sensors to display and to check before arming: entity ids, or `{ entity, name }` |
| `locks` | both | — | Lock entities to display and control in a collapsible Locks section (smart lock picture, lock/unlock, and two-tap door opening when supported): entity ids, or `{ entity, name }` |
| `confirm_unlock` | both | `false` | Ask for a second tap within 3 seconds before unlocking a lock (opening the door latch always asks for a second tap) |
| `buttons` | both | — | Buttons section: `switch`, `light`, `fan`, `input_boolean` and `siren` entities show their state and a tap on their icon toggles them; `button`, `input_button`, `script` and `scene` entities run. A tap on the name opens the entity. Entity ids, or `{ entity, name }` |
| `cameras` | both | — | Camera entities whose snapshots show in a Cameras section, refreshed with Home Assistant's camera pictures; a tap opens the camera. Entity ids, or `{ entity, name }` |
| `cameras_on_alarm` | both | `true` | Show the cameras only while the alarm is triggered or its entry delay runs (`pending`); `false`: always |
| `illustration` | both | `true` | Illustrated header (90 px): the garden, the camera and the big state shield, the round state icon, the title and the state. `false` keeps the classic header |
| `animations` | both | `true` | The animations and the transitions: `false` stops everything that moves in this card, as the reduced motion setting of the system does for all of them |
| `illustration_theme` | both | `auto` | Day or night picture of the illustrated header: `auto` (follows the Home Assistant theme: night with a dark theme, day with a light theme), `day` or `night` |
| `show_logo` | both | `true` (full) / `true` illustrated, `false` classic (mini) | Show the round header icon: the state icon in the state colour on the illustrated header, the brand logo on the classic one. Off by default on the classic compact mini card, which then shows the state shield as its icon |
| `show_controls` | both | `true` | Arm / disarm buttons |
| `show_info` | both | `true` | Who changed the state and the last trigger (Alarmo) |
| `confirm_disarm` | both | `true` without a code, `false` with one | Ask for confirmation before disarming. On by default when the panel needs no code, so one tap cannot disarm it; `false` turns it off. With a code, the code entry already protects disarming; `true` asks first as well. Cancelling an exit delay never asks |
| `show_sensors` | both | `true` | Sensors section (on the mini card: in its zoomed view) |
| `collapsed` | both | `false` | Fold the sensors section by default, click its title to unfold it (on the mini card: in its zoomed view) |
| `show_activity` | both | `false` | Activity section: the panel's latest arm, disarm and trigger changes from the logbook, with when (the exact time in the tooltip) and who (the person linked to the user, the user, or the automation) (on the mini card: in its zoomed view) |
| `activity_count` | both | `5` | Number of changes in the activity section (1 to 50) |
| `activity_hours` | both | `24` | Period of the activity section, in hours (1 to 168, i.e. 7 days) |
| `zoom` | mini | `true` | Detail button at the top right of the mini card: it shows the full card's content (with the same options) and switches back; `false` removes it |
| `language` | both | Auto | Force language: `en`, `fr`, `de`, `es`, `sr`, `sr-Latn`, `it`, `nl`, `pt`, `pl`, `ro`, `da`, `sv`, `bg`, `ru`, `uk`, `hu`, `sk`, `cs`, `sl`, `lv` or `el` (auto-detects from HA settings) |

## Screenshots

The header's shield and camera follow the panel's state: once armed the padlock closes, the waves go out and the camera turns; amber and faster while arming (and during the entry delay); red, with the shield flashing, while the alarm is triggered. It settles to a still, green shield with its padlock open once disarmed, and honours `prefers-reduced-motion`.

| | Light | Dark |
|---|---|---|
| Triggered (flashing) | <img src="https://raw.githubusercontent.com/juju35/ha-alarm-card/main/screenshots/triggered.gif" alt="shield flashing while triggered" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-alarm-card/main/screenshots/triggered-dark.gif" alt="shield flashing while triggered dark" width="400"> |
| Arming (pulsing) | <img src="https://raw.githubusercontent.com/juju35/ha-alarm-card/main/screenshots/arming.gif" alt="shield pulsing while arming" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-alarm-card/main/screenshots/arming-dark.gif" alt="shield pulsing while arming dark" width="400"> |
| Armed (waves, camera turning) | <img src="https://raw.githubusercontent.com/juju35/ha-alarm-card/main/screenshots/armed.gif" alt="waves and camera turning while armed" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-alarm-card/main/screenshots/armed-dark.gif" alt="waves and camera turning while armed dark" width="400"> |

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-alarm-card/main/screenshots/card.png" alt="card" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-alarm-card/main/screenshots/card-dark.png" alt="card dark" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-alarm-card/main/screenshots/mini-card.png" alt="mini card" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-alarm-card/main/screenshots/mini-card-dark.png" alt="mini card dark" width="400"> |

Armed away and triggered:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-alarm-card/main/screenshots/card-armed.png" alt="card armed" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-alarm-card/main/screenshots/card-armed-dark.png" alt="card armed dark" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-alarm-card/main/screenshots/card-triggered-light.png" alt="card triggered light" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-alarm-card/main/screenshots/card-triggered.png" alt="card triggered" width="400"> |

Code pad (panel with a number code):

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-alarm-card/main/screenshots/card-code.png" alt="code pad" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-alarm-card/main/screenshots/card-code-dark.png" alt="code pad dark" width="400"> |

Activity section (`show_activity: true`, here with `show_sensors: false`):

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-alarm-card/main/screenshots/card-activity.png" alt="activity" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-alarm-card/main/screenshots/card-activity-dark.png" alt="activity dark" width="400"> |

Buttons section (`buttons`, here with the sensors folded):

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-alarm-card/main/screenshots/card-buttons.png" alt="buttons" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-alarm-card/main/screenshots/card-buttons-dark.png" alt="buttons dark" width="400"> |

Alarmo refused to arm away over open sensors:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-alarm-card/main/screenshots/card-failed-arm.png" alt="failed to arm" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-alarm-card/main/screenshots/card-failed-arm-dark.png" alt="failed to arm dark" width="400"> |

Mini card zoomed in with its detail button (top right, click it again or anywhere outside the card to go back):

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-alarm-card/main/screenshots/mini-card-zoom.png" alt="mini card zoomed in" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-alarm-card/main/screenshots/mini-card-zoom-dark.png" alt="mini card zoomed in dark" width="400"> |

## How it works

- **Modes**: the buttons follow the panel's `supported_features` (home, away, night, vacation, custom bypass), narrowed by `modes`.
- **Code**: when the panel has a `code_format`, Disarm opens the code pad, and so do the arm buttons unless `code_arm_required` is `false`. The code is sent with the standard `alarm_control_panel.alarm_*` services; a wrong code is reported by Home Assistant.
- **Open sensors**: before arming, the card checks the configured `sensors`. When one is open it asks for confirmation; once confirmed, an Alarmo panel is armed with `alarmo.arm` and `force: true` (the standard service would be refused), other panels with the standard service.
- **Alarmo refusing to arm**: Alarmo checks its own sensors and, when one is open, does not arm and fires the `alarmo_failed_to_arm` event. The card listens to it for an Alarmo panel and shows the open sensors in a popup at the top of the card; **Arm anyway** arms again with `alarmo.arm` and `force: true`, with the code just typed (else the code pad asks for it). The popup shows on the card that sent the arming, or, when the event names the panel, to the user who tried to arm. Home Assistant only lets administrators subscribe to this event: for other users the card shows no popup.
- **Activity**: with `show_activity`, the card reads the panel's changes over `activity_hours` from the logbook (`logbook/get_events`) and keeps the arm, disarm and trigger ones. Who made a change comes from its context: the person linked to that user, the user's name (administrators only, from Home Assistant's user list), or the automation or script that did it. The list is read again when the panel changes state and every 10 minutes.
- **Unavailable sensors**: Alarmo also reports sensors that are unavailable, or that no longer exist under the entity_id it was set up with, among its open sensors (they block arming). The card lists them on a separate "Unavailable" line; if an entity_id is shown there, update that sensor in Alarmo's settings.
- **Delays**: during `arming` (exit delay) and `pending` (entry delay), the card counts down from Alarmo's `delay` attribute and the last state change, or from an `expiration` attribute.
- **Updates**: the card only redraws when the panel, its sensors or the countdown change, and patches the page in place (no flicker, the code field keeps what you typed).

## Development

```bash
npm install
npm run build        # builds src/ (card, panel, badge) into custom_components/alarm_card/frontend/
npm run check        # builds and checks the frontend (run in CI)
npm test             # card and panel tests (node --test; the browser tests need Playwright's Chromium)
pip install -r requirements_test.txt && pytest   # integration tests
npm run screenshots  # renders the cards and the panel with mock data (scripts/mock-states.mjs) into screenshots/ (and the GIFs, needs ffmpeg)
```

The card and the panel are written as ES modules in `src/alarm-card/` and `src/alarm-panel/` (entry `index.js`, translations one file per language in `i18n/`); `npm run build` assembles each (`scripts/bundle.mjs`) into the single file served from the integration. The built frontend is not committed: `npm run build` creates it locally, CI builds it on every push, and the release workflow puts it in `alarm_card.zip`, which is what the Marketplace installs.

### Releasing

1. Bump the version in `custom_components/alarm_card/manifest.json`, `VERSION` in `custom_components/alarm_card/const.py` and `package.json` (then `npm install` for `package-lock.json`)
2. Add a `## <version>` section at the top of [CHANGELOG.md](https://github.com/juju35/ha-alarm-card/blob/main/CHANGELOG.md)
3. Merge to `main`, then run the **Release** workflow by hand (`gh workflow run release.yml`): it builds the frontend, creates the tag and the GitHub release with the changelog section as notes, and attaches `alarm_card.zip`

## Translations

The cards, the panel and the integration's settings auto-detect the language from your Home Assistant settings. Currently supported:

| Language | Code |
|---|---|
| English | `en` |
| Français | `fr` |
| Deutsch | `de` |
| Español | `es` |
| Српски (Serbian, Cyrillic) | `sr` |
| Srpski (Serbian, Latin) | `sr-Latn` |
| Italiano | `it` |
| Nederlands | `nl` |
| Português (Portugal) | `pt` |
| Polski | `pl` |
| Română | `ro` |
| Dansk | `da` |
| Svenska | `sv` |
| Български | `bg` |
| Русский | `ru` |
| Українська | `uk` |
| Magyar | `hu` |
| Slovenčina | `sk` |
| Čeština | `cs` |
| Slovenščina | `sl` |
| Latviešu | `lv` |
| Ελληνικά | `el` |

Brazilian Portuguese (`pt-BR`) falls back to European Portuguese. Contributions for additional languages are welcome!

## License

[MIT](https://github.com/juju35/ha-alarm-card/blob/main/LICENSE)

## Support

If you find this project useful, you can support its development:

<a href="https://buymeacoffee.com/julienstep9"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me a Coffee" height="50"></a>
