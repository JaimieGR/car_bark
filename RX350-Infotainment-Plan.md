# 2009 Lexus RX 350 — Infotainment Upgrade

Keep the factory gauges and upper display for the clock, climate settings and fuel data. Use the stereo opening for a touchscreen and add a small driver display for navigation.

## Planned features

### Steering wheel controls

- Four directional buttons, Mode and Select
- Voice assistant activation
- Customizable button assignments

### Center console

- 7-inch touchscreen in a custom 3D-printed surround
- Physical volume knob and shortcut buttons
- AM/FM radio, Bluetooth, YouTube Music and hands-free calls
- Destination search, route planning and intermediate stops
- Vehicle diagnostics, trip information and backup camera view

### Head-up display (HUD)

- Reflective glass HUD or a dedicated driver display
- Current speed, posted speed limit and estimated arrival time
- Next turn, distance to maneuver and lane guidance
- Vehicle and navigation alerts
- Hide unavailable or outdated information

### Local voice assistant

- Offline speech recognition and spoken responses
- Add or remove stops and change routes by voice
- Confirm route changes before applying them
- Control music and volume

### Navigation

- Custom map interface using offline OpenStreetMap data
- Local routing, alternative routes and intermediate stops
- One active route shared by the center console and HUD
- Weather and road conditions when available

### Additional features

- Optional backup camera display in the rearview mirror
- Dashcam recording
- Automatic display brightness
- Maintenance reminders and local trip history

## Proposed architecture

- Linux computer with a Qt/QML interface
- ESP32 controllers for physical controls and the driver display
- GPS receiver and read-only OBD-II diagnostics
- Local speech recognition and command processing
- Optional Android Auto integration

## Development checklist

- [ ] Measure the dashboard and check sightlines with a full-size mockup.
- [ ] Define how the controls, navigation software and displays share data.
- [ ] Prototype the interface on a Linux desktop.
- [ ] Develop offline maps, routing and stop management.
- [ ] Add local voice commands and route confirmation.
- [ ] Prototype the physical controls on the workbench.
- [ ] Test the HUD and driver display in daylight and darkness.
- [ ] Verify which live vehicle data the RX supports through OBD-II.
- [ ] Integrate the stereo, factory amplifier and cameras.
- [ ] Fabricate the enclosures and verify fit.
- [ ] Install and test the system, including loss of GPS, Bluetooth or computer power.

## Design requirements

- Preserve the factory instrument cluster, HVAC controls and vehicle electronics.
- Keep the road, gauges and warning lights visible.
- Keep airbag deployment areas clear and preserve factory safety systems.
- Support offline navigation and voice commands.
- Keep essential functions independent of AI.
- Make modifications reversible wherever possible.
