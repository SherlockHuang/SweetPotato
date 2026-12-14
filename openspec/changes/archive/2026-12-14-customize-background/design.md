## Context

The main window uses a bundled fern image. Sessions are stored in local storage.

## Goals / Non-Goals

Support PNG, JPEG and WebP files. Keep the mini window solid and do not upload files.

## Decisions

Use a browser file picker and decode the selected file before enabling Apply. Save a copy of the bytes and dimming setting to IndexedDB in one transaction. Use blob URLs for local rendering. Keep the original image when storage or decoding fails.

## Risks / Trade-offs

Large images use memory. Limit file size and show a clear error for unreadable images. Revoke replaced URLs. Preserve the current setting on cancel.
