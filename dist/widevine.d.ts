import type { ParsedProxy } from "./proxy.js";
/** Widevine's component id: the SHA-256 of its signing key, a..p. */
export declare const WIDEVINE_ID = "oimompecagnajdejgnnjijobebaeigek";
export declare const UPDATE_URL = "https://update.googleapis.com/service/update2/json";
/** How often the cached CDM is checked against Google's, as Chrome checks its components. */
export declare const WIDEVINE_RECHECK_MS: number;
/** How long a start waits for a first CDM; it starts without one after that. */
export declare const WIDEVINE_FIRST_WAIT_MS = 45000;
/** This computer as Chrome's updater names it: @os, os.platform, arch, os.arch. */
export declare function updaterPlatform(plat?: string, cpu?: string): [string, string, string, string];
/** The OS release Chrome sends: the server answers "noupdate" without one. */
export declare function osVersion(): string;
/** The update check, as Chrome 158's component updater sends it (protocol 4.0). */
export declare function requestBody(chrome: string, have: string | undefined, background: boolean): Record<string, unknown>;
/** What the server offered: the version, its https download urls, hash and size. */
export interface Offer {
    version: string;
    urls: string[];
    sha256: string;
    size: number;
}
/** null for "noupdate"; throws for anything else that is not an offer. */
export declare function parseOffer(text: string): Offer | null;
/** Why a package was refused; `code` names the case as crx.rs does. */
export declare class CrxReject extends Error {
    readonly code: string;
    constructor(code: string, message: string);
}
export interface CrxExpect {
    id?: string;
    sha256?: string;
    size?: number;
}
export interface CrxVerified {
    crxId: string;
    developerKey: Buffer;
    archiveOffset: number;
    sha256: string;
}
/** The first 16 bytes of a hash, one letter a..p per nibble. */
export declare function idFromHash(hash: Uint8Array): string;
/** The id a public key (SubjectPublicKeyInfo DER) gives. */
export declare function idFromKey(spki: Uint8Array): string;
/** Every proof must verify and one must be the developer's key for the signed id. */
export declare function verifyCrx(bytes: Buffer, expect?: CrxExpect): CrxVerified;
/** Fetches the current CDM into `cache` when the server has a newer one than
 *  `have`. Returns the version put there, or null when `have` is current. A
 *  background check never keeps the process alive; a first one does. */
export declare function fetchWidevine(proxy: ParsedProxy | null, chrome: string, have: string | undefined, cache: string, background: boolean, signal?: AbortSignal, updateUrl?: string): Promise<string | null>;
/** Version string as numbers, so "4.10.2891.0" sorts above "4.9.9999.0". */
export declare function compareCdmVersions(a: string, b: string): number;
export declare function cdmVersionOf(dir: string): string | undefined;
export type WidevineFetcher = typeof fetchWidevine;
/** A first CDM is waited for (up to 45 s); a cached one is checked for a newer
 *  build in the background, every 5 hours. `cache` is `<cacheDir>/widevine-cdm`. */
export declare function ensureWidevine(cache: string, chrome: string, proxy: ParsedProxy | null, opts?: {
    fetcher?: WidevineFetcher;
    firstWaitMs?: number;
    updateUrl?: string;
}): Promise<void>;
/** Take a CDM the engine fetched for itself into the cache when it is newer,
 *  so the next profile starts with it. Returns the version taken, if any. */
export declare function harvestWidevine(cache: string, udd: string): string | undefined;
/** Copies the cached CDM into `<udd>/WidevineCdm/<version>/`, the layout
 *  Chromium's component installer reads, and writes the Linux hint. Returns
 *  the version folder, or undefined while nothing is cached. */
export declare function installWidevine(cache: string, udd: string): string | undefined;
/** The hint Chrome on Linux loads its component CDM from at start, before the
 *  sandbox closes; harmless on other platforms. */
export declare function writeWidevineHint(root: string, versioned: string): void;
//# sourceMappingURL=widevine.d.ts.map