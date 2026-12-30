# Ahmed Alhakem · Portfolio

Personal website for [ahmeda-42.github.io](https://ahmeda-42.github.io).

This is a static GitHub Pages site. After you push to `main`, GitHub serves `index.html` at the repo root.

## Local preview

```bash
python3 -m http.server 8080
```

Then open [http://localhost:8080](http://localhost:8080).

## Photos already on the site

- `assets/about/headshot.jpg` — portrait in the hero card
- `assets/logo.png` — headshot used for the header logo and browser tab icon
- `assets/about/excalibur-banner.jpg` — LinkedIn banner
- `assets/action/` — looping clips and photos used in the About collage, including CalSol racing, the team photo, and the ASIC floorplan still reused from Projects

The About collage links to the Projects section. Project cards still use the still photos below.

## Add your own photos

Each missing image currently shows a labeled placeholder. Drop a `.jpg` at the path below and refresh. Keep the filename exact.

### Projects

- `assets/projects/esp32-devboard.jpg`
- `assets/projects/battery-sense.jpg`
- `assets/projects/asic-cpu.jpg`
- `assets/projects/power-distribution.jpg`
- `assets/projects/chrono.jpg`
- `assets/projects/extendable.jpg`
- `assets/projects/onboarding-lab.jpg`
- `assets/projects/frameguard.jpg`
- `assets/projects/audio-cnn.jpg`
- `assets/projects/riscv-cpu.jpg`
- `assets/projects/rdbms.jpg`
- `assets/projects/vision-iv.jpg`
- `assets/projects/dungeon-crawler.jpg`
- `assets/projects/guitar-treble.jpg`
- `assets/projects/wordnet.jpg`
- `assets/projects/ahmeds-arcade.jpg`
- `assets/projects/spam-detector.jpg`
- `assets/projects/hydratrack.jpg`
- `assets/projects/bluetooth-vehicle.jpg`
- `assets/projects/vex-robot.jpg`
- `assets/projects/tennis-website.jpg`
- `assets/projects/eagle-project.jpg`

### Life

- `assets/life/running.jpg`
- `assets/life/tennis.jpg`
- `assets/life/eagle-scout.jpg`
- `assets/life/camping.jpg`
- `assets/life/skateboarding.jpg`
- `assets/life/snowboarding.jpg`
- `assets/life/lifting.jpg`

Project shots can be landscape, square, or portrait; the cards show the full image. Life cards follow each photo's aspect ratio, with a shorter fixed row height on larger screens.

## Publish

```bash
git add .
git commit -m "Add portfolio website"
git push origin main
```

GitHub Pages for a `username.github.io` repo publishes from the default branch automatically.
