"""Build Gym Bunny's original, self-hosted pixel font and SVG sprites."""
from pathlib import Path
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib import TTFont

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'dist'
PATTERNS = {
 'A':['01110','10001','10001','11111','10001','10001','10001'],
 'B':['11110','10001','10001','11110','10001','10001','11110'],
 'C':['01111','10000','10000','10000','10000','10000','01111'],
 'D':['11110','10001','10001','10001','10001','10001','11110'],
 'E':['11111','10000','10000','11110','10000','10000','11111'],
 'F':['11111','10000','10000','11110','10000','10000','10000'],
 'G':['01111','10000','10000','10111','10001','10001','01111'],
 'H':['10001','10001','10001','11111','10001','10001','10001'],
 'I':['11111','00100','00100','00100','00100','00100','11111'],
 'J':['00111','00010','00010','00010','10010','10010','01100'],
 'K':['10001','10010','10100','11000','10100','10010','10001'],
 'L':['10000','10000','10000','10000','10000','10000','11111'],
 'M':['10001','11011','10101','10101','10001','10001','10001'],
 'N':['10001','11001','11001','10101','10011','10011','10001'],
 'O':['01110','10001','10001','10001','10001','10001','01110'],
 'P':['11110','10001','10001','11110','10000','10000','10000'],
 'Q':['01110','10001','10001','10001','10101','10010','01101'],
 'R':['11110','10001','10001','11110','10100','10010','10001'],
 'S':['01111','10000','10000','01110','00001','00001','11110'],
 'T':['11111','00100','00100','00100','00100','00100','00100'],
 'U':['10001','10001','10001','10001','10001','10001','01110'],
 'V':['10001','10001','10001','10001','10001','01010','00100'],
 'W':['10001','10001','10001','10101','10101','11011','10001'],
 'X':['10001','10001','01010','00100','01010','10001','10001'],
 'Y':['10001','10001','01010','00100','00100','00100','00100'],
 'Z':['11111','00001','00010','00100','01000','10000','11111'],
 '0':['01110','10001','10011','10101','11001','10001','01110'],
 '1':['00100','01100','00100','00100','00100','00100','01110'],
 '2':['01110','10001','00001','00010','00100','01000','11111'],
 '3':['11110','00001','00001','01110','00001','00001','11110'],
 '4':['00010','00110','01010','10010','11111','00010','00010'],
 '5':['11111','10000','10000','11110','00001','00001','11110'],
 '6':['01110','10000','10000','11110','10001','10001','01110'],
 '7':['11111','00001','00010','00100','01000','01000','01000'],
 '8':['01110','10001','10001','01110','10001','10001','01110'],
 '9':['01110','10001','10001','01111','00001','00001','01110'],
 '.':['00000','00000','00000','00000','00000','00110','00110'],
 ',':['00000','00000','00000','00000','00110','00110','00100'],
 '!':['00100','00100','00100','00100','00100','00000','00100'],
 '?':['01110','10001','00001','00010','00100','00000','00100'],
 "'":['00100','00100','00000','00000','00000','00000','00000'],
 ':':['00000','00100','00100','00000','00100','00100','00000'],
 '-':['00000','00000','00000','11111','00000','00000','00000'],
 '+':['00000','00100','00100','11111','00100','00100','00000'],
 '/':['00001','00001','00010','00100','01000','10000','10000'],
 '&':['01100','10010','10100','01000','10101','10010','01101'],
 '%':['11001','11010','00010','00100','01000','01011','10011'],
 '(' :['00010','00100','01000','01000','01000','00100','00010'],
 ')' :['01000','00100','00010','00010','00010','00100','01000'],
 ' ':['00000']*7,
}

def build_font():
    fb = FontBuilder(1000, isTTF=True)
    glyphs = {'.notdef': TTGlyphPen(None).glyph()}
    metrics = {'.notdef': (600, 0)}
    cmap = {}
    for char, rows in PATTERNS.items():
        name = 'pixel' + str(ord(char))
        pen = TTGlyphPen(None)
        for y, row in enumerate(rows):
            for x, bit in enumerate(row):
                if bit != '1': continue
                left, bottom = 50 + x * 100, (6-y)*100
                pen.moveTo((left,bottom)); pen.lineTo((left+100,bottom))
                pen.lineTo((left+100,bottom+100)); pen.lineTo((left,bottom+100)); pen.closePath()
        glyphs[name] = pen.glyph(); metrics[name] = (600,50); cmap[ord(char)] = name
        if char.isalpha(): cmap[ord(char.lower())] = name
    for code, source in [(8216,"'"),(8217,"'"),(8211,'-'),(8212,'-'),(183,'.')]:
        cmap[code] = cmap[ord(source)]
    fb.setupGlyphOrder(list(glyphs)); fb.setupCharacterMap(cmap)
    fb.setupGlyf(glyphs); fb.setupHorizontalMetrics(metrics)
    fb.setupHorizontalHeader(ascent=850,descent=-150)
    fb.setupNameTable({'familyName':'Bunny Bits','styleName':'Regular','uniqueFontIdentifier':'GymBunnyBits1','fullName':'Bunny Bits','psName':'BunnyBits-Regular','version':'Version 1.0'})
    fb.setupOS2(sTypoAscender=850,sTypoDescender=-150,usWinAscent=850,usWinDescent=150,sCapHeight=700)
    fb.setupPost(); fb.setupMaxp()
    fb.font.flavor='woff'; (OUT/'fonts').mkdir(exist_ok=True); fb.save(OUT/'fonts/bunny-bits.woff')

# Compact, plain white bunny sprites on a deliberately coarse pixel grid.
# Each pose shares the same ears, tiny vertical eyes and single-pixel nose.
INK='#25343c'; WHITE='#fbfcfa'; PINK='#f2a8b7'; HEART='#df79a8'
def sprite(mood=3,celebrate=False,head=False):
    grid={}
    def box(x,y,w,h): return {(xx,yy) for xx in range(x,x+w) for yy in range(y,y+h)}
    def rows(spec): return {(x,y) for y,spans in spec.items() for a,b in spans for x in range(a,b+1)}
    def paint(points,color):
        for point in points: grid[point]=color
    def outlined(points,color=WHITE):
        edge={(x+dx,y+dy) for x,y in points for dx,dy in [(0,1),(1,0),(0,-1),(-1,0)]} - points
        paint(edge,INK);paint(points,color)
    def draw_head(dx=0,dy=0,closed=False,blush=False,bent=False):
        face=rows({7:[(4,11)],8:[(3,12)],9:[(2,12)],10:[(2,12)],11:[(3,12)],12:[(4,11)]})
        ears=box(5,2,2,6)
        ears |= (box(9,2,2,5)|box(10,2,2,2)) if bent else box(8,2,2,6)
        shift=lambda pts:{(x+dx,y+dy) for x,y in pts}
        outlined(shift(face|ears))
        paint(shift(box(5,3,1,4)),PINK)
        paint(shift(box(9 if bent else 8,3,1,4)),PINK)
        if closed:
            paint(shift(box(4,10,2,1)|box(9,10,2,1)),INK)
        else:
            paint(shift(box(4,9,1,2)|box(9,9,1,2)),INK)
        paint(shift({(7,11)}),INK)
        if blush:paint(shift({(3,11),(11,11)}),PINK)
    if head:
        draw_head(closed=mood==1,blush=mood>=4,bent=mood==5)
        view='0 0 15 14'
    else:
        upright=celebrate or mood in (2,4)
        if upright:
            outlined(box(15,18,2,2)) # a tiny round tail
            body=rows({13:[(5,11)],14:[(5,11)],15:[(5,12)],16:[(5,12)],17:[(5,12)],18:[(5,12)],19:[(5,12)],20:[(5,12)],21:[(4,6),(10,13)]})
            outlined(body)
            # A bent little forepaw against the body.
            paint(box(4,15,1,2)|box(5,17,3,1),INK)
            paint(box(5,15,1,2),WHITE)
            draw_head(blush=celebrate)
            if celebrate:
                heart=rows({15:[(7,8),(11,12)],16:[(7,12)],17:[(8,11)],18:[(9,10)],19:[(10,10)]})
                outlined(heart,HEART)
                # White paws cup the heart at either side.
                outlined({(5,16),(5,17)});outlined({(14,16),(14,17)})
            elif mood==2:
                outlined(box(7,14,1,4),'#dc8a38')
                paint({(7,13)},'#92ae7e')
                paint(box(8,17,2,1),INK)
            grid={(x+3,y):color for (x,y),color in grid.items()}
            view='0 0 24 23'
        elif mood==1:
            outlined({(21,16),(22,16),(22,17)})
            body=rows({14:[(8,18)],15:[(5,20)],16:[(5,20)],17:[(5,20)],18:[(6,19)]})
            outlined(body);draw_head(dy=3,closed=True)
            view='0 2 24 19'
        else:
            outlined({(21,13),(22,13),(22,14),(22,15)})
            body=rows({12:[(13,15)],13:[(7,18)],14:[(5,19)],15:[(5,19)],16:[(5,18)],17:[(5,18)],18:[(5,9),(13,18)],19:[(5,6),(15,17)]})
            if mood==5:
                body-=box(5,18,2,2)
                body|=box(5,17,3,1)|box(18,18,2,1)
            outlined(body);draw_head(blush=mood==5,bent=mood==5)
            view='0 0 24 21'
    # Merge identical adjacent cells into horizontal SVG runs.
    parts=[]
    for y in sorted({y for x,y in grid}):
        xs=sorted(x for x,yy in grid if yy==y)
        i=0
        while i<len(xs):
            x=xs[i];color=grid[x,y];j=i+1
            while j<len(xs) and xs[j]==xs[j-1]+1 and grid[xs[j],y]==color:j+=1
            parts.append(f'<rect x="{x}" y="{y}" width="{xs[j-1]-x+1}" height="1" fill="{color}"/>')
            i=j
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{view}" shape-rendering="crispEdges">'+''.join(parts)+'</svg>'

if __name__=='__main__':
    import sys
    if '--sprites-only' not in sys.argv: build_font()
    for mood in range(1,6):
        (OUT/f'bunny-pixel-{mood}.svg').write_text(sprite(mood))
        (OUT/f'bunny-face-{mood}.svg').write_text(sprite(mood,head=True))
    (OUT/'bunny-celebrate.svg').write_text(sprite(5,celebrate=True))
    (OUT/'bunny-mark.svg').write_text(sprite(3,head=True))
    print('Built 12 compact bunny sprites.')
