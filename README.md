# ⚡ Field Notes: Wireless Power Transmission (WPT-01)

**Live site:** https://adityakasar433.github.io/wireless-power-transmission/

This is a single-page lab notebook for our **slayer-exciter** wireless power model. A 9 V battery, one NPN transistor and two hand-wound coils make an oscillating magnetic field that lights an LED with no wires attached.

## What's on the page
| # | Section | What you get |
|---|---------|--------------|
| 01 | Signal chain | Step through the five energy stages from battery to LED |
| 02 | Physics | Faraday's law, LC resonance and a **live resonance calculator** |
| 03 | Schematic | Interactive circuit diagram: hover over or tap a part to see its role |
| 04 | Build | Build timeline, bill of materials and a fault finder |
| 05 | Proof | Demo video and a photo strip with a lightbox |
| 06 | In the wild | Real-world uses of inductive power |
| 07 | Crew | Team, guide and what we learned |

## Stack
Plain HTML, CSS and vanilla JS. No build step and no framework.

```
index.html   style.css   app.js   favicon.svg
media/photos/*.jpg   media/video/demo.mp4
```

## Run locally
Open `index.html` in a browser, or run:
```bash
python -m http.server 8000
```

## Credits
- **Team Tech Titans:** Sujal Mundhe, Aditya Kasar, Rohit Revgade, Swaham Gade
- **Project guide:** Kiran Wakchaure Sir
- The circuit is based on a YouTube slayer-exciter tutorial and was built at the college makerspace.
- Site designed and written by [Aditya Kasar](https://github.com/adityakasar433).
