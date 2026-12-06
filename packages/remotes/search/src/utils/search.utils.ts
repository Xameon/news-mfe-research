export function normalizeSearchTerm(input: string): string {
  return input.replace(/\s+/g, ' ').trim();
}
