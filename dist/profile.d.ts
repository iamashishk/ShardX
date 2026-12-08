import { type Runtime } from "./runtime.js";
declare const NOISE_VECTORS: readonly ["canvas", "webgl", "audio", "client_rects", "sensors", "fonts"];
export type NoiseVector = (typeof NOISE_VECTORS)[number];
export declare class Profile {
    readonly id: string;
    config: Record<string, unknown>;
    constructor(config: Record<string, unknown>, id?: string);
    static fromFile(path: string): Profile;
    /** Shallow merge: object values are merged one level deep, scalars replaced. */
    withOverride(overrides: Record<string, unknown>): Profile;
    /** Enable exactly the named noise vectors (soft defaults) and disable the
     *  rest. Declarative — re-calling replaces the selection, so a dropped
     *  vector is turned off. Seeds are derived per-profile at launch.
     *
     *  @example p.setNoise("canvas", "audio")  // only these two on
     *  @example p.setNoise("canvas")           // audio now off again
     */
    setNoise(...vectors: NoiseVector[]): this;
    get platform(): string;
    /** A device whose primary input is a finger. */
    get claimsMobile(): boolean;
    /** Desktop Linux. Android is excluded: its platform is Linux too, and a phone has WebGPU. */
    get claimsLinuxDesktop(): boolean;
    get hasWebGPU(): boolean;
}
/** Whether a config claims a phone: the engine's three signals, in its order. */
export declare function configClaimsMobile(config: Record<string, unknown>): boolean;
export declare class FingerprintLibrary {
    private readonly runtime;
    constructor(runtime: Runtime);
    ids(): string[];
    filter(opts?: {
        platform?: string;
    }): Generator<string>;
    load(fingerprintId: string): Profile;
}
/**
 * Normalise a profile config's spoofed Chrome version to `chromiumVersion`
 * (e.g. "152.0.7977.65") so it always matches the running engine — bumps
 * `navigator.user_agent` (Chrome/<major>.0.0.0) and the version fields in
 * `client_hints`: brand_version / brand_full_version / chrome_build /
 * chrome_patch (derived from the version) plus, when supplied, grease_brand /
 * grease_version / grease_full_version (GREASE rotates per release, so it can't
 * be derived — it comes from the manifest). Leaves platform_version,
 * architecture, etc. intact. Mutates `config` in place. SDK equivalent of the
 * launcher's post-update profile migration.
 *
 * `tls` carries the manifest's TLS block. Only the keys it actually contains
 * are overwritten, so a profile's own `shuffle_extensions` (or any field the
 * manifest does not ship) survives, and a profile with no `tls` block is left
 * alone — absent means "use the engine default", not "stale". Without this the
 * profile keeps the previous release's signature_algorithms while the engine
 * advertises the new ones, and the JA4 hash no longer matches the Chrome
 * version the profile claims: 152 added the ML-DSA schemes 0x0904-0x0906, so a
 * 149-era profile is eleven entries short and reads as a mismatch.
 *
 * `androidVersion` is the build this profile's OS is shipped, when it is not
 * `chromiumVersion`: the Chrome for Android build of the same major for a phone
 * (a phone reporting a desktop build claims one no phone has), or the
 * manifest's `desktop_chromium_versions` entry for a desktop profile (158 went
 * out as .37 for macOS and Windows and .36 for Linux).
 */
export declare function applyEngineVersion(config: Record<string, unknown>, chromiumVersion: string, greaseBrand?: string, greaseVersion?: string, tls?: Record<string, unknown>, androidVersion?: string): void;
/**
 * Name the brand on a profile that names none, so the brand list is Chrome's and
 * not only "Chromium" and GREASE; a brand the profile names stays. Launch calls
 * it for phone profiles, whose library templates lacked the field. Mutates
 * `config` in place. SDK equivalent of the launcher's profile migration.
 */
export declare function applyChromeBrand(config: Record<string, unknown>): void;
/**
 * Copy into a saved profile what its library template gained after it was
 * frozen: fonts, fonts_local and webgpu.features where the profile has none,
 * and the adapter's subgroup sizes for the same claimed GPU (the template's win). The template is
 * found by `_meta.gpu_preset_id`, else by `name`; a profile with no template
 * is left as it is. Mutates `config` in place. SDK equivalent of the
 * launcher's `adopt_value`.
 */
export declare function adoptLibraryFields(config: Record<string, unknown>, fingerprintsDir: string): void;
/**
 * Add `APPLE_WEBGPU_ADDED` to an Apple M-series profile's `webgpu.features`, in
 * sorted place; touches nothing else. An absent or empty list means "the host's
 * own" and stays as it is. Mutates `config` in place. SDK equivalent of the
 * launcher's profile migration of the same name.
 */
export declare function applyAppleWebGpuFeatures(config: Record<string, unknown>): void;
/** Per-profile state (cookies / IndexedDB / cache) — preserved across
 *  launches. Defaults to `./shardx-profiles/<id>/` next to the running
 *  script. Override per launch with `userDataDir` or per SDK with
 *  `new ShardX({ profilesDir })`. */
export declare function userDataDir(runtime: Runtime, profileId: string, base?: string): string;
export {};
//# sourceMappingURL=profile.d.ts.map