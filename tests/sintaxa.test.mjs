import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

// Fișierele 3D nu se încarcă în Node, deci o eroare de sintaxă s-ar vedea abia în browser. Aici se citesc toate, fără să ruleze.
const CITESTE = `
import { SourceTextModule } from 'node:vm';
import { readFileSync } from 'node:fs';
const rele = [];
for (const f of process.argv.slice(1)) try { new SourceTextModule(readFileSync(f, 'utf8'), { identifier: f }); } catch (e) { rele.push(f + ': ' + e.message); }
console.log(JSON.stringify(rele));`;
const erori = (fisiere, cwd) => JSON.parse(execFileSync(process.execPath, ['--experimental-vm-modules', '--no-warnings', '--input-type=module', '-e', CITESTE, '--', ...fisiere], { cwd, encoding: 'utf8' }));

test('niciun fișier din js/ nu are erori de sintaxă', () => {
  const radacina = fileURLToPath(new URL('..', import.meta.url));
  const fisiere = readdirSync(`${radacina}/js`, { recursive: true }).filter((f) => f.endsWith('.js')).map((f) => `js/${f}`);
  assert.ok(fisiere.includes('js/trei/masina.js'), 'nu a găsit fișierele 3D');
  assert.deepEqual(erori(fisiere, radacina), []);
});
