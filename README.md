# DHRUVAM V4.3 — Free Smart Timetable

## V4.3 improvements
- Reworked timetable scanning to use OCR word positions (bounding boxes), not only text lines. The parser looks for weekday headings and time labels, then associates subject text with grid cells.
- Shows the uploaded timetable as a large, scrollable image preview instead of a tiny text-only window.
- Shows a wide weekly timetable grid preview and a selectable list of detected lecture slots before saving.
- Supports semester start/end dates during timetable import and stores a weekly pattern that repeats on matching weekdays.
- Uses the free Tesseract.js browser OCR library loaded from jsDelivr. No paid AI API, account, API key or backend is required.

## Honest limitations
This is free browser OCR plus geometry-based grid parsing, not a general-purpose vision-language AI. Different timetable formats, merged cells, multi-batch layouts and subject labels spread across cells can still require corrections. Recognition depends on image quality and OCR confidence. Always review the full image and detected timetable before saving. The first scan needs internet to load Tesseract.js; the OCR processing itself runs in the browser.

Existing local app data and the storage key are preserved. The service-worker cache version is updated to V4.3.


## V4.4 timetable upload fix
- Separate camera capture and existing-file selection controls.
- The file picker uses an image accept filter without the camera capture hint, so Android can open its file/gallery chooser.
- Supported input: JPG, JPEG, PNG and WEBP images. PDF conversion is not included in this build.


## DHRUVAM V4.5
- Added two explicit timetable upload actions: Take Photo and Choose from Files.
- The file picker is a separate input without the camera capture hint, so Android can open its document/gallery chooser.
- Supported upload formats: JPG, JPEG, PNG and WEBP.
- This update improves the upload interface; timetable recognition remains free browser OCR and may require correction for complex merged-cell/batch layouts. It is not a universal vision AI model.
