const { chromium } = require("playwright"),
  fs = require("fs");
(async () => {
  const b = await chromium.launch({
    channel: "chrome",
    args: ["--enable-unsafe-swiftshader"],
  });
  try {
    const hq = process.argv.includes("--hq");
    const novel = hq || process.argv.includes("--novel");
    const prefix = hq ? "hq" : "novel";
    const width = hq ? 1920 : novel ? 960 : 768;
    const height = hq ? 1080 : novel ? 540 : 498;
    const p = await b.newPage({
      viewport: hq
        ? { width: 1980, height: 1120 }
        : { width: 1100, height: 850 },
    });
    p.on("pageerror", console.error);
    await p.goto(
      process.env.VIEWER_URL ||
        "http://localhost:4321/awesome-nvidia-physical-ai/labs/nurec-rgb-reality/",
    );
    await p.waitForSelector("[data-hq-route=tram]");
    await p.addStyleTag({
      content:
        "[data-hq-stage]{width:WIDTHpx!important;height:HEIGHTpx!important;border:none!important;border-radius:0!important;position:fixed!important;top:0!important;left:0!important;z-index:99999!important} [data-hq-stage] *:not(canvas){display:none!important}"
          .replace("WIDTH", width)
          .replace("HEIGHT", height),
    });
    const click = (s) =>
      p.evaluate((s) => document.querySelector(s).click(), s);
    for (let route of novel ? ["tram"] : ["tram", "avenue", "bridge"]) {
      const folder =
        require("path").resolve(
          __dirname,
          "../../../../../site/public/showcase/reality-kitscenes",
        ) +
        "/" +
        (route == "bridge" ? "" : route + "/") +
        "road/";
      const frames = JSON.parse(
        fs.readFileSync(folder + "surround.json"),
      ).frames;
      fs.mkdirSync(route, { recursive: true });
      await click("[data-hq-route=" + route + "]");
      await p.waitForTimeout(250);
      if (!(await p.locator("[data-hq-ready]").count()))
        await click("[data-hq-start]");
      await p.waitForSelector("[data-hq-ready]", { timeout: 60000 });
      await p.waitForTimeout(1500);
      await click("[data-hq-mode=calibrated]");
      await p.evaluate(() => {
        let t = document.querySelector("[data-hq-inset]");
        if (t.checked) t.click();
      });
      let take = async (t, file, off = 0) => {
        await p.evaluate(
          ([t, off]) => {
            for (let [k, v] of [
              ["time", t],
              ["offset", off],
            ]) {
              let e = document.querySelector("[data-hq-" + k + "]");
              e.value = v;
              e.dispatchEvent(new Event("input"));
            }
          },
          [t, off],
        );
        await p.waitForTimeout(hq ? 235 : 135);
        await p.screenshot({
          type: "jpeg",
          quality: 96,
          clip: {
            x: 0,
            y: 0,
            width,
            height,
          },
          path: file,
        });
      };
      if (novel) {
        await click("[data-hq-mode=chase]");
        fs.mkdirSync(prefix, { recursive: true });
        for (let i = 0; i < 180; i++) {
          await take(
            2 + i * 0.05,
            prefix + "/" + String(i).padStart(3, "0") + ".jpg",
            1.65 * Math.sin(i / 28),
          );
          if (i % 30 === 0) console.log(i);
        }
      } else
        for (let d of [
          "front",
          "rear",
          "front_left",
          "front_right",
          "rear_left",
          "rear_right",
        ]) {
          await click("[data-hq-camera=" + d + "]");
          console.log(route, d);
          for (let [i, f] of frames.entries()) {
            if (!f.cameras[d]) continue;
            let stem = route + "/" + d + "-" + String(i).padStart(3, "0");
            if (!fs.existsSync(stem + ".jpg"))
              await take(f.time, stem + ".jpg");
            fs.copyFileSync(folder + f.rgb[d], stem + ".webp");
          }
        }
      await click("[data-hq-close]");
    }
  } finally {
    await b.close();
  }
})();
