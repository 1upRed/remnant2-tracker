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
  const v = release.tag_name.replace(/^v/, ""), assets = release.assets || [];
  const exe = assets.find((a) => a.name === `RunCompass-Setup-${v}.exe`) || assets.find((a) => a.name === "RunCompass-Setup.exe"); // with the version in its name since 1.6.3
  const url = exe ? exe.browser_download_url : release.html_url;
  // only ever send people to this project's own releases page
  if (typeof url !== "string" || !url.startsWith(home)) return null;
  return { version: v, notes: String(release.body || "").trim().slice(0, 4000), url };
}

// When GitHub's API says no (it allows 60 questions an hour per internet connection), the update check
// falls back to the normal website: github.com/<repo>/releases/latest sends you on to the newest release,
// so the version is in the address it ends up at. These turn what the website gives into the same shape as the API's answer.
/** ".../releases/tag/v1.6.0" -> "v1.6.0", or "" */
function tagFromUrl(url) {
  const m = /\/releases\/tag\/(v?\d+\.\d+\.\d+)\/?$/.exec(String(url || ""));
  return m ? m[1] : "";
}
/** The part of CHANGELOG.md for one version (same as scripts/release-notes.js) */
function notesFor(changelog, version) {
  const part = String(changelog || "").replace(/\r/g, "").split(/^## /m).find((p) => p.split("\n")[0].trim() === version);
  return part ? part.split("\n").slice(1).join("\n").trim() : "";
}
/** A release like the API gives it, from the website: the tag, the notes, and whether the installer is attached */
function releaseFromSite(tag, changelog, hasExe, exeName = "RunCompass-Setup.exe") {
  if (!tag) return null;
  const home = `https://github.com/${REPO}/releases/`;
  return {
    tag_name: tag, draft: false, prerelease: false, // .../releases/latest only ever goes to a published, normal release
    body: notesFor(changelog, tag.replace(/^v/, "")),
    html_url: `${home}latest`,
    assets: hasExe ? [{ name: exeName, browser_download_url: `${home}download/${tag}/${exeName}` }] : [],
  };
}

// same check the server does before it saves
const isProgress = (p) => !!p && typeof p === "object" && !!p.owned && typeof p.owned === "object" && Array.isArray(p.runs);

module.exports = { REPO, isNewer, updateFrom, isProgress, tagFromUrl, notesFor, releaseFromSite };
