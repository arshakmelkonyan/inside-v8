from pathlib import Path

folder = Path(__file__).resolve().parent
shell = (folder / "shell.html.in").read_text(encoding="utf-8")
shell = shell.replace("/* tutor styles */", "").replace("<!-- tutor panel -->", "")
shell = shell.replace("</style>", (folder / "guide.css").read_text() + "</style>")
scripts = "\n".join((folder / file).read_text() for file in ("vendor/acorn.js", "story.js", "art.js", "app.js", "studio.js", "model.js", "guide.js", "explore.js"))
if shell.count("/* scripts */") != 1:
    raise ValueError("Expected one script placeholder in shell.html.in")
for filename in ("Inside-V8.html", "index.html", "book/shell.html"):
    (folder.parent / filename).write_text(shell.replace("/* scripts */", scripts), encoding="utf-8")
