import { type GeoInfo } from "./geo.js";
import type { ParsedProxy } from "./proxy.js";
/** ISO-3166 alpha-2 → the language a Chrome there shows.  Ported 1:1 from
 *  launcher's Rust `country_to_locale` (src-tauri/src/space/local/proxy.rs).
 *  Hispanic America is es-419: Chrome has no es-MX/es-PE pack (#214). */
export declare function countryToLocale(cc: string): string;
/** Country → IANA timezone fallback for providers that omit timezone.
 *  Ported 1:1 from launcher's Rust `country_to_timezone`. */
export declare function countryToTimezone(cc: string): string;
export declare function hasAutoFields(cfg: Record<string, unknown>): boolean;
/**
 * Apply the launcher's "auto" resolution. Returns the config (mutated in place)
 * plus the GeoInfo that fed the resolution, or null geo when both proxy +
 * direct probes failed and the host fallback was used.
 */
export declare function resolveAutoFields(cfg: Record<string, unknown>, proxy: ParsedProxy | null, directProvider?: {
    url: string;
    callback: Function;
} | null): Promise<{
    config: Record<string, unknown>;
    geo: GeoInfo | null;
} | null>;
//# sourceMappingURL=autoResolve.d.ts.map