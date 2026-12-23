"""Build a single offline desktop prototype using the local course as its reader."""
from pathlib import Path

here = Path(__file__).resolve().parent
source = here.parent.parent / "Inside-V8.html"
page = source.read_text()
for key in ['<section id="cover">', '</style>', '</script></body>']:
    if page.count(key) != 1:
        raise ValueError("Check the course template before inserting the tour.")
page = page.replace("A JavaScript story · Version 4", "Desktop layer tour")
page = page.replace("</style>", (here / "tour.css").read_text() + "\n</style>")
page = page.replace('<section id="cover">', '<section id="cover">' + (here / "tour.html").read_text())
page = page.replace('</script></body>', '\n' + (here / "tour.js").read_text() + '\n</script></body>')
(here / "Inside-V8-Layers.html").write_text(page)
