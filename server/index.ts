import express from "express";
import multer from "multer";
import { access, mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import YAML from "yaml";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const settingsPath = path.join(root, "config", "brand.yml");
const projectPath = path.join(root, "config", "project.yml");
const uploadsPath = path.join(root, "uploads");
const app = express();

let port = Number(process.env.API_PORT ?? 0);
if (!port) {
  try {
    const projectYaml = await readFile(projectPath, "utf8");
    const projectSettings = YAML.parse(projectYaml);
    port = projectSettings?.api_port ?? 5184;
  } catch {
    port = 5184;
  }
}
const upload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, callback) => {
      callback(null, uploadsPath);
    },
    filename: (_req, file, callback) => {
      const extension = path.extname(file.originalname).toLowerCase();
      const basename = path
        .basename(file.originalname, extension)
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
      callback(null, `${Date.now()}-${basename || "image"}${extension}`);
    }
  }),
  fileFilter: (_req, file, callback) => {
    callback(null, file.mimetype.startsWith("image/"));
  },
  limits: {
    fileSize: 5 * 1024 * 1024
  }
});

app.use(express.json({ limit: "1mb" }));
app.use("/uploads", express.static(uploadsPath));

await mkdir(uploadsPath, { recursive: true });

const examplePath = path.join(root, "config", "example.brand.yml");

app.get("/api/settings", async (_req, res) => {
  try {
    let target = settingsPath;
    try {
      await access(target);
    } catch {
      target = examplePath;
    }
    const yaml = await readFile(target, "utf8");
    res.json({ yaml, settings: YAML.parse(yaml) });
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : "Unable to read settings" });
  }
});

app.put("/api/settings", async (req, res) => {
  const yaml = typeof req.body?.yaml === "string" ? req.body.yaml : "";

  try {
    const settings = YAML.parse(yaml);
    if (!settings || typeof settings !== "object") {
      res.status(400).json({ error: "Settings YAML must define an object." });
      return;
    }

    await mkdir(path.dirname(settingsPath), { recursive: true });
    await writeFile(settingsPath, yaml.trimEnd() + "\n", "utf8");
    res.json({ yaml: yaml.trimEnd() + "\n", settings });
  } catch (error) {
    res.status(400).json({ error: error instanceof Error ? error.message : "Invalid YAML" });
  }
});

app.get("/api/project", async (_req, res) => {
  try {
    const yaml = await readFile(projectPath, "utf8");
    res.json({ yaml, settings: YAML.parse(yaml) });
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : "Unable to read project config" });
  }
});

app.put("/api/project", async (req, res) => {
  const yaml = typeof req.body?.yaml === "string" ? req.body.yaml : "";

  try {
    const settings = YAML.parse(yaml);
    if (!settings || typeof settings !== "object") {
      res.status(400).json({ error: "Project YAML must define an object." });
      return;
    }

    await mkdir(path.dirname(projectPath), { recursive: true });
    await writeFile(projectPath, yaml.trimEnd() + "\n", "utf8");
    res.json({ yaml: yaml.trimEnd() + "\n", settings });
  } catch (error) {
    res.status(400).json({ error: error instanceof Error ? error.message : "Invalid YAML" });
  }
});

app.post("/api/uploads", upload.single("image"), (req, res) => {
  if (!req.file) {
    res.status(400).json({ error: "Upload an image file." });
    return;
  }

  res.json({
    path: `/uploads/${req.file.filename}`,
    filename: req.file.filename,
    originalName: req.file.originalname
  });
});

app.listen(port, "127.0.0.1", () => {
  console.log(`Bamkit settings API listening on http://127.0.0.1:${port}`);
});
