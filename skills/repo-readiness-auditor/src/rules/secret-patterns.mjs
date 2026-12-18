/**
 * High-signal secret patterns. Each regex is intentionally conservative to keep
 * false positives low; the generic assignment rule is only a warning.
 */
export const SECRET_PATTERNS = [
  {
    id: 'secrets.aws-access-key-id',
    label: 'AWS access key ID',
    re: /\bAKIA[0-9A-Z]{16}\b/,
    severity: 'error',
    remediation: 'Revoke the key in AWS IAM, rotate it, then purge it from git history.',
  },
  {
    id: 'secrets.aws-secret-access-key',
    label: 'AWS secret access key assignment',
    re: /aws_secret_access_key\s*[=:]\s*['"]?[A-Za-z0-9/+=]{40}['"]?/i,
    severity: 'error',
    remediation: 'Revoke the key in AWS IAM, rotate it, then purge it from git history.',
  },
  {
    id: 'secrets.github-token',
    label: 'GitHub personal access token',
    re: /\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{36,}\b/,
    severity: 'error',
    remediation: 'Revoke the token at github.com/settings/tokens and issue a new one.',
  },
  {
    id: 'secrets.github-fine-grained-token',
    label: 'GitHub fine-grained token',
    re: /\bgithub_pat_[A-Za-z0-9_]{60,}\b/,
    severity: 'error',
    remediation: 'Revoke the token at github.com/settings/tokens and issue a new one.',
  },
  {
    id: 'secrets.google-api-key',
    label: 'Google API key',
    re: /\bAIza[0-9A-Za-z_-]{35}\b/,
    severity: 'error',
    remediation: 'Restrict or delete the key in Google Cloud Console, then rotate it.',
  },
  {
    id: 'secrets.stripe-live-key',
    label: 'Stripe live secret key',
    re: /\bsk_live_[0-9a-zA-Z]{24,}\b/,
    severity: 'error',
    remediation: 'Roll the key in the Stripe dashboard immediately.',
  },
  {
    id: 'secrets.stripe-test-key',
    label: 'Stripe test secret key',
    re: /\bsk_test_[0-9a-zA-Z]{24,}\b/,
    severity: 'warning',
    remediation: 'Remove the test key from source; use environment variables.',
  },
  {
    id: 'secrets.openai-key',
    label: 'OpenAI API key',
    re: /\bsk-(?!ant-)[A-Za-z0-9]{20,}\b/,
    severity: 'error',
    remediation: 'Revoke the key at platform.openai.com/api-keys and rotate it.',
  },
  {
    id: 'secrets.anthropic-key',
    label: 'Anthropic API key',
    re: /\bsk-ant-[A-Za-z0-9_-]{20,}\b/,
    severity: 'error',
    remediation: 'Revoke the key in the Anthropic Console and rotate it.',
  },
  {
    id: 'secrets.private-key-block',
    label: 'Private key block',
    re: /-----BEGIN (?:RSA |EC |DSA |OPENSSH |PGP )?PRIVATE KEY-----/,
    severity: 'error',
    remediation: 'Treat the key as compromised: replace it and never commit private keys.',
  },
  {
    id: 'secrets.slack-token',
    label: 'Slack token',
    re: /\bxox[baprs]-[0-9A-Za-z-]{10,}\b/,
    severity: 'error',
    remediation: 'Revoke the token in your Slack app settings.',
  },
  {
    id: 'secrets.db-connection-string',
    label: 'Database connection string with password',
    re: /\b(?:postgres(?:ql)?|mysql|mongodb(?:\+srv)?|redis|amqp):\/\/[^\s'"`]+:[^\s'"`@]+@/,
    severity: 'error',
    remediation: 'Rotate the database password and move the DSN into an environment variable.',
  },
  {
    id: 'secrets.npm-token',
    label: 'npm auth token',
    re: /_authToken\s*=\s*(?!\$\{)\S{20,}/,
    severity: 'error',
    remediation: 'Revoke the token in your npm account settings.',
  },
  {
    id: 'secrets.generic-assignment',
    label: 'Hardcoded secret-like assignment',
    re: /(?:api[_-]?key|secret(?:_key)?|access[_-]?token|auth[_-]?token|password|passwd|pwd)\s*[:=]\s*['"][A-Za-z0-9_\-+=.!@#$%^&*]{16,}['"]/i,
    severity: 'warning',
    remediation: 'Verify whether this is a real credential; if so, rotate it and move to env vars.',
  },
];

/** Lines that look like placeholders are downgraded to info instead of failing. */
export const PLACEHOLDER_RE =
  /(your[_\-\s]|xxx+|placeholder|example|dummy|sample|fake|changeme|change-me|redacted|test[_-]?key|mock|faker|password|passwd|should_be)/i;

/** Paths that are usually test fixtures — findings there are downgraded. */
export const TEST_PATH_RE = /(^|\/)(tests?|__tests__|fixtures?|__fixtures__|testdata|test-data|examples?|mocks?)\/|\.(?:test|spec)\.[cm]?[jt]sx?$/i;
