import { createServer } from "node:http";
import { Readable } from "node:stream";
import { fileURLToPath } from "node:url";
import { staticResponse } from "./static-site.mjs";

const directory = fileURLToPath(new URL("../dist/", import.meta.url));
const arg = (name, fallback) => {
  const index = process.argv.indexOf(name);
  return index >= 0 ? process.argv[index + 1] : fallback;
};
const port = Number(arg("--port", process.env.PORT || "4173"));
const host = arg("--host", process.env.PORT ? "0.0.0.0" : "127.0.0.1");
createServer(async (req, res) => {
  try {
    const response = await staticResponse(
      new Request(`http://localhost${req.url}`, { method: req.method }),
      directory,
    );
    res.writeHead(response.status, Object.fromEntries(response.headers));
    if (response.body) Readable.fromWeb(response.body).pipe(res);
    else res.end();
  } catch {
    res.writeHead(500, { "Content-Type": "text/plain" });
    res.end("Unable to serve the requested page.");
  }
}).listen(port, host, () =>
  console.log(`Static preview: http://${host}:${port}`),
);
