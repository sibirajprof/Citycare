# CityCare AI 3.1 | Local photo review fix

Extract the ZIP before starting. Install Node.js 20 or later. On Windows double-click Start-CityCare.cmd, or use the VS Code terminal in this folder and run

    node server.mjs

Open http://localhost:8000 in Chrome or Edge. Keep the terminal open. Stop with Ctrl+C. Do not open index.html directly. If you previously used http://127.0.0.1:8000 keep using that address in the same browser to see existing records. Each origin has separate browser storage.

Select a role and use Fill details. Citizen ID citizen PIN 1111, officer ID officer PIN 2222, field worker ID worker PIN 3333. All are demo logins. No actual municipality receives data. Use non-sensitive test photos.

## Photo screening
Choose Report an issue, describe the problem, add the location, choose your own photo and confirm the source. Wait for screening and choose Review complaint, then Submit for photo review. The officer must accept the photo before assigning work. Use the worker account to submit a different photo after the repair. The officer can return the task for more work or verify and notify the citizen.

This version uses the same pretrained model on three views of a photo. It does not treat its scores as proof of authenticity. Uncertainty, metadata clues, possible synthetic images, missing metadata, small images and failed model loads go to manual review. The model was not retrained. A file must be readable, up to 25 MB, at most 65 megapixels, and JPEG, PNG, WebP or browser-supported AVIF. Export HEIC as JPEG. Exact duplicates on open or completed reports remain blocked. Rejected reports can be submitted again with the same photo for reconsideration.

Live web matching is disabled by default. To test it, use a private GOOGLE_VISION_API_KEY environment variable with Vision API enabled before starting the server. The optional online check sends a resized copy to Google only with confirmation and may incur charges. Full matches are blocked and partial matches need review. Publication alone does not identify who owns a photo. Model and license details are in detector/NOTICE.txt.
