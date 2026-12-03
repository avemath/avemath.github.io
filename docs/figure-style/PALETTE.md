# Figure palette

The categorical colors in `avemath.mplstyle` (light) and `avemath-dark.mplstyle` (dark), in the order matplotlib uses them. Checked Dec 3, 2026 with `check_palette.py`: contrast is WCAG against the figure background; "closest pair" is the smallest distance between any two colors in CAM02-UCS (about 10 or more reads as clearly different) under normal vision and simulated dichromacy (Machado 2009, full severity). `palette-cvd.png` shows the same simulation.

| Order | Light, on #F8FAF6 | Contrast | Dark, on #1A2A24 | Contrast |
|---|---|---|---|---|
| 1 | #2E7D5B (site green) | 4.76:1 | #7FD6A8 (dark theme green) | 8.63:1 |
| 2 | #22336E (navy) | 11.32:1 | #D8E2FF (pale blue) | 11.60:1 |
| 3 | #C9641A (orange) | 3.76:1 | #E88E45 (orange) | 5.99:1 |
| 4 | #A95BBE (orchid) | 4.06:1 | #A86BD6 (orchid) | 4.10:1 |

| Vision | Light: closest pair | Dark: closest pair |
|---|---|---|
| Normal | navy and orchid, 39.0 | green and pale blue, 29.3 |
| Protanopia | green and orange, 15.8 | green and orange, 22.0 |
| Deuteranopia | green and orange, 23.7 | green and orange, 19.1 |
| Tritanopia | orange and orchid, 18.4 | green and pale blue, 17.8 |

The colors step in lightness (navy darkest, orange and orchid in the middle, green between) so they stay apart even when hue is lost. Every color clears the 3:1 that lines and markers need. For a fifth series, add a line style or marker instead of a fifth color.

To check a new palette: `python check_palette.py '{"name":"try","bg":"#F8FAF6","pal":["#2E7D5B","#22336E"]}'` (needs numpy and colorspacious).
