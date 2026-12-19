// Card behavior is data plus a named effect, never bespoke card-id branching
// inside `src/engine/resolver.ts`.
//
// Reads the TypeScript AST rather than grepping so explanatory comments (e.g.
// naming `u_songkeeper` in a JSDoc example) do not trip the gate while any
// string or template literal naming a card id (`c_*` or `u_*`) in executable
// code fails immediately.

import * as path from 'node:path';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import ts from 'typescript';

import { ROOT, parse } from '../tools/gates/scan.ts';

const CARD_ID_LITERAL = /\b(?:c|u)_[a-z0-9_]+\b/i;

function findCardIdLiterals(sf: ts.SourceFile): Array<{ line: number; text: string }> {
  const hits: Array<{ line: number; text: string }> = [];
  const record = (node: ts.Node, text: string): void => {
    if (!CARD_ID_LITERAL.test(text)) return;
    const { line } = sf.getLineAndCharacterOfPosition(node.getStart(sf));
    hits.push({ line: line + 1, text });
  };
  const visit = (node: ts.Node): void => {
    if (
      ts.isStringLiteral(node) ||
      ts.isNoSubstitutionTemplateLiteral(node) ||
      ts.isTemplateHead(node) ||
      ts.isTemplateMiddle(node) ||
      ts.isTemplateTail(node)
    ) {
      record(node, node.text);
    }
    ts.forEachChild(node, visit);
  };
  visit(sf);
  return hits;
}

test('card-id literal detector catches c_* and u_* branching and ignores comments', () => {
  const sample = [
    '// Comment mentioning u_songkeeper and c_fireball is allowed.',
    'export function bad(id: string): number {',
    "  if (id === 'u_songkeeper') return 1;",
    '  if (id === `c_fireball`) return 2;',
    '  return 0;',
    '}',
  ].join('\n');
  const sf = ts.createSourceFile('probe.ts', sample, ts.ScriptTarget.ES2023, true, ts.ScriptKind.TS);
  assert.deepEqual(findCardIdLiterals(sf), [
    { line: 3, text: 'u_songkeeper' },
    { line: 4, text: 'c_fireball' },
  ]);
});

test('src/engine/resolver.ts contains no c_* or u_* card-id literals', () => {
  const resolverPath = path.join(ROOT, 'src', 'engine', 'resolver.ts');
  const sf = parse(resolverPath);
  assert.ok(sf.statements.length > 0, 'expected src/engine/resolver.ts to contain statements');
  const hits = findCardIdLiterals(sf);
  assert.deepEqual(
    hits,
    [],
    `src/engine/resolver.ts must not branch on card-id literals (found ${JSON.stringify(hits)}); add or reuse an effect verb instead.`,
  );
});
