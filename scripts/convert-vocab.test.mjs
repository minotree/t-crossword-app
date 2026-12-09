import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const converter = fileURLToPath(new URL('./convert-vocab.mjs', import.meta.url));
const source = readFileSync(new URL('../words_completed.csv', import.meta.url), 'utf8');
const vocabulary = readFileSync(new URL('../packages/core/src/assets/vocab.json', import.meta.url), 'utf8');

test('CSV conversion preserves every remaining identity and rejects non-alphabetic words', () => {
  const directory = mkdtempSync(path.join(tmpdir(), 'crossword-vocab-'));
  try {
    const output = path.join(directory, 'packages/core/src/assets/vocab.json');
    mkdirSync(path.dirname(output), { recursive: true });
    writeFileSync(output, vocabulary);
    const input = path.join(directory, 'words.csv');
    writeFileSync(input, source);
    const run = () => spawnSync(process.execPath, [converter, input], { cwd: directory, encoding: 'utf8' });
    const result = run();
    assert.equal(result.status, 0, result.stderr);
    assert.deepEqual(JSON.parse(readFileSync(output, 'utf8')), JSON.parse(vocabulary));
    writeFileSync(input, source.replace(/,you,/, ',newword,'));
    assert.equal(run().status, 0);
    const updated = JSON.parse(readFileSync(output, 'utf8'));
    const original = JSON.parse(vocabulary);
    const maximumId = Math.max(...original.map(word => Number(word.id.slice(5))));
    assert.equal(updated[0].id, `word-${maximumId + 1}`);
    assert.deepEqual(updated.slice(1), original.slice(1));
    writeFileSync(output, vocabulary);
    writeFileSync(input, source.replace(/,you,/, ',you/,'));
    assert.notEqual(run().status, 0);
    assert.deepEqual(JSON.parse(readFileSync(output, 'utf8')), JSON.parse(vocabulary));
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});
