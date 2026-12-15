export const PHISHING_PRIMARY_URL = "https://assets.bitwarden.com/security/v1/link-blocklist.txt";
export const PHISHING_MANIFEST_URL = "https://assets.bitwarden.com/security/v1/manifest.json";
export const PHISHING_PATCH_BASE_URL = "https://assets.bitwarden.com/security/v1/";
export const PHISHING_CHECKSUM_URL =
  "https://raw.githubusercontent.com/Phishing-Database/checksums/refs/heads/master/phishing-links-ACTIVE.txt.md5";

/**
 * Whether the phishing blocklist should be fetched and kept up to date from the
 * remote sources above. When false, the extension never contacts the phishing
 * blocklist endpoints and local detection runs against the already-downloaded
 * blocklist only (or nothing at all on first install).
 */
export const PHISHING_AUTO_UPDATE = false;
