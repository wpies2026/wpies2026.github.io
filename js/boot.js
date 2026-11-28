(function () {
  'use strict';
  const version = '20261128-1';
  const refresh = new URL(location.href).searchParams.get('refresh');
  const assetVersion = version + (refresh ? '-' + refresh.slice(0, 40) : '');
  let timer;
  let panel;
  let stage = 'Carregando os arquivos do site.';
  function hide() {
    clearTimeout(timer);
    if (panel) panel.remove();
    panel = null;
  }
  function show() {
    if (panel) return;
    panel = document.createElement('aside');
    panel.className = 'recovery-panel';
    panel.setAttribute('role', 'status');
    const text = document.createElement('p');
    text.textContent = 'O acesso está demorando. ' + stage + ' Se funcionar apenas na guia anônima, pode haver conflito entre contas Google abertas neste navegador.';
    const button = document.createElement('button');
    button.className = 'button button-primary';
    button.type = 'button';
    button.textContent = 'Recarregar versão atual';
    button.addEventListener('click', () => {
      const url = new URL(location.href);
      url.searchParams.set('refresh', Date.now().toString());
      location.replace(url.href);
    });
    panel.append(text, button);
    document.body.appendChild(panel);
  }
  function wait() {
    hide();
    timer = setTimeout(show, 15000);
  }
  window.WPIES_RECOVERY = {wait, done: hide, show, stage: value => {
    stage = value;
    if (panel) {panel.remove(); panel = null; show();}
  }};
  wait();
  async function start() {
    for (const file of ['config.js', 'js/core.js', 'js/api.js', 'js/demo.js', 'js/views.js', 'js/app.js']) {
      await new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = file + '?v=' + encodeURIComponent(assetVersion);
        script.onload = resolve;
        script.onerror = () => reject(new Error('Falha ao carregar ' + file));
        document.head.appendChild(script);
      });
    }
  }
  start().catch(show);
})();
