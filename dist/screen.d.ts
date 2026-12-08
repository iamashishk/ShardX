export type ScreenStrategy = "profile" | "cap_to_host" | "use_host";
export declare function applyScreenStrategy(cfg: Record<string, unknown>, mode: ScreenStrategy | string): void;
/** A window bigger than its screen's work area shrinks to fit (#215), as the launcher's
 *  `fit_window_to_screen`: outer within avail, inner within outer, the browser's chrome kept. */
export declare function fitWindowToScreen(cfg: Record<string, unknown>): boolean;
/** Map `navigator.platform` → the launcher's default screen mode. A phone is "profile"
 *  whatever its platform says: an imported one can say plain "Linux". */
export declare function defaultScreenModeFor(platform: string, mobile?: boolean): ScreenStrategy;
//# sourceMappingURL=screen.d.ts.map