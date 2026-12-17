# Screens

These WebP files are 2x renders of frames on the "Final Deisgn" page of the
Medicare Analytics Figma file, exported from the .fig file.

| File | Figma frame | Slide |
|---|---|---|
| `00-hip-one-modules.webp` | User_LandingPage | 08 Where it lives |
| `00-login.webp` | Login | not used yet |
| `01-overall-star-rating.webp` | User_LandingPage-cloned | 09 Overall Star Rating |
| `02-statewise-contracts.webp` | User_Statewise_Details | 10 State-wise Contracts |
| `03-enrollment.webp` | User_Enrollment | 11 Enrollment |
| `04-contract-details.webp` | User_Contract_details | 12 Contract Details |
| `05-measure-details-score.webp` | User_Measure_detailsTab1 | 13 Measure Details, tab 1 |
| `05-measure-details-stars.webp` | User_Measure_detailsTab2 | 13 Measure Details, tab 2 |
| `05-measure-details-cutpoints.webp` | User_Measure_detailsTab3 | 13 Measure Details, tab 3 |
| `06-display-measures-hedis.webp` | User_DisplayMeasures_HEDIS | 14 Display Measures, HEDIS |
| `06-display-measures-hpms.webp` | User_DisplayMeasures_HPMS | 14 Display Measures, HPMS |

To replace a screen, export the frame from Figma as PNG or WebP at 2x, keep the same
file name, and update the `width`/`height` on its `<img>` in `../../index.html` if the
frame size changed. Pins are placed in percent of the image (`style="left:..%;top:..%"`),
so nudge them if the layout moved.

## Copy fixes applied in these renders

The renders correct copy that is still wrong in the Figma source: "Disenrollmeent",
"Competetive" (breadcrumb now "Display Measures"), "prefered", "Medical BIll Review",
"ofthe" / "ofWisconsin" / ".Inc", and "Hip Operations" (now "HIP One Operations").
The chatbot button was added to Enrollment and Display Measures, and a trailing
breadcrumb caret was removed. Apply the same edits in Figma to keep the file in sync.
