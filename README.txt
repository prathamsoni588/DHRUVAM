DHRUM-AI ASSISTANCE – ANDROID-FIRST STARTER
Version 1.0 – Offline foundation

WHAT THIS FIRST VERSION DOES
- Create and switch between semesters.
- Edit semester names and dates.
- Change college start/end time and working days.
- Add and remove subjects per semester.
- Create a weekly timetable.
- Add daily tasks and mark them complete.
- Mark timetable lectures Present or Absent.
- Calculate overall and subject-wise attendance from records.
- Export and restore a JSON backup.
- PWA files are included for installation on Android.

IMPORTANT LIMITATIONS
1. This is an Android-installable web app foundation (PWA), not a signed APK yet.
2. For Chrome installation and offline caching, the app must be hosted on HTTPS (or run from localhost). Opening index.html directly may work for basic testing, but PWA installation/offline caching will not work reliably from file://.
3. The first version does not automatically read the GTU website. GTU calendar sync requires a separate backend/service and verification of official notices. Do not rely on this app as the official college attendance record.
4. AI chat is not connected yet. An AI API/backend will be added in a later stage.
5. Data is stored in this browser on this device. Export a backup regularly. Clearing browser data can erase local records.

HOW TO TEST ON YOUR COMPUTER
- Extract the ZIP.
- Open index.html in Chrome.
- Basic tasks, semester, subjects, timetable and attendance functions can be tested.
- For PWA features, host the folder on an HTTPS website. A later guide will walk through hosting and Android installation.

ANDROID INSTALLATION (AFTER HTTPS HOSTING)
- Open the hosted app URL in Chrome on Android.
- Open Chrome menu (three dots).
- Choose Install app or Add to Home screen.
- Confirm installation.
- Launch DHRUM from the phone home screen.

SUGGESTED NEXT DEVELOPMENT STAGES
Stage 2: Improve attendance entry, edit/delete attendance, timetable conflict checks, holiday calendar and CSV reports.
Stage 3: GTU official calendar import with source URL, publication date, semester mapping and user approval.
Stage 4: AI assistant connected to a secure backend.
Stage 5: Package as a signed Android APK/AAB if required.

PROJECT FILES
index.html        Main app screen
style.css         Mobile-first design
app.js            App logic and local data storage
manifest.json     Installable web app metadata
service-worker.js Offline cache
icon.svg          App icon
README.txt        Setup and limitations
