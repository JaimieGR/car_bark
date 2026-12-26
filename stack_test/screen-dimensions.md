# 7-inch screen dimensions

Assuming a 16:9 landscape screen for the dashboard mockup:

| Active display | Inches | Millimeters |
| --- | ---: | ---: |
| Width | 6.10 | 155.0 |
| Height | 3.43 | 87.2 |
| Diagonal | 7.00 | 177.8 |

These measurements cover the visible screen. Use the chosen panel’s mechanical drawing for bezel and dashboard cutout dimensions.

## Button size reference

The **Press** button in the center console preview felt comfortable to tap. Use its touch area as a reference for future controls. It measured **133 × 55 CSS pixels** in Firefox, or about **21.4 × 8.8 mm** on the Lemur Pro’s built-in display at 100% scaling.

To reproduce the feel, use `0.85rem` top and bottom padding, `2.5rem` left and right padding, and a `1.25rem` system font at weight `600`. The button width varies with the label.

## Desktop preview

Run `./stack_test/index_tester.sh` on the Lemur Pro and place the window on its built-in display. The launcher selects `config/systems/lemp11.json` using the machine's DMI product version. Its internal panel reports 309 × 173 mm at 1920 × 1080. At 100% scaling the requested Firefox window is about 963 × 544 logical pixels.

For another display, copy the JSON profile, enter its active width and height in millimeters, its current resolution, and its desktop scale (for example, 1.25 for 125%). Select it with `--system PROFILE` using the filename without `.json`. Machines without a matching profile use the original 96-PPI estimate.

Check the visible dashboard with a ruler at normal browser zoom. It should be about 155 mm wide. Firefox window decorations and desktop sizing constraints can affect the final visible area.
