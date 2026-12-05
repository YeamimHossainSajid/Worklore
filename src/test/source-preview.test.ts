import { describe, expect, it } from 'vitest';
import { sourcePreview } from '../ui/sourcePreview';

describe('source card excerpts', () => {
  it('keeps short text intact without implying that more text was omitted', () => {
    expect(sourcePreview('Owner confirmed.')).toBe('Owner confirmed.');
  });
  it('shows body text instead of repeating an opening Markdown document heading', () => {
    expect(sourcePreview('# Project charter\r\n\r\nNadia owns\n the staging environment.')).toBe(
      'Nadia owns the staging environment.',
    );
  });
  it('retains heading-only documents rather than producing an empty preview', () => {
    expect(sourcePreview('# Only a title')).toBe('Only a title');
    expect(sourcePreview('# Overview\n## Next steps')).toBe('Overview Next steps');
  });
  it('truncates at a word boundary and retains a full word at the limit', () => {
    expect(sourcePreview('Alpha beta gamma delta', 14)).toBe('Alpha beta…');
    expect(sourcePreview('Alpha beta gamma delta', 11)).toBe('Alpha beta…');
  });
  it('bounds an unbroken token and handles empty source text', () => {
    expect(sourcePreview('x'.repeat(40), 12)).toBe('x'.repeat(11) + '…');
    expect(sourcePreview(' \n\t ')).toBe('');
  });
  it('keeps Unicode characters intact when truncating a long token', () => {
    expect(sourcePreview('😀'.repeat(100))).toBe('😀'.repeat(89) + '…');
  });
});
