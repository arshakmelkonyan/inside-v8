"""Assemble the Version 10 desktop reader and embed both languages for offline use."""
import json
import runpy
from base64 import b64encode
from pathlib import Path

root = Path(__file__).resolve().parent
here = root / "flip"
book = root / "book"
page = runpy.run_path(str(book / "assemble.py"))["reader_html"]
language = root / "language"
fonts = book / "fonts"
style = "/* " + (fonts / "armenian-OFL.txt").read_text() + " */\n"
for family, weight in [("Sans", 400), ("Sans", 700), ("Serif", 400)]:
    name = "Noto" + family + "Armenian-" + ("Bold" if weight == 700 else "Regular")
    data = b64encode((fonts / (name + ".ttf")).read_bytes()).decode("ascii")
    style += ("@font-face{font-family:'Noto " + family + " Armenian';font-weight:" + str(weight)
              + ";font-display:swap;src:url(data:font/ttf;base64," + data + ") format('truetype')}\n")
style += (language / "navbar.css").read_text() + (language / "reading.css").read_text()
scripts = "\n".join((language / name).read_text() for name in ("hy.js", "terms.js", "lessons.js", "language.js"))
page = page.replace("const story = [", scripts + "\nconst story = [", 1)

# Import the Version 4 controls, glossary and theme, but keep the prototype's
# independent chapter switch, wheel handling and chapter heights.
for name in ("turn.js", "scroll.js"):
    current = (book / name).read_text()
    if page.count(current) != 1:
        raise ValueError(f"Version 4 does not match {name}. Check its build before updating Flip Stack.")
    page = page.replace(current, (here / "motion" / name).read_text())

# Keep extra definitions local to this edition. The reader handles search
# and links to terms from the text using the same dictionary.
terms = json.loads((here / "glossary.json").read_text())
marker = "const definitions={"
if page.count(marker) != 1:
    raise ValueError("Check the reader glossary before adding terms.")
page = page.replace(marker, marker + "\n" + json.dumps(terms, ensure_ascii=False, indent=2)[1:-1] + ",\n")

# The reader owns the live chip. Only its approach from the last board changes.
model_start = "// Seven illustrated cross-sections"
opening = "      intro.style.opacity=1-ease(arrival*1.8);"
if page.count(model_start) != 1 or page.count(opening) != 1:
    raise ValueError("Check the reader's model before connecting the stack.")
page = page.replace(model_start, (here / "motion" / "entry.js").read_text() + "\n" + model_start)
page = page.replace(opening, opening + "\n      ({visible,x,y,size,angle,tilt,spread}=stackEntry.model(scroll,layout));")

# Flip Stack never enters the newer reader's multi-page travel mode.
travel = (book / "turn.css").read_text().partition("html[data-travelling]")[2]
if travel:
    page = page.replace("html[data-travelling]" + travel, "")
page = page.replace("({scenes,height,travelling},scroll)", "({scenes,height},scroll)")
page = page.replace("if(!travelling&&!seen&&", "if(!seen&&")
page = page.replace("  layout.travelling=document.documentElement.hasAttribute('data-travelling');\n", "")

# Leave the original diagram layout and timing intact in both themes.
desktop = (book / "desktop.css").read_text()
controls = "".join(line for line in desktop.splitlines(keepends=True)
                   if not line.startswith(("  #chapters .title{height:", "  #cycle.diagramLab",
                                           "  #chapters figure .art svg text{")))
# The prototype cover is pinned inside a long scroll area. Paint the original
# Version 4 gradient on its visible surface, at the same viewport scale.
controls = controls.replace("[data-theme=light] #cover{", "[data-theme=light] #atlas{")
if page.count(desktop) != 1:
    raise ValueError("Check Version 4's desktop styles before importing its theme.")
page = page.replace(desktop, controls)

for key in ['<section id="cover">', '</style>', '</script></body>']:
    if page.count(key) != 1:
        raise ValueError("Check the course template before inserting the tour.")
page = page.replace("A JavaScript story · Version 4", "Flip Stack")
page = page.replace("</style>", (here / "tour.css").read_text() + "\n</style>")
page = page.replace('<section id="cover">', '<section id="cover">' + (here / "tour.html").read_text())
page = page.replace('</script></body>', '\n' + (here / "tour.js").read_text().replace("/* reverse faces */", (here / "plates.js").read_text()) + '\n</script></body>')
page = page.replace("</style>", style + "\n</style>")
page = page.replace("</script></body>", (language / "switch.js").read_text() + "\n</script></body>")
# Route phone-sized browsers to the dedicated mobile edition.
route_marker = '<meta name="theme-color" content="#101112">'
assert page.count(route_marker) == 1
page = page.replace(route_marker, route_marker + '\n<script>if(location.protocol!=="file:"&&matchMedia("(max-width: 767px)").matches&&!new URLSearchParams(location.search).has("desktop")){location.replace("/mobile/"+location.search+location.hash)}</script>', 1)
(root / "index.html").write_text(page)
runpy.run_path(str(root / "mobile" / "build.py"))
