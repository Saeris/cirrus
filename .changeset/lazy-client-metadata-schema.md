---
"@getcirrus/oauth-provider": patch
---

Load the OAuth client metadata schema from `@atproto/oauth-types` when client metadata is fetched, instead of when the Worker starts. A bundler can then put it and the schemas it is built from in a separate module, which a Worker evaluates only on a client metadata cache miss.
