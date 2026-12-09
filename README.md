# Starry Night · Terminal Study

A 23-second pixel animation of Vincent van Gogh’s *The Starry Night* (1889). Blue threads fill the sky, twin vortices curl into view, and rings of starlight gather around a crescent moon. The village and cypress appear last. Small highlights travel through the finished sky until the sequence loops.

![Animated preview of the seven-stage pixel drawing](preview.webp)

## Play

Download and extract the repository, then open **index.html** in a modern browser. The artwork, scripts and audio are local. No install or build step is required.

Hover over the artwork or use Tab to reach **Pause**, **Replay** and **Sound**. Sound starts muted. With the artwork focused, Space pauses or resumes and R replays.

## Inside the renderer

- **layers.js** and **foreground.js** hold seven glyph-art frames sampled from the supplied clip. Each has the fine three-pixel light and shadow accents used in *The Kiss*.
- **timing.js** stores the reveal times measured from the clip for each four-pixel tile.
- **starry_night.js** reconstructs the seven stages and moves the rendered glyphs along a wind field. Two local currents bend around the vortices while the village and cypress settle in place. Nearest-neighbour sampling keeps the edges square throughout the motion.
- **player.js** synchronizes the seven stages, terminal readout, code panel, controls and audio.

## References

The composition draws on van Gogh’s *The Starry Night*. The supplied terminal-art clip provides the glyph layers, reveal timing and optional soundtrack. Fine pixel accents are baked into the layers. The JavaScript renderer supplies the moving currents and traveling highlights.
