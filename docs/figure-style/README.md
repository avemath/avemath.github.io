# Figure style

1. Install Hanken Grotesk (the site's font) so matplotlib can find it; without it, figures fall back to DejaVu Sans.
2. At the top of a plot script, `plt.style.use("path/to/avemath.mplstyle")`, or `avemath-dark.mplstyle` for the copy the site shows in dark mode.
3. Save with `fig.savefig("name.png")`: the style already sets 200 dpi (2x), the tight crop and the sheet background.
