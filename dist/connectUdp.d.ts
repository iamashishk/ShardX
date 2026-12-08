import type { Duplex } from "node:stream";
import { type ParsedProxy, type UdpReach } from "./proxy.js";
export declare const BIND_PATH = "/.well-known/masque/udp/%2A/%2A/";
export declare const CAPSULE_DATAGRAM = 0;
export declare const COMPRESSION_ASSIGN = 17;
export declare const COMPRESSION_ACK = 18;
export declare const COMPRESSION_CLOSE = 19;
export declare function bareHost(host: string): string;
export declare function bindRequest(p: ParsedProxy): string;
export declare function putVarint(v: number): Buffer;
/** [value, length] at `at`; null when `buf` holds only part of it. */
export declare function getVarint(buf: Buffer, at: number): [number, number] | null;
export declare function capsule(kind: number, body: Buffer): Buffer;
/** 16 bytes of an IPv6 literal (no zone, no embedded IPv4). */
export declare function ipv6Bytes(ip: string): Buffer;
/** COMPRESSION_ASSIGN of a compressed context: IP version, address, port. */
export declare function assignCapsule(ctx: number, ip: string, port: number): Buffer;
export declare function datagramCapsule(ctx: number, payload: Buffer): Buffer;
export interface Capsule {
    kind: number;
    /** Context ID; -1 for a type unknown here. */
    ctx: number;
    /** The body after the context ID. */
    body: Buffer;
}
/** The complete capsules at the front of `buf`, and what is left. */
export declare function takeCapsules(buf: Buffer): {
    capsules: Capsule[];
    rest: Buffer;
};
export interface BindAnswer {
    status: number;
    /** By lower-case name. */
    headers: Map<string, string[]>;
    rest: Buffer;
}
/** The answer to the bind request so far: null until the head is complete. */
export declare function bindAnswer(buf: Buffer): BindAnswer | null;
/** Checks a complete answer: the Proxy-Public-Address of an open tunnel (or null), else throws. */
export declare function bindOpened(a: Pick<BindAnswer, "status" | "headers">): string | null;
/** The STUN server to ask per family: [IPv6?, address, port]. */
export type BindAsk = readonly [boolean, string, number];
/**
 * A bind tunnel on `stream` (a plain or TLS socket, already connected): one STUN Binding per
 * family in a context of its own. Resolves with the HTTP status of the answer (null without one)
 * and what came back; never rejects. The stream is left open for the caller to close.
 */
export declare function bindProbeOn(stream: Duplex, p: ParsedProxy, asks: readonly BindAsk[], timeoutMs: number, started: number): Promise<{
    status: number | null;
    reach: UdpReach;
}>;
/** The STUN server per family: IPv4 always, IPv6 with `both`, as in the launcher. */
export declare function bindAsks(v4: readonly [string, number], v6: readonly [string, number], both: boolean): BindAsk[];
/** One bind tunnel over plain TCP. */
export declare function probeBind(p: ParsedProxy, asks: readonly BindAsk[], timeoutMs: number): Promise<UdpReach>;
//# sourceMappingURL=connectUdp.d.ts.map