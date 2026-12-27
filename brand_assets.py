"""Generate icon and social-card PNG assets for the Inside V8 site.
Optional asset-authoring dependency: Pillow, Liberation Serif, DejaVu Sans.
The site build itself does not require Pillow.
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT=Path(__file__).resolve().parent
DARK="#101213"; ORANGE="#ff9565"; CREAM="#f4eadb"
S=3
def scaled(points, scale=S):
    return [(round(x*scale),round(y*scale)) for x,y in points]

def icon(size):
    im=Image.new("RGBA",(size*S,size*S))
    d=ImageDraw.Draw(im); unit=size*S/64
    d.rounded_rectangle((0,0,size*S-1,size*S-1),radius=round(14*unit),fill=DARK)
    for p in [[(22,13),(55,13),(50,23),(17,23)],[(15,27),(48,27),(43,37),(10,37)],[(8,41),(41,41),(36,51),(3,51)]]:
        d.polygon(scaled(p,unit),fill=ORANGE)
    return im.resize((size,size),Image.Resampling.LANCZOS)

icon(64).save(ROOT/'favicon.ico',sizes=[(16,16),(32,32),(48,48),(64,64)])
icon(180).save(ROOT/'apple-touch-icon.png')

im=Image.new("RGB",(1200*S,630*S),DARK)
d=ImageDraw.Draw(im)
def line(coords,fill,width=1):d.line(scaled(coords),fill=fill,width=max(1,round(width*S)),joint="curve")
def polygon(coords,fill,outline=None,width=1):
    d.polygon(scaled(coords),fill=fill)
    if outline:line(coords+[coords[0]],outline,width)
def rect(box,fill,outline=None,width=1,radius=0):
    d.rounded_rectangle(tuple(round(v*S) for v in box),radius=round(radius*S),fill=fill,outline=outline,width=round(width*S))
def font(path,size):return ImageFont.truetype(path,round(size*S))
sans='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
bold='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
serif='/usr/share/fonts/truetype/liberation/LiberationSerif-Regular.ttf'
mono='/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf'
def text(x,y,val,f,fill=CREAM,anchor=None):d.text((round(x*S),round(y*S)),val,font=f,fill=fill,anchor=anchor)
# Restrained background grid, bordered frame, and guide lines.
for x in range(660,1200,48):line([(x,0),(x,630)],"#1a2022")
for y in range(0,630,48):line([(660,y),(1200,y)],"#1a2022")
rect((28,28,1172,602),None,"#303537",1,radius=24)
line([(75,128),(1120,128)],"#303537")
ico=icon(46).resize((46*S,46*S),Image.Resampling.LANCZOS)
im.paste(ico,(76*S,60*S),ico)
text(136,71,"INSIDE / V8",font(bold,24),CREAM)
text(1120,83,"INTERACTIVE FIELD GUIDE",font(mono,13),"#9aa3a4",anchor="rm")
text(76,170,"JAVASCRIPT IN MOTION",font(mono,16),ORANGE)
text(70,207,"Inside V8",font(serif,102),CREAM)
text(76,338,"Explore the JavaScript engine.",font(sans,27),CREAM)
text(76,387,"From one line of code to the last pixel.",font(sans,22),"#a6adae")
line([(76,467),(592,467)],"#303537")
text(76,500,"ENGLISH  /  ARMENIAN",font(mono,15),ORANGE)
text(76,542,"Illustrated lessons • interactive examples",font(sans,18),"#c1c3be")
# Isometric circuit-chip motif. Flat parallelogram faces create a crisp deck.
cx=905; cy=338
face=[(cx-185,cy-77),(cx+1,cy-150),(cx+180,cy-35),(cx-6,cy+39)]
colors=["#637969","#55758d","#b1915e","#79729b","#427f84","#af785a","#d3936d"]
for n,col in reversed(list(enumerate(colors))):
    dy=22+12*n
    pts=[(x,y+dy) for x,y in face]
    polygon(pts,"#171d1f",col,2)
polygon(face,"#1b2327",ORANGE,3)
# Grid traces across the top surface in chip local coordinates.
def mapuv(u,v):
    a,b,c,e=face
    return (a[0]+u*(b[0]-a[0])+v*(e[0]-a[0]),a[1]+u*(b[1]-a[1])+v*(e[1]-a[1]))
for i in range(1,13):
    u=i/13
    for reverse in [False,True]:
        coords=[mapuv(u,.065),mapuv(u,.16),mapuv(.26+(u*.48),.32)]
        if reverse:coords=[mapuv(1-u,.935),mapuv(1-u,.84),mapuv(.74-u*.48,.68)]
        line(coords,"#49616b",1.4)
for i in range(1,14):
    v=i/14
    for u in [.035,.965]:
        x,y=mapuv(u,v)
        d.ellipse(((x-2)*S,(y-2)*S,(x+2)*S,(y+2)*S),fill=ORANGE)
inner=[mapuv(.30,.30),mapuv(.70,.30),mapuv(.70,.70),mapuv(.30,.70)]
polygon(inner,ORANGE,"#ffd0b5",2)
# A flat label is clear even at inbox thumbnail size.
lx,ly=mapuv(.5,.5)
text(lx,ly,"V8",font(bold,42),DARK,anchor="mm")
im.resize((1200,630),Image.Resampling.LANCZOS).save(ROOT/'social-preview.png',optimize=True)
