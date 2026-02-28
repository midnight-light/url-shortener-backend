import dns from 'node:dns/promises';
import net from 'node:net';
import type { LookupAddress } from 'node:dns';
import { BadRequestError } from '@/exceptions/app-error';

/**
 * RFC-1918 private ranges + link-local (AWS metadata endpoint) + loopback.
 * Checked against both literal IPs in the URL and all DNS-resolved addresses.
 */
const PRIVATE_IP_PATTERNS = [
  /^127\./, // 127.0.0.0/8   loopback
  /^10\./, // 10.0.0.0/8    private class A
  /^172\.(1[6-9]|2\d|3[01])\./, // 172.16.0.0/12 private class B
  /^192\.168\./, // 192.168.0.0/16 private class C
  /^169\.254\./, // 169.254.0.0/16 link-local (AWS/GCP/Azure metadata!)
  /^0\./, // 0.0.0.0/8     this network address
  /^::1$/, // IPv6 loopback
  /^fe80:/i, // IPv6 link-local
  /^fc[0-9a-f]{2}:/i, // IPv6 unique local fc00::/7
  /^fd[0-9a-f]{2}:/i, // IPv6 unique local
];

const BLOCKED_HOSTNAMES = new Set([
  'localhost',
  'metadata.google.internal', // GCP metadata
]);

function isPrivateIp(ip: string): boolean {
  return PRIVATE_IP_PATTERNS.some((pattern) => pattern.test(ip));
}

/**
 * Validates that a URL does not point to any private/internal network address.
 * Must be called BEFORE any outbound HTTP request to prevent SSRF.
 *
 * Checks:
 *  1. Blocked hostnames (localhost, GCP metadata, etc.)
 *  2. Literal IP addresses in the URL
 *  3. All addresses returned by DNS resolution
 */
export async function assertSafeUrl(rawUrl: string): Promise<void> {
  let parsed: URL;

  try {
    parsed = new URL(rawUrl);
  } catch {
    throw new BadRequestError(`Invalid URL: ${rawUrl}`);
  }

  const { hostname, protocol } = parsed;

  if (!['http:', 'https:'].includes(protocol)) {
    throw new BadRequestError(`Unsupported protocol: ${protocol}`);
  }

  if (BLOCKED_HOSTNAMES.has(hostname.toLowerCase())) {
    throw new BadRequestError('Requests to this hostname are not allowed');
  }

  // If hostname is already a literal IP - check it directly, skip DNS
  if (net.isIP(hostname)) {
    if (isPrivateIp(hostname)) {
      throw new BadRequestError('Requests to private or reserved IP addresses are not allowed');
    }
    return;
  }

  // Resolve all addresses (A + AAAA records) and check each one
  let addresses: LookupAddress[];
  try {
    addresses = await dns.lookup(hostname, { all: true });
  } catch {
    throw new BadRequestError(`Cannot resolve hostname: ${hostname}`);
  }

  if (addresses.length === 0) {
    throw new BadRequestError(`Hostname resolved to no addresses: ${hostname}`);
  }

  for (const { address } of addresses) {
    if (isPrivateIp(address)) {
      throw new BadRequestError('Requests to private or reserved IP addresses are not allowed');
    }
  }
}
