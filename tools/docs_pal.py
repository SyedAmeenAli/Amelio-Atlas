import re
def rd(p):return open(p,encoding='utf8').read()
def wr(p,s):open(p,'w',encoding='utf8').write(s)
p='docs/PHASE_LOG.md';s=rd(p)
s=re.sub(r"^(\| 6 \|.*?)image palette extraction, ?",r"\1",s,flags=re.M)
s=s.replace("print colour workflow, ","",1) if "| 6 |" in s else s
sec="""
### Palette from an image, with print check (20 Dec 2026)
Colour lab has a new card, "Palette from an image" (`src/lib/extract.ts`, `src/components/ImagePalette.tsx`). Choose an image (read in the browser only, never uploaded) or a bundled sample. The picture is shrunk to 96 px, pixels are grouped into 5-bit colour bins, and a seeded weighted k-means runs in OKLab (k-means++ start, 14 passes), so the same image always gives the same result. Clusters closer than a small perceptual distance are merged, clusters under 1.5 % are dropped, and each swatch is the real pixel colour nearest its cluster centre. Options: 3 to 10 colours, ignore white, ignore black. Swatches are tagged Dominant, Vibrant, Muted, Light or Dark (each at most once, with lightness and chroma thresholds), with share of sampled pixels and contrast against white and black.
Actions: use a swatch as the base colour, send it to the Eyedropper list, copy hex, copy CSS variables, or fill all ten Colour lab roles from the image (background and text from the light and dark swatches, accent from the most vivid, then nudged to meet 7:1 text and 4.5:1 accent contrast; success, warning and danger stay standard). Undo restores the previous palette.
Print check: each swatch shows a naive CMYK figure and a rule-of-thumb flag. Colours whose OKLCH chroma exceeds a hue-dependent ceiling for coated CMYK are marked "likely to print duller" or "near the edge: proof it", with a print-safer hex (chroma pulled back, hue and lightness kept) you can copy.
Tested: a 200 x 200 synthetic image of 50 % #2244CC, 30 % #DC1E1E, 15 % #F0C814 and 5 % white returned exactly #2244CC, #DC1E1E and #F0C814 with shares 52 / 32 / 15 % (white ignored, so shares are of the remaining pixels); a first run showed a 1 % blended-edge ghost swatch and wrong Dark/Light tags, both fixed; the bundled photo gave six greys and warm greys, and the slider reduced it to 3 swatches; "Fill the ten roles" changed the roles and the contrast panel reported all targets met; print check flagged the vivid blue and red and left the pale cream as fine.
Not done: the print check is not an ICC conversion and does not know your paper or press (the ceilings are rules of thumb, the CMYK numbers a naive conversion); no Pantone or spot-colour matching; no soft-proof preview; extraction works on a 96 px copy so tiny details and thin lines can be missed; images with transparency ignore transparent pixels; not tested on very large (50 MP+) files, CMYK JPEGs or HEIC; roles from nearly grey images give a grey accent by design; no mesh gradients.
"""
wr(p,s+sec)
p='TEST_REPORT.md';wr(p,rd(p)+"\n## Palette from an image (20 Dec 2026)"+sec.split('(20 Dec 2026)',1)[1])
p='KNOWN_LIMITATIONS.md';wr(p,rd(p).rstrip()+"\n- Palette from an image: clusters a 96 px copy (small details can be missed). The print check is a rule of thumb plus a naive CMYK conversion, not an ICC proof; no spot colours or soft proof. Untested on huge files, CMYK JPEGs and HEIC.\n")
p='src/pages/Status.tsx';s=rd(p);a="  ['Vector PDF export (Poster, Logo lab)'"
assert s.count(a)==1
s=s.replace(a,"  ['Palette from an image + print check (Colour lab)','Prototype','Exact on a synthetic test image; print check is a rule of thumb, not an ICC proof'],\n"+a)
wr(p,s)
open('AMELIO_FEATURE_STATUS.md','a',encoding='utf8').write("| Palette from an image + print check | Prototype | OKLab k-means; print flags are rules of thumb |\n")
