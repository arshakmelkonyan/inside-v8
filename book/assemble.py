from pathlib import Path

folder = Path(__file__).resolve().parent
shell = (folder / "shell.html.in").read_text(encoding="utf-8")

shell = shell.replace("</style>", "\n".join((folder / name).read_text() for name in ("guide.css","reader.css","mobile.css","edition.css")) + "</style>")
scripts = "\n".join((folder / file).read_text() for file in ("vendor/acorn.js", "story.js", "art.js", "motion.js", "pixel.js", "app.js", "studio.js", "model.js", "activities.js", "guide.js", "explore.js", "reader.js"))
if shell.count("/* scripts */") != 1:
    raise ValueError("Expected one script placeholder in shell.html.in")
for filename in ("Inside-V8.html", "index.html", "book/shell.html"):
    (folder.parent / filename).write_text(shell.replace("/* scripts */", scripts), encoding="utf-8")
