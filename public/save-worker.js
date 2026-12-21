"use strict";
importScripts("save-reader.js");
self.onmessage = async (e) => {
  const { id, kind, data } = e.data;
  try {
    const parsed = await SaveReader.parse(data);
    self.postMessage({ id, ok: true, value: kind === "profile" ? SaveReader.characters(parsed) : SaveReader.world(parsed) });
  } catch (err) {
    self.postMessage({ id, ok: false, error: String((err && err.message) || err) });
  }
};
