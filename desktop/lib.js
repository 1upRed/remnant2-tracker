const REPO = "1upRed/remnant2-tracker";

function isNewer(a, b) {
  const parse = (v) => /^v?(\d+)\.(\d+)\.(\d+)$/.exec(String(v));
  const x = parse(a), y = parse(b);
  if (!x || !y) return false;
  for (let i = 1; i <= 3; i++) if (+x[i] !== +y[i]) return +x[i] > +y[i];
  return false;
}

function updateFrom(release, current) {
  if (!release || release.draft || release.prerelease || !isNewer(release.tag_name, current)) return null;
  const home = `https://github.com/${REPO}/releases/`;
  const v = release.tag_name.replace(/^v/, ""), assets = release.assets || [];
  const exe = assets.find((a) => a.name === `RunCompass-Setup-${v}.exe`) || assets.find((a) => a.name === "RunCompass-Setup.exe");
  const url = exe ? exe.browser_download_url : release.html_url;
  if (typeof url !== "string" || !url.startsWith(home)) return null;
  return { version: v, notes: String(release.body || "").trim().slice(0, 4000), url };
}

function tagFromUrl(url) {
  const m = /\/releases\/tag\/(v?\d+\.\d+\.\d+)\/?$/.exec(String(url || ""));
  return m ? m[1] : "";
}
function notesFor(changelog, version) {
  const part = String(changelog || "").replace(/\r/g, "").split(/^## /m).find((p) => p.split("\n")[0].trim() === version);
  return part ? part.split("\n").slice(1).join("\n").trim() : "";
}
function releaseFromSite(tag, changelog, hasExe, exeName = "RunCompass-Setup.exe") {
  if (!tag) return null;
  const home = `https://github.com/${REPO}/releases/`;
  return {
    tag_name: tag, draft: false, prerelease: false,
    body: notesFor(changelog, tag.replace(/^v/, "")),
    html_url: `${home}latest`,
    assets: hasExe ? [{ name: exeName, browser_download_url: `${home}download/${tag}/${exeName}` }] : [],
  };
}

const isProgress = (p) => !!p && typeof p === "object" && !!p.owned && typeof p.owned === "object" && Array.isArray(p.runs);

module.exports = { REPO, isNewer, updateFrom, isProgress, tagFromUrl, notesFor, releaseFromSite };
