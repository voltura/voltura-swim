import { spawn, spawnSync } from "node:child_process";
import { copyFile, mkdir, mkdtemp, readFile, rm, stat, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as pause } from "node:timers/promises";
import { fileURLToPath } from "node:url";

const repository = fileURLToPath(new URL("../../", import.meta.url));
const outputParent = fileURLToPath(new URL("./media/", import.meta.url));
const [option] = process.argv.slice(2);
const screenshotsOnly = option === "--screenshots-only";
if (process.platform !== "darwin") throw new Error("Run the capture command on a Mac with Xcode and an installed iOS simulator.");
if (process.argv.length > 3 || (option && !screenshotsOnly)) throw new Error("Usage: node ios/app-store/capture.mjs [--screenshots-only]");

const bundleID = "se.voltura.swim";
const deviceType = "com.apple.CoreSimulator.SimDeviceType.iPhone-16-Pro-Max";
const target = { width: 1320, height: 2868 };
const scenes = ["directory", "map", "hours", "planner", "favorites"];
const locales = [["sv", "sv"], ["en-GB", "en"]];

function run(command, args, { quiet = false, ...overrides } = {}) {
  const result = spawnSync(command, args, { cwd: repository, encoding: "utf8", stdio: quiet ? "pipe" : "inherit", ...overrides });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(`${command} ${args[0]} failed.${result.stderr ? "\n" + result.stderr.trim() : ""}`);
  return result.stdout?.trim() ?? "";
}

function sim(args, options) {
  return run("xcrun", ["simctl", ...args], options);
}

async function exists(path) {
  try { await stat(path); return true; } catch (error) { if (error.code === "ENOENT") return false; throw error; }
}

async function waitFor(folder, marker, seconds) {
  const deadline = Date.now() + seconds * 1000;
  while (Date.now() < deadline) {
    const error = join(folder, "error");
    if (await exists(error)) throw new Error(await readFile(error, "utf8"));
    if (await exists(join(folder, marker))) return;
    await pause(250);
  }
  throw new Error(`The app did not report ${marker} within ${seconds} seconds. Check its simulator console and the live catalogue connection.`);
}

async function captureDevice() {
  const { runtimes, devicetypes } = JSON.parse(sim(["list", "--json"], { quiet: true }));
  const numeric = new Intl.Collator("en", { numeric: true });
  const ios = runtimes.filter(runtime => runtime.isAvailable && runtime.identifier.includes(".iOS-")
    && (!runtime.supportedDeviceTypes || runtime.supportedDeviceTypes.some(type => type.identifier === deviceType)));
  ios.sort((a, b) => numeric.compare(b.version, a.version));
  if (!ios[0] || !devicetypes.some(type => type.identifier === deviceType)) {
    throw new Error("Install an iOS simulator runtime that offers iPhone 16 Pro Max in Xcode, then run capture again.");
  }
  return sim(["create", `Voltura Swim store capture ${Date.now()}`, deviceType, ios[0].identifier], { quiet: true });
}

async function launch(device, locale, scene, markers) {
  spawnSync("xcrun", ["simctl", "terminate", device, bundleID], { stdio: "ignore" });
  await Promise.all(["ready", "error", "finished", "start-video"].map(file => rm(join(markers, file), { force: true })));
  console.log(`Capturing ${locale} ${scene}`);
  sim(["launch", device, bundleID], {
    quiet: true,
    env: { ...process.env, SIMCTL_CHILD_SWIM_STORE_LOCALE: locale, SIMCTL_CHILD_SWIM_STORE_SCENE: scene },
  });
  await waitFor(markers, "ready", 38);
}

async function screenshot(device, path) {
  sim(["io", device, "screenshot", path], { quiet: true });
  const bytes = await readFile(path);
  if (bytes.subarray(1, 4).toString("ascii") !== "PNG"
      || bytes.readUInt32BE(16) !== target.width || bytes.readUInt32BE(20) !== target.height) {
    throw new Error(`Expected an original ${target.width} × ${target.height} iPhone PNG: ${path}`);
  }
}

function inspectVideo(path) {
  return JSON.parse(run("ffprobe", ["-v", "error", "-show_entries",
    "format=duration:stream=codec_name,codec_type,width,height,r_frame_rate", "-of", "json", path], { quiet: true }));
}

async function record(device, locale, folder, temporary, markers) {
  await launch(device, locale, "video", markers);
  const raw = join(temporary, `preview-${locale}.mov`);
  const video = spawn("xcrun", ["simctl", "io", device, "recordVideo", "--codec=h264", raw], { stdio: ["ignore", "ignore", "pipe"] });
  let log = "";
  video.stderr.setEncoding("utf8").on("data", chunk => { log += chunk; });
  const completion = new Promise((resolve, reject) => {
    video.once("error", reject);
    video.once("close", resolve);
  });
  // An early launch error is surfaced below even if it happens during the warm-up.
  completion.catch(() => {});
  try {
    await pause(1600);
    if (video.exitCode !== null || !video.pid) throw new Error(`Simulator recording did not start. ${log}`);
    await writeFile(join(markers, "start-video"), "");
    await waitFor(markers, "finished", 36);
  } finally {
    video.kill("SIGINT");
    const cutoff = setTimeout(() => video.kill("SIGKILL"), 10_000);
    try { await completion; } finally { clearTimeout(cutoff); }
  }
  const total = Number(inspectVideo(raw).format?.duration);
  if (!Number.isFinite(total) || total < 25) throw new Error(`The simulator recording was too short. ${log}`);
  const encoded = join(folder, "preview.mp4");
  run("ffmpeg", ["-hide_banner", "-loglevel", "error", "-ss", String(Math.max(0, total - 25.3)), "-i", raw,
    "-f", "lavfi", "-i", "anullsrc=channel_layout=stereo:sample_rate=48000", "-t", "25", "-map", "0:v:0", "-map", "1:a:0",
    "-vf", "fps=30,scale=886:1920:force_original_aspect_ratio=decrease:force_divisible_by=2,pad=886:1920:(ow-iw)/2:(oh-ih)/2,setsar=1",
    "-c:v", "libx264", "-profile:v", "high", "-level:v", "4.0", "-pix_fmt", "yuv420p", "-crf", "20",
    "-maxrate", "12M", "-bufsize", "24M", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", encoded]);
  const info = inspectVideo(encoded);
  const stream = info.streams?.find(item => item.codec_type === "video");
  const duration = Number(info.format?.duration);
  if (stream?.codec_name !== "h264" || stream.width !== 886 || stream.height !== 1920
      || stream.r_frame_rate !== "30/1" || !Number.isFinite(duration) || duration < 24 || duration > 26) {
    throw new Error(`Preview failed export checks: ${encoded}`);
  }
}

run("xcodebuild", ["-version"], { quiet: true });
if (!screenshotsOnly) {
  run("ffmpeg", ["-version"], { quiet: true });
  run("ffprobe", ["-version"], { quiet: true });
}

const temporary = await mkdtemp(join(tmpdir(), "voltura-swim-store-"));
let device;
try {
  run(process.execPath, ["ios/prepare-resources.mjs"]);
  const derivedData = join(temporary, "DerivedData");
  run("xcodebuild", ["-project", "ios/VolturaSwim.xcodeproj", "-scheme", "VolturaSwim", "-configuration", "Debug",
    "-destination", "generic/platform=iOS Simulator", "-derivedDataPath", derivedData, "CODE_SIGNING_ALLOWED=NO", "-quiet", "build"]);
  device = await captureDevice();
  sim(["boot", device], { quiet: true });
  sim(["bootstatus", device, "-b"], { quiet: true });
  sim(["status_bar", device, "override", "--time", "9:41", "--dataNetwork", "wifi", "--wifiMode", "active", "--wifiBars", "3",
    "--cellularMode", "active", "--cellularBars", "4", "--batteryState", "unplugged", "--batteryLevel", "100"], { quiet: true });
  sim(["install", device, join(derivedData, "Build", "Products", "Debug-iphonesimulator", "VolturaSwim.app")], { quiet: true });
  const appData = sim(["get_app_container", device, bundleID, "data"], { quiet: true });
  const markers = join(appData, "Library", "Caches", "VolturaSwimStoreCapture");
  const files = [];
  for (const [listingLocale, appLocale] of locales) {
    const folder = join(temporary, listingLocale);
    await mkdir(folder);
    for (const [index, scene] of scenes.entries()) {
      await launch(device, appLocale, scene, markers);
      const name = `0${index + 1}-${scene}.png`;
      await screenshot(device, join(folder, name));
      files.push([listingLocale, name]);
    }
    if (!screenshotsOnly) {
      await record(device, appLocale, folder, temporary, markers);
      files.push([listingLocale, "preview.mp4"]);
    }
  }
  const output = join(outputParent, `iphone-${new Date().toISOString().replaceAll(":", "-")}`);
  for (const [locale, file] of files) {
    await mkdir(join(output, locale), { recursive: true });
    await copyFile(join(temporary, locale, file), join(output, locale, file));
  }
  console.log(`Review ${files.length} captured assets in ${output}`);
} finally {
  if (device) {
    spawnSync("xcrun", ["simctl", "shutdown", device], { stdio: "ignore" });
    spawnSync("xcrun", ["simctl", "delete", device], { stdio: "ignore" });
  }
  await rm(temporary, { recursive: true, force: true });
}
