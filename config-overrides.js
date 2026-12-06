module.exports = function override(config) {
  // crypto-js (via oidc-client-ts) probes for Node's crypto; the browser one is used instead.
  config.resolve.fallback = { crypto: false };
  return config;
};
