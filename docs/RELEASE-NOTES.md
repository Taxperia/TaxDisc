# TaxDisc 1.2.2

## Fixed

- Temporary Files no longer marks an entire scan as a candidate because a parent of the scanned folder is named, for example, `Temp` or `build`. Folder-name rules now apply only below the scanned folder.
- The Large Files count is fully translated in English.
- Labels in the details panel no longer break across lines next to long paths.

Scan again to refresh temporary-file results saved by an earlier version.

---

# TaxDisc 1.2.1

A security and maintenance update. Updating from 1.2.0 is recommended.

## Security

- **Open File** now asks for confirmation before opening programs, scripts, shortcuts, and any other type that is not a known document, media, or archive format. Cancel is the default.
- Paths that name an NTFS alternate data stream are rejected.
- The interface can load only the packaged application files. Network-share URLs are now blocked in addition to HTTP and WebSocket requests.
- Packaged builds can no longer be started as a general-purpose Node.js runtime, and they refuse to start if `app.asar` has been modified.
- Electron is updated to 45.8.2, and build dependencies with known advisories are updated.

## Fixed

- Folder scans in the browser preview failed because of a leftover internal name. The desktop application was not affected.

## Behavior and limits

TaxDisc does not delete files. Builds are unsigned unless explicitly stated otherwise, so Windows SmartScreen may show a warning. Checksums and build manifests do not replace publisher signatures.

---

# TaxDisc 1.2.0

TaxDisc brings the former local Radix project to a public Windows release with English and Turkish UI support.

## Added

- Persistent English/Turkish language selection, localized dates and numbers, and localized native scan dialogs.
- Trusted-main-frame IPC authorization, an explicit page allowlist, consistent strict script CSP, and renderer network/permission denial.
- Bounded, structurally validated saved data and unique scan identities for review-list binding.
- Read-only pull-request validation, pinned CI actions, and trusted-branch Windows release automation.
- English README, contribution guide, code of conduct, MIT license notices, and security policy.

## Fixed

- Rapid bar-chart redraw callbacks could access or overwrite a newer render.
- Clearing saved data could race a new scan or review write. Partial cleanup could leave cached and persisted state inconsistent.
- Browser preview scans omitted indexes used by large-file, duplicate, and temporary-file pages and did not flag depth truncation correctly.
- Stale entry type information could cause a replaced filesystem link to be followed. Traversal now rechecks current type and canonical containment; filesystem races remain best-effort.
- A new unpacked build could incorrectly pass release verification with old same-version EXEs. Distribution hashes are now bound to their build's ASAR, and packaged smoke tests check the actual runtime archive.
- Long lists and small-window navigation remain accessible. File names matching UI terms are preserved during language changes.

## Behavior and limits

TaxDisc does not delete files. Duplicates are candidates based on name and size, and temporary-file labels are review hints. Logical file size may differ from allocated or recoverable space. Only the latest scan is retained.

Builds are unsigned unless explicitly stated otherwise. Checksums and build manifests do not replace publisher signatures. Clean-system installer/upgrade/uninstall validation and adversarial filesystem testing are separate checks; see SECURITY.md for review limits.
