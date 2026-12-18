# Inside V8 Version 4

Open [Inside-V8.html](Inside-V8.html) in a browser. This file contains all eight chapters, the image experiment, the code playground, and the glossary. Copy this one file to another device or serve the folder as a static site using index.html. Use a browser that supports JavaScript. A file preview app may only show a still page.

## What to try

- Open Chapter 3, The parser. In “Where does value live?” move the red input and follow the two branches into the subtraction. Continue to “A line break can change a photo.” Insert the break and join the lines again. The red-only tile grid illustrates the effect of the function on an image.
- In Chapter 4, step through the five instructions and watch the saved value and accumulator. In Chapter 5, choose Share, Copy and Edit red to see which bytes change.
- In Chapter 7, remove the root link and collect the unreachable objects. Try the replay arrow on a lesson diagram to repeat its animation.
- In Chapter 8, run a filter and choose Pixel press. The 9 × 9 grid uses the actual RGB values near the inspected pixel. The raised center is the selected pixel. At the edges the nearest available pixels repeat. Switch between the original and result, or return to Photo to choose a different point.

The course follows the system’s reduced-motion setting, including changes made while reading. Fast phone swipes skip animations on the way to the destination.

## Reading on a phone

- Tap the sun or moon to switch between dark mode and a softer warm gray theme. The browser remembers that choice when local storage is available.
- Tap Aa to change reading level, open the glossary or enter the playground.
- Tap Chapters for the full list. While reading, tap a numbered line at the bottom to glide to a chapter. Tap again or swipe to interrupt the animation. The lines show numbers only. Screen readers announce each title.
- Tap Expand on a diagram, then Zoom. Swipe horizontally to see each side.
- Drag the divider across the landscape to compare colors. Scroll vertically to read the lesson.
- The code playground runs JavaScript in the browser. Use your own code or the bundled examples.

## Project files

Edit source under book/. Run `python3 build.py` in this folder to rebuild Inside-V8.html, index.html and book/shell.html. The three outputs contain the same standalone course. No AI runtime or server is required.

The page template is in book/shell.html.in. Diagram motion and styling live in book/motion.js, book/pixel.js, book/activities.js and book/edition.css. Reader controls and the chapter transition are in book/reader.js. The theme and phone layout use book/reader.css and book/mobile.css. book/model.js positions the chip and keeps the current reading position during screen rotation. book/guide.js and book/explore.js contain the activities, reading levels, glossary and parser inspector.

The inspector uses the bundled MIT-licensed Acorn parser. Its bytecode and optimization views are teaching models. Chapter 4 shows a recorded output for one version of V8.

Source Sans 3 and Source Serif 4 are embedded in each HTML file. The Latin WOFF2 files come from Fontsource via jsDelivr. The SIL Open Font License notices are in book/fonts/ and in each standalone file.
