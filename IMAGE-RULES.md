# Picture rules (draft 2, 2026-11-25)

Rules for drawing every picture in Leigh's question banks in LaTeX and saving it as SVG, so SVG files can later replace the
picture files. **Nothing has been replaced.** The sizes below are measured from the drawing commands inside all 80 Regents exam
PDFs in `Regents exams/` (Algebra I, Algebra II, Geometry), not judged by eye; **Draft** marks a choice Leigh hasn't made yet
(list in section 7).

- The rules as LaTeX: `scripts/pictures.sty`. Make the SVGs: `scripts/picture-svg.sh pictures.tex [folder]`.
- Every command used once, with made-up figures: `tests/fixtures/pictures.tex` (checked by `tests/pictures.test.cjs`).
- 56 real pictures drawn this way, beside the originals: `~/Documents/TestBuilderResource/Picture trial/` (`Picture trial.pdf`,
  `.html`, `svg/`, `trial.tex`, `picture survey.csv`, `tools/`). Exam content stays there, out of this public repo.

**How pictures are stored** (SVG with real text and its LaTeX inside, label fonts, plain text in bank files, size check, when a PNG
is removed) is Leigh's standing rule in `AGENTS.md`, section "Her standing rules for bank pictures". It is not repeated here, and it
overrides this file where they differ: the outlined, three-drawings-per-file SVGs described below are the old way. This file keeps the
drawing style; conversion steps are in `CONVERSION-RULES.md`.

## 1. What pictures there are

Counted from the 11 current bank files in `Bank files/` (the 16 in `Archive/` are the sources of the combined ones).

| Count | Pictures |
|---|---|
| Places a picture is used | 3,028 |
| Different picture files | 2,930 |
| Different drawings (same pixels after trimming the white edge) | **2,922**: 1,884 in questions, 438 in choices, 600 in answers |
| Picture files in the 22 bank folders | 3,086: 2,107 used, 979 unused ExamView originals kept beside a better PDF cut (`images/examview/`) |
| Only in a bank file, no bank folder | 836 drawings, all BFW Statistics |

Every picture a bank folder uses is also in a bank file; none is missing. Two cuts of the same drawing at different sizes count
as two. **Not in these counts:** 34 older ExamView banks not converted yet (Math A, Math B, Integrated Algebra, Geometry, Algebra
2/Trig, Sequential III) hold 3,552 more pictures, about 3,297 different; Word, PDF and DeltaMath files weren't counted.

### Types and banks

**How sure:** every one of the 2,922 was looked at and put in one type. A second look at 156 picked at random found 1 clear
mistake (fixed) and 3 that could go either way (for example a lone line on a grid: graph or figure), so expect about 1–3% to be
in a neighboring type. The totals are exact.

| Type | All | A2 NG | A1 CC | A1 NG | A2 CC | Geo NG | Geo CC | eMath | BFW | AP Calc | AP Pre | AP Stat | in answers |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Function and context graphs | **419** | 10 | 186 | 31 | 159 |  | 2 |  | 6 | 15 | 9 | 1 | 121 |
| Triangles | **322** | 1 |  |  |  | 40 | 178 | 103 |  |  |  |  | 5 |
| Blank grids and axes | **198** | 3 | 72 | 19 | 48 | 5 | 24 | 25 | 1 |  |  | 1 |  |
| Figures on a coordinate plane | **186** |  | 1 |  | 1 | 24 | 117 | 43 |  |  |  |  | 40 |
| Dot plots | **178** |  | 3 | 3 | 13 |  |  |  | 158 |  |  | 1 | 26 |
| Circles | **151** |  |  |  |  | 9 | 70 | 72 |  |  |  |  | 3 |
| Quadrilaterals and polygons | **146** |  |  |  |  | 7 | 76 | 63 |  |  |  |  | 5 |
| Scatter and residual plots | **141** |  | 17 | 2 | 5 |  |  |  | 112 |  | 2 | 3 | 19 |
| Constructions | **116** |  |  |  |  | 7 | 44 | 65 |  |  |  |  | 33 |
| Histograms | **82** |  | 1 |  | 19 |  |  |  | 51 |  |  | 11 | 13 |
| Normal and other density curves | **80** | 1 |  |  |  |  |  |  | 79 |  |  |  | 60 |
| 3D solids and cross sections | **70** |  |  |  |  | 5 | 49 | 16 |  |  |  |  |  |
| Lines, rays, angles | **67** |  |  |  |  | 1 | 13 | 53 |  |  |  |  |  |
| Box plots | **52** |  | 8 | 7 |  |  |  |  | 34 |  |  | 3 | 9 |
| Inequality graphs | **44** |  | 37 | 7 |  |  |  |  |  |  |  |  | 28 |
| Dimension diagrams (ramp, garden) | **40** |  | 1 |  | 1 | 2 | 26 | 9 |  |  |  | 1 | 2 |
| Bar graphs | **37** |  |  |  |  |  |  |  | 37 |  |  |  | 9 |
| Stem-and-leaf plots | **33** |  |  |  |  |  |  |  | 33 |  |  |  | 8 |
| Transformations without a grid | **32** |  |  |  |  |  | 20 | 12 |  |  |  |  |  |
| Several things in one picture | **22** |  | 6 | 3 | 2 |  |  |  | 11 |  |  |  |  |
| Venn diagrams | **22** |  |  |  | 2 |  |  |  | 20 |  |  |  | 9 |
| Unit circle, rotation angles | **14** | 2 |  |  | 11 |  | 1 |  |  |  |  |  |  |
| Number lines | **12** |  | 3 | 9 |  |  |  |  |  |  |  |  |  |
| Pie charts | **9** |  |  |  | 1 |  |  |  | 8 |  |  |  |  |
| Tile patterns | **8** |  | 8 |  |  |  |  |  |  |  |  |  |  |
| Mapping diagrams | **8** |  | 8 |  |  |  |  |  |  |  |  |  |  |
| Polar graphs | **7** |  |  |  |  |  |  |  |  | 3 | 4 |  |  |
| Flow charts | **6** |  |  |  |  |  | 1 |  | 5 |  |  |  | 6 |
| Slope fields | **4** |  |  |  |  |  |  |  |  | 4 |  |  |  |
| Tree diagrams | **3** |  |  |  |  |  |  |  | 3 |  |  |  | 3 |
| Typed math or text saved as a picture | **223** |  |  |  |  |  | 3 |  | 220 |  |  |  | 171 |
| Tables saved as a picture | **116** |  | 45 | 7 | 7 |  | 1 |  | 56 |  |  |  | 7 |
| Calculator screens | **22** |  | 1 |  | 21 |  |  |  |  |  |  |  | 22 |
| Drawn scenes (trees, people, objects) | **39** |  |  |  | 1 | 4 | 23 | 5 | 2 |  | 4 |  | 1 |
| Photos | **13** |  |  |  |  | 1 | 12 |  |  |  |  |  |  |
| **All** | **2922** | 17 | 397 | 88 | 291 | 105 | 660 | 466 | 836 | 22 | 19 | 21 | 600 |

**What can be drawn:** 2,509 (86%) are math figures these rules cover. 339 (12%) are typed math or tables that shouldn't be pictures at all.
22 are calculator screens, 39 are drawn scenes, 13 are photos (section 5).

**Why it helps most in some banks:** 939 pictures print at under 150 dots per inch, the usual least for sharp print: 746 of BFW's
836, 119 of 660 in Geometry CC, 59 in Algebra CC. An SVG is sharp at any size. The 56 trial SVGs (three fonts each) take 2.0 MB, their originals 1.9 MB.

## 2. Rules for every picture

Lengths are PDF points, 72 to the inch (`bp` in LaTeX).

| What | Rule | Measured |
|---|---|---|
| Ink | black; gray is a tint of black | exam ink is 100% black (`0 0 0 1 K`), grid 30% black |
| Figure lines (sides, circles, solids, axes) | 1 pt | 13,000 lines of 1 pt, by far the most common |
| Graphed functions, inequality boundaries, figures on a grid | 1.5 pt | 580 |
| Right-angle squares, axis ticks, dimension and leader lines, hatching | 0.5 pt | 5,400 |
| Grid | 1 pt, `#C4C5C7` (30% black as it shows on screen and in today's pictures) | 7,700 lines |
| Grid box | 12.1 (geometry, 16 × 16 boxes), 14.7 (large or blank), 18 (Algebra), 13.9 or 9.9 (choices) | the commonest steps |
| Axis arrow | 6.7 × 5 pt, tip 8.8 pt past the grid | 920 |
| Curve arrow | 9.2 × 6.8 pt | Algebra I |
| Data point / labeled point or center | 4 pt / **3 pt** across, filled (labeled points 3 pt: her choice 2026-11-28, was 5) | 4 and 5 pt |
| Open point | 4 pt, white, 0.5 pt edge | |
| Labels (points, sides, angles, axis letters) | 11 pt in the font the user picks; line names italic | 11 pt Arial on all diagrams; 12 pt is the question text |
| Axis numbers | 11 pt, 10 on crowded graphs, 8 when every box is numbered | |
| Axis titles | 11 pt, **bold** name, regular unit: **Age** (in years) | |
| Hidden edges | 1 pt, dash 4 on 4 off | 4,4 |
| Dashed boundary (< or >) | 1.5 pt, dash 8 on 4 off | 8,4 |
| Rotation or auxiliary lines | 1 pt, dash 2 on 2 off | 2,2 |
| Right-angle square | 9 or 12 pt (9 in small figures) | 9 ×19, 12 ×17 |
| Equal-side ticks **Draft** | 7 pt long, 0.5 pt, 3 pt apart | set by eye from three pictures |
| Parallel marks **Draft** | arrowheads 6.6 × 5 pt, 6 pt apart | set by eye |
| Angle arcs **Draft** | 0.5 pt, radius about 16, second arc 3 pt out | set by eye |
| Dimension line | 0.5 pt, 12 pt end bars, text in a white gap | ramp picture |
| Shading | light `#D8D9DA`, medium `#C4C5C7`, dark `#85878B`, so it copies in black and white | the exam's own grays |
| Inequality shading | 0.5 pt lines, 6.5–7.5 pt apart; two regions cross | 6.5 and 7.5 |
| White space | 2 pt around the drawing | |

- **Arrows:** each line with arrows is its own `\draw` (TikZ puts arrows only on a draw's last line); `picture-svg.sh` stops otherwise.
- **Shared corner:** two shapes drawn separately that meet at a corner get `line join=round`, so the corner is one point (0625-22).
- **Label distance:** a vertex letter's center is 9 pt from its point, away from the figure. A letter on a grid gets a white
  background. No label touches a line.
- **Color (decided 2026-11-25):** none, except BFW: BFW pictures keep their original colors. Other colors (calculator screens) become the grays above;
  two neighboring bars always differ in gray. The BFW trial pictures were drawn in gray and get redrawn in color.
- **Font. Decided 2026-11-25:** each user picks the label font in their own settings: **Arial**, **Century Schoolbook** or **Times**.
  Arial and Century Schoolbook: upright letters, regular numbers. Times: bold italic letters, bold numbers, as in eMath. Axis units stay regular. **π, μ and σ are always Times (decided 2026-11-25).** Characters a font lacks
  (′ ℓ) come from Times. Arial is what shows when nothing is picked (decided 2026-11-25).
- **One SVG holds all three fonts**, each as outlines: `picture.svg` shows Arial, `picture.svg#schoolbook` and `picture.svg#times` the
  others, at the same size. Tried in Chrome 158 with embedded pictures, server addresses and the canvas the downloads use; Firefox and
  Safari not tried. A browser that ignores the `#` part shows Arial.
- **Size. Decided 2026-11-25:** every picture is drawn at exam size, blank grids too, and the bank's width becomes the SVG's own width. From a
  Regents PDF: the size on the exam. No exam PDF (581 from ExamView, all of BFW): **Draft**, 11 pt labels with the figure in the proportion
  the original has to its labels. Effect: the 975 Regents PDF cuts go from a middle width of 2.35 to 2.95 in and height of 1.77 to 2.31 in,
  so tests get longer. 3 of 213 choices are wider than a 2 × 2 choice column (2.87 in), and 3 pictures are a little wider than an open-response column (6.49 in):
  those shrink to fit.
- **Text** becomes outlines (`--no-fonts`): the SVG looks the same on every computer without the font.
- **Files:** one `.tex` and one `.svg` per picture, named like today's picture (`0126-03.tex`, `0126-03.svg`). The `.tex` is the
  master; nobody edits the SVG by hand.

## 2a. Building a figure from its facts (hybrid rules) **Draft 2026-11-28, waiting for her approval**

Her request (2026-11-28): general rules that build each picture from the math, then a check against the original picture.
Section 2 says how things look; this section says **where things go and why**. Every picture is made in four steps.

**Order when they disagree:** the question's facts → these rules → the original picture's layout.

### Step 1. Facts from the question
Read before drawing: given lengths and angle measures, parallel and perpendicular lines, midpoints, bisectors, altitudes,
medians, tangents, points on a circle, "lies on", function rules and their domains, coordinates.
- A fact the picture can show exactly is drawn exactly (a midpoint is the middle; a tangent touches once; a point "on" a line is on it).
- **When the facts fix the shape** (a right triangle with a given angle, a rectangle with a given angle, a triangle with three sides,
  two angles of a figure, circles with given radii, arcs in a given ratio), the figure is built exactly to them, even where eMath's
  picture is off. The check then lists the difference for her look, with the reason (e.g. "eMath draws t 23° from h; the question says 34°").
- A given measure that does not fix the shape is **measured** in the drawing; off by more than 10° it is listed for her look.
- **Don't give the answer away** (her rule 2026-11-28): lines that look parallel stay looking parallel and a triangle that looks scalene
  stays scalene, even when the answer key says otherwise (u01-asmt-a-12, u04-asmt-b-01).
- **Not to scale in eMath → drawn correctly** (her rule 2026-11-28): when the original isn't drawn to the question's numbers, the picture is
  rebuilt to them (angles, lengths, ratios, intersecting chords, tangents and secants), then scaled into the space eMath's figure used.
  Only when the question's numbers can't all be true at once (u08-asmt-b-08: 80°, 53°, 47° with 12 in. and 15 in.) the angles win.
- A function is drawn from its rule over its domain, never traced (`plot[domain=a:b]`). Its ends: arrow when it goes on, a dot or open
  dot at a stated endpoint.

### Step 2. The original picture gives only the layout
Only the points the facts leave free come from the original: where each free point sits (on a 0–1000 scale of the picture's width),
which way the figure faces, its proportions, which marks it shows, and where the free ends of lines stop.
- The free points are first placed by eye, then the tool **slides them onto the original's ink**: it moves each one a few pixels at
  a time while that makes the figure's lines lie better on the original's lines. Parts built from facts only count for how well
  they lie on ink, never for their length, so a fact never gets shortened to hide a difference.
- **Level and upright:** a line the original draws within 2° of level or upright is drawn exactly level or upright.
Everything else in steps 3 and 4 is decided by rule, not copied.

### Step 3. Rules for building
**Points**
- Every named point that is a crossing is **computed**: two lines, a line and a circle, two circles (her rule 2026-11-28).
- Feet of altitudes and perpendiculars, midpoints, centroids and other centers, tangent points, points on a circle (at an angle),
  points that divide a segment in a ratio: computed.
- **One dot size for the picture:** every dotted point is 3 pt across (her choice 2026-11-28, was 5; 4 pt for data points on graphs).
  No picture mixes sizes.
- Which points get a dot (her rules 2026-11-28): the points the original dots (thick lines meeting are not dots); when the original
  dots any point, every named point on its rays and lines too; a named point with no line through it (alone, or only on a circle,
  e.g. a lone center); points on a grid. Nothing else: no dots added by rule to a picture whose original has none.

**Lines**
- All figure lines 1 pt, graphed functions 1.5 pt (section 2), the same in the whole picture.
- **Segment:** ends at its two points, no arrows. **Ray:** starts at its vertex (dot, no arrow), passes its named point and ends 18 pt
  past the last named point with an arrow. An arrow tip is never closer than 18 pt to a named point (A in u03-review-04). A ray along a
  tangent reaches far enough that its arrowhead doesn't touch the circle (u09-review-16). **Line:** an arrow at both ends, 18 pt past its outermost named point; a line with no named
  points keeps the original's ends, but reaches at least 30 pt past its outermost crossing.
- Lines that cross always cross at the computed point; nothing stops short or overshoots a corner.

**Labels**
- **Point letter: distance** (her rule 2026-11-28): a point **without a dot**: the letter's middle 9 pt from the point. A point **with a
  dot**: 5 pt of white space between the point and the letter's nearest edge. At a crowded point the letter may move out a little more.
- **Point letter: direction** (her rule 2026-11-28; a picture rebuilt to scale reuses the directions read on eMath's own layout): the direction eMath (or the exam) uses for that letter, rounded to the nearest 15°
  (0°, 15°, 30°, …). The tool finds the letter in the original picture as a compact piece of ink near the point, after sliding the lines
  around the point onto the original's lines to find the original's exact point. If that place touches a line or another label, the
  letter turns 15° at a time until it is clear. When the original's letter can't be found, the letter goes in the widest open gap
  between the lines through the point, outside a polygon or circle. Never on a line.
- **White space** (her change 2026-11-28): every label keeps at least 2 pt of white space from every line and from tick marks.
  Label widths are measured with Arial's real letter widths, so a label sits as close as it can. Letters are upright capitals (italic bold in Times).
- **Letters in line** (her rule 2026-11-28): the labeled points on one level or upright segment get labels in matching positions.
  Level segments only (upright ones, like AD in a triangle, place each letter on its own: her change 2026-11-28).
  On a side of the figure: all on the side eMath uses, at the same distance, the two end ones turned 30° outward (B and C under a base,
  C, E and B under one side). On a segment inside the figure (DE across a triangle): straight out past its two ends, level with
  each other. If a label in the group would touch a line, the whole group moves out together.
- **Angle number or measure** (her rule 2026-11-28): inside its angle, at the point nearest the vertex where the whole label is 3 pt
  clear of both sides, and at least 8 pt from the vertex (center) so it never sits on the crossing. A wide label in a narrow angle
  slides out along the wider side instead of straight up the middle. If it would touch another line or label, it moves straight out
  until it is clear. With an arc mark, the label goes just outside the arc. A measure keeps its
  degree sign; an expression is written as in the question, without added parentheses: 8n + 38° (her change 2026-11-28).
  "Nearest the vertex" means the label's nearest edge, so a wide label lies along one side next to the crossing.
- **Side length:** beside the middle of the side, outside the figure, 2.5 pt clear of the line (her change 2026-11-28: closer). "Outside" = the side of the segment where
  fewer other lines leave its two ends (the 7 on NR goes away from M, her change 2026-11-28).
- **Line name** (her rule 2026-11-28): a lowercase script letter (\Ln: Snell Roundhand Bold, 14 bp, because the math script fonts' m and n
  look like plain italic), always, in every font. It sits beside the line near the end the
  original names, 8 pt from the line, 12–30 pt back from the arrowhead, on the side with more room, and 8 pt clear of every other
  line. When eMath names the line past its arrow tip (n in u02-asmt-a-12), or there is no other place, it goes just past the tip.
- **Function name:** function notation, f(x), g(x), y = …, beside its curve near the right end, clear of the grid lines (white background).
- Nothing touches a line or another label; every label stays inside the picture.

**Marks** (right-angle squares, equal ticks, parallel arrows, angle arcs) are drawn where the original shows them, at their section 2
size. **No mark is added** that the original doesn't have, even for a right angle the question gives (her rule 2026-11-28).

**Shared pictures** (her choice 2026-11-28): when eMath uses one picture for two questions whose numbers differ (u01-quiz-a-03 and
u01-quiz-b-03), they share one drawing of eMath's layout, and both questions point at the same file (`shared.json`).

**Size:** the picture's printed size follows section 2 (11 pt labels fit; at most 6.5 in wide).

**Tools:** `Picture trial/tools/emg/rules.py` holds these rules (constants `ANG_MIN`, `ARROW`, `LINE_PAST`, `DOT`); a picture is
`make(name, free points, build)` where build lists the facts and what is drawn (`sample.py`: 20 pictures). Results in
`Picture trial/eMath Geometry/rules sample/` (`Rules sample.pdf`, `results.json`).

### Step 4. Check against the original picture
The tool lays the new drawing over the original (same 0–1000 scale) and writes a result for every picture:
- **matches:** every line of the new drawing lies on ink of the original, the original has no line the new one lacks, and no point
  moved more than 3% of the picture's width.
- **changed on purpose:** something moved or was added because of a rule, and the reason is listed ("M moved 6 pt to the exact
  crossing", "dot added to N", "label 34° moved off line h").
- **needs your look:** a line of the new drawing is not on the original, the original has a line the new one lacks, a given measure
  disagrees with the drawing (not to scale), or a label still touches a line.
The review PDF shows the original, the new picture and the result with its reasons; "needs your look" pictures come first.

## 2b. One rule set for every redrawn picture (her rule 2026-11-28)

All pictures redrawn as SVG/LaTeX follow ONE rule set, whatever the bank or tool kit: sections 2 and 2a and this section, kept as
numbers and helpers in **`Picture trial/tools/drawrules.py`**. Every kit imports it (Geometry `emg/rules.py`, Passwater `pw/pwlib.py`,
the next ones) instead of keeping its own copy; a rule is changed there and here, never in one kit.

**Points and letters** (from the eMath Geometry review): labeled points 3 pt across, points on graphs 4 pt; a letter 9 pt from a point with
no dot, or 5 pt of white space from a dotted point, in the original's direction rounded to 15°; 2 pt of white space from every line.
**The origin's O** sits below-left of the crossing with 2 pt of white space from both axes (her change: it was too far).

**Graphs** (from the Passwater review):
- The curve runs to the edge of the visible window unless the original ends it with a dot.
- Arrowheads copy the original. Passwater draws them on the dashed asymptotes (vertical and horizontal) and not on the curve, except
  u1-hw18-01 and u1-hw1910-07, -11; graphs with no asymptotes get arrowheads at the curve's ends where the original has them.
- Coordinates come from the question's math; a curve with no equation follows the original's ink, and every grid picture is laid over
  its original and scored (`pw/overlay.py`) before review. Numbers she reads off a graph (e.g. (9, 2.3)) win.
- A curve that goes on leaves the grid at the top or bottom; sideways only when it has an arrowhead there; a curve on a stated domain
  stops at its end. Arrowheads sit off the grid, never on an axis arrow or axis number (her changes, pages 56–90).
- An axis number never sits under a curve: it moves above the axis or one number-width inward. Axes reach both sides of the origin.
- Curves read off a picture are redrawn smooth, through one point every half box.
- A crowded axis shows only its far end on each side of the origin (5, not 1 and 5); a number next to the O keeps clear of it.
- π-fraction labels never crowd: the grid grows so they are at least 24 pt apart; each sits below the axis, nudged into free space
  when a curve passes; with no free space it goes under the curve (the curve stays whole) and is listed for her review.
- π labels sit right under the axis (so (π/2) doesn't read as a point's coordinate); 0 and 2π on a unit circle: 0 above, 2π below.
- Point letters on graphs, polar graphs and unit circles use the same rule as Geometry: the original's direction rounded to 15°, 5 pt
  of white space from the dot (`drawrules.letter_offset`). The direction is read by eye from the original (an automatic finder
  wasn't reliable on these small pictures).
- Right-angle squares sit on the point's side of the axis; polar ring numbers stay clear of the axes and of labeled points.
- The grid ends on its last full lines; crowded axis numbers become the two ends only; axis letters sit right after the arrow tips;
  the caption sits below the numbers; pieces on side-by-side graphs line up at the top.

**Textures and words** (from the BFW review): areas the original tells apart by texture (crosshatch, lines, dots) keep those textures,
never shades of gray (`bfwlib.texture`); words outside a figure keep 5 pt of white space from it and never sit on a line or an area
(`bfwlib.outside_label`).

**Repeats** (her rule): before drawing a set, check it for pictures that repeat inside it (`dups.py`, drawn once and copied) and against
the shared templates in `Picture trial/tools/templates.json` (grids, polar grid, unit circles, semi-log and residual plots, tables, the
F–G–J–K–P wave, the Regents blank grids). New repeating shapes are added to that list.

## 3. How to make one

1. Coordinates come from the exam PDF's own vector data when there is a PDF (`tools/dump.mjs`), otherwise from pixels
   measured on the picture: `flip=k` (k = printed width in points ÷ pixels wide) lets those pixels be typed as they are.
2. Write the `tikzpicture` with the commands in section 4, run `scripts/picture-svg.sh`.
3. **Check, in this order:**
   1. `tools/match.py` lays the two drawings over each other: how much of the old ink is in the new one and the reverse. For a Regents PDF
      picture both should be at least 95%. On a dense grid or hatching it can hardly fail, so it never replaces step 2; also count the grid boxes
      left, right, above and below the axes.
   2. Look at them side by side at print size: every label, point, arrow, tick and shaded region is there and nothing is added.
   3. Read it against the question: every number and letter used in the question is on the picture with the same value; the
      figure's marks agree (a right-angle mark only where the original has one). Data pictures: count the dots or bars
      (trial: 100 dots, 200 in the histogram) and compare with the totals in the question.
   4. Print one page in black and white.

Trial result (Arial): 33 of 56 match at least 95% both ways. Of the 29 cut from Regents PDFs 24 do; the other 5 differ in hatch lines,
label sizes, the axis zigzag, or a label moved off a line. **Below 95% means find out why:** the lowest PDF one turned out to be drawn on the
wrong grid (−5 to 5 instead of −4 to 6) and was fixed. eMath and BFW are restyled on purpose (color to gray, other bar or box heights), the
2 ExamView ones are blurry or hand-drawn. Points read by eye off blurry statistics pictures (the two BFW scatter and box plots)
are the least certain and need the question's data. Every picture was also looked at in all three fonts; labels that touched a line in
one font were moved for all.

### First bank: GEO2024-2026 (drawn and approved 2026-11-25)

`Picture trial/GEO2024-2026/`: 88 of 105 pictures (`tex/`, `svg/` with the pictures' own names, `GEO2024-2026 pictures.pdf`). 79 come straight from the
exam PDFs' drawing data (`tools/extract.mjs` → `gen.py` → `emit.py`), 9 by hand (`manual.py`: 0126-30 and the 8 spring samples, which have no exam PDF or cut).
82 match 95% both ways; the other 6 differ because the old picture has part of a "2" from the question above the grid (0126-05), a lighter gray (0625-09) or ExamView's black grid (4 samples).
Checked: every point letter, number and coordinate against the question text (`qcheck.py`); labels against figure lines in all three fonts (`collide.py`, `coll2.py`).
Leigh's review: 0126-15 (arrows on the line through B and S), 0625-22 (one point P), π in Times; also fixed: doubled axis arrowheads (0825-17, 0825-22),
a seam in the sector of 0825-30, the same corner in 0825-29. The match score doesn't see missing arrows (0126-15 scored 100%).
Added to the rules: on a grid, letters with their white boxes are drawn first and the figure over them, so no box hides a line. **Draft:** the samples' grids use
14.7 boxes, like the exam's 20 × 20 grids. Not drawn: 5 scenes or photos (0126-08, 0625-02, 0625-34, 0626-04, 0825-33) and 12 answers (decisions 4 and 5).

**Trial bank (2026-11-25):** `Picture trial/GEO2024-2026/GEO2024-2026 picture trial bank file.json`, made by `bank-file.cjs` from
`trial bank folder/` (a copy of the bank folder with the 88 SVGs in `svg/` at exam size). Its own bank name, course "Picture trial",
ids + `pt` and refs + `-trial`, so opening it never updates the real questions, in any course (checked: adds 148, changes 0).
Printed from the app in each label font: `Trial test - labels in Arial|Century Schoolbook|Times.pdf` (10 questions).

### Second bank: Algebra I Next Generation (AI2023-2025 + AI2026-2027, drawn and approved 2026-11-25)

`Picture trial/Algebra I NG/`: 61 of the 68 question and choice pictures (`tex/`, `svg/`, `Algebra I NG pictures.pdf`), all converted
from the exam PDFs' vector data (`Picture trial/tools/algebra1/`: `loc.mjs` question numbers, `ext.mjs` each question's drawing, `gen.py`
pictures and their text, `emit.py` TikZ). 54 match 95% both ways; the other 7 differ because the old cut is wrong or partial (0624-31 also
shows the question's equations, 0625-12 is cut off on the right, 0825-31 has a stray mark) or by small details (set notation in the label
font, axis arrows a little longer, number-line arrowheads). Not drawn: 7 tables (become real tables) and 20 answer pictures (kept for now).
What this bank added to the converter:
- **Choice pictures:** the drawing in a question is split into pieces 7 pt apart; the pieces and the (1)–(4) labels each form the same rows
  and columns, so piece and label are matched by row and column (labels beside or under the pictures both work). Small pieces (a stack of dots)
  join the nearest picture.
- **Text:** a label belongs to the picture it is nearest. Question and choice lines are never picture text; text in the question's serif font is
  picture text only inside the drawing or with a Roman numeral (I, II., III …) and the equation beside it.
- **Title font:** a word in a sans font that isn't the numbers' font is bold (titles, axis names), as on the exam.
- **Variables in typed equations** use the letter style of the rules (`\V`), so the three label fonts treat them alike.
- **Numbers in one piece of text** ("2.1 2.2 2.3") become one label each, where the exam has them.
- **Drawing order** stays the exam's (open dots over lines), and gray lines stay gray on small grids.
- **Choice tables** (0625-23-3, 0126-13): drawn, not made into tables: Word and LaTeX can't put a table inside a choice. 0825-09's four tables are four drawn tables side by side (her choice 2026-11-25: Word and LaTeX can't set real tables side by side); 0825-18's table and two equations became a real table and text.
- **Her changes (2026-11-25):** an open dot drawn as a ring (two dark disks, one center) becomes one open dot (0125-24-4); a named axis
  (f(x), h(x), D(t)) keeps only its own name, `\planeaxes[x][]` (0825-27, 0626-26); a grid reaches as far as its gray lines do, so lines that
  start at the axes stay attached (0626-31). **A picture that shows the choices I–IV or A–D is four pictures**, one per choice, each with its
  label (0624-14, 0125-16, 0625-19 → `-1` … `-4`): the question then gets four pictures in place of one when the bank is replaced.

### Third bank: Algebra II Next Generation (AII2025-2027, drawn, approved and in the bank 2026-11-25)

`Picture trial/Algebra II NG/`: all 13 question and choice pictures. The 11 from June 2026 were converted from the exam PDF
(`Picture trial/tools/algebra2/`); the 2 Fall 2025 samples have no exam PDF and were drawn by hand (fall25-04 at draft size, its ExamView
"0" is θ; fall25-10 a Regents-size grid, like the spring 2024 Geometry samples). 9 of 11 converted match 95% both ways, 0626-06-3 and
0626-12 90–95% (small curve differences). The 4 answer pictures are kept for now. What this bank added to the converter:
- **A question picture and picture choices together** (0626-06): the question's picture is the one above all the choice pictures.
- **The symbol font** writes π μ σ as p m s and − + as 9 pt wide 2 and 1 inside pictures: read back as symbols (0626-14 −2π, 0626-28 μ − 3σ);
  a symbol-font fraction in a choice or question line (5π over 6) is never picture text.
- **Curves keep their own points**, also graphs drawn as many short straight pieces (the sine in 0626-14): pulling them onto the grid bent them.
  The approved Algebra I curves move by less than a point with this; the ones in the banks were left as approved.
- **A name at an axis end** must be a name (f(x)), not a number like 2π, before `\planeaxes` leaves out its x or y.
- **Her changes (2026-11-25):** x and y at the axis ends are written once (0626-13); an arrowhead belongs to a line only if it sits on that line, so a tick at an axis end (3000 in 0626-36) stays a plain tick; μ and σ are always Times, like π. The same two fixes would correct 9 approved Algebra I pictures (0126-07 stray gray arrowheads, 0625-19 doubled y, 0625-13 arrowheads at 50 and 15): `Picture trial/Algebra I NG/Algebra I fixes.pdf`. Her OK: done in the Algebra I banks 2026-11-25 (3 questions changed; backup `Backups/2026-11-25 before Algebra I fixes/`).

### Fourth: AP banks (Calculus, Precalculus, Statistics; round 1 2026-11-25, round 2 2026-11-26, approved and in the banks 2026-11-26)

`Picture trial/AP/`: 21 of the 62 pictures, converted from the AP PDFs that draw them as lines (2025-2026 exams and some CED
samples; `Picture trial/tools/ap/`). Each picture was found on its page by comparing what the page shows with the bank picture
(`vmatch.py`). New in these PDFs:
- **Labels as outlines:** the 2025-2026 AP exams draw every letter and number as a filled outline, not text. They are kept as they are
  (exact, but in the AP's Times-like lettering in every label font); a dot is a round outline 2.5 pt or more across, a period is smaller,
  a minus sign is a thin bar.
- **Color by how light it looks** (0.299 R + 0.587 G + 0.114 B): dark blue curves are black, light blue grid lines gray.
- **Round 2 (2026-11-26):** the other 37, which the PDFs hold only as images, drawn by hand (`Picture trial/tools/ap/hand.py` and
  `h_*.py`): each placed by pixels measured on the 300 dpi bank picture, so it is at exam size. Curves come from the question's formula where
  there is one (slope fields, the particle path, f and g in apc24-6, the polar choices r = 1 + 3cos θ and 2 + 3cos θ, the sinusoid, the
  quartic that is the answer of apced-06), else traced from the picture; data (scatterplot, dot plot, histograms, box plots, mosaic plot from
  the question's table) read off the picture. Patterns: hatching and dots drawn as lines and dots in black. 4 photos and scenes stay.

### Fifth: eMath N-Gen Algebra 2 (drawn, approved and in the bank 2026-11-27)

`Picture trial/eMath Algebra 2/`: all 123 pictures (`tex/`, `svg/`, `eMath Algebra 2 pictures.pdf`). eMath's PDFs hold every graph as an image, so
nothing could be converted: each was drawn by hand with `Picture trial/tools/ema2/` (`cal.py` finds the grid lines on the 300 dpi cut, `e2.py`
draws planes (`G`), axes without a grid (`Q`), traced or formula curves, natural-spline curves through read points, dots found on the cut; one
script per unit; `hb.sh` builds and shows old beside new; `sheet.py` + `pdf.cjs` make the review PDF). Curves come from the answer's equation or the
labeled points wherever the question gives them; histogram bars are read at each bin's center and their total checked against the title.
Leigh's changes (two rounds): square grid boxes at the Regents size (12.1 bp; 9.9 bp in answer-choice pictures), so these pictures are larger
than eMath's and than the cuts were; graphs without a grid at least 190 bp wide; arrows past the grid and never on a plotted point; labels right
beside their curve; tall parentheses around points with fractions; fraction tick labels below the tick; zigzag axis breaks (`\breakx` shape);
axes past the last bar; pendulum arcs between the bobs. Drawn differently from eMath on purpose: a2-u11-asmt-b-06 (eMath's curve is 1 above its
own labeled points), the pendulums and the sector (true angles for their arc lengths).

### Sixth: eMath N-Gen Algebra 1 (drawn, approved and in the bank 2026-11-27)

`Picture trial/eMath Algebra 1/`: all 253, drawn by hand like Algebra 2 (`Picture trial/tools/ema1/`, `s01`–`s13.py`). New kinds: number lines, x/y tables,
mapping diagrams, dot plots and box plots, scatterplots (dots read off the cut; `dots()` for dots on grid lines), hatched inequality systems, labeled figures.
Leigh's changes: no axis numbers on some blank grids (per picture), dimension labels clear of the figure, labels next to their line or box plot, grid lines over
shading, shorter minor ticks, a semi-ellipse redrawn from its stated points. A tool bug (a curve cut at the grid edge could get a reversed arrowhead) was fixed;
the Algebra 2 drawings were checked and none had it.

### Seventh: eMath N-Gen Geometry (drawn, approved and in the bank 2026-11-28)

`Picture trial/eMath Geometry/`: 464 of 468 drawn by hand (`Picture trial/tools/emg/`, `geo.py` + `g00`–`g34.py`); 4 scenes with real objects kept.
Her first changes (2026-11-28): angle numbers and measures sit in their angle at the vertex, clear of both sides; line names are lowercase script letters
(`\Ln{}` in `pictures.sty`, STIX Two Math, ℓ for l) in all three fonts; points at crossings of lines or circles are computed there; ray and line points
get dots when the figure dots its points. `geo.py` checks every figure for these (text on a line, a point near but off a crossing, missing dots).
Then she asked for general rules instead of copied layouts: section 2a (hybrid rules), tried on 20 pictures and applied to all through
`rules.py` (`use_rules()` routes the old scripts), with three more rounds of her changes (dots 3 pt and following eMath, letters in eMath's direction
to 15°, not-to-scale pictures rebuilt to the question's numbers in `g99.py`, labels on rebuilt pictures read on eMath's layout). In the bank
2026-11-28: 463 SVGs in `eMath N-Gen Geometry bank folder/images/` (u01-quiz-b-03 shares u01-quiz-a-03's), `Geometry_NG_eMathInstruction_Bank.json`
rebuilt (674 questions; opening it over the old file in a fresh app: adds 0, updates 458, 216 the same). Backup `Backups/2026-11-28 before eMath Geometry pictures/`.

### Eighth: Passwater AP Precalculus (drawn, approved and in the banks 2026-11-28)

`Picture trial/Passwater/`: 484 of 512 drawn (tools `Picture trial/tools/pw/`: `pwlib.py` on the shared `drawrules.py`, one spec file per
assessment group, `redraw.py`, `overlay.py` check against the originals); 28 photo scenes kept. Repeats (37 groups, 99 pictures) drawn once.
In the banks: SVGs beside the PNGs, links to `.svg`; `PreCalculus_AP_Passwater_Bank.json` (627 q, 21 MB, was 55) and
`PreCalculus_AP_Passwater_MCQReview_Bank.json` (544 q, 17 MB, was 74) rebuilt; fresh-app check adds 0. Backup `Backups/2026-11-28 before Passwater pictures/`.

### Ninth: BFW College Statistics (drawn, approved and in the bank 2026-11-29)

`Picture trial/BFW/`: 762 different pictures (842 with repeats, 49 groups drawn once). 498 drawn (tools `Picture trial/tools/bfw/`: `bfwlib.py`
on `drawrules.py` with BFW's colors, spec files `b01`–`b46.py`, `dotcount.py` counts dots by their fills, `scatread.py` reads scatterplot
points, `ocr.py` reads stem plots with tesseract, `zm.py` ruler-grid zooms for reading by eye; every picture checked side by side);
248 typed-math and table pictures listed for typed text (`kinds.json` "text", waiting for her OK, not done); 16 kept as BFW's (photos,
Excel collages, scatterplots with hundreds of overlapping dots). Textures (pies, segmented bars) are SVG patterns (`patterns.meta`,
loaded by `scripts/pictures.sty`): drawn mark by mark they made 2 MB files. BFW has no bank folder: `bfw/putin.cjs` swaps each drawn
picture's data URL (found by sha1 of the PNG) for the SVG at exam width in `CollegeStatistics_BFW_Bank.json` (1,473 q; 429 questions,
597 pictures; 52 MB, was 17: the SVGs carry three label fonts). Fresh-app check adds 0; nothing but pictures changed.
Backup `Backups/2026-11-29 before BFW pictures/`. Her OK the same day: the typed-math and table pictures became text (241 typed in
`bfw/tx1`–`tx4.py` as Markdown + LaTeX, turned into the app's HTML by `bank-file.cjs`'s own converter via `bfw/conv.cjs`, swapped in by
`bfw/txin.cjs`: 296 spots in 141 questions); 7 probability tables that are answer choices were drawn instead (a table can't sit in a
choice in Word/LaTeX downloads). Qbfw06tb007 choice 4 was a blank picture in BFW: typed as $P(X\ge 5)$, the answer, as in #6 and #8.
The file is 51 MB; 16 pictures stay BFW's PNG. Review: `Picture trial/BFW/BFW typed math.pdf`.

**Real-text format (her storage rule; BFW first, in the bank 2026-11-29).** Each picture is remade as ONE SVG by
`Picture trial/tools/textsvg/`: `batch.sh` (textsvg.py per .tex) → `shrink.py` (a dot is a `<circle>`, single groups merged; word spaces kept)
→ `fix.cjs` (once, on fresh files: each label keeps the side LaTeX lined it up on, so a wider font grows away from its line or box; the frame
grows so no label is cut off in any font) → checks: `compare.cjs` (laid over the approved SVG in Arial, best shift, ≥97% both ways),
`check.cjs` (Century Schoolbook, Georgia, Times no worse than Arial), `words.py` (every multi-word label intact), `xmllint`.
textsvg.py learned: a label = one node, one line, one baseline (rotated labels and multi-line keys had been run together); lone numbers with a
gap stay apart (stem-plot leaves). **Repeats must be the same picture, numbers and letters included**: BFW's look-alike list had tied 33
different pictures (Venns, normal curves, tables) to one drawing; each is now drawn from its own picture (`bfw/b48.py`). BFW: 538 SVGs,
609 pictures in 432 questions, `CollegeStatistics_BFW_Bank.json` 51 → 14 MB; 275 SVGs are larger than BFW's small PNGs (1.2 MB in all).
Square roots are set as text: √ plus the number under a line (`<tspan class="rad">`, overline), so 6√3 holds together in every font; the
stored LaTeX keeps `\sqrt`. Algebra 1 and 2 August 2026 (8 pictures) in this format too (in the banks 2026-11-30). Algebra 1 NG (79), Algebra 2 NG (13), Geometry CC (520) and AP (58) too (in the banks 2026-11-30). Algebra 1 CC (318, in the bank 2026-12-06; tools `Picture trial/tools/alg1cc/`): exam PDFs whose letters are drawn as outlines (spring 2013 samples) get their labels typed by hand (`manual.json` DROPGLYPHS); an I–IV picture becomes one picture per drawn part, each with its own numeral, and a part that is only typed math becomes text in the question. Geometry PreCC (466, in the bank 2026-12-08; tools `Picture trial/tools/gepre/`): plane names set in the exam's Monotype Corsiva are drawn as script names (`\Ln`); lost labels from coded fonts on the 2013–2015 exams are typed from the rendered exam pages (`manual.json`, label centre in page points). Algebra 2 CC (210, in the bank 2026-12-06; tools `Picture trial/tools/alg2cc/`): the 2016–2019 exams use coded fonts (letters read through `cipher.py` + `hand.json`); dot plots with 25 or more dots keep the exam's dot size; dots the exam pasted as an image (0119-35) are found on the page (`imgdots.py`) and drawn as dots; an axis is named x or y only when the exam names it. From eMath Algebra 1 (2026-11-30): a small raised or lowered piece (x², χ², cm², Q₁, gₙ) is stored inside its label as a `<tspan dy=… font-size=…>` right after its letter, never as a separate label (it had sat on top of the letter in wider fonts, even in Arial). `fix.cjs` with no picture names does every picture in the folder; it used to do none, so the label anchors and frame growth were missing from today's August Algebra, Algebra 1 NG, Algebra 2 NG, Geometry CC and AP files until they were redone (corrected pictures in the banks 2026-12-01, with eMath Algebra 1's 253). From Passwater (2026-12-01, her OK): on a small grid (about 10 pt boxes) the O and both −1s can't share one box, so the ±1 axis numbers next to the origin are left off and the O keeps its corner; a point's name at the end of the x-axis sits clear of the axis letter. From Passwater (2026-12-01): bold and italic are read from the font switches themselves (`\bfseries`, `\itshape`, so `\textbf`, `\axname` and `font=\bfseries` all count), and a letter in a bold label stays bold; the old tool lost bold set in a node's font and bold axis letters (fixed in BFW, Algebra 1 NG and eMath Algebra 1 after her OK). From eMath Algebra 2 (2026-12-01): a tall bracket made with `\left( … \right)` is a font shape with no letter code, so as text it shows as an empty box; such brackets are drawn as lines beside the label (two bent strokes, 2.5 pt away), and `textsvg.py` now stops with an error when a label holds such a shape. From AP (2026-11-30): `textsvg.py` joins pieces that touch into one label, but never a lone point name (the origin's O) with a number, and never two lone numbers with a gap, negatives too (it had stored −1O, −2−1 and, in eMath Geometry u05-quiz-a-07, −10−9). The x-axis −1 next to the origin's O keeps about 3 pt on each side in every label font. A label that names a shape (Figure 1) stays inside it with 2 pt white space in every label font; smaller type (the exam's size) before moving it out. Two lessons from Geometry CC (2026-11-30): `shrink.py` turns a shape into a `<circle>` only when every curve point is the same distance from the center (it had turned the ovals of cups, cones and cylinders into circles); a hidden copy of a label (`text opacity=0`, used for the white patch behind it) is written `\phantom{…}` in the LaTeX, or the real-text SVG stores the letter twice. An axis title made of a bold name and a plain unit, e.g. **Sweatshirt Cost** (dollars), is ONE label starting where the exam's starts; two labels run together in a wider font (found in Algebra 1 NG 2026-11-30). Geometry NG in this format (in the banks 2026-11-30): GEO2024-2026's 88 and eMath Geometry's 463 (review in
`Picture trial/GEO2024-2026/` and `Picture trial/eMath Geometry/`, `textsvg/georeview.py`); `Geometry_NG_2024-2026_Bank.json` 4.2 → 3.0 MB,
`Geometry_NG_eMathInstruction_Bank.json` 12 → 4.5 MB.

### Tenth: Geometry Common Core (GEOCCSS 2014–2025; approved and in the banks 2026-11-29)

`Picture trial/Geometry CC/`, tools `Picture trial/tools/geocc/` (the Algebra I NG converter plus): `render.swift` (PDF page → PNG),
`findcrop.swift` (finds each bank picture on its exam page; for 2015–2018 ExamView pictures: several sizes, only the question's own area, a
score blank paper can't win), boxes grown to the whole drawing they touch (`ext2.mjs`, `gboxes.json`; hand boxes in `boxfix.json`),
`fixtext.py` + `pagewords.py` (labels in fonts with hidden letter codes read off the rendered page), `manual.py` (letters read by eye),
`qcheck.py` (letters the question names), `labelqa.py` (numbers read on both pictures), `review.py`. 556 of 569 converted; answer-key
pictures and 6 photo/shaded pictures left as they are. Rules learned from her review (2026-11-29), for every converted bank:
- **White label boxes** in the exam are not drawn: the label gets its own white background. On a grid the backgrounds go under the figure
  and the letters over it, so no box hides a line and no white shape hides a letter. A white edge stays white.
- **Primes**: a prime set in the symbol font right after a letter belongs to that letter; one code in one font is always the same mark
  (′ or ″, by a vote over the exam's own ink).
- **Letters read off a page** that sit mostly on a line are kept only when they are letters the question names (or x, y); a single 0 is θ
  when the question uses θ. Labels take the exam's own size.
- **Labels keep 2 pt of white space from lines** (moved up to 5 pt when they touch one), as in section 2b.
- **Letters drawn as outlines** keep their holes (even-odd fill); only solid round shapes become dots (a 3, C, °, ″ outline is not a dot);
  four curves become a circle or ellipse only when they bend like one (a windmill blade does not).
Her second review (to page 91, 2026-11-29) added:
- **Points are connected, points stay on circles.** The converter copies the exam's own segments between points (it never builds a
  triangle or polygon as a shape). A circle is measured through its four arc ends (the arcs may start anywhere, not only at the sides),
  and a segment end within 2.5 pt of a circle is moved onto it, so chords stay chords and inscribed points sit on the circle. Corners are
  round, so two lines meeting at a sharp angle on a circle don't poke past it.
- **Labels clear of lines and of each other**: widths from real Arial letter widths, 2 pt of white space from every line and from every
  other label; a label that touches moves up to 8 pt, in 15° steps.
- **Marks**: a prime after a number or an angle variable (x, y, z) is a degree sign; a label never ends in a comma; a prime read off the
  page on a point letter is kept only when the question names a primed point.
- **Repeats**: a blank grid is a template: every blank grid with the same range and axes is one drawing at one size, and any pictures that
  come out the same share one file (`shared.json`, copy → the picture it uses). 30 of the bank's blank 20 × 20 grids are one file.
  0618-32 stays 16 × 16: that is what the exam prints (ExamView used its usual 20 × 20).
- **Pasted images**: a figure the exam has only as a pasted image (0617-10) is drawn by hand from measurements of the exam page
  (`hand/*.tex`, copied in after the converter).
- Photos (0117-34, 0618-07) are not redrawn by these rules (to-do).
Her third review (2026-11-29) added:
- **Digits, not symbols**: a math-symbol font prints + − = ° ′ at the codes of 1 2 5 8 9; a font that prints other digits elsewhere is a
  number font, and a code whose ink is as tall as a digit is that digit, unless it is narrow (a prime is under half a letter wide: R′ in 0624-27) (0823-19's angle numbers, 0124-15's 8 and 12, 0624-04's 18).
- **Line names**: a lowercase letter the question calls a line ("line m", "lines ℓ, m, and n") is set in the script line-name style
  (`\Ln`); ℓ keeps its own shape. Two crossing arrowed lines without a grid are axes only when the exam prints x and y at their ends.
- **Labels in pieces join**: 8, 0 and ° set in three fonts are one label; x, −, 10 (and +, =) are one; a number and its unit (2.8 cm)
  are one, in the number's weight; a whole number and 1/2 is a small fraction (24½).
- **Primes follow the question**: a point the question names (A′) keeps the question's mark when the picture doesn't draw both; one
  primed letter in a picture whose question names no primed point is a stray mark.
- **White shapes** that cover part of a figure (the mine shaft over the tunnel's end) are kept; only label-sized boxes, sheets behind a
  grid and backings as big as the picture are dropped. Lines 2.5 pt and thicker keep their thickness. A black shape with dark marks
  inside is the exam's shading (a gradient): drawn light gray so the marks show.
- **Manual labels** can be placed by their center in exam-page points (and on a white box), measured on the exam page.
- **Photos** stay as the bank has them (0124-11, 0624-34, 0125-23 added); 0125-33 is two pictures side by side: her photo kept,
  the top view drawn by hand.

## 4. Patterns by type

Inside `plane`, coordinates are graph boxes; elsewhere they are points (1 pt = 1/72 in).

**Function and context graphs** (419). Takes: grid limits, box size, function or points, arrow ends, axis labels.
```latex
\setlength\cell{13.9bp}\begin{plane}{-5}{5}{-5}{5}\planeaxes\draw[both]plot[domain=-2.84:2.84](\x,{3-\x*\x});\end{plane}
\begin{plane}{0}{6}{0}{6}\planeaxesQ[t][d(t)]...\end{plane}   % first quadrant
```
`both` / `one` = arrows at two ends / one. `\opendot`, `\datum` for endpoints. Check: intercepts and turning points land on the same boxes.

**Blank grids and axes** (198). Takes: limits, box, axis letters. `\begin{plane}{-10}{10}{-10}{10}\planeaxes\end{plane}`.
Check: number of boxes each way. Many look alike, so a few files may serve them all (not counted yet).

**Figures on a coordinate plane** (186), **transformations without a grid** (32). Takes: vertices, labels, preimage/image, line or center.
`\draw[curve](2,2)--(3,5)--(7,3)--cycle;` letters with a white background. Check: coordinates against the question.

**Triangles** (322), **quadrilaterals and polygons** (146), **lines, rays, angles** (67), **dimension diagrams** (40).
Takes: points, label directions, marks, lengths.
```latex
\coordinate(A)at(0,0);\coordinate(B)at(100,0);\coordinate(C)at(100,60);\draw(A)--(B)--(C)--cycle;
\rightangle{A}{B}{C} \ticks{A}{C}[2] \parallelmark{A}{B} \anglearc{B}{A}{C}{16}[2] \dimline{0,-20}{100,-20}{10 cm}
\lbl{A}{200}{A}                      % letter A, in the 200° direction; a letter placed by hand: \V{A}
\draw[axis](0,0)--(80,20);           % line with two arrows; [ray1] = ray
```
Check: marks and their count; "not to scale" figures keep the original's shape, not the true measures.

**Circles** (151), **unit circle** (14). `\draw(O)circle[radius=48]; \point{O}`; sector: `\fill[fillA](Q)--(5:48)arc[...]--cycle`.
Check: chords end on the circle, tangents touch once.

**Constructions** (116). Givens: exactly the segments, rays, points given, and the empty space students need (keep the
picture's size). Answers: `\compass{center}{radius}{from}{to}` arcs. Check: arcs cross where the construction needs them.

**3D solids** (70). Outline 1 pt, hidden edges `hidden`, ellipses with the original's height, faces `fillA`–`fillC`, `\dimline`.
Check: which edges are hidden; dimension letters.

**Inequality graphs** (44). `\hatch{(corners)--cycle}{angle}[spacing]` under `\draw[both]` (solid) or `\draw[boundary]` (dashed).
Check: side shaded, solid or dashed.

**Number lines** (12). Axis with ticks, `\opendot` or `\datum`, heavy arrow; fractions `\pfrac[1]{1}{2}`. Check: open or closed, direction.

**Dot plots** (178), **histograms** (82), **bar graphs** (37), **box plots** (52), **scatter and residual plots** (141),
**stem-and-leaf** (33), **pie charts** (9). Takes: the data list, scale, title.
```latex
\foreach\x/\n in{0/1,1/4,2/6}{\foreach\k in{1,...,\n}{\datum{\x,7.4*\k}}}   % dots
\boxplot{height}{min}{Q1}{median}{Q3}{max}                                 % outliers: \datum
```
Histogram bars `fillB`; grouped bars `fillA` and `fillC`; axis titles bold. Axis starting past 0: zigzag, as in the original.
Check: counts and totals, not just looks.

**Normal and density curves** (80). `\normalshade{mean}{sd}{height}{from}{to}` then `\normalcurve{mean}{sd}{height}`. Check: shaded side and limits.

**Venn** (22), **tree** (3), **mapping** (8), **flow charts** (6), **tile patterns** (8), **slope fields** (4), **polar** (7). Plain TikZ with the
section 2 lines. Drawn in the trial: Venn, tree, mapping. Not tried yet: flow chart, tile pattern, slope field, polar, several things in one picture (22: draw each
part, type the tables).

## 5. Not to be redrawn

- **Photos** (13; water tower, Leaning Tower, climbing wall…): stay pictures. Labels and the math on top could be drawn over them.
- **Drawn scenes** (39; trees, people, kite, fan): the triangle and measures can be drawn; the tree or person can't be drawn by rule.
- **Typed math** (223, nearly all BFW answers) and **tables** (116): become typed math and real tables in the question, not SVG (decided 2026-11-25).
- **Handwritten answers:** many of the 121 graph, 40 coordinate and 33 construction answers are scans with someone's handwriting. The figure
  can be redrawn; the written work has to be retyped. Decided 2026-11-25: keep the scans for now; answers come after the question pictures.
- **Calculator screens** (22, all answers) are redrawn as SVG (decided 2026-11-25), in the gray style, even though they are answers.

## 6. What must change in the app before SVGs replace pictures

Tried 2026-11-25 with a trial SVG on a scratch copy of the app and a scratch server (nothing in the app was changed): rows 1–5. The other rows
come from reading the code.

| Step | Today | Needed |
|---|---|---|
| Question text (`sanitize`) | an SVG as an `<img>` picture **is kept**; a bare `<svg>` is dropped | nothing; keep dropping bare `<svg>` (scripts in an `<img>` never run) |
| Bank file save and open, print, print preview | **works**, sharp | nothing |
| Word and LaTeX downloads | **done 2026-11-25:** drawn at 300 dpi at the printed size, in the label font picked | later: real SVG in Word, or the TikZ code in LaTeX |
| Server picture storage | **done 2026-11-25:** `.svg` stored and served as `image/svg+xml` with `default-src 'none'; sandbox` | nothing |
| Sync (`hostImages`, `src/sync.js`) | **done 2026-11-25:** SVGs move to picture storage like PNGs; `lite()` knows them | answers' pictures still stay inside the question (all picture types) |
| Label font | **done 2026-11-25:** **Picture labels** on Page style (`settings.picFont`, per course like the test font, synced). `picFont()` adds `#schoolbook`/`#times` in `testHtml`, `keyHtml` and bank cards; stored questions keep the plain address | nothing |
| Question height | **done 2026-11-25:** `svgSize` reads the SVG's width and height (pt), so it prints at exam size | nothing |
| `scripts/bank-file.cjs` | **done 2026-11-25:** writes `svg+xml` | nothing |
| `scripts/bank-folder.cjs` | **done 2026-11-25:** a drawn picture saved as `images/<name>.svg` in the bank folder is kept on every run, at exam size (tried on a copy of GEO2024-2026: 88 kept, nothing else changed) | to replace a bank's pictures: copy its SVGs into `images/`, re-run, rebuild the bank file |
| Picture… button, Word import | **done 2026-11-25** for the Picture… button (keeps the SVG); Word import still flattens one (Word files hold a PNG copy anyway) | nothing for now |
| Saved tests | hold frozen copies, with the old pictures | nothing, but the "questions changed" notice won't notice a new picture |
| Replacing in her banks | **tried 2026-11-25** on copies (`Picture trial/Replace/`): the drawings go in `images/`, tables as `images/<name>.md`, `bank-folder.cjs` and `bank-file.cjs` rebuild, opening the new bank file over the old updates 88 + 46 questions and adds none | **done 2026-11-25** for GEO2024-2026, AI2023-2025, AI2026-2027 (+ `Algebra1NG2023-2027` and their Archive files); backup in `Backups/2026-11-25 before drawn pictures/` |

## 7. Decisions for Leigh

All decided 2026-11-25:

1. Label font is each user's setting (Arial, Century Schoolbook, Times); **Arial** shows until someone picks.
2. Every picture at exam size.
3. **BFW keeps its colors**; everything else is black and gray.
4. **Typed math and tables** (339) become real text and tables, not SVG.
5. **Handwritten answers:** keep the scans for now; question pictures first.
6. **Photos and scenes** stay pictures; the **22 calculator screens** are redrawn.
7. **Older ExamView banks** (about 3,297 pictures): later, after the current banks.
8. GEO2024-2026: the 88 pictures are approved (none replaced in the bank yet).
