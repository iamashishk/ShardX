export declare const PUB_BASE = "https://pub-e57a7c60f6934eb09a6600bf2fc59cdc.r2.dev";
export declare const CHROMIUM_VERSION = "158.0.8127.88";
/** This SDK's own version, compared against the manifest's `min_sdk_version`. */
export declare const SDK_VERSION = "2.1.8";
export declare const MANIFEST_URL = "https://raw.githubusercontent.com/ProxyShard/ShardBrowser/main/runtime.json";
export declare function defaultCacheDir(): string;
export interface Archive {
    key: string;
    label: string;
}
export interface HostSpec {
    browser: Archive;
    binarySubpath: string[];
}
export declare function hostSpec(): HostSpec;
export declare const FINGERPRINTS_ARCHIVE: Archive;
/** Library ids dropped for another GPU: the Cedar capture (a PrimeOS tablet's bare driver
 * string) became an RX 6800 on 20.11. A retired id loads its successor, and its file goes. */
export declare const RETIRED_TEMPLATES: ReadonlyMap<string, string>;
export type ProgressCb = (label: string, received: number, total: number) => void;
export declare class Runtime {
    readonly root: string;
    readonly spec: HostSpec;
    private readonly progress?;
    private readonly _profilesRoot?;
    /** Set after a successful in-process install() so subsequent launches
     *  skip the R2 HEAD round-trip (~1 s over a clean connection).  Cleared
     *  by `install({force: true})`. */
    private _checkedInProcess;
    /** Engine chromium version from the manifest (fallback to the build-time
     *  constant). Used by launch to normalise profile UA + client_hints. */
    private _chromiumVersion;
    /** GREASE brand/version from the manifest (rotates per release; can't be
     *  derived from the version number). Applied to profiles on launch. */
    private _greaseBrand?;
    private _greaseVersion?;
    /** Chrome for Android build of the engine's major, for phone profiles. */
    private _androidVersion?;
    /** The build each desktop OS is shipped, keyed as navigator.platform names it ("macOS",
     *  "Windows", "Linux"), when it is not the engine's own: 158 went out as .37 for macOS and
     *  Windows and .36 for Linux. */
    private _desktopVersions?;
    /** TLS block from the manifest (signature_algorithms / cipher_suites).
     *  Applied to profiles on launch so the JA4 hash keeps matching the Chrome
     *  version the profile claims — 152 added the ML-DSA signature schemes, and
     *  a profile still carrying the previous list is a mismatch. */
    private _tls?;
    constructor(opts?: {
        cacheDir?: string;
        progress?: ProgressCb;
        profilesDir?: string;
    });
    get manifestPath(): string;
    get logPath(): string;
    get binaryPath(): string;
    /** The Widevine CDM fetched from Google, copied into each profile at launch. */
    get widevineCacheDir(): string;
    /** proxy_tls_sticky.json: the floor of the irreversible switch of the proxy TLS check. */
    get proxyTlsStickyPath(): string;
    get fingerprintsDir(): string;
    /** Per-profile user-data-dir root. Defaults to `<cacheDir>/profiles/`;
     *  override via `new ShardX({ profilesDir })` or per-launch
     *  `userDataDir`. Resolved path is logged at launch time. */
    get profilesRoot(): string;
    get installed(): boolean;
    /** Engine chromium version (manifest-driven; set on install()). */
    get chromiumVersion(): string;
    /** GREASE brand from the manifest (e.g. "Not)A;Brand"); set on install(). */
    get greaseBrand(): string | undefined;
    /** GREASE version from the manifest (e.g. "24"); set on install(). */
    get greaseVersion(): string | undefined;
    /** Chrome for Android build phone profiles report; set on install(). */
    get androidChromiumVersion(): string | undefined;
    /** The build each desktop OS reports, keyed as navigator.platform names it; set on install(). */
    get desktopChromiumVersions(): Record<string, string> | undefined;
    /** The build a profile of this platform reports instead of `chromiumVersion`, if any. */
    claimedChromiumVersion(platform: string, mobile: boolean): string | undefined;
    /** TLS overrides from the manifest; set on install(). */
    get tls(): Record<string, unknown> | undefined;
    /** Chromium version of the engine actually on disk (mac Framework
     *  `Versions/<ver>/`, win `<ver>.manifest`), or undefined on Linux. */
    private installedEngineVersion;
    /** Effective installed version. Trusts the version recorded at install time
     *  (authoritative — written only after a successful extract) over re-reading
     *  it off disk, which can carry stale files from a previous version. On-disk
     *  detection is the fallback for legacy installs with no recorded version. */
    private effectiveInstalledVersion;
    /** Build stamp on disk: `<engine>/shardx-build` when the archive ships one,
     *  else what was recorded at install time. */
    private installedEngineBuild;
    /** Dotted-numeric compare; non-numeric parts count as 0. */
    private static versionLt;
    /** Chromium version, `engine_build`, or the archive hash — any one of them
     *  means the engine moved. An unknown local value is not a mismatch. */
    private engineOutdated;
    installLog(...args: any[]): void;
    private loadManifest;
    checkManifest(): boolean;
    private saveManifest;
    install(opts?: {
        force?: boolean;
    }): Promise<void>;
    /** Another process may have swapped the engine since this one checked: the
     *  version profiles claim follows the engine on disk, from its record. */
    private adoptInstalled;
    private installLocked;
    /** Fetch the version manifest (GitHub raw) — one request that yields every
     *  archive's current etag + the chromium version, replacing per-archive HEADs
     *  against R2/S3. Empty archives / undefined version when unreachable. */
    private fetchManifest;
    /** Downloads `arch` beside `dest` and returns where it landed, with its etag.
     *  `unpacks`: refused before a byte is written when the disk cannot also
     *  hold it unpacked beside what is installed. */
    private download;
    /** Unpacks an archive `download` left behind, and removes it. */
    private extractArchive;
    /** Brings the engine to the archive the manifest offers (`wanted`: its etag,
     *  when known). A checked tree an earlier run staged is used as it is; else
     *  the archive is downloaded and staged. Returns the etag that went in. */
    private installEngine;
    /** Unpacks the engine archive at `tmp` into the staging folder beside the
     *  live engine and checks every file the archive lists. Nothing installed is
     *  touched: the tree waits there, noted, until `swapStaged` moves it in. The
     *  archive is removed either way. */
    stageEngine(tmp: string, etag: string): void;
    /** Swaps the staged tree in. Refused while processes run from the engine;
     *  every refusal keeps the staged tree for the next run. */
    swapStaged(lock?: InstallLock): void;
    private installFingerprints;
}
/** What the install asks the OS; tests swap in their own. */
export declare const engineHooks: {
    freeBytes: typeof freeBytes;
    processesUnder: typeof processesUnder;
};
/** The file operations an engine swap makes; tests hand in failing ones.
 *  `tries`: how often a rename Windows refuses for a moment is tried. */
export interface SwapFs {
    rename(from: string, to: string): void;
    rm(path: string): void;
    tries?: number;
}
/** Files and links under `dir`, links not followed. */
export declare function countFiles(dir: string): number;
/** Puts `<root>/.<top>.previous` back when a run died between the two renames
 *  of an update (or could not undo the first) — only as its journal left it,
 *  and only whole. Any other copy is a leftover and goes: one a cleanup left
 *  half removed never stands in for a missing engine. True when put back. */
export declare function recoverEngine(root: string, top: string, fs?: SwapFs): boolean;
/** Swaps the complete tree at `staged` in for `<root>/<top>`: live → previous,
 *  staged → live, the first undone if the second fails. Any failure leaves the
 *  engine that was there (or `.previous` with its journal, put back by the
 *  next install()). */
export declare function swapEngineTree(root: string, top: string, staged: string, fs?: SwapFs): void;
/** Bytes the current user may still write on the disk holding `dir`. */
export declare function freeBytes(dir: string): number | undefined;
/** How many processes run from `dir`. On macOS and Linux a swap would pull
 *  the files from under them; on Windows the files a running browser holds
 *  open make the rename fail. */
export declare function processesUnder(dir: string): number;
/** One install at a time over a cache dir, across processes and the three
 *  SDKs (same file, same rules). A holder that died is taken over. */
export declare class InstallLock {
    readonly path: string;
    readonly token: string;
    private constructor();
    static acquire(root: string, opts?: {
        pollMs?: number;
    }): Promise<InstallLock>;
    /** Still ours: nobody took it over as stale. */
    held(): boolean;
    release(): void;
}
export declare function pidAlive(pid: unknown): boolean;
/** How long a profile is waited for after its browser is asked to close: its last processes
 *  ending, an antivirus reading a file Windows will not delete meanwhile. */
export declare const PROFILE_RELEASE_WAIT_MS = 10000;
/** A browser holds `udd`, read as Chromium reads its lock: Windows keeps `lockfile` open
 *  for reading only; elsewhere `SingletonLock` links to "<host>-<pid>" of a live process here. */
export declare function profileInUse(udd: string): boolean;
/** True once no browser holds `udd`; false if one still does after `waitMs`. */
export declare function waitProfileReleased(udd: string, waitMs: number): Promise<boolean>;
/** Removes a profile's folder for good, or throws: a browser still closing on it and files
 *  Windows holds a moment longer are waited out, never skipped. */
export declare function removeProfileDir(dir: string, waitMs?: number, rm?: (p: string) => void): void;
interface ZipListing {
    names: string[];
    unpacked: number;
}
/** The archive's own table of contents, read from its end without loading the
 *  rest: entry names and the bytes they unpack to. Throws when there is none. */
export declare function zipListing(path: string): ZipListing;
export {};
//# sourceMappingURL=runtime.d.ts.map