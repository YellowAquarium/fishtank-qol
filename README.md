# Fishtank QOL

The quality of life changes from Fishtank All-in-One, without any new trains or overlays.

**Do not install this alongside Fishtank All-in-One, Japanese Trains, Strict Snap, Layer Hotkeys, Rise & Run or Close Track Edit.** They already include these changes, so the snapping button, hotkeys and elevation panel would be added twice. Using it with other train packs, including Singaporean Trains, is fine.

## Included

<details>
<summary>Strict Snap (v1.1.0)</summary>

Click the magnet button in the top toolbar to toggle a 10x increase in track and route-waypoint snapping strength (10 px to 100 px), or hold Alt to apply it only while the key is held. The button starts off each time the game is launched.

- The game already uses Alt as the road snap toggle, so road snapping flips while Alt is held. To avoid this, change `SNAP_HOLD_KEY` at the top of `src/features/strict-snap.ts` (for example to `Control`) and rebuild.
- The tutorial uses a fixed 30 px track snap radius and ignores this setting.

</details>

<details>
<summary>Layer Hotkeys (v1.0.0)</summary>

Switch the Track Visualization map layer from the keyboard:

<table style="width: auto">
<tr><th>Hotkey</th><th>Layer</th></tr>
<tr><td>Ctrl+1</td><td>Default Tracks</td></tr>
<tr><td>Ctrl+2</td><td>Track Speeds</td></tr>
<tr><td>Ctrl+3</td><td>Track Elevations</td></tr>
<tr><td>Ctrl+4</td><td>Track Types</td></tr>
<tr><td>Ctrl+5</td><td>Track TPH</td></tr>
</table>

- Only one layer shows at a time, the same as the game's own panel.
- Pressing the hotkey of the layer already showing goes back to Default Tracks.
- The number pad keys work too, and Cmd works instead of Ctrl on a Mac.
- Keypresses are ignored while typing in a text box.
- The speed, elevation and TPH colours are rebuilt through a game function that isn't part of the official mod API. If a game update renames it, the hotkeys still switch layers, but those colours may only appear after your next track edit.

</details>

<details>
<summary>Rise & Run (v1.2.0)</summary>

Raise, lower or slope a stretch of existing track, live in game. Track either side of the stretch is ramped to meet it, at one constant grade that spills over into the next segments until it fits the grade limit. Open it with the trending-up button in the top toolbar.

1. **Select by**
   - **Track:** pick a start and an end on one track (click near a joint between segments). With **Include parallel tracks** on, tracks of the same type running alongside (within 30 m) are edited too.
   - **Stations:** pick two stations; every track running between them is edited, including both stations.
   - **Area:** press **Draw** and drag a box on the map; every node (a joint or track end) inside it is set to one height. Good for yards and big junctions. **Only heights (m)** limits it to nodes between two heights, for example from -4 to leave a subway under the yard alone. The box also works when the map is turned or tilted.
2. **Edit**
   - **One height:** the whole stretch goes to one height.
   - **Slope start to end:** a height at each end with a constant slope between. In station mode both stations stay flat at their own end heights. Area always uses one height.
3. Optionally set **Max grade (%)**. The track type's own limit (`maxSlopePercentage`) always applies; your value can only be stricter.
4. Press **Preview**. The stretch is highlighted cyan and the ramps orange; warnings show as red dots and in the panel.
5. Press **Apply**. If there are warnings, Apply stays greyed out until you tick **Apply anyway**. **Undo** reverts the last edit.

While picking, clicks on the map go to Rise & Run only, so they never draw track or open panels. While drawing a box, the wheel and the other mouse buttons still move the map. Press Esc to cancel a pick or a box.

**Ramps:** every track leaving the edited stretch gets a ramp. The ramp takes the next segment; if reaching that segment's far end would be steeper than the limit, it takes the next one too, and so on. The whole ramp then gets one constant grade from the new height to the existing height at its far end. Example: 8 m of change with a 3% limit does not fit on a 200 m segment, so the ramp also takes the following 600 m segment, and all 800 m run at 1%.

**Checks:**
- Too steep inside the stretch: refused; change the heights or pick a longer stretch.
- Junctions and track ends: a ramp stops at a junction or the end of the track and warns if it is still steeper than the limit there.
- Stations: stations that are flat stay flat unless you accept the warning; stations that are already sloped can be re-sloped freely.
- Area: track that crosses the box without a node inside it is not changed. Clearance where tracks cross is not checked, so look over crossings after a big edit.
- Loops: track that leaves the stretch and comes back is sloped from one edited point to the other, and warns if that is steeper than the limit.

**Notes:**
- Heights are in metres, the unit the game stores, even when the game shows feet.
- After an edit the game is refreshed so grade speed limits, speeds, stations and the simulation update. Nothing is built or charged.
- The game's own Undo does not cover these edits; use the Undo in the panel.
- Needs Subway Builder 1.8.4 or newer; tested against 1.8.4.
- The panel grows with its content, up to 900 px or the bottom of the screen. The game offers mods no way to resize floating panels, so Rise & Run sets the height of the panel's box directly; the size shown in the panel header is the game's own number and does not follow these changes.
- `PICK_RADIUS_PX`, `PARALLEL_MAX_M`, `PARALLEL_MAX_ANGLE`, `PARALLEL_SAME_TYPE`, `MAX_RAMP_M`, `PANEL_MAX_HEIGHT` and `BUTTON_ICON` at the top of `src/features/rise-and-run.js` change the pick distance, the parallel track search, the longest ramp, the tallest the panel grows and the button icon.

</details>

<details>
<summary>Close Track Edit (v1.0.0)</summary>

The X on the "Track edit mode: service paused" popup ends the track edit session, instead of hiding the popup in the bottom bar while the session stays open. The game stays paused.

- **Every route still has a path:** your track changes are kept and the session is committed exactly as Resume service would, without resuming.
- **Some routes have no path:** you are asked to confirm first. Those routes stay suspended until you rebuild their track or delete them; the rest of the session is committed as above.
- Either way, Undo changes for that edit is no longer available.
- The bottom bar chip still hides and reopens the popup.
- The X's tooltip still shows the game's own text ("Hide this panel").
- Saves with suspended routes reopen the popup when loaded; this is the game's own check.
- This uses a game function that isn't part of the official mod API. If a game update changes it, the X goes back to hiding the popup.

</details>

## Game changes

The mod changes these game settings:

- Delay recovery: late trains can cut their dwell time to half
- Maximum station grade: 2.5%
- Route bullets: the route bullet display limit at stations is uncapped
- Snapping: a toolbar button toggles 10x snapping strength, or hold Alt to apply it while held (10 px to 100 px)
- Waiting: waiting between trains is no longer weighted above riding time for passenger route choice (wait multiplier 1.37 to 1)
- Departure shift: leaving later than requested no longer counts against a route for passenger route choice (departure shift multiplier 0.4 to 0)
- Layer hotkeys: Ctrl+1 to Ctrl+5 switch the track visualisation map layer
- Track elevation editing: the Rise & Run panel raises, lowers or slopes a stretch of existing track
- Track edit popup: its X ends the track edit session instead of hiding the popup

These settings are applied as soon as the mod loads, before a save is opened.

## Building

```
pnpm install --frozen-lockfile
pnpm typecheck
pnpm test
pnpm build
```

`dist/` then holds the installable mod: `index.js`, `manifest.json`, `README.md` and `LICENSE`.

| File | Contents |
| --- | --- |
| `src/main.ts` | Starts each part and applies the game rules |
| `src/features/strict-snap.ts` | Strict Snap |
| `src/features/layer-hotkeys.ts` | Layer Hotkeys |
| `src/features/rise-and-run.js` | Rise & Run |
| `src/features/close-track-edit.ts` | Close Track Edit |
| `tests/rise-and-run.test.cjs` | Rise & Run engine test |
