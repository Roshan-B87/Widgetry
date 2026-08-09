const test = require('node:test');
const assert = require('node:assert/strict');
const { validateOutboundWebhookUrl } = require('../utils/network');

test('validateOutboundWebhookUrl accepts valid public https URL', () => {
  const result = validateOutboundWebhookUrl('https://example.com/hook');
  assert.equal(result.valid, true);
});

test('validateOutboundWebhookUrl rejects localhost URL', () => {
  const result = validateOutboundWebhookUrl('http://localhost:8080/hook');
  assert.equal(result.valid, false);
});

test('validateOutboundWebhookUrl rejects private IPv4 URL', () => {
  const result = validateOutboundWebhookUrl('http://192.168.1.10/hook');
  assert.equal(result.valid, false);
});

test('validateOutboundWebhookUrl rejects unsupported protocol URL', () => {
  const result = validateOutboundWebhookUrl('ftp://example.com/hook');
  assert.equal(result.valid, false);
});
