import { type ProxyTlsOptions, type ProxyTlsTrust } from "./proxyTls.js";
export interface ParsedProxy {
    scheme: "socks5" | "http" | "https";
    host: string;
    port: number;
    username?: string;
    password?: string;
    /** https: proxy_tls_sticky.json for the check of the proxy's certificate (default: the SDK's
     *  data folder). The SDK's own requests through an https proxy (geo, Widevine) use it. */
    tlsStickyPath?: string;
}
/** The same HTTP proxy with TLS on its port (`https://`), as a launch with TLS uses it. */
export declare function proxyViaTls(p: ParsedProxy, stickyPath?: string): ParsedProxy;
export declare function parseProxy(url: string): ParsedProxy;
/** Format as the ShardX engine's `--proxy-server` argument.  Includes
 *  URL-encoded `user:pass@` when present — the ShardX fork honours
 *  inline credentials in `--proxy-server` (stock Chromium does not)
 *  so this is the only mechanism the SDK needs to authenticate
 *  SOCKS5 / HTTP-proxy traffic.  Mirrors the launcher's Rust
 *  `ProxyEntry::to_proxy_server_arg` exactly. */
export declare function proxyToArg(p: ParsedProxy, tls?: boolean): string;
/** The engine's switches for TLS to the proxy: the sticky floor, and the roots of
 *  SHARDX_PROXY_TLS_ROOTS (base64 of the file: the engine reads no paths) when set. */
export declare function proxyTlsArgs(stickyPath?: string): string[];
/** What the relay carried, by destination family (#179): RTT in ms. */
export interface UdpReach {
    v4Ms: number | null;
    v6Ms: number | null;
    /** The faster family's RTT; null when neither came back. */
    ms: number | null;
    /** QUIC sends names, so either family carries it; where it fails, Chrome uses TCP. */
    quic: boolean;
    /** WebRTC through the relay needs IPv4: its peers and most STUN/TURN servers are IPv4. */
    webrtc: boolean;
    families: ("ipv4" | "ipv6")[];
    /** Why no family came back, in the launcher's words; absent when one did. */
    error?: string;
    /** HTTP bind: the tunnel's outside address ("ip:port"), from Proxy-Public-Address. */
    publicAddress?: string;
}
export declare function udpReach(v4Ms: number | null, v6Ms: number | null, error?: string): UdpReach;
/** Return UDP RTT (ms) through the proxy's relay, or null if unavailable. */
export declare function probeUdp(p: ParsedProxy, timeoutMs?: number): Promise<number | null>;
/** Which families the proxy carries UDP to (#179): SOCKS5 by UDP_ASSOCIATE,
 *  HTTP by bound UDP, HTTPS by bound UDP inside TLS (`probeTls`). `both = false`
 *  stops at IPv4, which alone decides the launch; through SOCKS5, IPv6 still
 *  counts if it came first. */
export declare function probeUdpReach(p: ParsedProxy, timeoutMs?: number, both?: boolean): Promise<UdpReach>;
/** TLS to an HTTP proxy on its own port (CONTRACT §2): the handshake, the certificate
 *  (proxyTls.ts) and an HTTP answer inside, with UDP by bind inside TLS as the engine sends it. */
export interface TlsReach {
    /** The proxy answered HTTP inside TLS and took the login. */
    ok: boolean;
    /** TCP connect + TLS handshake, ms. */
    ms: number | null;
    /** Whose root the chain led to; null when the handshake or the certificate failed. */
    trust: ProxyTlsTrust | null;
    /** Why TLS is not usable; absent when it is. */
    error?: string;
    udp: UdpReach;
}
/** TLS to an HTTP(S) proxy on its port, the certificate checked by the ShardX rules, then the
 *  bind request inside TLS. A ShardX chain raises the floor in the sticky file
 *  (`opts.stickyPath`, default: the SDK's data folder). */
export declare function probeTls(p: ParsedProxy, timeoutMs?: number, both?: boolean, opts?: ProxyTlsOptions): Promise<TlsReach>;
/** An engine without the ShardX proxy roots checks an https:// proxy against the system roots and
 *  refuses ours: an http:// proxy goes to it without TLS. */
export declare const ENGINE_WITHOUT_PROXY_ROOTS: string;
/** What a launch does with the proxy: the UDP it can count on, whether the engine gets TLS,
 *  and the TLS check (null when none ran). An https:// proxy and `proxyTls: true` are TLS
 *  whatever the check says (the engine checks the certificate itself and refuses a bad one);
 *  `false` is plain; undefined asks both side by side and takes TLS when it passed.
 *  `opts.engineTls` (default true): the engine checks the ShardX proxy roots
 *  (`checksProxyRoots`); without them an http:// proxy stays plain whatever `proxyTls` says,
 *  and the check says why. `opts.both`: IPv6 too (the launch needs IPv4 only). */
export declare function probeProxy(p: ParsedProxy, proxyTls: boolean | undefined, timeoutMs?: number, opts?: ProxyTlsOptions & {
    both?: boolean;
    engineTls?: boolean;
}): Promise<{
    udp: UdpReach;
    tls: boolean;
    check: TlsReach | null;
}>;
//# sourceMappingURL=proxy.d.ts.map