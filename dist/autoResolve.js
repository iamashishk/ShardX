// Resolve `"auto"` sentinels in a profile config — port of
// `resolve_auto_fields` in `src-tauri/src/launch.rs`. Reads the live geo
// (through the bound proxy when present, direct otherwise), falls back to
// the host TZ/locale on failure, then mutates `cfg` in place to write
// concrete timezone / navigator.language / accept_language / languages /
// icu_locale / geolocation values.
import { readlinkSync } from "node:fs";
import { geoCheckVia } from "./geo.js";
import { acceptLanguageHeader, chromeLanguages } from "./languages.js";
/** ISO-3166 alpha-2 → the language a Chrome there shows.  Ported 1:1 from
 *  launcher's Rust `country_to_locale` (src-tauri/src/space/local/proxy.rs).
 *  Hispanic America is es-419: Chrome has no es-MX/es-PE pack (#214). */
export function countryToLocale(cc) {
    return CC_TO_LOCALE[(cc ?? "").toUpperCase()] ?? "en-US";
}
const ES_419 = ["MX", "AR", "CO", "CL", "PE", "VE", "EC", "BO", "PY", "UY", "CR", "PA", "DO", "GT", "HN", "SV", "NI", "PR", "CU"];
// Chrome has one Arabic pack, "ar", and no regional Arabic in its language list.
const AR = ["SA", "AE", "EG", "IQ", "JO", "KW", "QA", "BH", "OM", "YE", "LY", "SY", "SD", "PS", "DZ", "MA", "TN"];
const CC_TO_LOCALE = {
    US: "en-US", GB: "en-GB", UK: "en-GB", CA: "en-CA",
    AU: "en-AU", NZ: "en-NZ", IE: "en-IE", ZA: "en-ZA", IN: "en-IN",
    DE: "de-DE", LI: "de-DE", AT: "de-AT", CH: "de-CH",
    FR: "fr-FR", MC: "fr-FR", BE: "fr-BE", LU: "fr-LU",
    ES: "es-ES", ...Object.fromEntries(ES_419.map((cc) => [cc, "es-419"])),
    IT: "it-IT", SM: "it-IT", VA: "it-VA", NL: "nl-NL", PL: "pl-PL",
    BR: "pt-BR", PT: "pt-PT", AO: "pt-PT", MZ: "pt-PT",
    RO: "ro-RO", MD: "ro-RO", RU: "ru-RU", BY: "be-BY", UA: "uk-UA",
    TR: "tr-TR", GR: "el-GR", CY: "el-GR",
    CZ: "cs-CZ", SK: "sk-SK", HU: "hu-HU",
    SE: "sv-SE", FI: "fi-FI", NO: "nb-NO", DK: "da-DK",
    EE: "et-EE", LV: "lv-LV", LT: "lt",
    BG: "bg-BG", HR: "hr-HR", SI: "sl-SI", RS: "sr-RS",
    AL: "sq-AL", AD: "ca-AD", IS: "is-IS", ME: "sr-ME", MK: "mk-MK", MT: "mt-MT",
    IL: "he-IL",
    ...Object.fromEntries(AR.map((cc) => [cc, "ar"])),
    IR: "fa", AF: "fa",
    ID: "id-ID", MY: "ms-MY", PH: "fil-PH", VN: "vi-VN", TH: "th-TH",
    CN: "zh-CN", HK: "zh-HK", TW: "zh-TW", MO: "zh-MO",
    JP: "ja-JP", KR: "ko-KR", KP: "ko-KP",
    AM: "hy-AM", AZ: "az-AZ", BD: "bn-BD", BN: "ms-BN", GE: "ka-GE",
    KG: "ky-KG", KH: "km-KH", KZ: "kk-KZ", LA: "lo-LA", LB: "ar",
    LK: "si-LK", MM: "my-MM", MN: "mn-MN", NP: "ne-NP", PK: "ur-PK",
    SG: "en-SG", TJ: "tg-TJ", TM: "tk-TM", UZ: "uz-UZ",
    GY: "en-GY", SR: "nl-SR",
    BW: "en-BW", CM: "fr-CM", ET: "am-ET", GH: "en-GH", KE: "sw-KE",
    MU: "en-MU", NA: "en-NA", NG: "en-NG", RW: "rw-RW", SN: "fr-SN",
    TZ: "sw-TZ", UG: "en-UG", ZM: "en-ZM", ZW: "en-ZW",
    FJ: "en-FJ", PG: "en-PG", WS: "sm-WS",
};
/** Country → IANA timezone fallback for providers that omit timezone.
 *  Ported 1:1 from launcher's Rust `country_to_timezone`. */
export function countryToTimezone(cc) {
    return CC_TO_TZ[(cc ?? "").toUpperCase()] ?? "UTC";
}
const CC_TO_TZ = {
    US: "America/New_York", CA: "America/Toronto",
    GB: "Europe/London", UK: "Europe/London",
    DE: "Europe/Berlin", FR: "Europe/Paris", ES: "Europe/Madrid",
    IT: "Europe/Rome", NL: "Europe/Amsterdam", PL: "Europe/Warsaw",
    PT: "Europe/Lisbon", RO: "Europe/Bucharest", RU: "Europe/Moscow",
    UA: "Europe/Kyiv", TR: "Europe/Istanbul", GR: "Europe/Athens",
    CZ: "Europe/Prague", HU: "Europe/Budapest",
    SE: "Europe/Stockholm", FI: "Europe/Helsinki",
    NO: "Europe/Oslo", DK: "Europe/Copenhagen",
    CH: "Europe/Zurich", AT: "Europe/Vienna",
    BR: "America/Sao_Paulo", AR: "America/Argentina/Buenos_Aires",
    MX: "America/Mexico_City",
    AU: "Australia/Sydney", NZ: "Pacific/Auckland",
    IN: "Asia/Kolkata", ID: "Asia/Jakarta", MY: "Asia/Kuala_Lumpur",
    SG: "Asia/Singapore", TH: "Asia/Bangkok", VN: "Asia/Ho_Chi_Minh",
    CN: "Asia/Shanghai", HK: "Asia/Hong_Kong", TW: "Asia/Taipei",
    JP: "Asia/Tokyo", KR: "Asia/Seoul",
    IL: "Asia/Jerusalem", SA: "Asia/Riyadh", AE: "Asia/Dubai",
    // Every country CC_TO_LOCALE names has a zone here, so none starts on UTC.
    IE: "Europe/Dublin", ZA: "Africa/Johannesburg", LI: "Europe/Vaduz",
    MC: "Europe/Monaco", BE: "Europe/Brussels", SM: "Europe/San_Marino",
    SK: "Europe/Bratislava", MD: "Europe/Chisinau", BY: "Europe/Minsk",
    CY: "Asia/Nicosia", EE: "Europe/Tallinn", LV: "Europe/Riga",
    LT: "Europe/Vilnius", BG: "Europe/Sofia", HR: "Europe/Zagreb",
    SI: "Europe/Ljubljana", RS: "Europe/Belgrade", CO: "America/Bogota",
    CL: "America/Santiago", PE: "America/Lima", VE: "America/Caracas",
    EC: "America/Guayaquil", BO: "America/La_Paz", PY: "America/Asuncion",
    UY: "America/Montevideo", CR: "America/Costa_Rica", PA: "America/Panama",
    DO: "America/Santo_Domingo", GT: "America/Guatemala", HN: "America/Tegucigalpa",
    SV: "America/El_Salvador", NI: "America/Managua", PR: "America/Puerto_Rico",
    CU: "America/Havana", AO: "Africa/Luanda", MZ: "Africa/Maputo",
    EG: "Africa/Cairo", IQ: "Asia/Baghdad", JO: "Asia/Amman",
    KW: "Asia/Kuwait", QA: "Asia/Qatar", BH: "Asia/Bahrain",
    OM: "Asia/Muscat", YE: "Asia/Aden", LY: "Africa/Tripoli",
    SY: "Asia/Damascus", SD: "Africa/Khartoum", PS: "Asia/Hebron",
    IR: "Asia/Tehran", PH: "Asia/Manila",
    // Extra countries from broader locale coverage.
    AD: "Europe/Andorra", AL: "Europe/Tirane", IS: "Atlantic/Reykjavik",
    LU: "Europe/Luxembourg", ME: "Europe/Podgorica", MK: "Europe/Skopje",
    MT: "Europe/Malta", VA: "Europe/Vatican", AF: "Asia/Kabul",
    AM: "Asia/Yerevan", AZ: "Asia/Baku", BD: "Asia/Dhaka", BN: "Asia/Brunei",
    GE: "Asia/Tbilisi", KG: "Asia/Bishkek", KH: "Asia/Phnom_Penh",
    KP: "Asia/Pyongyang", KZ: "Asia/Almaty", LA: "Asia/Vientiane",
    LB: "Asia/Beirut", LK: "Asia/Colombo", MM: "Asia/Yangon", MN: "Asia/Ulaanbaatar",
    MO: "Asia/Macau", NP: "Asia/Kathmandu", PK: "Asia/Karachi",
    TJ: "Asia/Dushanbe", TM: "Asia/Ashgabat", UZ: "Asia/Tashkent",
    GY: "America/Guyana", SR: "America/Paramaribo",
    DZ: "Africa/Algiers", MA: "Africa/Casablanca", TN: "Africa/Tunis",
    BW: "Africa/Gaborone", CM: "Africa/Douala", ET: "Africa/Addis_Ababa",
    GH: "Africa/Accra", KE: "Africa/Nairobi", MU: "Indian/Mauritius",
    NA: "Africa/Windhoek", NG: "Africa/Lagos", RW: "Africa/Kigali",
    SN: "Africa/Dakar", TZ: "Africa/Dar_es_Salaam", UG: "Africa/Kampala",
    ZM: "Africa/Lusaka", ZW: "Africa/Harare",
    FJ: "Pacific/Fiji", PG: "Pacific/Port_Moresby", WS: "Pacific/Apia",
};
export function hasAutoFields(cfg) {
    if (cfg["timezone"] === "auto")
        return true;
    const nav = cfg["navigator"];
    if (nav && nav["language"] === "auto")
        return true;
    const geo = cfg["geolocation"];
    if (geo && typeof geo === "object" && geo["mode"] === "auto")
        return true;
    return false;
}
function hostTimezone() {
    const tz = (process.env.TZ ?? "").trim();
    if (tz && tz.includes("/"))
        return tz;
    try {
        const target = readlinkSync("/etc/localtime");
        for (const prefix of ["/usr/share/zoneinfo/", "/var/db/timezone/zoneinfo/"]) {
            const i = target.indexOf(prefix);
            if (i >= 0)
                return target.slice(i + prefix.length);
        }
    }
    catch { /* not a symlink / not unix */ }
    try {
        return Intl.DateTimeFormat().resolvedOptions().timeZone || null;
    }
    catch {
        return null;
    }
}
function hostLocale() {
    for (const v of [process.env.LANG, process.env.LC_ALL, process.env.LC_MESSAGES]) {
        if (!v)
            continue;
        const stripped = v.split(".", 1)[0].replace(/_/g, "-");
        if (stripped.includes("-"))
            return stripped;
    }
    return "en-US";
}
/**
 * Apply the launcher's "auto" resolution. Returns the config (mutated in place)
 * plus the GeoInfo that fed the resolution, or null geo when both proxy +
 * direct probes failed and the host fallback was used.
 */
export async function resolveAutoFields(cfg, proxy, directProvider = null) {
    const wantTz = cfg["timezone"] === "auto";
    const nav = cfg["navigator"];
    const wantLang = !!(nav && nav["language"] === "auto");
    const geoCfg = cfg["geolocation"];
    const wantGeo = !!(geoCfg && typeof geoCfg === "object" && geoCfg["mode"] === "auto");
    if (!wantTz && !wantLang && !wantGeo)
        return null;
    let geo = null;
    if (proxy) {
        try {
            geo = await geoCheckVia(proxy, "ip-api.com", directProvider);
        }
        catch {
            geo = null;
        }
    }
    if (!geo) {
        try {
            geo = await geoCheckVia(null, "ip-api.com", directProvider);
        }
        catch {
            geo = null;
        }
    }
    let resolvedTz;
    let resolvedLocale;
    let lat;
    let lng;
    if (geo) {
        // Timezone: always from API. If the provider didn't return one,
        // fall back to the country-code table — NOT the host TZ (would
        // leak the launcher's real zone).
        resolvedTz = geo.timezone || countryToTimezone(geo.countryCode);
        resolvedLocale = countryToLocale(geo.countryCode);
        lat = geo.latitude !== 0 ? geo.latitude : null;
        lng = geo.longitude !== 0 ? geo.longitude : null;
    }
    else {
        resolvedTz = hostTimezone() ?? "UTC";
        resolvedLocale = hostLocale();
        lat = null;
        lng = null;
    }
    if (wantTz)
        cfg["timezone"] = resolvedTz;
    if (wantLang) {
        // Chrome's own list for that language, not a fixed English tail (#214).
        const languages = chromeLanguages(resolvedLocale);
        const accept = acceptLanguageHeader(languages);
        const navObj = (cfg["navigator"] ??= {});
        navObj["language"] = resolvedLocale;
        navObj["accept_language"] = accept;
        navObj["languages"] = languages;
        // Always overwrite — matches launch.rs (even hardcoded values are replaced).
        cfg["icu_locale"] = resolvedLocale;
    }
    if (wantGeo) {
        if (lat !== null && lng !== null) {
            cfg["geolocation"] = {
                mode: "manual",
                latitude: lat,
                longitude: lng,
                accuracy: 50.0,
            };
        }
        else {
            delete cfg["geolocation"];
        }
    }
    return { config: cfg, geo };
}
//# sourceMappingURL=autoResolve.js.map