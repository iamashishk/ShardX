import { type Browser as PatchrightBrowser } from "patchright";
import { Runtime, type ProgressCb } from "./runtime.js";
import { FingerprintLibrary, Profile } from "./profile.js";
import { type LaunchOptions, type BrowserSession } from "./browser.js";
import { type GeoInfo } from "./geo.js";
export interface ShardXOptions {
    /** Where the engine, Widevine, and bundled fingerprint library live
     *  (defaults to the per-OS app-data dir). */
    cacheDir?: string;
    progress?: ProgressCb;
    /** Per-profile user-data-dir root (cookies, IndexedDB, cache).
     *  Defaults to `./shardx-profiles/` next to the running script. */
    profilesDir?: string;
}
export interface ShardXLaunchOptions extends LaunchOptions {
    /** When true, re-pick hardware_concurrency / device_memory / platform_version before launch. */
    randomize?: boolean;
}
export interface ProxyCheckResult {
    /** The udp* fields are of the way the launch would go: inside TLS when `wouldUseTls`. */
    udpMs: number | null;
    /** What the relay carried (#179); QUIC takes either, WebRTC needs IPv4. */
    udpFamilies: ("ipv4" | "ipv6")[];
    /** Why no UDP came back; absent when it did. */
    udpError?: string;
    /** HTTP proxy: the UDP tunnel's outside ip:port (Proxy-Public-Address). */
    udpPublicAddress?: string;
    /** HTTP proxy: TLS on its port passed (handshake, certificate, HTTP inside). */
    tls: boolean;
    /** Whose root the proxy's chain led to. */
    tlsTrust?: "shardx" | "public";
    /** Why TLS is not usable. */
    tlsError?: string;
    geo: GeoInfo;
    /** A launch with the same `proxyTls` sends https:// to the engine. */
    wouldUseTls: boolean;
    wouldEnableQuic: boolean;
    wouldSetWebrtc: "auto" | "tcp_only";
}
export declare class ShardX {
    readonly runtime: Runtime;
    readonly library: FingerprintLibrary;
    private readonly browser;
    constructor(opts?: ShardXOptions);
    /** All bundled fingerprint ids, optionally filtered by `navigator.platform`.
     *  Auto-installs the fingerprint library on first call. */
    listProfiles(opts?: {
        platform?: string;
        checkInstalled?: boolean;
    }): Promise<string[]>;
    /** Pick a random profile from the library.  Auto-installs on first call. */
    randomProfile(opts?: {
        platform?: string;
        checkInstalled?: boolean;
    }): Promise<Profile>;
    /** Create a new persistent profile from a library template (or a random one
     *  when `template` is omitted), enriched with randomized hardware +
     *  platform_version under a fresh unique id, and frozen to disk. Launch it
     *  with `launch(profile, { randomize: false })`.
     *
     *  `refreshRate` is how often the claimed display refreshes, in Hz. No web
     *  API reports it; a page measures it by timing requestAnimationFrame, so
     *  leaving it out is not neutral — the engine then claims 60, what most
     *  machines report, rather than the host's own screen. Frames can only be
     *  slowed, so a rate above the host's panel runs at the panel's. */
    createProfile(template?: string, opts?: {
        platform?: string;
        refreshRate?: number;
        checkInstalled?: boolean;
    }): Promise<Profile>;
    /** Persist a profile's current config to its on-disk folder. Call after
     *  mutating a reopened profile (e.g. `setNoise`) to keep changes. */
    saveProfile(profile: Profile): void;
    /** Reopen a previously created profile by id (same fingerprint + state). */
    openProfile(id: string): Profile;
    /** Ids of every saved profile, sorted. */
    listSavedProfiles(): string[];
    /** Delete a saved profile and all its state (cookies, cache, …). Waits a few seconds
     *  for a browser still closing on it; throws if it stays. */
    deleteProfile(id: string): void;
    private profileJsonPath;
    /**
     * Launch a profile. Get one from `createProfile()` (recommended — a
     * persistent profile), `Profile.fromFile()`, or pass your own config object.
     * Library templates aren't launched directly: go through `createProfile` so
     * each run has a stable identity and the bundled fingerprint library stays
     * untouched.
     *
     * @param profile  A `Profile` (or a raw config object).
     * @param opts.randomize When true, re-roll hw_concurrency / device_memory /
     *   platform_version first. Leave it off for a saved profile or its frozen
     *   fingerprint will drift.
     * All other options forwarded to `Browser.launch` (proxy, cdp, headless, webrtc, screenMode, …).
     */
    launch(profile: Profile | Record<string, unknown>, opts?: ShardXLaunchOptions): Promise<BrowserSession>;
    /**
     * Launch a profile AND connect patchright in one call.  Returns an
     * object with the patchright `Browser`, the raw `BrowserSession`, and
     * a `close()` that tears both down.
     *
     * Requires `patchright` (`npm install patchright`) as an optional
     * peer-dependency.
     *
     * @example
     * const profile = await sdk.createProfile("win-rtx4060");
     * const { browser, close } = await sdk.session(profile, { proxy: "socks5://…" });
     * try {
     *   const page = await browser.contexts()[0].newPage();
     *   await page.goto("https://example.com");
     * } finally {
     *   await close();
     * }
     */
    session(profile: Profile | Record<string, unknown>, opts?: ShardXLaunchOptions): Promise<{
        browser: PatchrightBrowser;
        session: BrowserSession;
        close: () => Promise<void>;
    }>;
    /**
     * Validate a proxy URL before binding it to a profile. Returns the same
     * data the launcher uses to decide QUIC + WebRTC policy and TLS to the proxy.
     * SOCKS5 is asked by UDP_ASSOCIATE, an HTTP proxy by bound UDP, with and
     * without TLS side by side (`opts.proxyTls` as in a launch).
     */
    checkProxy(proxyUrl: string, opts?: {
        proxyTls?: boolean;
    }): Promise<ProxyCheckResult>;
}
export { Runtime, defaultCacheDir, PUB_BASE, CHROMIUM_VERSION, hostSpec } from "./runtime.js";
export type { ProgressCb, HostSpec, Archive } from "./runtime.js";
export { Profile, FingerprintLibrary, userDataDir, applyEngineVersion } from "./profile.js";
export { Browser, BrowserSession } from "./browser.js";
export type { LaunchOptions, WebRtcMode, ScreenMode } from "./browser.js";
export { parseProxy, probeProxy, probeTls, probeUdp, probeUdpReach, proxyTlsArgs, proxyToArg, proxyViaTls, udpReach } from "./proxy.js";
export type { ParsedProxy, TlsReach, UdpReach } from "./proxy.js";
export { checksProxyRoots, PROXY_TLS_MARKER } from "./engineCaps.js";
export { EMBEDDED_ROOTS, PROXY_TLS_ROOTS_ENV, ProxyTlsError, connectProxyTls, readProxyTlsSticky, secureProxySocket, } from "./proxyTls.js";
export type { ProxyTlsOptions, ProxyTlsSticky, ProxyTlsTrust } from "./proxyTls.js";
export { randomizeDeviceClaims, randomizeHardware, randomizePlatformVersion, settlePlatformVersion, MAC_HW_CONFIGS, X86_CORES, MACOS_PLATFORM_VERSIONS, WINDOWS_PLATFORM_VERSIONS, LINUX_PLATFORM_VERSIONS, } from "./randomize.js";
export { hostLogicalCores, hostRamGb, hostRamBucketGb, hostScreenSize, } from "./host.js";
export type { Size } from "./host.js";
export { applyScreenStrategy, defaultScreenModeFor } from "./screen.js";
export type { ScreenStrategy } from "./screen.js";
export { geoCheckVia } from "./geo.js";
export type { GeoInfo, GeoProvider } from "./geo.js";
export { hasAutoFields, resolveAutoFields } from "./autoResolve.js";
export { Motion } from "./motion.js";
export type { MouseButton, ScreenAngle, OrientationResult } from "./motion.js";
//# sourceMappingURL=index.d.ts.map