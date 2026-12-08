export class Motion {
    session;
    constructor(session) {
        this.session = session;
    }
    /** Open a CDP session on `page` for the domain. */
    static async attach(page) {
        return new Motion(await page.context().newCDPSession(page));
    }
    async call(method, params = {}) {
        return (await this.session.send(method, params));
    }
    // ---- pointer ----
    /** Where the cursor starts. Not a movement — call it before anything else,
     *  since a guessed origin produces the wrong duration and curve. */
    async createPointer(x, y, opts = {}) {
        await this.call("Motion.createPointer", { x, y, ...opts });
    }
    /** Move along a human trajectory. `targetWidth` is the element's real width;
     *  it feeds Fitts's law, so a small target genuinely takes longer. */
    async glideTo(x, y, targetWidth) {
        const r = await this.call("Motion.glideTo", {
            x,
            y,
            ...(targetWidth === undefined ? {} : { targetWidth }),
        });
        return r.durationMs;
    }
    /** Press and release where the pointer already is. */
    async tap(opts = {}) {
        const r = await this.call("Motion.tap", opts);
        return r.durationMs;
    }
    /** Press here, travel with the button held, release there. */
    async dragTo(x, y, opts = {}) {
        const r = await this.call("Motion.dragTo", { x, y, ...opts });
        return r.durationMs;
    }
    /** Scroll under the pointer with the device the profile's platform implies —
     *  a trackpad on macOS, a notched wheel elsewhere. Does not move the pointer. */
    async wheel(deltaY, deltaX) {
        const r = await this.call("Motion.wheel", {
            deltaY,
            ...(deltaX === undefined ? {} : { deltaX }),
        });
        return r.durationMs;
    }
    /** Type into whatever has focus, key by key. `allowTypos` lets the profile
     *  make and correct a mistake, which changes the value that lands. */
    async enterText(text, allowTypos = false) {
        const r = await this.call("Motion.enterText", { text, allowTypos });
        return r.durationMs;
    }
    /** One named key ("Enter", "Tab", "ArrowDown") or a printable character,
     *  which resolves through the profile's own keyboard layout. */
    async pressKey(key, modifiers = []) {
        const r = await this.call("Motion.pressKey", {
            key,
            ...(modifiers.length ? { modifiers } : {}),
        });
        return r.durationMs;
    }
    async destroyPointer() {
        await this.call("Motion.destroyPointer");
    }
    // ---- touch (phone profiles only) ----
    //
    // A finger is not on the glass between commands, so unlike the pointer there
    // is nothing to create first: each call places its own contacts, plays the
    // whole gesture and lifts them.
    /** `targetWidth` defaults to 44 in the core — the smallest tappable target. */
    async touchTap(x, y, opts = {}) {
        const r = await this.call("Motion.touchTap", { x, y, ...opts });
        return r.durationMs;
    }
    /** The phone's context menu. `holdMs` is floored above the browser's own
     *  long-press threshold — a shorter hold is a slow tap, and yields a click. */
    async touchLongPress(x, y, holdMs) {
        const r = await this.call("Motion.touchLongPress", {
            x,
            y,
            ...(holdMs === undefined ? {} : { holdMs }),
        });
        return r.durationMs;
    }
    /** `flick` lifts the finger while it is still moving, which is what flings
     *  the page. Omit it to let the profile decide. */
    async touchSwipe(fromX, fromY, toX, toY, flick) {
        const r = await this.call("Motion.touchSwipe", {
            fromX,
            fromY,
            toX,
            toY,
            ...(flick === undefined ? {} : { flick }),
        });
        return r.durationMs;
    }
    /** Drag, not scroll: the contact stays still until the long-press timers have
     *  fired, which is when a page's drag-and-drop starts. */
    async touchDrag(fromX, fromY, toX, toY, holdMs) {
        const r = await this.call("Motion.touchDrag", {
            fromX,
            fromY,
            toX,
            toY,
            ...(holdMs === undefined ? {} : { holdMs }),
        });
        return r.durationMs;
    }
    /** Above 1 spreads, below 1 pinches. Fails rather than delivering a gesture
     *  below the browser's recognition thresholds, which would zoom nothing. */
    async pinch(x, y, scale, rotation) {
        const r = await this.call("Motion.pinch", {
            x,
            y,
            scale,
            ...(rotation === undefined ? {} : { rotation }),
        });
        return r.durationMs;
    }
    // ---- the handset itself ----
    /** Turn the phone. Physical: the sensors move first and the picture commits
     *  at the end, so `screen.width` read after this resolves is already turned. */
    async setOrientation(angle, turnMs) {
        return this.call("Motion.setOrientation", {
            angle,
            ...(turnMs === undefined ? {} : { turnMs }),
        });
    }
    async detach() {
        await this.session.detach().catch(() => { });
    }
}
//# sourceMappingURL=motion.js.map