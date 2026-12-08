import { type ChildProcess } from "node:child_process";
import { type GeoInfo } from "./geo.js";
import { Profile } from "./profile.js";
import { type Runtime } from "./runtime.js";
import { type ScreenStrategy } from "./screen.js";
export type WebRtcMode = "auto" | "block" | "tcp_only";
/** Legacy alias retained for back-compat; prefer `ScreenStrategy`. */
export type ScreenMode = ScreenStrategy;
export interface LaunchOptions {
    /** When true, force install(); when omitted, skip if a local manifest exists. */
    checkInstalled?: boolean;
    /** Optional custom geolocation provider used instead of ip-api.com. */
    geoProvider?: {
        url: string;
        callback: Function;
    } | null;
    /** "args" returns argv + binaryPath without launching the real browser. */
    returnMode?: "browser" | "args";
    proxy?: string;
    cdp?: boolean;
    /** true, or "light": headless in one process, about half the memory (a page crash closes the browser). */
    headless?: boolean | "light";
    /** A window without the browser's idle pages (spare tab process, Gemini, preloaded popups). */
    lean?: boolean;
    extraArgs?: string[];
    /** Claim the protected-video support a phone has. Mobile profiles only. */
    androidMedia?: boolean;
    /** No profile name in the address bar and the window title. */
    hideProfileName?: boolean;
    env?: Record<string, string>;
    webrtc?: WebRtcMode;
    webrtcPublicIp?: string;
    /** Override the UDP-probe auto-decision. */
    quic?: boolean;
    /** TLS to an HTTP proxy (same port, `https://` to the engine): undefined = when the TLS check
     *  passes, true = always (the engine refuses a bad certificate itself), false = never. An
     *  engine without the ShardX proxy roots (158.0.8127.36) gets no TLS either way: a warning
     *  for `true`. An https:// proxy is always TLS. */
    proxyTls?: boolean;
    /** Defaults to "cap_to_host" on macOS, "use_host" on Win/Linux. A phone always keeps its own screen. */
    screenMode?: ScreenStrategy;
    probeTimeoutMs?: number;
    /** Custom user-data-dir root. Defaults to ./shardx-profiles/<id>/. */
    userDataDir?: string;
}
/**
 * Ask the browser to quit with CDP `Browser.close`, the way the launcher closes a
 * profile: it writes out what pages saved and exits, where a signal on Windows
 * ends it on the spot (#130). One masked text frame over a plain socket: Node
 * has no WebSocket before 22. Resolves true when the request went out.
 */
export declare function closeOverCdp(wsUrl: string, timeoutMs?: number): Promise<boolean>;
export declare class BrowserSession {
    readonly pid: number;
    readonly userDataDir: string;
    readonly cdpUrl: string | null;
    readonly process: ChildProcess;
    readonly proxyUdpMs: number | null;
    readonly quicEnabled: boolean;
    readonly webrtcMode: WebRtcMode;
    readonly geo: GeoInfo | null;
    /** TLS to the proxy: the engine got `https://`. */
    readonly proxyTls: boolean;
    readonly args: string[] | undefined;
    readonly binaryPath: string | undefined;
    private _stopped;
    constructor(pid: number, userDataDir: string, cdpUrl: string | null, process: ChildProcess, proxyUdpMs?: number | null, quicEnabled?: boolean, webrtcMode?: WebRtcMode, geo?: GeoInfo | null, 
    /** TLS to the proxy: the engine got `https://`. */
    proxyTls?: boolean, args?: string[] | undefined, binaryPath?: string | undefined);
    /** Closes the browser and resolves once it has let go of the profile. */
    stop(timeoutMs?: number): Promise<void>;
    private end;
}
export declare class Browser {
    private readonly runtime;
    constructor(runtime: Runtime);
    launch(profile: Profile, opts?: LaunchOptions): Promise<BrowserSession>;
}
//# sourceMappingURL=browser.d.ts.map