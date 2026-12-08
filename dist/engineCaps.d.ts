/** The engine's --shardx-proxy-tls-floor: an engine with it checks a proxy's certificate against
 *  the ShardX proxy roots; an older one (158.0.8127.36 and before) checks it against the system
 *  roots and refuses ours (ERR_PROXY_CERTIFICATE_INVALID). Never change it. */
export declare const PROXY_TLS_MARKER: Buffer<ArrayBuffer>;
/** Whether an http:// proxy may go to the engine at `binary` as https://. Unknown (no engine,
 *  unreadable) counts as an older engine. */
export declare function checksProxyRoots(binary: string): boolean;
/** `marker` in every file the engine may run its code from. One read per engine version: the
 *  answer is kept against the size and mtime of every file that was read. */
export declare function hasMarker(binary: string, marker: Buffer): boolean;
/** Every file the engine may run its code from: each version of the macOS framework named after
 *  the stub, each Windows chrome.dll beside chrome.exe or in a version folder, else the binary. */
export declare function codeFiles(binary: string): string[];
/** Streams the file, so a 300 MB engine never sits in memory at once. */
export declare function fileContains(path: string, needle: Buffer, chunk?: number): boolean;
//# sourceMappingURL=engineCaps.d.ts.map