---
"@getcirrus/pds": patch
---

Load the passkey library on the first passkey request instead of when the Worker starts. `vite build` now emits it as a separate module of about 530 KB that the Worker evaluates only when a passkey is registered or used, so a Worker that serves no passkey request evaluates 19% less code at startup. No change is needed to a project's configuration.
