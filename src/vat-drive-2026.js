// Files in the owner's 2026 VAT Drive folders [file id, title, folder path], read 23 Dec 2026 so the app matches
// receipts even when Drive can't be reached. Personal / financial file names: kept in private/vat-drive-2026.json
// (gitignored, never in the repo) and built in by scripts/build.mjs (__VAT_DRIVE__). A live Check the Drive folder adds later files.
// eslint-disable-next-line no-undef
export const VAT_DRIVE_2026 = typeof __VAT_DRIVE__ !== 'undefined' && __VAT_DRIVE__ ? __VAT_DRIVE__ : {};
