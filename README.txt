HAFIY & AINA — PHOTOBOOTH DRAFT

NEW STANDALONE PROJECT: do not replace your existing wedding-camera website.

FILES
index.html — photobooth interface
style.css — iPad layout and print layout
script.js — camera, countdown, strip composition, saving and printing

GET STARTED WITH VS CODE AND GITHUB PAGES
1. Extract this ZIP into a NEW folder named photobooth-2x6.
2. Open that folder in VS Code.
3. Create a NEW GitHub repository, for example wedding-photobooth.
4. Upload index.html, style.css and script.js into its root.
5. In repository Settings > Pages choose Deploy from a branch, main, / (root), then Save.
6. Open the HTTPS Pages URL on iPad in Safari. Allow camera access.
7. Open camera > Start > three photos with a 3-second countdown each > Preview.
8. Retake replaces the whole set. Save opens a file share sheet where supported; choose Save Image. If needed press and hold the finished strip.

LOCAL LAPTOP PREVIEW
Serve this folder using VS Code Live Server or python3 -m http.server 8000, then open http://localhost:8000 on that laptop. Opening the laptop's HTTP LAN IP on iPad does not provide a secure camera context: use the HTTPS Pages deployment for iPad.

DESIGN
Fixed frame: supplied photostrip-frame.png. Original PNG is unchanged. Sample scenery is removed only inside the three windows at runtime; burgundy decoration is retained. Upload this PNG along with all three website files.
Output is 600 x 1800 pixels, a 1:3 ratio for 2 x 6 inches at 300 pixels/inch.
Three landscape windows matching the supplied design. Live preview matches their crop. Front camera preview and captures are mirrored consistently.
Frame is drawn in makeStrip() in script.js. No external fonts or JavaScript libraries. The frame PNG is a required local asset.

PRINTING
One strip: CSS print page is 2 x 6 inches.
Two strips: CSS print page is 4 x 6 inches with identical copies side by side.
Print opens the device print dialog; the website cannot silently select a printer or guarantee physical scale.
Check paper size, preview, margins/scaling and orientation in the actual printer dialog. Browser/printer support may override CSS page size. Test with a ruler before the event.
HP Smart Tank 580 has a documented minimum paper width greater than 2 inches: the single-strip option is a layout draft, not a claim that loose 2 x 6 paper is supported. Use compatible 4 x 6 inkjet glossy paper with the two-strip layout and cut after printing, or a suitable strip printer.

QR DOWNLOAD — NOT CONNECTED
No photos are uploaded in this draft. QR button is deliberately disabled.
Cross-device QR downloads require an upload endpoint which confirms a successful upload and returns a public or signed download URL; a QR encoder must then encode that actual URL. A local blob/data URL cannot be downloaded by another phone. Do not point a QR at the photobooth homepage and label it as a photo download.
An upload adapter and QR generation can be added after hosting/storage is chosen.

CHECK BEFORE THE EVENT
Test camera permission, front/back switching, all three countdowns, retake, Save Image, and printer paper/scaling on the actual iPad and HP printer. Physical camera and printer integration has not been tested here.

UPDATE: Upload index.html, style.css, script.js AND photostrip-frame.png to the photobooth repository. Do not upload into the older wedding-camera repository. QR remains unconnected in this draft.

RED & WHITE THEME: Website burgundy #78151C with white text/buttons. Hafiy & Aina uses Great Vibes from Google Fonts, with system cursive fallbacks if unavailable. The supplied photostrip image is unchanged. Upload all four website files.
