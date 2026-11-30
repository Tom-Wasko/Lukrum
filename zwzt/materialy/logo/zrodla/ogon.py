# Bierze kontur L z Yellowtail i zastępuje końcówkę długim, zwężającym się ogonem (krzywe Béziera).
import sys,json
from fontTools.ttLib import TTFont
from fontTools.pens.recordingPen import RecordingPen
from fontTools.pens.svgPathPen import SVGPathPen
f=TTFont(sys.argv[1]);gs=f.getGlyphSet();g=gs[f.getBestCmap()[ord('L')]]
rp=RecordingPen();g.draw(rp);v=rp.value
def kontur(ogon):
    pen=SVGPathPen(gs)
    for op,a in v[:13]: getattr(pen,op)(*a)          # od (555,125) do (682,264): cała litera bez końcówki
    for c in ogon: pen.curveTo(*c)                     # nowy ogon: górna krawędź do czubka i dolna z powrotem
    pen.closePath()
    for op,a in v[18:]: getattr(pen,op)(*a)           # dziurka w dolnej pętli
    return pen.getCommands()
dlugi=[((1250,110),(2600,-60),(3300,-45)),((4100,-30),(4700,30),(5000,90)),   # góra → czubek
       ((4650,-30),(4000,-150),(3300,-160)),((2500,-170),(1150,-80),(555,125))] # dół → start
krotki=[((1150,120),(1750,40),(2080,70)),((2230,84),(2330,140),(2380,210)),
        ((2270,90),(2120,-50),(1860,-60)),((1400,-70),(900,30),(555,125))]
json.dump({"dlugi":kontur(dlugi),"krotki":kontur(krotki)},open(sys.argv[2],"w"))
print("ok")
