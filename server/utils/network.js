const net = require('net');

function isPrivateIpv4(ip) {
  const parts = ip.split('.').map(Number);
  if (parts.length !== 4 || parts.some((n) => Number.isNaN(n))) return false;

  if (parts[0] === 10) return true;
  if (parts[0] === 127) return true;
  if (parts[0] === 169 && parts[1] === 254) return true;
  if (parts[0] === 172 && parts[1] >= 16 && parts[1] <= 31) return true;
  if (parts[0] === 192 && parts[1] === 168) return true;
  return false;
}

function isPrivateIpv6(ip) {
  const normalized = ip.toLowerCase();
  return (
    normalized === '::1' ||
    normalized.startsWith('fc') ||
    normalized.startsWith('fd') ||
    normalized.startsWith('fe80')
  );
}

function isForbiddenHostname(hostname) {
  if (!hostname) return true;
  const host = hostname.toLowerCase();

  if (
    host === 'localhost' ||
    host === '127.0.0.1' ||
    host === '::1' ||
    host.endsWith('.localhost') ||
    host.endsWith('.local')
  ) {
    return true;
  }

  const ipVersion = net.isIP(host);
  if (ipVersion === 4) return isPrivateIpv4(host);
  if (ipVersion === 6) return isPrivateIpv6(host);

  return false;
}

function validateOutboundWebhookUrl(urlValue) {
  try {
    const parsed = new URL(urlValue);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return { valid: false, reason: 'Webhook URL must use http or https' };
    }
    if (isForbiddenHostname(parsed.hostname)) {
      return {
        valid: false,
        reason: 'Webhook URL cannot target localhost, local domains, or private IP addresses',
      };
    }
    return { valid: true };
  } catch (err) {
    return { valid: false, reason: 'Invalid webhook URL format' };
  }
}

module.exports = {
  validateOutboundWebhookUrl,
};
