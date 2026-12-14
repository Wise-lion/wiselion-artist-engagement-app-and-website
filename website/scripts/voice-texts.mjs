// Lists every line the Bard can say, with its clip name, as JSON.
import { readFileSync } from 'node:fs';
import { FIXED } from '../src/bard/retrieve.ts';
import { clipName, spoken } from '../src/bard/voice.ts';

const kb = JSON.parse(readFileSync(new URL('../public/knowledge/wiselion.json', import.meta.url), 'utf8'));
const lines = [...Object.values(FIXED), ...kb.entries.flatMap((e) => [e.answer, e.more].filter(Boolean))];
console.log(JSON.stringify(lines.map((t) => ({ file: clipName(t), text: spoken(t) }))));
