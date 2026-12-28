/* 사이트의 수업에서 선생님이 볼 자료(src/teacher.json)를 만든다. 수업을 고친 뒤 npm run lessons */
import fs from 'node:fs'; import path from 'node:path'; import vm from 'node:vm'; import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.join(here, '..'), html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const files = [...html.matchAll(/<script src="([^"?]+)/g)].map(m => m[1]).filter(f => !f.startsWith('katex/') && !['js/app.js', 'js/study.js', 'js/ask.js', 'js/config.js'].includes(f));
const any = () => new Proxy(function () {}, { get: (t, k) => k === Symbol.toPrimitive ? () => '' : any(), apply: any, set: () => true });
const c = vm.createContext({ console, document: any(), localStorage: any(), location: { hash: '' }, matchMedia: any(), addEventListener() {}, ResizeObserver: any(), MutationObserver: any(), IntersectionObserver: any(), navigator: any(), DOMParser: any(), getComputedStyle: any(), requestAnimationFrame() {}, setTimeout, clearTimeout });
c.window = c;
vm.runInContext(files.map(f => fs.readFileSync(path.join(root, f), 'utf8')).join('\n;\n') + '\n;globalThis.OUT = JSON.stringify({ system: Teacher.system(), lessons: Object.fromEntries(Q.lessons.map(l => [l.id, Teacher.lesson(l)])) }, null, 0)', c);
const o = JSON.parse(c.OUT); fs.writeFileSync(path.join(here, 'src/teacher.json'), JSON.stringify(o, null, 1));
const L = Object.values(o.lessons).map(x => x.length); console.log('수업', L.length, '안내문', o.system.length + '자', '가장 긴 수업', Math.max(...L) + '자');
if (/undefined|\[object/.test(c.OUT)) throw new Error('빈 값이 섞였습니다');
