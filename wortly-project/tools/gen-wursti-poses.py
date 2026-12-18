# Generates components/tutorial/poses/*.svg from the FRONT sprite data in front.json (copied from components/pixel-fx.tsx).
# Usage: python3 tools/gen-wursti-poses.py components/tutorial/poses
import json, sys, os
L = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),"front.json")))
W = H = 48
OX, OY = 7, 10  # sprite (34x36) placed so feet sit on canvas row 42
C = {"a": "#321206", "b": "#B84415", "w": "#FFFFFF", "g": "#33180B", "l": "#FF4D6D",
     "D": "#245F9C", "R": "#A63A5B", "G": "#5F6874", "L": "#C9D4DA", "B": "#2B5C8F",
     "y": "#FFC933", "v": "#B8E65A", "u": "#4AA3FF", "p": "#E0527A", "k": "#FF7EA3", "q": "#FFFFFF"}

def paint(grid, entries, dx=0, dy=0):
    for col, rects in entries:
        for t in rects.split(";"):
            x, y, w, h = map(int, t.split())
            for yy in range(y, y + h):
                for xx in range(x, x + w):
                    grid[(xx + dx, yy + dy)] = col

def stamp(grid, ox, oy, rows, mirror=False):
    for j, row in enumerate(rows):
        for i, ch in enumerate(row):
            if ch in ". ": continue
            x = ox + i
            if mirror: x = 30 - x
            grid[(x, oy + j)] = C[ch] if ch != "_" else None

def base(hat=True, hat_dy=0, left_arm=True, right_arm_up=False):
    g = {}
    paint(g, L["base"][:7])
    if left_arm: paint(g, L["base"][7:])
    if right_arm_up: paint(g, L["arm"])
    paint(g, L["body"])
    if hat: paint(g, L["hat"], 0, hat_dy)
    return g

LEFT_ARM = None
def right_hanging(g):
    tmp = {}
    paint(tmp, L["base"][7:])
    for (x, y), c in tmp.items(): g[(30 - x, y)] = c

def wink(g):
    for x in (18, 19): g[(x, 13)] = C["b"]
    for x in (17, 18, 19, 20): g[(x, 14)] = C["a"]

def smirk(g):
    for x in range(13, 18):
        for y in (15, 16, 17): g[(x, y)] = C["b"]
    for x in (13, 14, 15, 16): g[(x, 16)] = C["a"]
    g[(17, 15)] = C["a"]
    # sly brows
    for p in ((10, 11), (11, 11), (12, 12), (20, 11), (19, 11), (18, 12)): g[p] = C["a"]

def eyes_up(g):
    # pupils look up: highlight moves to the bottom
    for x in (11, 18):
        g[(x, 13)] = C["a"]; g[(x + 1, 13)] = C["a"]; g[(x, 14)] = C["w"]; g[(x + 1, 14)] = C["a"]

ARM_UP = [  # origin (22,1): straight up, index finger out
    "....a..", "...aba.", "...aba.", "...aba.", "..aabaa", "..abbbba", "..abbbba", "..aabbaa",
    "...abba", "...abba", "...abba", "...abba", "...abba", "...abba", "...abba", "...abba",
    "...abba", "aaaabba", "bbbbbba", "bbbbbba", "aaaaaaa"]
ARM_UP_FIST = ["", "", "", "", "..aaaa.", "..abbbba", "..abbbba", "..aabbaa"] + ARM_UP[8:]
ARM_SIDE = [  # origin (23,18): straight out, finger to the right
    "aaaaa....", "bbbbbaaaa.", "bbbbbbbbba", "bbbbbaaaa.", "aaaaa....."]
ARM_DOWN = [  # origin (22,19): down and out, finger down
    "bbaa....", "bbbba...", "abbbba..", ".abbbba.", "..abbbba", "...abbba", "...abbba",
    "...aabaa", "....aba.", "....aba.", ".....a.."]
ARM_SCRATCH = [  # origin (21,8): hand behind the head
    "..aaa...", ".abbbaa.", ".abbbbba", "..abbbba", "...aabba", "....abba", "....abba",
    "....abba", "....abba", "...abbba", ".aabbba.", "bbbbba..", "bbbba...", "aaaa...."]
QUESTION = [".aaa.", "a...a", "....a", "...a.", "..a..", ".....", "..a.."]
THUMB = {  # absolute sprite coords
    "a": [(27,12),(26,13),(28,13),(26,14),(28,14),(26,15),(28,15),(25,16),(26,16),(28,16),(29,16),
          (25,17),(30,17),(23,18),(24,18),(30,18),(30,19),(30,20)] + [(x,21) for x in range(23,31)],
    "b": [(27,13),(27,14),(27,15),(27,16)] + [(x,17) for x in range(26,30)] + [(x,18) for x in range(25,30)]
         + [(x,y) for y in (19,20) for x in range(22,30)],
}
CARD = ["aaaaaaaaaaa", "awwwwwwwwwa", "awDDDDwwwwa", "awwwwwwwwwa", "awRRRRRwwwa",
        "awwwwwwwwwa", "awGGGGwwwwa", "awwwwwwwwwa", "aaaaaaaaaaa"]
CARD_ARM = ["....aa", "aaaabba", "bbbbbbba", "bbbbbbba", ".aaaaaaa"]  # origin (22,17)
BOOK = [".aaaaaaaa..aaaaaaaa.", "awwwwwwwwaawwwwwwwwa", "awLLLLLLwaawLLLLLLwa", "awwwwwwwwaawwwwwwwwa",
        "awLLLLLwwaawLLLLLwwa", "awwwwwwwwaawwwwwwwwa", "awLLLLLLwaawLLLLwwwa", "aBBBBBBBBaaBBBBBBBBa",
        ".aaaaaaaaaaaaaaaaaa."]
HAND = [".aa.", "abba", "abba", ".aa."]

def glasses(g):
    for (x0, x1) in ((10, 13), (17, 20)):
        for x in range(x0, x1 + 1): g[(x, 12)] = C["a"]; g[(x, 15)] = C["a"]
        for y in (13, 14): g[(x0, y)] = C["a"]; g[(x1, y)] = C["a"]
    for x in (14, 15, 16): g[(x, 13)] = C["a"]

def poses():
    P = {}
    g = base(); right_hanging(g); P["talk"] = g
    g = base(right_arm_up=True)
    for p in ((31, 11), (32, 12), (32, 13), (31, 14), (33, 15), (34, 16)): g[p] = C["a"]
    P["wave"] = g
    g = base(); stamp(g, 22, 1, ARM_UP); P["point-up"] = g
    g = base(); stamp(g, 23, 18, ARM_SIDE); P["point"] = g
    g = base(); stamp(g, 22, 19, ARM_DOWN); P["point-down"] = g
    g = base(); stamp(g, 21, 8, ARM_SCRATCH); eyes_up(g); stamp(g, 25, -8, QUESTION); P["think"] = g
    g = base(); smirk(g); stamp(g, 27, 13, CARD); stamp(g, 22, 17, CARD_ARM); P["card"] = g
    g = base(left_arm=False); glasses(g); stamp(g, 5, 18, BOOK); stamp(g, 2, 20, HAND); stamp(g, 25, 20, HAND); P["read"] = g
    g = base(); right_hanging(g)
    g = base()
    for c, pts in THUMB.items():
        for p in pts: g[p] = C[c]
    wink(g); P["thumbs-up"] = g
    g = base(hat=True, hat_dy=-7, left_arm=False)
    stamp(g, 22, 4, ARM_UP_FIST[4:]); stamp(g, 22, 4, ARM_UP_FIST[4:], mirror=True)
    for x in (14, 15, 16): g[(x, 18)] = C["a"]
    for p, c in (((3, 8), "v"), ((27, 0), "y"), ((5, 14), "u"), ((30, 6), "p"), ((1, 2), "y"), ((32, 12), "v"), ((-1, 10), "p")):
        g[p] = C[c]
    P["celebrate"] = g
    # second frames for the short animations (wave: hand swings, celebrate: hat and confetti move)
    g = base(right_arm_up=False)
    paint(g, L["arm"], -1, 3)
    P["wave-2"] = g
    g = base(hat=True, hat_dy=-9, left_arm=False)
    stamp(g, 22, 6, ARM_UP_FIST[4:]); stamp(g, 22, 6, ARM_UP_FIST[4:], mirror=True)
    for x in (14, 15, 16): g[(x, 18)] = C["a"]
    for p, c in (((3, 11), "v"), ((27, 3), "y"), ((5, 17), "u"), ((30, 9), "p"), ((1, 5), "y"), ((32, 15), "v"), ((-1, 13), "p")):
        g[p] = C[c]
    P["celebrate-2"] = g
    return P

def svg(g):
    rows = {}
    for (x, y), c in g.items():
        if c: rows.setdefault(y, {})[x] = c
    out = []
    for y in sorted(rows):
        xs = sorted(rows[y]); i = 0
        while i < len(xs):
            x0 = xs[i]; c = rows[y][x0]; j = i
            while j + 1 < len(xs) and xs[j + 1] == xs[j] + 1 and rows[y][xs[j + 1]] == c: j += 1
            out.append(f'<rect x="{x0 + OX}" y="{y + OY}" width="{xs[j] - x0 + 1}" height="1" fill="{c}"/>')
            i = j + 1
    for (x, y) in g:
        assert 0 <= x + OX < W and 0 <= y + OY < H, (x, y)
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}" shape-rendering="crispEdges">' + "".join(out) + "</svg>\n"

out = sys.argv[1]
os.makedirs(out, exist_ok=True)
for name, g in poses().items():
    open(f"{out}/{name}.svg", "w").write(svg(g))
print(sorted(poses()))
