# Figma screen exports

The case study ships with coded mockups of each screen (labelled "Sample data") so it
works on its own. To show your real Figma designs instead:

1. In Figma, select the frame and export it as PNG at 2x.
2. Save it in this folder with the name below.
3. In `../../index.html`, set `data-img` on the matching `.frame-body`, for example
   `data-img="assets/screens/01-star-rating-dashboard.png"`.

| Slide | data-screen / file name |
|---|---|
| 08 Star Rating Dashboard | `01-star-rating-dashboard.png` |
| 09 Measures and Domains | `02-measures-domains.png` |
| 10 Competitor Benchmarking | `03-competitor-benchmarking.png` |
| 11 Measure-level Performance | `04-measure-drilldown.png` |
| 12 Member Satisfaction | `05-member-satisfaction.png` |
| 13 AI Assistant | `06-ai-assistant.png` |

The numbered pins are positioned in percent of the screen (`style="left:..%;top:..%"`).
After swapping in a real export, nudge those values so each pin sits on the element its
note describes. If the AI Assistant slide gets a static image, the scripted chat demo is
replaced by that image.
