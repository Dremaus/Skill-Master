import path from 'node:path';
import { expandHome } from './util.mjs';

export const TARGETS = {
  claude: {
    name: 'Claude Code',
    global: '~/.claude/skills',
    project: '.claude/skills',
    note: 'Claude Code reads skills from ~/.claude/skills and .claude/skills.'
  },
  codex: {
    name: 'Codex / .agents',
    global: '~/.agents/skills',
    project: '.agents/skills',
    note: 'Codex, Antigravity, MiniMax Code and other agents read the portable .agents/skills root.'
  },
  opencode: {
    name: 'OpenCode',
    global: '~/.config/opencode/skills',
    project: '.opencode/skills',
    note: 'OpenCode also reads .claude/skills and .agents/skills.'
  },
  cursor: {
    name: 'Cursor',
    global: '~/.cursor/skills',
    project: '.cursor/skills',
    note: 'Cursor project skills live in .cursor/skills.'
  },
  gemini: {
    name: 'Gemini CLI',
    global: '~/.gemini/skills',
    project: '.gemini/skills',
    note: 'Gemini CLI reads global and project skill roots.'
  },
  copilot: {
    name: 'GitHub Copilot CLI',
    global: '~/.copilot/skills',
    project: '.github/skills',
    note: 'GitHub Copilot CLI also reads ~/.agents/skills and .agents/skills.'
  },
  kiro: {
    name: 'Kiro',
    global: '~/.kiro/skills',
    project: '.kiro/skills',
    note: 'Kiro skill root.'
  },
  qwen: {
    name: 'Qwen Code',
    global: '~/.qwen/skills',
    project: '.qwen/skills',
    note: 'Qwen Code skill root.'
  },
  windsurf: {
    name: 'Windsurf',
    global: '~/.codeium/windsurf/skills',
    project: '.windsurf/skills',
    note: 'Windsurf skill root.'
  },
  agents: {
    name: 'Portable .agents',
    global: '~/.agents/skills',
    project: '.agents/skills',
    note: 'Portable root shared by Codex, OpenCode, Antigravity and others.'
  }
};

export function listTargets() {
  const seen = new Set();
  return Object.entries(TARGETS).map(([id, target]) => ({
    id,
    ...target
  })).filter((target) => {
    const key = `${target.global}|${target.project}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export function resolveTarget(name, options = {}) {
  const id = name || 'claude';
  if (id === 'all') {
    const unique = [];
    const seen = new Set();
    for (const target of listTargets()) {
      const root = path.resolve(options.project ? expandHome(target.project) : expandHome(target.global));
      if (seen.has(root)) continue;
      seen.add(root);
      unique.push({
        id: target.id,
        name: target.name,
        root,
        scope: options.project ? 'project' : 'global'
      });
    }
    return unique;
  }
  const target = TARGETS[id];
  if (!target) {
    throw new Error(`Unknown target "${id}". Available: ${Object.keys(TARGETS).join(', ')}, all`);
  }
  const raw = options.project ? target.project : target.global;
  return {
    id,
    name: target.name,
    root: path.resolve(expandHome(raw)),
    scope: options.project ? 'project' : 'global'
  };
}

export function targetRootFor(id, options = {}) {
  const resolved = resolveTarget(id, options);
  if (Array.isArray(resolved)) return resolved.map((target) => target.root);
  return resolved.root;
}
