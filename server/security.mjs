import dns from 'node:dns/promises';
import net from 'node:net';

const ALLOWED_SAMPLE_PATH_RE = /^\/sample-sites\/[a-z0-9-]+\.html$/i;

function ipv4ToInt(ip) {
  return ip
    .split('.')
    .reduce((acc, octet) => ((acc << 8) | Number(octet)) >>> 0, 0);
}

export function isPrivateOrReservedIp(rawIp) {
  if (!rawIp) return true;
  let ip = rawIp.trim().toLowerCase();

  if (ip.startsWith('::ffff:')) {
    ip = ip.slice(7);
  }

  if (net.isIPv4(ip)) {
    const n = ipv4ToInt(ip);
    const inRange = (start, maskBits) => {
      const s = ipv4ToInt(start);
      const mask = maskBits === 0 ? 0 : (~((1 << (32 - maskBits)) - 1)) >>> 0;
      return (n & mask) === (s & mask);
    };
    return (
      inRange('0.0.0.0', 8) ||
      inRange('10.0.0.0', 8) ||
      inRange('100.64.0.0', 10) ||
      inRange('127.0.0.0', 8) ||
      inRange('169.254.0.0', 16) ||
      inRange('172.16.0.0', 12) ||
      inRange('192.0.0.0', 24) ||
      inRange('192.168.0.0', 16) ||
      inRange('198.18.0.0', 15) ||
      inRange('224.0.0.0', 4) ||
      inRange('240.0.0.0', 4)
    );
  }

  if (net.isIPv6(ip)) {
    return (
      ip === '::' ||
      ip === '::1' ||
      ip.startsWith('fc') ||
      ip.startsWith('fd') ||
      ip.startsWith('fe80') ||
      ip.startsWith('ff')
    );
  }

  return true;
}

/**
 * Validates user-supplied URLs with strict protocol rules and SSRF checks.
 * Allows built-in `/sample-sites/<name>.html` targets on the current server origin.
 */
export async function validateTargetUrl(rawInput, localOrigin) {
  if (typeof rawInput !== 'string') {
    throw new Error('Please enter a valid website URL.');
  }

  let candidate = rawInput.trim();
  if (!candidate) {
    throw new Error('Website URL cannot be empty.');
  }

  // Support shorthand built-in sample path like "/sample-sites/city-permits.html"
  if (candidate.startsWith('/') && localOrigin) {
    candidate = `${localOrigin}${candidate}`;
  } else if (!/^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(candidate)) {
    candidate = `https://${candidate}`;
  }

  let parsed;
  try {
    parsed = new URL(candidate);
  } catch {
    throw new Error('Invalid URL format. Example: https://example.com');
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error('Only HTTP and HTTPS public websites are supported.');
  }

  if (parsed.username || parsed.password) {
    throw new Error('URLs containing embedded credentials are blocked for security.');
  }

  // Allow explicitly vetted local sample test portals hosted by our own dev/preview server
  if (localOrigin) {
    try {
      const originUrl = new URL(localOrigin);
      const isSameLocalHost =
        (parsed.hostname === originUrl.hostname ||
          parsed.hostname === 'localhost' ||
          parsed.hostname === '127.0.0.1') &&
        parsed.port === originUrl.port &&
        ALLOWED_SAMPLE_PATH_RE.test(parsed.pathname);

      if (isSameLocalHost) {
        return {
          url: parsed.toString(),
          isLocalSample: true,
        };
      }
    } catch {
      // ignore malformed localOrigin
    }
  }

  const host = parsed.hostname.toLowerCase();
  if (
    host === 'localhost' ||
    host.endsWith('.local') ||
    host.endsWith('.internal') ||
    host.endsWith('.localhost')
  ) {
    throw new Error('Private or localhost network addresses cannot be scanned.');
  }

  if (net.isIP(host)) {
    if (isPrivateOrReservedIp(host)) {
      throw new Error('Private or reserved IP ranges are blocked (SSRF protection).');
    }
    return { url: parsed.toString(), isLocalSample: false };
  }

  let records = [];
  try {
    records = await dns.lookup(host, { all: true });
  } catch {
    throw new Error(
      `Could not resolve domain "${host}". Check the URL or try one of the built-in public portal sample URLs.`
    );
  }

  if (!records.length || records.some((rec) => isPrivateOrReservedIp(rec.address))) {
    throw new Error('Target resolves to a private or non-public network address (SSRF protection).');
  }

  return { url: parsed.toString(), isLocalSample: false };
}

const rateBuckets = new Map();

export function checkRateLimit(clientKey, limit = 15, windowMs = 60_000) {
  const now = Date.now();
  const timestamps = (rateBuckets.get(clientKey) || []).filter((t) => now - t < windowMs);
  if (timestamps.length >= limit) {
    return false;
  }
  timestamps.push(now);
  rateBuckets.set(clientKey, timestamps);
  return true;
}
