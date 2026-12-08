import type { Page } from "patchright";
export type MouseButton = "left" | "middle" | "right";
/** 0, 90, 180 or 270, clockwise from the orientation the profile was written in. */
export type ScreenAngle = 0 | 90 | 180 | 270;
export interface OrientationResult {
    angle: number;
    type: string;
    screenWidth: number;
    screenHeight: number;
    durationMs: number;
}
export declare class Motion {
    private readonly session;
    private constructor();
    /** Open a CDP session on `page` for the domain. */
    static attach(page: Page): Promise<Motion>;
    private call;
    /** Where the cursor starts. Not a movement — call it before anything else,
     *  since a guessed origin produces the wrong duration and curve. */
    createPointer(x: number, y: number, opts?: {
        paceScale?: number;
        seed?: number;
    }): Promise<void>;
    /** Move along a human trajectory. `targetWidth` is the element's real width;
     *  it feeds Fitts's law, so a small target genuinely takes longer. */
    glideTo(x: number, y: number, targetWidth?: number): Promise<number>;
    /** Press and release where the pointer already is. */
    tap(opts?: {
        button?: MouseButton;
        clickCount?: number;
    }): Promise<number>;
    /** Press here, travel with the button held, release there. */
    dragTo(x: number, y: number, opts?: {
        targetWidth?: number;
        button?: MouseButton;
    }): Promise<number>;
    /** Scroll under the pointer with the device the profile's platform implies —
     *  a trackpad on macOS, a notched wheel elsewhere. Does not move the pointer. */
    wheel(deltaY: number, deltaX?: number): Promise<number>;
    /** Type into whatever has focus, key by key. `allowTypos` lets the profile
     *  make and correct a mistake, which changes the value that lands. */
    enterText(text: string, allowTypos?: boolean): Promise<number>;
    /** One named key ("Enter", "Tab", "ArrowDown") or a printable character,
     *  which resolves through the profile's own keyboard layout. */
    pressKey(key: string, modifiers?: string[]): Promise<number>;
    destroyPointer(): Promise<void>;
    /** `targetWidth` defaults to 44 in the core — the smallest tappable target. */
    touchTap(x: number, y: number, opts?: {
        targetWidth?: number;
        tapCount?: number;
    }): Promise<number>;
    /** The phone's context menu. `holdMs` is floored above the browser's own
     *  long-press threshold — a shorter hold is a slow tap, and yields a click. */
    touchLongPress(x: number, y: number, holdMs?: number): Promise<number>;
    /** `flick` lifts the finger while it is still moving, which is what flings
     *  the page. Omit it to let the profile decide. */
    touchSwipe(fromX: number, fromY: number, toX: number, toY: number, flick?: boolean): Promise<number>;
    /** Drag, not scroll: the contact stays still until the long-press timers have
     *  fired, which is when a page's drag-and-drop starts. */
    touchDrag(fromX: number, fromY: number, toX: number, toY: number, holdMs?: number): Promise<number>;
    /** Above 1 spreads, below 1 pinches. Fails rather than delivering a gesture
     *  below the browser's recognition thresholds, which would zoom nothing. */
    pinch(x: number, y: number, scale: number, rotation?: number): Promise<number>;
    /** Turn the phone. Physical: the sensors move first and the picture commits
     *  at the end, so `screen.width` read after this resolves is already turned. */
    setOrientation(angle: ScreenAngle, turnMs?: number): Promise<OrientationResult>;
    detach(): Promise<void>;
}
//# sourceMappingURL=motion.d.ts.map