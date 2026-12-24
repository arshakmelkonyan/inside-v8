# Inside V8 · Version 10 — Flip Stack

Open [Inside-V8.html](Inside-V8.html) in a desktop browser. The course, artwork, fonts and animation are contained in the file and run offline.

Use EN / ՀԱՅ in the desktop navbar to change languages. English is the default. Armenian covers all eight chapter previews, lessons, diagram captions, controls, the Playground and 90 glossary definitions. Programming terms, code and native JavaScript diagnostics keep their English spelling. The preference is saved in this browser when local storage is available. The language files are in `language/` and the embedded Noto Armenian fonts and license are in `book/fonts/`.

Select Flip the stack to reveal the first board. Next layer moves one board at a time. The eighth board offers two choices. Start reading takes you to Chapter 1 and Open playground goes straight to the editor. A forward swipe on the last board also starts Chapter 1.

Scroll, drag upward on the stack, or use the arrow keys to go forward. Reverse the gesture to step back. Select a title in the bottom strip to skip ahead. Open chapter takes you to the full lesson. On the first and last boards, drag the photo divider to compare the color filters.

The glossary contains 90 terms. Select an underlined word in a lesson or open Glossary to search the definitions.

The stack is a visual guide to the chapters. It represents software concepts. Windows up to 900 pixels wide or 520 pixels high use the standard Version 4 cover. The system’s reduced-motion setting keeps the illustrations available without the 3D motion.

Run `python3 build.py` to rebuild the standalone entry points `Inside-V8.html`, `index.html` and `book/shell.html`. The reader source is in `book/` and Flip Stack is in `flip/`. The build uses only files in this folder.
