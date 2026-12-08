/** The UI pack desktop Chrome picks for an OS language: es-PE gives es-419. */
export declare function chromePack(tag: string): string;
/** navigator.languages for `tag`: the tag in front of its pack's default list (Chrome's
 *  PrependToAcceptLanguagesIfNecessary). A tag that leads its pack gives that list unchanged. */
export declare function chromeLanguages(tag: string): string[];
/** The Accept-Language header Chrome sends for a list (ExpandLanguageList, then q-values). */
export declare function acceptLanguageHeader(languages: string[]): string;
//# sourceMappingURL=languages.d.ts.map