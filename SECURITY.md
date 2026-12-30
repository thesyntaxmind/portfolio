# Security

- No secrets in this repo. CI is OIDC-first: least-privilege `permissions:`, no long-lived secrets, PATs, or signing keys.
- Releases (when cut) should use keyless Sigstore cosign signing + SLSA build provenance attestation via GitHub OIDC (`id-token: write`, `attestations: write`), verified with `cosign verify-blob` / `gh attestation verify`.
- Report issues privately to the owner via GitHub.
