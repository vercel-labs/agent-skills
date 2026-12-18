const MCP_CONFIG_FILES = ['.mcp.json', 'mcp.json', 'mcp_config.json', 'claude_desktop_config.json', '.cursor/mcp.json'];

export function checkMcp(files, ctx) {
  const findings = [];
  if (!ctx.mcp) return findings;

  if (!files.some((f) => /^\.?env\.(example|sample|template)$/i.test(f))) {
    findings.push({
      id: 'mcp.missing-env-example',
      check: 'mcp',
      severity: 'warning',
      title: 'MCP server without .env.example',
      message: 'MCP servers almost always need API tokens; document them with a .env.example (no values).',
      remediation: 'Add .env.example listing each environment variable name with a placeholder value.',
    });
  }
  if (!files.includes('Dockerfile')) {
    findings.push({
      id: 'mcp.no-dockerfile',
      check: 'mcp',
      severity: 'info',
      title: 'MCP server without Dockerfile',
      message: 'MCP servers execute local code; a Dockerfile makes sandboxing them easy.',
      remediation: 'Add a small Dockerfile and document the stdio/HTTP transport in your README.',
    });
  }
  for (const file of MCP_CONFIG_FILES) {
    if (files.includes(file)) {
      findings.push({
        id: 'mcp.config-committed',
        check: 'mcp',
        severity: 'warning',
        title: `MCP client config committed: ${file}`,
        message: `${file} can contain local paths, env vars, and API tokens.`,
        path: file,
        remediation: 'Replace tokens with ${VAR} placeholders or gitignore the file.',
      });
    }
  }
  return findings;
}
