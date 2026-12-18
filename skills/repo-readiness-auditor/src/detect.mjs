import { readText } from './files.mjs';

const MARKERS = [
  ['node', ['package.json']],
  ['python', ['pyproject.toml', 'requirements.txt', 'setup.py', 'Pipfile']],
  ['django', ['manage.py']],
  ['go', ['go.mod']],
  ['rust', ['Cargo.toml']],
  ['java', ['pom.xml', 'build.gradle', 'build.gradle.kts']],
  ['dotnet', null],
  ['ruby', ['Gemfile']],
  ['php', ['composer.json']],
  ['swift', ['Package.swift']],
  ['dart', ['pubspec.yaml']],
  ['docker', ['Dockerfile', 'docker-compose.yml', 'docker-compose.yaml']],
];

export function detect(root, files) {
  const stacks = [];
  for (const [id, markers] of MARKERS) {
    if (markers === null) {
      if (files.some((f) => /\.(csproj|sln)$/.test(f))) stacks.push(id);
      continue;
    }
    if (markers.some((m) => files.includes(m))) stacks.push(id);
  }
  if (files.some((f) => /^next\.config\.(js|mjs|ts|mts)$/.test(f))) stacks.push('next');
  if (files.some((f) => /^vite\.config\.(js|ts|mjs)$/.test(f))) stacks.push('vite');
  if (files.includes('angular.json')) stacks.push('angular');
  if (files.some((f) => /\.tf$/.test(f))) stacks.push('terraform');

  // Model Context Protocol server detection
  const pkg = readText(root, 'package.json') || '';
  const py = `${readText(root, 'pyproject.toml') || ''}\n${readText(root, 'requirements.txt') || ''}`;
  const mcp = /@modelcontextprotocol\/sdk/.test(pkg) || /(^|[^a-z0-9_-])mcp([^a-z0-9_-]|$)/i.test(py);

  // AI skill repository detection
  const skillRoot = files.includes('SKILL.md');
  const skillDirs = [
    ...new Set(
      files
        .filter((f) => /^skills\/[^/]+\/SKILL\.md$/.test(f))
        .map((f) => f.split('/')[1]),
    ),
  ];

  return { stacks, mcp, skillRoot, skillDirs };
}
