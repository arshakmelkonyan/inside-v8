# Inside V8 Version 2

Open [Inside-V8.html](Inside-V8.html) in a browser. This file contains all eight chapters, the image experiment, the code playground, and the glossary. Copy this one file to another device or serve the folder as a static site using index.html. Use a browser that supports JavaScript. A file preview app may only show a still page.

## Reading on a phone

- Tap the sun or moon to switch between dark mode and a softer warm gray theme. The browser remembers that choice when local storage is available.
- Tap Aa to change reading level, open the glossary, enter the playground or pause motion.
- Tap Chapters for the full list. While reading, tap a numbered line at the bottom to glide to a chapter. Tap again or swipe to interrupt the animation. The lines show numbers only. Screen readers announce each title.
- Tap Expand on a diagram, then Zoom. Swipe horizontally to see each side.
- Drag the divider across the landscape to compare colors. Scroll vertically to read the lesson.
- The code playground runs JavaScript in the browser. Use your own code or the bundled examples.

## Project files

Edit source under book/. Run `python3 build.py` in this folder to rebuild Inside-V8.html, index.html and book/shell.html. The three outputs contain the same standalone course. No AI runtime or server is required.

The page template is in book/shell.html.in. Reader controls and the chapter transition are in book/reader.js. The theme and phone layout use book/reader.css and book/mobile.css. book/model.js positions the chip and keeps the current reading position during screen rotation. book/guide.js and book/explore.js contain the activities, reading levels, glossary and parser inspector.

The inspector uses the bundled MIT-licensed Acorn parser. Its bytecode and optimization views are teaching models. Chapter 4 shows a recorded output for one version of V8.
