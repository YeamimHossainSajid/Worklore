export function sourcePreview(content: string, limit = 180): string {
  const heading = /^\s*#{1,6}\s+/;
  const lines = content.trim().split(/\r?\n/);
  const hasBody = lines.slice(1).some((line) => line.trim() && !heading.test(line));
  const excerpt = (heading.test(lines[0]) && hasBody ? lines.slice(1) : lines)
    .map((line) => line.replace(heading, ''))
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (excerpt.length <= limit) return excerpt;

  // A UTF-16 slice can split an emoji or another supplementary character in half.
  const prefix = excerpt.slice(0, limit - 1).replace(/[\uD800-\uDBFF]$/, '');
  const boundary = /\s/.test(excerpt[prefix.length]) ? prefix.length : prefix.lastIndexOf(' ');
  return (boundary > 0 ? prefix.slice(0, boundary) : prefix).trimEnd() + '…';
}
