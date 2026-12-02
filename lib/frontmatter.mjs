const TOP_LEVEL_KEY = /^([A-Za-z0-9_./-]+):(.*)$/;

function unquoteDouble(value) {
  try {
    return JSON.parse(value);
  } catch {
    return value.slice(1, -1).replace(/\\"/g, '"').replace(/\\\\/g, '\\').replace(/\\n/g, '\n');
  }
}

export function parseScalar(input) {
  let value = String(input ?? '').trim();
  if (!value) return '';
  if (value.startsWith('"') && value.endsWith('"') && value.length >= 2) {
    return unquoteDouble(value);
  }
  if (value.startsWith("'") && value.endsWith("'") && value.length >= 2) {
    return value.slice(1, -1).replace(/''/g, "'");
  }
  if (value.startsWith('[') && value.endsWith(']')) {
    return splitInlineList(value.slice(1, -1)).map((item) => parseScalar(item));
  }
  if (value === 'true') return true;
  if (value === 'false') return false;
  if (value === 'null' || value === '~') return null;
  if (/^-?\d+(?:\.\d+)?$/.test(value)) return Number(value);
  return value;
}

function splitInlineList(input) {
  const items = [];
  let current = '';
  let quote = null;
  let depth = 0;
  for (let index = 0; index < input.length; index += 1) {
    const character = input[index];
    if (quote) {
      current += character;
      if (character === quote && input[index - 1] !== '\\') quote = null;
      continue;
    }
    if (character === '"' || character === "'") {
      quote = character;
      current += character;
      continue;
    }
    if (character === '[' || character === '{') depth += 1;
    if (character === ']' || character === '}') depth -= 1;
    if (character === ',' && depth === 0) {
      items.push(current.trim());
      current = '';
      continue;
    }
    current += character;
  }
  if (current.trim()) items.push(current.trim());
  return items;
}

function commonIndent(lines) {
  const indents = lines
    .filter((line) => line.trim() !== '')
    .map((line) => line.match(/^\s*/)[0].length);
  return indents.length ? Math.min(...indents) : 0;
}

function foldLines(lines, style) {
  const cleaned = lines.map((line) => line.replace(/\s+$/, ''));
  if (style === '|') return cleaned.join('\n').replace(/\n+$/, '');
  const paragraphs = [];
  let current = [];
  for (const line of cleaned) {
    if (line.trim() === '') {
      if (current.length) {
        paragraphs.push(current.join(' '));
        current = [];
      }
      paragraphs.push('');
    } else {
      current.push(line.trim());
    }
  }
  if (current.length) paragraphs.push(current.join(' '));
  return paragraphs.join('\n').replace(/\n{3,}/g, '\n\n').trim();
}

function collectIndentedBlock(lines, startIndex) {
  const collected = [];
  let index = startIndex;
  while (index < lines.length) {
    const line = lines[index];
    if (line.trim() === '') {
      collected.push(line);
      index += 1;
      continue;
    }
    if (/^\s+/.test(line)) {
      collected.push(line);
      index += 1;
      continue;
    }
    break;
  }
  return { lines: collected, nextIndex: index };
}

function parseIndentedMap(lines) {
  const data = {};
  for (const line of lines) {
    if (line.trim() === '' || line.trim().startsWith('#')) continue;
    const match = line.match(/^\s+([A-Za-z0-9_./-]+):(.*)$/);
    if (!match) continue;
    data[match[1]] = parseScalar(match[2]);
  }
  return data;
}

function parseIndentedList(lines) {
  const items = [];
  for (const line of lines) {
    const match = line.match(/^\s*-\s+(.*)$/);
    if (match) items.push(parseScalar(match[1]));
  }
  return items;
}

export function parseFrontmatterBlock(raw) {
  const lines = String(raw).replace(/\r\n/g, '\n').split('\n');
  const data = {};
  let index = 0;

  while (index < lines.length) {
    const line = lines[index];
    if (line.trim() === '' || line.trim().startsWith('#')) {
      index += 1;
      continue;
    }
    const match = line.match(TOP_LEVEL_KEY);
    if (!match) {
      index += 1;
      continue;
    }
    const key = match[1];
    let value = match[2].trim();
    index += 1;

    const blockMatch = value.match(/^([|>])([+-]?)$/);
    if (blockMatch) {
      const block = collectIndentedBlock(lines, index);
      const indent = commonIndent(block.lines);
      const dedented = block.lines.map((entry) => entry.slice(Math.min(indent, entry.match(/^\s*/)[0].length)));
      let folded = foldLines(dedented, blockMatch[1]);
      if (blockMatch[2] === '-') folded = folded.replace(/\n+$/, '');
      data[key] = folded;
      index = block.nextIndex;
      continue;
    }

    if (value === '') {
      const block = collectIndentedBlock(lines, index);
      const meaningful = block.lines.filter((entry) => entry.trim() !== '');
      if (meaningful.length) {
        const first = meaningful[0].trim();
        if (first.startsWith('- ')) {
          data[key] = parseIndentedList(block.lines);
        } else if (/^[A-Za-z0-9_./-]+:/.test(first)) {
          data[key] = parseIndentedMap(block.lines);
        } else {
          data[key] = foldLines(
            block.lines.map((entry) => entry.replace(/^\s+/, '')),
            '>'
          );
        }
      } else {
        data[key] = '';
      }
      index = block.nextIndex;
      continue;
    }

    data[key] = parseScalar(value);

    // YAML allows a plain scalar to continue on indented lines. Fold those
    // lines into the current value unless they begin a nested structure.
    const continuations = [];
    let lookahead = index;
    while (lookahead < lines.length) {
      const next = lines[lookahead];
      if (next.trim() === '') break;
      if (!/^\s+/.test(next)) break;
      if (/^\s*-\s+/.test(next) || /^\s*[A-Za-z0-9_./-]+:/.test(next)) break;
      continuations.push(next.trim());
      lookahead += 1;
    }
    if (continuations.length) {
      data[key] = `${data[key]} ${continuations.join(' ')}`.trim();
      index = lookahead;
    }
  }

  return data;
}

export function splitFrontmatter(text) {
  const clean = String(text ?? '').replace(/^\uFEFF/, '').replace(/\r\n/g, '\n');
  const lines = clean.split('\n');
  if (!/^---\s*$/.test(lines[0] ?? '')) {
    return {
      hasFrontmatter: false,
      raw: '',
      body: clean,
      data: {},
      errors: ['missing YAML frontmatter']
    };
  }
  let end = -1;
  for (let index = 1; index < lines.length; index += 1) {
    if (/^---\s*$/.test(lines[index])) {
      end = index;
      break;
    }
  }
  if (end === -1) {
    return {
      hasFrontmatter: false,
      raw: '',
      body: clean,
      data: {},
      errors: ['unterminated YAML frontmatter']
    };
  }
  const raw = lines.slice(1, end).join('\n');
  return {
    hasFrontmatter: true,
    raw,
    body: lines.slice(end + 1).join('\n'),
    data: parseFrontmatterBlock(raw),
    errors: []
  };
}

export function descriptionFromBody(body) {
  const lines = String(body ?? '').replace(/\r\n/g, '\n').split('\n');
  const paragraph = [];
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) {
      if (paragraph.length) break;
      continue;
    }
    if (trimmed.startsWith('#') || trimmed.startsWith('<!--') || trimmed.startsWith('|')) continue;
    paragraph.push(trimmed);
    if (paragraph.join(' ').length > 400) break;
  }
  return paragraph.join(' ').replace(/\s+/g, ' ').trim();
}

export function validateFrontmatter(data, { folderName = '' } = {}) {
  const errors = [];
  const warnings = [];
  const name = typeof data.name === 'string' ? data.name.trim() : '';
  const description = typeof data.description === 'string' ? data.description.trim() : '';

  if (!name) {
    warnings.push('missing name; folder name will be used');
  } else if (!/^[a-z0-9][a-z0-9-]*$/.test(name)) {
    warnings.push(`name "${name}" is not lowercase kebab-case`);
  }

  if (!description) {
    warnings.push('missing description');
  } else if (description.length > 1024) {
    warnings.push(`description is ${description.length} characters (recommended maximum is 1024)`);
  }
  if (data['allowed-tools'] !== undefined) {
    const allowed = data['allowed-tools'];
    if (typeof allowed !== 'string' && !Array.isArray(allowed)) {
      warnings.push('allowed-tools should be a string or list');
    }
  }
  return { errors, warnings };
}

export function parseSkillDocument(text, options = {}) {
  const split = splitFrontmatter(text);
  const data = split.data ?? {};
  const validation = validateFrontmatter(data, options);
  return {
    ...split,
    data,
    validation
  };
}
