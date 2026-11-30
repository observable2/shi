#!/usr/bin/env node
// The server for jig.html: a small local helper for placing luzhai's
// Chinese characters by eye. No dependencies.
//
//   node nbks/data/luzhai/jig.mjs [port]        (from the shi folder)
//   then open http://localhost:5180
//
// It serves jig.html and reads and writes the real spels.json, but only
// ever changes `leftvw` and `topvw`, and only of Chinese spels, and it
// merges them into whatever is on disk at that moment, so other edits
// (made in an editor, or by the notebook's export) are not overwritten.
// The file is written in its own layout (one record a line). It listens
// on localhost only.
import { createServer } from "node:http";
import { readFileSync, writeFileSync, renameSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const spelsFile = join(here, "spels.json");
const configFile = join(here, "config.json");
const engineSpelHtml = join(here, "../../../node_modules/scoringthespeltair/spel-html.js");
const port = Number(process.argv[2]) || 5180;
const han = /\p{Script=Han}/u;

const read = () => JSON.parse(readFileSync(spelsFile, "utf8"));
const mtime = () => statSync(spelsFile).mtimeMs;
const send = (res, status, type, body) => { res.writeHead(status, { "content-type": type, "cache-control": "no-store" }); res.end(body); };
const json = (res, status, obj) => send(res, status, "application/json", JSON.stringify(obj));

// Chinese spels only: those whose text has a Han character
const chinese = (spels) => spels.filter(([, s]) => han.test(s.string ?? ""));

createServer((req, res) => {
  try {
    // refuse requests that are not for localhost (DNS rebinding)
    if (!/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(req.headers.host ?? "")) return send(res, 403, "text/plain", "localhost only");
    const url = new URL(req.url, "http://localhost");
    if (req.method === "GET" && url.pathname === "/") return send(res, 200, "text/html; charset=utf-8", readFileSync(join(here, "jig.html")));
    if (req.method === "GET" && url.pathname === "/spel-html.js") return send(res, 200, "text/javascript", readFileSync(engineSpelHtml));
    if (req.method === "GET" && url.pathname === "/api/mtime") return json(res, 200, { mtime: mtime() });
    if (req.method === "GET" && url.pathname === "/api/spels") {
      const fonts = JSON.parse(readFileSync(configFile, "utf8")).fonts;
      return json(res, 200, { mtime: mtime(), fonts, spels: chinese(read()) });
    }
    if (req.method === "POST" && url.pathname === "/api/patch") {
      let body = "";
      req.on("data", (c) => { body += c; if (body.length > 1e6) req.destroy(); });
      req.on("end", () => {
        try {
          const patch = JSON.parse(body); // { id: { leftvw, topvw } }
          const entries = read();
          let changed = 0;
          for (const [key, spel] of entries) {
            const p = patch[spel.id ?? key];
            if (!p || !han.test(spel.string ?? "")) continue;
            for (const prop of ["leftvw", "topvw"]) {
              if (typeof p[prop] === "number" && Number.isFinite(p[prop]) && spel[prop] !== p[prop]) { spel[prop] = p[prop]; changed++; }
            }
          }
          if (changed) {
            const tmp = spelsFile + ".jig-tmp";
            writeFileSync(tmp, "[\n" + entries.map((e) => JSON.stringify(e)).join(",\n") + "\n]\n");
            renameSync(tmp, spelsFile);
          }
          json(res, 200, { changed, mtime: mtime() });
        } catch (e) { json(res, 400, { error: String(e.message) }); }
      });
      return;
    }
    send(res, 404, "text/plain", "not found");
  } catch (e) { send(res, 500, "text/plain", String(e.stack ?? e)); }
}).listen(port, "127.0.0.1", () => console.log(`jig: http://localhost:${port}  (editing ${spelsFile})`));
