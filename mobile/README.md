# Inside V8 — Mobile

Open **index.html** in a browser. The file contains the complete mobile course, including the fonts, illustrations, English and Armenian text. The lessons work offline. The optional V8.dev reading links need an internet connection.

## Reading on a phone

- Swipe horizontally on the chip or use the arrow buttons to choose a chapter. Tap **Start reading**. The chip tilts with your swipe and the next layer moves into place.
- The clock on each chapter cover shows local time. The colored arc marks the chapter’s position in the guide.
- Scroll normally through each lesson. The ring around the bottom arrow shows reading progress. Tap the arrow to move to the next section. At the end, it returns to the chapter heading.
- Use **Chapters** to jump directly to another chapter. Browser Back returns to your previous reading position.
- Tap an underlined word to see its meaning, or search all 90 entries in **Glossary**. **Deep dive** shows the extra notes.
- Drag the photo divider sideways to compare colors. Tap the picture to switch between the original and the negative.
- Use **Expand** to open a figure on its own. **Zoom in** lets you pan across it.
- Each chapter ends with an optional question and immediate feedback.

## Mobile edition

The seven chapters include 28 illustrated lessons and nine experiments. The coding Playground and code editor are omitted. Short read-only examples help explain the diagrams. The website respects the device’s reduced motion setting and remembers the language, theme and reading mode when browser storage is available.

## Files

- **index.html** is the standalone site. This is the only file needed to run or share the course.
- **src/** contains the mobile interface, lesson content, illustrations, interactions and styles.
- **fonts/** contains the embedded typefaces and their licenses.

To rebuild after editing the source, run `python3 build.py` from this folder. It reads only this folder and updates the mobile HTML file. No packages, build server or desktop project files are required.
