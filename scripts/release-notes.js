// Prints the part of CHANGELOG.md for one version. Used for the release page and the update card.
const fs = require("fs");
const path = require("path");

const version = process.argv[2];
const text = fs.readFileSync(path.join(__dirname, "..", "CHANGELOG.md"), "utf8").replace(/\r/g, "");
const part = text.split(/^## /m).find((p) => p.split("\n")[0].trim() === version);
console.log(part ? part.split("\n").slice(1).join("\n").trim() : `Run Compass ${version}`);
