# Team A · AI Powered Autonomous Enterprise Operations

The site presents the Design Kata solution through a local incident simulation, component explorer, and capacity model. The scenarios use sample data. Capacity settings and quality gates are illustrative design inputs.

## Build and run

From the folder containing `inline.py`, build the presentation file and serve it with Python 3.

```sh
python3 inline.py
python3 -m http.server 8765 --bind 127.0.0.1 --directory .
```

Open [the presentation](http://127.0.0.1:8765/) or [the canonical source page](http://127.0.0.1:8765/codebase/). Press `Ctrl+C` in the terminal to stop the server. For an offline copy, open the generated root `index.html` directly in a browser.

## Source files

- `index.html` defines the page and the interaction mounts.
- `styles.css` contains the two themes, layout, and component styles.
- `data.js` defines the scenarios, service relationships, assumptions, requirements, and source references.
- `app.js` renders the views and handles local state and controls.
- `assets/` contains the site icon.

Edit files in `codebase/` and run `python3 inline.py` after every change. The generator embeds the style sheet, the JavaScript, and all referenced images. The site uses the browser and Python's standard library. It makes no live requests to enterprise or model services.
