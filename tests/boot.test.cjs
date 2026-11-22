const {test} = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');

function boot(href) {
  const scripts = [], panels = [], timers = new Map();
  let nextTimer = 0, destination;
  const context = vm.createContext({
    window: {}, URL, Date,
    location: {href, replace: value => {destination = value;}},
    setTimeout: callback => {timers.set(++nextTimer, callback); return nextTimer;},
    clearTimeout: id => timers.delete(id),
    document: {
      createElement: tag => ({
        tag, children: [], setAttribute() {},
        append(...children) {this.children.push(...children);},
        addEventListener(type, listener) {this[type] = listener;},
        remove() {const index = panels.indexOf(this); if(index >= 0) panels.splice(index, 1);}
      }),
      head: {appendChild: script => scripts.push(script)},
      body: {appendChild: panel => panels.push(panel)}
    }
  });
  vm.runInContext(fs.readFileSync(path.join(__dirname, '../js/boot.js'), 'utf8'), context);
  return {context, scripts, panels, timers, destination: () => destination};
}

test('recuperação preserva rota e parâmetros e renova a versão dos scripts', async () => {
  const f = boot('https://wpies2026.github.io/?demo=student#/review/example');
  [...f.timers.values()][0]();
  assert.equal(f.panels.length, 1);
  f.panels[0].children[1].click();
  const next = new URL(f.destination());
  assert.equal(next.hash, '#/review/example');
  assert.equal(next.searchParams.get('demo'), 'student');
  assert.ok(next.searchParams.get('refresh'));
  const recovered = boot(next.href);
  assert.notEqual(recovered.scripts[0].src, f.scripts[0].src);
  const expected = ['config.js', 'js/core.js', 'js/api.js', 'js/demo.js', 'js/views.js', 'js/app.js'];
  for (let i = 0; i < expected.length; i++) {
    assert.ok(recovered.scripts[i].src.startsWith(expected[i] + '?v='));
    recovered.scripts[i].onload();
    await Promise.resolve();
    await Promise.resolve();
  }
  recovered.context.window.WPIES_RECOVERY.done();
  assert.equal(recovered.timers.size, 0);
});

test('falha no carregamento oferece recuperação e sucesso remove o aviso', async () => {
  const f = boot('https://wpies2026.github.io/#/mine');
  f.scripts[0].onerror();
  await Promise.resolve();
  await Promise.resolve();
  assert.equal(f.panels.length, 1);
  f.context.window.WPIES_RECOVERY.done();
  assert.equal(f.panels.length, 0);
  assert.equal(f.timers.size, 0);
});
