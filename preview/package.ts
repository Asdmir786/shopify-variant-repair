import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { zipSync } from "fflate";

const source: Record<string, Uint8Array> = {};
for (const dir of [
  "assets",
  "config",
  "layout",
  "locales",
  "sections",
  "snippets",
  "templates",
]) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (!entry.isFile() || entry.name.startsWith(".")) continue;
    const path = dir + "/" + entry.name;
    const content = readFileSync(path);
    if (path.endsWith(".json")) JSON.parse(content.toString());
    if (dir === "sections") {
      const schema = content
        .toString()
        .match(/{% schema %}([\s\S]+?){% endschema %}/);
      if (!schema) throw Error("Schema missing for " + path);
      JSON.parse(schema[1]);
    }
    source[path] = content;
  }
}
for (const name of [
  "hero",
  "hero-2",
  "hero-3",
  "editorial",
  "courtyard",
  "market",
  "evening",
  "veil-1",
  "veil-2",
  "veil-3",
  "veil-4",
  "veil-5",
  "veil-6",
  ...Array.from({ length: 6 }, (_, i) => "ingredients-" + (i + 1)),
]) {
  if (!source["assets/" + name + ".webp"]) throw Error("Missing image " + name);
}
mkdirSync("dist", { recursive: true });
writeFileSync("dist/mehrveil-theme.zip", zipSync(source, { level: 3 }));
console.log("Theme packaged with", Object.keys(source).length, "files");
