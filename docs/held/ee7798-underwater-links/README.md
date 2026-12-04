# EE 7798 underwater-links clip (held Dec 3)

Held off the EE 7798 case study until the clip is re-exported with the link range at about 5.5 km
(this export marks it at about 5 km; the page and figures say about 5.5 km).

To add it back:

1. Put the new export's three files in `public/media/` with these names (MP4, WebM, poster).
2. Paste `figure.html` into `src/content/projects/ee7798-small-world-acoustic.md`, after the routing-cost
   figure and before the line "Under the other reading of the paper's model".
3. Check the caption's numbers (9.2 against 16.4 at 0.5 km, about even by 4.5 km) and the text
   description against the new export, then run `npm run verify`.

Source: showcase/media/ee7798-underwater-links.mp4, re-encoded with a WebM copy. The words are burned in;
the text description in `figure.html` covers the .vtt. Chart labels (16.4 and 9.2 at 0.5 km, 21.0 and
15.5 at 3.5 km, 27.4 and 28.3 at 8 km) match results/stage4_gap_sweep_FIGURE_MODEL.csv.
