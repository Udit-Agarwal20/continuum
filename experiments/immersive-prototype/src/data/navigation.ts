// Interim destinations until each site's route is implemented. All IDs are from the handoff.
const nodes = {
  work: ['21-12440', '21-12778', '21-12610'],
  lab: ['22-16487', '22-16659', '22-16833'],
  notes: ['35-22434', '35-24126', '35-23023'],
  about: ['21-14222', '21-14466', '21-14341'],
} as const;
export type Preview = keyof typeof nodes;
export const navigation = [
  { key: 'work', label: 'Work' },
  { key: 'lab', label: 'Lab' },
  { key: 'notes', label: 'Notes' },
  { key: 'about', label: 'About' },
] as const;

export function previewUrl(key: Preview, size: 0 | 1 | 2 = 0): string {
  const file = import.meta.env.PUBLIC_REVIEW_FILE;
  if (!file) return '#origin';
  const node = nodes[key][size];
  return 'https://www.figma.com/proto/' + file + '/CONTINUUM?node-id=' +
    node + '&starting-point-node-id=' + node.replace('-', '%3A') + '&scaling=scale-down-width&content-scaling=fixed';
}
