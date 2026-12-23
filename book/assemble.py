from base64 import b64encode
from pathlib import Path

folder = Path(__file__).resolve().parent
shell = (folder / "shell.html.in").read_text(encoding="utf-8")

# Include both typefaces and distribution notices in the single offline file.
def face(name, asset, weights):
    source = folder / "fonts"
    notice = (source / (name.lower().replace(" ", "") + "-OFL.txt")).read_text()
    data = b64encode((source / asset).read_bytes()).decode("ascii")
    return (f"/* {notice} */\n@font-face{{font-family:'{name}';font-style:normal;"
            f"font-weight:{weights};font-display:swap;"
            f"src:url(data:font/woff2;base64,{data}) format('woff2')}}\n")

fonts = face("Source Sans 3", "sans.woff2", "200 900") + face("Source Serif 4", "serif.woff2", "400")
shell = shell.replace("<style>", "<style>\n" + fonts, 1)
shell = shell.replace("</style>", "\n".join((folder / name).read_text() for name in ("guide.css","reader.css","mobile.css","edition.css","turn.css","desktop.css")) + "</style>")
scripts = "\n".join((folder / file).read_text() for file in ("vendor/acorn.js", "story.js", "art.js", "motion.js", "pixel.js", "app.js", "studio.js", "model.js", "activities.js", "guide.js", "explore.js", "turn.js", "reader.js", "scroll.js"))
if shell.count("/* scripts */") != 1:
    raise ValueError("Expected one script placeholder in shell.html.in")
for filename in ("Inside-V8.html", "index.html", "book/shell.html"):
    (folder.parent / filename).write_text(shell.replace("/* scripts */", scripts), encoding="utf-8")
