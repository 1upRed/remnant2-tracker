// Small helpers for the desktop app, kept free of Electron so they can be tested with plain Node.
const REPO = "1upRed/remnant2-tracker";

// "1.10.0" is newer than "1.9.2"; anything that isn't a plain version number is never newer
function isNewer(a, b) {
  const parse = (v) => /^v?(\d+)\.(\d+)\.(\d+)$/.exec(String(v));
  const x = parse(a), y = parse(b);
  if (!x || !y) return false;
  for (let i = 1; i <= 3; i++) if (+x[i] !== +y[i]) return +x[i] > +y[i];
  return false;
}

// GitHub's "latest release" answer -> what the update card needs, or null if there's nothing newer
function updateFrom(release, current) {
  if (!release || release.draft || release.prerelease || !isNewer(release.tag_name, current)) return null;
  const home = `https://github.com/${REPO}/releases/`;
  const exe = (release.assets || []).find((a) => a.name === "RunCompass-Setup.exe");
  const url = exe ? exe.browser_download_url : release.html_url;
  // only ever send people to this project's own releases page
  if (typeof url !== "string" || !url.startsWith(home)) return null;
  return { version: release.tag_name.replace(/^v/, ""), notes: String(release.body || "").trim().slice(0, 1500), url };
}

// same check the server does before it saves
const isProgress = (p) => !!p && typeof p === "object" && !!p.owned && typeof p.owned === "object" && Array.isArray(p.runs);

module.exports = { REPO, isNewer, updateFrom, isProgress };
