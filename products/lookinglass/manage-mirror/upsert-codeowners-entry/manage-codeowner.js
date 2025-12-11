#!/usr/bin/env node
'use strict';

/**
 * update-codeowners-mirror.js
 *
 * Inputs:
 *   --group-name GROUP_NAME             or env GROUP_NAME
 *   --team-owner-org TEAM_OWNER_ORG     or env TEAM_OWNER_ORG
 *   --upstream-url UPSTREAM_URL         or env UPSTREAM_URL
 *
 * Updates .github/CODEOWNERS with entries like:
 *
 *   # GROUP_NAME
 *   mirrors/github.com/UPSTREAM_ORG/UPSTREAM_REPO @TEAM_OWNER_ORG/am-UPSTREAM_ORG-am-UPSTREAM_REPO-admins
 *   # GROUP_NAME end
 *
 * Behavior:
 * - Loads CODEOWNERS
 * - Maintains unique set for the group block
 * - Sorts lines case-insensitively by path
 * - Adds new entry if not present
 * - Writes file if changed (or prints notice if not)
 *
 * Usage:
 *   node manage-codeowners/upsert-codeowners-mirror/manage-codeowner.js \
 *     --group-name mirrors \
 *     --team-owner-org vionix \
 *     --upstream-url https://github.com/myorg-plat/myrepo-action
 */

const fsp = require('fs/promises');
const path = require('path');

const DEFAULT_CODEOWNERS_PATH = path.join(process.cwd(), '.github', 'CODEOWNERS');

function markersForGroup(group) {
  const g = String(group || '').trim();
  if (!g) throw new Error('Group name is required');
  return { start: `# ${g}`, end: `# ${g} end` };
}

function parseArgs(argv) {
  const out = { groupName: undefined, teamOwnerOrg: undefined, upstreamUrl: undefined, file: undefined, dryRun: false };
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--group-name' && argv[i + 1]) { out.groupName = argv[++i]; continue; }
    if (a === '--team-owner-org' && argv[i + 1]) { out.teamOwnerOrg = argv[++i]; continue; }
    if (a === '--upstream-url' && argv[i + 1]) { out.upstreamUrl = argv[++i]; continue; }
    if (a === '--file' && argv[i + 1]) { out.file = argv[++i]; continue; }
    if (a === '--dry-run') { out.dryRun = true; continue; }
  }
  out.groupName ||= process.env.GROUP_NAME;
  out.teamOwnerOrg ||= process.env.TEAM_OWNER_ORG;
  out.upstreamUrl ||= process.env.UPSTREAM_URL;
  out.file ||= process.env.CODEOWNERS_FILE;
  return out;
}

function ensureProvided(value, label) {
  if (!value || typeof value !== 'string') throw new Error(`${label} is required.`);
  return value.trim();
}

function parseUpstream(upstreamUrl) {
  const raw = ensureProvided(upstreamUrl, 'UPSTREAM_URL');

  // Accept either full URL or owner/repo
  if (/^https?:\/\//i.test(raw)) {
    try {
      const u = new URL(raw);
      if (u.hostname !== 'github.com') throw new Error('Only github.com URLs supported');
      const parts = u.pathname.split('/').filter(Boolean);
      if (parts.length < 2) throw new Error('URL must have /owner/repo');
      return { upstreamOrg: parts[0], upstreamRepo: parts[1].replace(/\.git$/i, '') };
    } catch (e) {
      throw new Error(`Invalid upstream URL '${raw}': ${e.message}`);
    }
  } else {
    // owner/repo form
    const parts = raw.split('/').filter(Boolean);
    if (parts.length !== 2) throw new Error(`UPSTREAM_URL must be 'owner/repo' or full GitHub URL, got '${raw}'`);
    return { upstreamOrg: parts[0], upstreamRepo: parts[1].replace(/\.git$/i, '') };
  }
}

// Base class
class CodeownersLine {
  static fromString(line) {
    if (/^\s*$/.test(line)) return new BlankLine();
    if (/^\s*#/.test(line)) return new CommentLine(line);
    const entry = MirrorEntryLine.fromString(line);
    if (entry) return entry;
    return new GenericLine(line);
  }
  toString() { throw new Error('Override toString'); }
}

class BlankLine extends CodeownersLine {
  toString() { return ''; }
}

class CommentLine extends CodeownersLine {
  constructor(text) { super(); this.text = text; }
  toString() { return this.text; }
}

class GenericLine extends CodeownersLine {
  constructor(text) { super(); this.text = text; }
  toString() { return this.text; }
}

class MirrorEntryLine extends CodeownersLine {
  constructor(teamOwnerOrg, upstreamOrg, upstreamRepo) {
    super();
    this.teamOwnerOrg = teamOwnerOrg.startsWith('@') ? teamOwnerOrg : `@${teamOwnerOrg}`;
    this.upstreamOrg = upstreamOrg;
    this.upstreamRepo = upstreamRepo;
  }

  static fromString(line) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) return null;

    // Pattern: mirrors/github.com/ORG/REPO @TEAM_OWNER_ORG/am-ORG-am-REPO-admins
    const m = trimmed.match(/^mirrors\/github\.com\/([^/]+)\/([^ ]+)\s+@([^/]+)\/am-([^/]+)-am-([^ ]+)-admins$/i);
    if (!m) return null;

    const pathOrg = m[1];
    const pathRepo = m[2];
    const teamOwnerOrg = m[3];
    const slugOrg = m[4];
    const slugRepo = m[5];

    // Consistency check
    if (pathOrg !== slugOrg || pathRepo !== slugRepo) return null;

    return new MirrorEntryLine(teamOwnerOrg, pathOrg, pathRepo);
  }

  get dirPath() {
    return `mirrors/github.com/${this.upstreamOrg}/${this.upstreamRepo}`;
  }

  get githubTeam() {
    return `${this.teamOwnerOrg}/am-${this.upstreamOrg}-am-${this.upstreamRepo}-admins`;
  }

  toString() {
    return `${this.dirPath} ${this.githubTeam}`;
  }
}

class GroupBlock {
  constructor(groupName, rawLines) {
    this.groupName = groupName;
    this.rawLines = Array.isArray(rawLines) ? rawLines : [];
    this.entries = [];
    for (const line of this.rawLines) {
      const parsed = MirrorEntryLine.fromString(line);
      if (parsed) this.entries.push(parsed);
    }
  }

  addEntry(teamOwnerOrg, upstreamOrg, upstreamRepo) {
    this.entries.push(new MirrorEntryLine(teamOwnerOrg, upstreamOrg, upstreamRepo));
  }

  getSortedUniqueLines() {
    const map = new Map();
    for (const e of this.entries) {
      map.set(e.toString().trim(), e);
    }
    const arr = Array.from(map.values());
    arr.sort((a, b) => {
      const pa = a.dirPath.toLowerCase();
      const pb = b.dirPath.toLowerCase();
      if (pa < pb) return -1;
      if (pa > pb) return 1;
      return a.toString().localeCompare(b.toString());
    });
    return arr.map(e => e.toString());
  }
}

class GithubCodeowners {
  constructor(filePath) {
    this.filePath = filePath || DEFAULT_CODEOWNERS_PATH;
    this.lines = [];
  }

  async load() {
    try {
      const data = await fsp.readFile(this.filePath, 'utf8');
      this.lines = data.replace(/\r\n/g, '\n').split('\n');
    } catch (err) {
      if (err.code === 'ENOENT') {
        this.lines = [];
      } else {
        throw err;
      }
    }
  }

  findGroupBounds(groupName) {
    const markerStart = `# ${groupName}`;
    const markerEnd = `# ${groupName} end`;
    let s = -1, e = -1;
    for (let i = 0; i < this.lines.length; i++) {
      if (this.lines[i].trim() === markerStart) { s = i; break; }
    }
    if (s !== -1) {
      for (let i = s + 1; i < this.lines.length; i++) {
        if (this.lines[i].trim() === markerEnd) { e = i; break; }
      }
    }
    return { start: s, end: e };
  }

  ensureBlankAfterHeader(headerLines) {
    if (!headerLines.length) return headerLines;
    if (headerLines[headerLines.length - 1].trim() !== '') {
      return headerLines.concat(['']);
    }
    return headerLines;
  }

  async upsertMirrorEntry({ groupName, teamOwnerOrg, upstreamOrg, upstreamRepo, dryRun }) {
    await this.load();
    const { start, end } = this.findGroupBounds(groupName);

    let header, blockInner, footer;
    if (start === -1 || end === -1 || end <= start) {
      header = this.lines.slice();
      blockInner = [];
      footer = [];
    } else {
      header = this.lines.slice(0, start);
      blockInner = this.lines.slice(start + 1, end);
      footer = this.lines.slice(end + 1);
    }

    const block = new GroupBlock(groupName, blockInner);
    block.addEntry(teamOwnerOrg, upstreamOrg, upstreamRepo);
    const newBlockLines = block.getSortedUniqueLines();

    const newHeader = this.ensureBlankAfterHeader(header);
    const { start: START_MARKER, end: END_MARKER } = markersForGroup(groupName);

    const newLines = [
      ...newHeader,
      START_MARKER,
      ...newBlockLines,
      END_MARKER,
      ...footer,
    ];

    const originalText = this.lines.join('\n');
    const newText = newLines.join('\n');

    const newEntryLine = `mirrors/github.com/${upstreamOrg}/${upstreamRepo} @${teamOwnerOrg}/am-${upstreamOrg}-am-${upstreamRepo}-admins`;

    if (originalText === newText) {
      console.log('❌ No changes needed. CODEOWNERS already up to date.');
      return { changed: false, line: newEntryLine };
    }

    if (dryRun) {
      console.log(`🗳️ ${newEntryLine}`);
      console.log(`⚠️ Dry-run: would update CODEOWNERS block '${groupName}'`);
      return { changed: true, dryRun: true, line: newEntryLine };
    }

    await fsp.mkdir(path.dirname(this.filePath), { recursive: true });
    await fsp.writeFile(this.filePath, newText.endsWith('\n') ? newText : newText + '\n', 'utf8');
    return { changed: true, line: newEntryLine };
  }
}

async function main() {
  try {
    const args = parseArgs(process.argv);
    const groupName = ensureProvided(args.groupName, 'GROUP_NAME');
    const teamOwnerOrg = ensureProvided(args.teamOwnerOrg, 'TEAM_OWNER_ORG');
    const upstreamUrlRaw = ensureProvided(args.upstreamUrl, 'UPSTREAM_URL');

    const { upstreamOrg, upstreamRepo } = parseUpstream(upstreamUrlRaw);

    console.log(`👉 Adding entry: group=${groupName}, teamOwnerOrg=${teamOwnerOrg}, upstreamOrg=${upstreamOrg}, upstreamRepo=${upstreamRepo}`);

    const filePath = args.file || DEFAULT_CODEOWNERS_PATH;
    const gh = new GithubCodeowners(filePath);
    const res = await gh.upsertMirrorEntry({
      groupName,
      teamOwnerOrg,
      upstreamOrg,
      upstreamRepo,
      dryRun: !!args.dryRun
    });

    if (res.changed && !res.dryRun) {
      console.log(`🗳️ ${res.line}`);
      console.log(`📑 Updated ${filePath}`);
      process.exitCode = 0;

    } else if (res.dryRun && res.changed) {
      // already logged inside upsert
      process.exitCode = 2;

    } else if (!res.changed && !res.dryRun) {
      console.log(`🗳️ ${res.line}`);
      console.log(`🚩 Already Updated ${filePath}`);
      process.exitCode = 0;
    }

  } catch (err) {
    console.error(err.message || err);
    process.exitCode = 1;
  }
}

if (require.main === module) {
  main();
}
