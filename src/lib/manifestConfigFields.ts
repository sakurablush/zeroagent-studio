export interface ManifestConfigField {
  key: string
  label: string
  placeholder?: string
  hint?: string
  type?: 'text' | 'number'
}

const FIELDS: Record<string, ManifestConfigField[]> = {
  'json-get-path': [{ key: 'path', label: 'Dot path', placeholder: 'user.name', hint: 'Required — e.g. items.0.title' }],
  'join-lines': [{ key: 'separator', label: 'Separator', placeholder: ', ' }],
  'merge-lines-flow': [{ key: 'separator', label: 'Separator', placeholder: ' ' }],
  'head-lines': [{ key: 'n', label: 'Line count', placeholder: '5', type: 'number' }],
  'tail-lines': [{ key: 'n', label: 'Line count', placeholder: '5', type: 'number' }],
  'nth-line': [{ key: 'n', label: 'Line index (0-based)', placeholder: '0', type: 'number' }],
  'default-if-empty': [{ key: 'default', label: 'Default value', placeholder: 'N/A' }],
  template: [{ key: 'template', label: 'Template', placeholder: 'Hello {{input}}!' }],
  'add-prefix': [{ key: 'prefix', label: 'Prefix', placeholder: '[tag] ' }],
  'add-suffix': [{ key: 'suffix', label: 'Suffix', placeholder: ' — end' }],
  'math-eval': [{ key: 'expression', label: 'Expression', placeholder: '2 + 2 * 3', hint: 'Uses input when empty' }],
  'math-max': [{ key: 'b', label: 'Second number (B)', placeholder: '0', type: 'number' }],
  'math-mod': [{ key: 'b', label: 'Modulo (B)', placeholder: '2', type: 'number' }],
  'math-percent': [{ key: 'percent', label: 'Percent', placeholder: '10', type: 'number' }],
  'format-date': [{ key: 'format', label: 'Locale', placeholder: 'en-US' }],
  'add-days': [{ key: 'days', label: 'Days to add', placeholder: '7', type: 'number' }],
  'diff-days': [{ key: 'other', label: 'Other date (ISO)', placeholder: '2025-01-01' }],
  'matches-regex': [
    { key: 'pattern', label: 'Regex pattern', placeholder: '^[a-z]+$' },
    { key: 'flags', label: 'Flags (optional)', placeholder: 'i' },
  ],
  'in-range': [
    { key: 'min', label: 'Minimum', placeholder: '0', type: 'number' },
    { key: 'max', label: 'Maximum', placeholder: '100', type: 'number' },
  ],
  'pad-start': [
    { key: 'length', label: 'Target length', placeholder: '20', type: 'number' },
    { key: 'char', label: 'Pad character', placeholder: ' ' },
  ],
  'pad-end': [
    { key: 'length', label: 'Target length', placeholder: '20', type: 'number' },
    { key: 'char', label: 'Pad character', placeholder: ' ' },
  ],
  'truncate-text': [{ key: 'max', label: 'Max length', placeholder: '100', type: 'number' }],
  'repeat-text': [{ key: 'times', label: 'Repeat count', placeholder: '3', type: 'number' }],
}

export function getManifestConfigFields(toolId: string): ManifestConfigField[] {
  return FIELDS[toolId] ?? []
}
