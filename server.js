const fs = require("node:fs");
const http = require("node:http");
const path = require("node:path");

const rootDir = __dirname;
const standaloneDir = path.join(rootDir, ".next", "standalone");
const standaloneServer = path.join(standaloneDir, "server.js");

function ensureDirLinkedOrCopied(sourcePath, targetPath) {
  if (
    !fs.existsSync(sourcePath) ||
    path.resolve(sourcePath) === path.resolve(targetPath)
  ) {
    return;
  }

  if (!fs.existsSync(targetPath)) {
    try {
      fs.mkdirSync(path.dirname(targetPath), { recursive: true });
      fs.symlinkSync(sourcePath, targetPath, "dir");
      return;
    } catch {
      // Fall through to recursive copy when symlinks are unavailable.
    }
  }

  try {
    fs.cpSync(sourcePath, targetPath, { recursive: true, force: false });
  } catch {
    // Ignore on read-only filesystems where assets were pre-bundled at build time.
  }
}

if (fs.existsSync(standaloneServer)) {
  ensureDirLinkedOrCopied(
    path.join(rootDir, ".next", "static"),
    path.join(standaloneDir, ".next", "static")
  );
  ensureDirLinkedOrCopied(
    path.join(rootDir, "public"),
    path.join(standaloneDir, "public")
  );

  require(standaloneServer);
} else {
  const next = require("next");
  const port = parseInt(process.env.PORT || "3000", 10);
  const hostname = process.env.HOSTNAME || "0.0.0.0";
  const app = next({ dev: false, dir: rootDir, hostname, port });
  const handle = app.getRequestHandler();

  app
    .prepare()
    .then(() => {
      http
        .createServer((req, res) => {
          handle(req, res).catch((err) => {
            console.error("Error handling request:", err);
            res.statusCode = 500;
            res.end("Internal Server Error");
          });
        })
        .listen(port, hostname, () => {
          console.log(`> Ready on http://${hostname}:${port}`);
        });
    })
    .catch((err) => {
      console.error("Failed to start Next.js server:", err);
      process.exit(1);
    });
}
