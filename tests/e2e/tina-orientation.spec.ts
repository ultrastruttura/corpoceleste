import { expect, test } from "@playwright/test";
import { build } from "esbuild";
import sharp from "sharp";

test("Tina receives upright portrait and landscape JPEGs in one upload", async ({ page }) => {
  const bundle = await build({
    entryPoints: ["tina/photo-orientation.ts"],
    bundle: true,
    write: false,
    globalName: "photos",
  });
  await page.addScriptTag({ content: bundle.outputFiles[0].text });
  const inputs = [];
  for (const tag of [1, 6, 8, 3, 0]) {
    const image = sharp({
      create: { width: 120, height: 80, channels: 3, background: "blue" },
    }).composite([{
      input: { create: { width: 60, height: 80, channels: 3, background: "red" } },
      left: 0, top: 0,
    }]);
    if (tag) image.withMetadata({ orientation: tag });
    inputs.push((await image.jpeg().toBuffer()).toString("base64"));
  }
  const results = await page.evaluate(async (data) => {
    const files = data.map((encoded, i) => ({
      directory: "/prints",
      file: new File([Uint8Array.from(atob(encoded), c => c.charCodeAt(0))], i + ".JPG", { type: "image/jpeg" }),
    }));
    const manager = { persist: async (items: typeof files) => items };
    const failures: string[] = [];
    (window as any).photos.enablePhotoOrientation(manager, (message: string) => failures.push(message));
    const broken = new File(["bad"], "broken.JPG", { type: "image/jpeg" });
    Object.defineProperty(broken, "slice", { value: () => { throw new Error("read failure"); } });
    Object.defineProperty(broken, "arrayBuffer", { value: async () => { throw new Error("read failure"); } });
    const partial = await manager.persist([{ directory: "/", file: broken }, files[0]]);
    if (partial.length !== 1 || partial[0].file !== files[0].file || !failures[0]?.includes("broken.JPG")) {
      throw new Error("A bad file must be reported without blocking other photos");
    }
    const uploaded = await manager.persist(files);
    return Promise.all(uploaded.map(async ({ file, directory }, i) => ({
      path: directory + "/" + file.name,
      same: file === files[i].file,
      bytes: Array.from(new Uint8Array(await file.arrayBuffer())),
    })));
  }, inputs);
  expect(results.map(r => r.same)).toEqual([true, false, false, false, true]);
  for (const [i, result] of results.entries()) {
    expect(result.path).toBe("/prints/" + i + ".JPG");
    // Read raw pixels without EXIF, as in a thumbnail service ignoring metadata.
    const output = sharp(Buffer.from(result.bytes));
    const { width, height, orientation } = await output.metadata();
    expect(orientation ?? 1).toBe(1);
    expect([width, height]).toEqual(i === 1 || i === 2 ? [80, 120] : [120, 80]);
    const pixel = await output.extract({ left: 10, top: 10, width: 1, height: 1 }).raw().toBuffer();
    expect(pixel[0] > pixel[2]).toBe(i !== 2 && i !== 3);
  }
});
