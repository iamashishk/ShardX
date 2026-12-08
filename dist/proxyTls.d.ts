import { type TLSSocket } from "node:tls";
import { X509Certificate } from "node:crypto";
import { type Socket } from "node:net";
/** The two public ShardX roots, PEM: primary ("ShardX Proxy Root A", SHA-256 A2:06:B8:58…29:B7),
 *  then backup ("ShardX Proxy Root B", A1:AA:EC:B1…E8:E2). Public, not secret; used only for the
 *  connection to the proxy, never put in a system store. SHARDX_PROXY_TLS_ROOTS replaces them. */
export declare const EMBEDDED_ROOTS: readonly [string, string];
/** Path to a PEM file (primary, then backup) that replaces the embedded roots; the stand's test CA. */
export declare const PROXY_TLS_ROOTS_ENV = "SHARDX_PROXY_TLS_ROOTS";
export declare const PROXY_TLS_STICKY_FILE = "proxy_tls_sticky.json";
export type ProxyTlsTrust = "shardx" | "public";
export declare class ProxyTlsError extends Error {
}
export interface ProxyTlsRoots {
    primary: X509Certificate;
    /** null with a one-root file, as on a stand. */
    backup: X509Certificate | null;
}
/** What the client remembers between connections (client.rs `Sticky`). */
export interface ProxyTlsSticky {
    primaryDistrusted: boolean;
    minGeneration: number;
}
export declare function defaultProxyTlsStickyPath(): string;
/** The remembered floor; a missing or broken file is the starting one. */
export declare function readProxyTlsSticky(path?: string): ProxyTlsSticky;
/** Merges `s` into the file (only up) and returns what it now holds. */
export declare function writeProxyTlsSticky(path: string | undefined, s: ProxyTlsSticky): ProxyTlsSticky;
/** `--shardx-proxy-tls-floor=<0|1>,<N>` for the engine. */
export declare function proxyTlsFloorArg(s: ProxyTlsSticky): string;
/** Every CERTIFICATE block, PEM, in order. */
export declare function pemCertificates(text: string): string[];
/** `--shardx-proxy-tls-roots-pem=<base64 of the file>` for the engine (it reads no paths in its
 *  sandbox); null without SHARDX_PROXY_TLS_ROOTS. An unreadable file throws. */
export declare function proxyTlsRootsPemArg(): string | null;
/** The ShardX roots: SHARDX_PROXY_TLS_ROOTS when set, else the embedded ones; null when empty. */
export declare function loadProxyTlsRoots(): ProxyTlsRoots | null;
/** N of "… G<N>", as `ps_proxy_tls::generation_of`. */
export declare function generationOf(commonName: string): number | null;
export declare function commonName(cert: X509Certificate): string | null;
/** Follows the chain from the leaf by signature up to one of `roots`: that root and the
 *  certificate it signed (null when it signed the leaf itself); null when it reaches none. */
export declare function pathToRoot(chain: X509Certificate[], roots: X509Certificate[]): {
    root: X509Certificate;
    signed: X509Certificate | null;
} | null;
/**
 * The verdict on a peer chain (leaf first): `authorizationError` is OpenSSL's (or the name
 * check's) for the store of ShardX + public roots. Returns the trust and, for a ShardX chain,
 * the new floor to remember; throws ProxyTlsError.
 */
export declare function judgeChain(chain: X509Certificate[], roots: ProxyTlsRoots | null, sticky: ProxyTlsSticky, authorizationError?: string): {
    trust: ProxyTlsTrust;
    sticky?: ProxyTlsSticky;
};
export interface ProxyTlsOptions {
    /** proxy_tls_sticky.json; default: the SDK's data folder. */
    stickyPath?: string;
    /** The public roots, PEM; default: Node's bundled Mozilla store (`tls.rootCertificates`). */
    publicRoots?: readonly string[];
}
/**
 * TLS to the proxy over `raw` (a TCP connection to it, open or opening) with its certificate
 * checked: the TLS socket and whose root the chain reached. A ShardX chain raises the floor in
 * the sticky file. Rejects with ProxyTlsError; nothing has been written to the socket.
 */
export declare function secureProxySocket(raw: Socket, host: string, timeoutMs?: number, opts?: ProxyTlsOptions): Promise<{
    socket: TLSSocket;
    trust: ProxyTlsTrust;
}>;
/**
 * TLS to the proxy at host:port with its certificate checked: the socket and whose root the
 * chain reached. A ShardX chain raises the floor in the sticky file. Rejects with
 * ProxyTlsError; nothing has been written to the socket.
 */
export declare function connectProxyTls(host: string, port: number, timeoutMs?: number, opts?: ProxyTlsOptions): Promise<{
    socket: TLSSocket;
    trust: ProxyTlsTrust;
}>;
//# sourceMappingURL=proxyTls.d.ts.map