import type { PortDef } from '../../lib/ports'
import { JSON_IN, JSON_OUT, TEXT_IN, TEXT_OUT } from '../../lib/ports'
import type { ToolPaletteGroup, ToolRequirement } from '../registryTypes'

export type ManifestEngine =
  | 'string'
  | 'encoding'
  | 'hash'
  | 'json'
  | 'list'
  | 'math'
  | 'date'
  | 'validate'
  | 'flow'

export type BrowserSubcategory =
  | 'text'
  | 'encoding'
  | 'json'
  | 'list'
  | 'math'
  | 'date'
  | 'validate'
  | 'flow'

export interface ToolManifestEntry {
  id: string
  label: string
  description: string
  icon: string
  engine: ManifestEngine
  preset: string
  paletteGroup: ToolPaletteGroup
  browserSubcategory?: BrowserSubcategory
  requirement?: ToolRequirement
  inputs?: PortDef[]
  outputs?: PortDef[]
}

export const DEFAULT_TEXT_IO: { inputs: PortDef[]; outputs: PortDef[] } = {
  inputs: [TEXT_IN],
  outputs: [TEXT_OUT],
}

export const DEFAULT_JSON_IO: { inputs: PortDef[]; outputs: PortDef[] } = {
  inputs: [JSON_IN],
  outputs: [JSON_OUT],
}

function textTool(
  id: string,
  label: string,
  description: string,
  icon: string,
  engine: ManifestEngine,
  preset: string,
  sub: BrowserSubcategory
): ToolManifestEntry {
  return {
    id,
    label,
    description,
    icon,
    engine,
    preset,
    paletteGroup: 'browser',
    browserSubcategory: sub,
    ...DEFAULT_TEXT_IO,
  }
}

export const MANIFEST_TOOLS: ToolManifestEntry[] = [
  // String (18)
  textTool('trim-text', 'Trim Text', 'Remove leading and trailing whitespace', '✂️', 'string', 'trim', 'text'),
  textTool('uppercase', 'Uppercase', 'Convert text to UPPERCASE', '🔠', 'string', 'upper', 'text'),
  textTool('lowercase', 'Lowercase', 'Convert text to lowercase', '🔡', 'string', 'lower', 'text'),
  textTool('slugify', 'Slugify', 'URL-friendly slug from text', '🔗', 'string', 'slug', 'text'),
  textTool('reverse-text', 'Reverse Text', 'Reverse character order', '↩️', 'string', 'reverse', 'text'),
  textTool('word-count', 'Word Count', 'Count words in text', '🔢', 'string', 'word-count', 'text'),
  textTool('line-count', 'Line Count', 'Count lines in text', '📏', 'string', 'line-count', 'text'),
  textTool('char-count', 'Char Count', 'Count characters', '📝', 'string', 'char-count', 'text'),
  textTool('pad-start', 'Pad Start', 'Pad start to length', '⬅️', 'string', 'pad-start', 'text'),
  textTool('pad-end', 'Pad End', 'Pad end to length', '➡️', 'string', 'pad-end', 'text'),
  textTool('collapse-spaces', 'Collapse Spaces', 'Collapse whitespace runs', '🗜️', 'string', 'collapse-spaces', 'text'),
  textTool('title-case', 'Title Case', 'Capitalize Each Word', '📰', 'string', 'title-case', 'text'),
  textTool('snake-case', 'Snake Case', 'Convert to snake_case', '🐍', 'string', 'snake-case', 'text'),
  textTool('kebab-case', 'Kebab Case', 'Convert to kebab-case', '🍢', 'string', 'kebab-case', 'text'),
  textTool('camel-case', 'Camel Case', 'Convert to camelCase', '🐫', 'string', 'camel-case', 'text'),
  textTool('truncate-text', 'Truncate', 'Truncate to max length', '✂️', 'string', 'truncate', 'text'),
  textTool('repeat-text', 'Repeat Text', 'Repeat input N times', '🔁', 'string', 'repeat', 'text'),
  textTool('remove-empty-lines', 'Remove Empty Lines', 'Drop blank lines', '🧹', 'string', 'remove-empty-lines', 'text'),

  // Encoding (12)
  textTool('base64-encode', 'Base64 Encode', 'Encode text to Base64', '🔐', 'encoding', 'base64-encode', 'encoding'),
  textTool('base64-decode', 'Base64 Decode', 'Decode Base64 to text', '🔓', 'encoding', 'base64-decode', 'encoding'),
  textTool('url-encode', 'URL Encode', 'Percent-encode for URLs', '🌐', 'encoding', 'url-encode', 'encoding'),
  textTool('url-decode', 'URL Decode', 'Decode percent-encoded text', '🌐', 'encoding', 'url-decode', 'encoding'),
  textTool('html-encode', 'HTML Encode', 'Escape HTML entities', '📄', 'encoding', 'html-encode', 'encoding'),
  textTool('html-decode', 'HTML Decode', 'Unescape HTML entities', '📄', 'encoding', 'html-decode', 'encoding'),
  textTool('hex-encode', 'Hex Encode', 'Text to hexadecimal', '🔢', 'encoding', 'hex-encode', 'encoding'),
  textTool('hex-decode', 'Hex Decode', 'Hexadecimal to text', '🔢', 'encoding', 'hex-decode', 'encoding'),
  textTool('unicode-escape', 'Unicode Escape', 'Escape non-ASCII as \\u', '🔤', 'encoding', 'unicode-escape', 'encoding'),
  textTool('unicode-unescape', 'Unicode Unescape', 'Decode \\u sequences', '🔤', 'encoding', 'unicode-unescape', 'encoding'),
  textTool('rot13', 'ROT13', 'Classic ROT13 cipher', '🔄', 'encoding', 'rot13', 'encoding'),
  textTool('binary-encode', 'Binary Encode', 'Text to binary bytes', '01', 'encoding', 'binary-encode', 'encoding'),

  // Hash (4)
  textTool('sha-256', 'SHA-256', 'SHA-256 hash (hex)', '🔒', 'hash', 'sha-256', 'encoding'),
  textTool('sha-1', 'SHA-1', 'SHA-1 hash (hex)', '🔒', 'hash', 'sha-1', 'encoding'),
  textTool('sha-384', 'SHA-384', 'SHA-384 hash (hex)', '🔒', 'hash', 'sha-384', 'encoding'),
  textTool('sha-512', 'SHA-512', 'SHA-512 hash (hex)', '🔒', 'hash', 'sha-512', 'encoding'),

  // JSON (11)
  {
    id: 'json-pretty',
    label: 'JSON Pretty',
    description: 'Pretty-print JSON',
    icon: '{ }',
    engine: 'json',
    preset: 'pretty',
    paletteGroup: 'browser',
    browserSubcategory: 'json',
    ...DEFAULT_JSON_IO,
    outputs: [TEXT_OUT],
  },
  {
    id: 'json-minify',
    label: 'JSON Minify',
    description: 'Minify JSON',
    icon: '{ }',
    engine: 'json',
    preset: 'minify',
    paletteGroup: 'browser',
    browserSubcategory: 'json',
    inputs: [JSON_IN],
    outputs: [TEXT_OUT],
  },
  {
    id: 'json-get-path',
    label: 'JSON Get Path',
    description: 'Extract field by dot path',
    icon: '{ }',
    engine: 'json',
    preset: 'get-path',
    paletteGroup: 'browser',
    browserSubcategory: 'json',
    inputs: [JSON_IN],
    outputs: [TEXT_OUT],
  },
  textTool('json-keys', 'JSON Keys', 'List object keys', '🗝️', 'json', 'keys', 'json'),
  textTool('json-values', 'JSON Values', 'List object values', '📦', 'json', 'values', 'json'),
  textTool('json-type-check', 'JSON Type', 'Return JSON value type', '🏷️', 'json', 'type-check', 'json'),
  textTool('json-stringify', 'JSON Stringify', 'Wrap text as JSON string', '📎', 'json', 'stringify-string', 'json'),
  textTool('json-parse-string', 'JSON Parse String', 'Parse JSON string value', '📎', 'json', 'parse-string', 'json'),
  textTool('json-array-length', 'JSON Array Length', 'Length of JSON array', '📊', 'json', 'array-length', 'json'),
  textTool('json-is-array', 'Is JSON Array', 'true if input is JSON array', '✓', 'json', 'is-array', 'json'),
  textTool('json-is-object', 'Is JSON Object', 'true if input is JSON object', '✓', 'json', 'is-object', 'json'),

  // List (12)
  textTool('split-lines', 'Split Lines', 'Split on newlines with separator', '📋', 'list', 'split-lines', 'list'),
  textTool('join-lines', 'Join Lines', 'Join lines with separator', '📋', 'list', 'join-lines', 'list'),
  textTool('dedupe-lines', 'Dedupe Lines', 'Remove duplicate lines', '🧹', 'list', 'dedupe-lines', 'list'),
  textTool('sort-lines', 'Sort Lines', 'Sort lines A–Z', '🔤', 'list', 'sort-lines', 'list'),
  textTool('sort-lines-desc', 'Sort Lines Desc', 'Sort lines Z–A', '🔤', 'list', 'sort-lines-desc', 'list'),
  textTool('reverse-lines', 'Reverse Lines', 'Reverse line order', '↕️', 'list', 'reverse-lines', 'list'),
  textTool('head-lines', 'Head Lines', 'First N lines', '⬆️', 'list', 'head', 'list'),
  textTool('tail-lines', 'Tail Lines', 'Last N lines', '⬇️', 'list', 'tail', 'list'),
  textTool('nth-line', 'Nth Line', 'Pick line by index', '🎯', 'list', 'nth-line', 'list'),
  textTool('filter-empty-lines', 'Filter Empty Lines', 'Keep non-empty lines', '🧹', 'list', 'filter-empty', 'list'),
  textTool('numbered-lines', 'Number Lines', 'Prefix lines with numbers', '🔢', 'list', 'numbered-lines', 'list'),
  textTool('shuffle-lines', 'Shuffle Lines', 'Randomize line order', '🎲', 'list', 'shuffle-lines', 'list'),

  // Math (10)
  textTool('math-eval', 'Math Eval', 'Evaluate safe math expression', '🔢', 'math', 'eval', 'math'),
  textTool('math-round', 'Round', 'Round to nearest integer', '🔢', 'math', 'round', 'math'),
  textTool('math-floor', 'Floor', 'Round down', '🔢', 'math', 'floor', 'math'),
  textTool('math-ceil', 'Ceil', 'Round up', '🔢', 'math', 'ceil', 'math'),
  textTool('math-abs', 'Absolute', 'Absolute value', '🔢', 'math', 'abs', 'math'),
  textTool('math-sqrt', 'Square Root', 'Square root', '√', 'math', 'sqrt', 'math'),
  textTool('math-min', 'Minimum', 'Min of input and B', '🔢', 'math', 'min', 'math'),
  textTool('math-max', 'Maximum', 'Max of input and B', '🔢', 'math', 'max', 'math'),
  textTool('math-percent', 'Percent Of', 'Percent of number', '%', 'math', 'percent', 'math'),
  textTool('math-mod', 'Modulo', 'Remainder mod B', '🔢', 'math', 'mod', 'math'),

  // Date (8)
  textTool('now-iso', 'Now ISO', 'Current time as ISO string', '🕐', 'date', 'now-iso', 'date'),
  textTool('now-unix', 'Now Unix', 'Current Unix timestamp', '🕐', 'date', 'now-unix', 'date'),
  textTool('format-date', 'Format Date', 'Format date for locale', '📅', 'date', 'format', 'date'),
  textTool('parse-iso-date', 'Parse ISO Date', 'Parse ISO to ISO', '📅', 'date', 'parse-iso', 'date'),
  textTool('add-days', 'Add Days', 'Add days to date', '➕', 'date', 'add-days', 'date'),
  textTool('diff-days', 'Diff Days', 'Day difference between dates', '📊', 'date', 'diff-days', 'date'),
  textTool('to-utc', 'To UTC', 'Convert to UTC string', '🌍', 'date', 'to-utc', 'date'),
  textTool('weekday', 'Weekday', 'Day of week name', '📆', 'date', 'weekday', 'date'),

  // Validate (8)
  textTool('is-json', 'Is Valid JSON', 'true if parseable JSON', '✓', 'validate', 'is-json', 'validate'),
  textTool('is-url', 'Is URL', 'true if valid http(s) URL', '✓', 'validate', 'is-url', 'validate'),
  textTool('is-email', 'Is Email', 'true if email-like', '✓', 'validate', 'is-email', 'validate'),
  textTool('matches-regex', 'Matches Regex', 'true if pattern matches', '✓', 'validate', 'matches-regex', 'validate'),
  textTool('not-empty', 'Not Empty', 'true if non-empty text', '✓', 'validate', 'not-empty', 'validate'),
  textTool('is-number', 'Is Number', 'true if finite number', '✓', 'validate', 'is-number', 'validate'),
  textTool('is-integer', 'Is Integer', 'true if integer', '✓', 'validate', 'is-integer', 'validate'),
  textTool('in-range', 'In Range', 'true if number in min–max', '✓', 'validate', 'in-range', 'validate'),

  // Flow (6)
  textTool('pass-through', 'Pass Through', 'Forward input unchanged', '➡️', 'flow', 'pass-through', 'flow'),
  textTool('default-if-empty', 'Default If Empty', 'Use default when empty', '🔄', 'flow', 'default-if-empty', 'flow'),
  textTool('template', 'Template', 'Replace {{input}} in template', '📝', 'flow', 'template', 'flow'),
  textTool('add-prefix', 'Add Prefix', 'Prepend prefix to text', '⬅️', 'flow', 'prefix', 'flow'),
  textTool('add-suffix', 'Add Suffix', 'Append suffix to text', '➡️', 'flow', 'suffix', 'flow'),
  textTool('merge-lines-flow', 'Merge Lines', 'Join lines with separator', '🔗', 'flow', 'merge-lines', 'flow'),
]
