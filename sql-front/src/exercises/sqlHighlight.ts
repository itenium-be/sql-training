import { MSSQL, PostgreSQL } from "@codemirror/lang-sql";
import { HighlightStyle } from "@codemirror/language";
import { highlightCode, tags as t } from "@lezer/highlight";

export const sqlDialect = (game: string) => game === 'Worldcup' ? MSSQL : PostgreSQL;

export const editorHighlight = HighlightStyle.define([
  { tag: t.keyword, color: 'var(--df-syn-keyword)', fontWeight: '600' },
  { tag: [t.operatorKeyword, t.operator], color: 'var(--df-syn-operator)' },
  { tag: [t.string, t.special(t.string)], color: 'var(--df-syn-string)' },
  { tag: [t.number, t.bool, t.null], color: 'var(--df-syn-number)' },
  { tag: [t.typeName, t.standard(t.name)], color: 'var(--df-syn-type)' },
  { tag: [t.function(t.variableName), t.function(t.name)], color: 'var(--df-syn-function)' },
  { tag: [t.lineComment, t.blockComment, t.comment], color: 'var(--df-syn-comment)', fontStyle: 'italic' },
  { tag: t.special(t.name), color: 'var(--df-syn-special)' },
  { tag: [t.punctuation, t.paren, t.squareBracket, t.brace, t.separator], color: 'var(--df-syn-punctuation)' },
  { tag: t.name, color: 'var(--df-syn-name)' },
]);

export type SqlSegment = { text: string; className: string };

export function highlightSql(query: string, game: string): SqlSegment[] {
  const tree = sqlDialect(game).language.parser.parse(query);
  const segments: SqlSegment[] = [];
  highlightCode(query, tree, editorHighlight,
    (text, className) => segments.push({ text, className }),
    () => segments.push({ text: '\n', className: '' }));
  return segments;
}
