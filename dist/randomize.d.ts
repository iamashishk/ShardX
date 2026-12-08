export declare const MACOS_PLATFORM_VERSIONS: readonly string[];
export declare const WINDOWS_PLATFORM_VERSIONS: readonly string[];
export declare const LINUX_PLATFORM_VERSIONS: readonly string[];
/** A version Chrome on Android reports: the release as "<major>.0.0". */
export declare function isAndroidRelease(version: string): boolean;
type HwPair = readonly [cores: number, gib: number];
export declare const MAC_HW_CONFIGS: Readonly<Record<string, readonly HwPair[]>>;
/** Real x86 logical-core counts (SMT + Intel hybrid). Same array as lib.rs. */
export declare const X86_CORES: readonly number[];
/**
 * Mutates in-place: pick fresh `navigator.platform_version` (+ mirror to client_hints).
 * A Mac gets only versions its claimed chip can run.
 */
export declare function randomizePlatformVersion(cfg: Record<string, unknown>): void;
/**
 * Mutates in-place: a Windows or macOS `platform_version` Chrome could not
 * report (Windows 13/16/17, a two-part macOS version, an M4 on 14.x) becomes
 * the nearest one it can, in navigator and client_hints alike. Deterministic,
 * so launch applies it every time. Linux is left to the engine. Returns
 * whether anything changed. SDK equivalent of the launcher's function of the
 * same name.
 */
export declare function settlePlatformVersion(cfg: Record<string, unknown>): boolean;
/**
 * Mutates in-place: pick fresh (hardware_concurrency, device_memory).
 *
 * macOS: curated MAC_HW_CONFIGS table by profile id.
 * Windows / Linux: bracket the host CPU count within [C-4, C+2] from
 * X86_CORES; floor device_memory by core count (>=12 → 16, else 8) and
 * cap by `hostRamBucketGb()`.
 */
export declare function randomizeHardware(cfg: Record<string, unknown>, profileId?: string): void;
/**
 * Audio rate, uvpa and rtt for a NEW desktop profile, by the claimed OS.
 * Mirrors `randomize_device_claims` in src-tauri/src/lib.rs (#217). A phone
 * keeps its template's values.
 */
export declare function randomizeDeviceClaims(cfg: Record<string, unknown>): void;
export {};
//# sourceMappingURL=randomize.d.ts.map