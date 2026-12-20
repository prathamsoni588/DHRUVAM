# DHRUVAM V4.2

## V4.2 update — automatic weekly timetable setup
- Upload a timetable image and run in-browser OCR with Tesseract.js.
- Automatically extracts lecture rows when a line contains a weekday, a start/end time range, and a subject name.
- Shows a generated weekly timetable preview with selectable rows before saving.
- Reuses existing subjects or creates missing subjects automatically; adds lecture slots without manual lecture-by-lecture entry.
- The saved weekly pattern is used on matching weekdays throughout the active semester. Set semester start/end dates in Settings.

## Important recognition limitation
This is browser-based OCR plus structured text parsing, not a cloud AI vision model. It can automatically build schedules from clearly readable timetable rows, but complex grid layouts where days, times and subjects are in separate cells may not parse reliably. Always review the preview before saving. Internet is needed to load Tesseract.js the first time.

Existing V4 features (attendance editing and funny reminders) are retained. Data remains local on each device using the existing storage key.
