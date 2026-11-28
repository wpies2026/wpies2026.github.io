window.WPIES_FOTOS = function renderGallery(main) {
  const photos = [
    'Foto de grupo no Campus Alegrete',
    'Coffee break do encontro',
    'Apresentação do Geo Dataset Builder',
    'Pesquisa sobre agentes de IA em saúde',
    'Apresentação sobre firewall de aplicações web',
    'Apresentação do AttackZoo',
    'Conversa com a plateia',
    'Palestra no Campus Alegrete',
    'Participantes no auditório',
    'Plateia durante a sessão de sexta-feira',
    'Andressa de Almeida Rodrigues · Tutor Inteligente do Método Científico',
    'Público do 2º WPIES no auditório',
    'Marcio Pohlmann · LLMs na Configuração e Segurança de Redes',
    'Classificação de incidentes de segurança com engenharia de prompt e modelos locais',
    'Monitoramento de grãos armazenados',
    'Segurança de agentes baseados em MCP',
    'Detecção de mutantes equivalentes',
    'Engenharia de requisitos para benchmarking competitivo com LLM'
  ];
  const highlights = [10,12,13,14,15,16,17,11];
  const url = i => 'assets/fotos/wpies-2026-' + String(i + 1).padStart(2, '0') + '.webp';
  function card(i) {
    return `<button class="photo-card" data-photo="${i}"><img src="${url(i)}" alt="" loading="lazy"><span>${photos[i]}</span></button>`;
  }
  main.innerHTML = `<section class="wrap album">
    <div class="album-cover"><div class="album-intro"><p class="eyebrow"><span class="line"></span>2º WPIES · Campus Alegrete</p>
    <h1>Fotos do encontro</h1><p>27 e 28 de novembro de 2026</p>
    <button class="button button-white" data-photo="0">Abrir galeria · ${photos.length} fotos</button></div>
    <button class="cover-image" data-photo="0" aria-label="Abrir foto de grupo"><img src="${url(0)}" alt="${photos[0]}"></button></div>
    <h2>Apresentações e público</h2><div class="photo-grid">${highlights.map(card).join('')}</div>
    <h2>Sábado, 28 de novembro</h2><div class="photo-grid">${[5,4,3,2,1].map(card).join('')}</div>
    <h2>Sexta-feira, 27 de novembro</h2><div class="photo-grid">${[9,8,7,6].map(card).join('')}</div>
    <dialog class="photo-viewer" aria-labelledby="photo-title">
      <div class="viewer-head"><strong id="photo-title"></strong><button data-control="close" autofocus>Fechar</button></div>
      <div class="photo-stage" tabindex="0" aria-label="Fotografia ampliável"><img alt=""></div>
      <div class="viewer-controls"><div><button data-control="prev" aria-label="Foto anterior">‹</button><span class="photo-count" aria-live="polite"></span><button data-control="next" aria-label="Próxima foto">›</button></div>
      <div><button data-control="zoom" aria-pressed="false">Ampliar</button><a download>Baixar foto</a></div></div>
    </dialog></section>`;
  const album = main.querySelector('.album');
  const viewer = album.querySelector('dialog');
  const stage = viewer.querySelector('.photo-stage');
  const image = stage.querySelector('img');
  const zoom = viewer.querySelector('[data-control="zoom"]');
  const order = [0,...highlights,5,4,3,2,1,9,8,7,6];
  let position = 0;
  function setZoom(enlarged) {
    stage.classList.toggle('enlarged', enlarged);
    zoom.setAttribute('aria-pressed', String(enlarged));
    zoom.textContent = enlarged ? 'Ajustar à tela' : 'Ampliar';
    stage.scrollTo(0, 0);
  }
  function show(current) {
    position = (current + order.length) % order.length;
    const i = order[position];
    setZoom(false);
    image.src = url(i);
    image.alt = photos[i];
    viewer.querySelector('#photo-title').textContent = photos[i];
    viewer.querySelector('.photo-count').textContent = (position + 1) + ' / ' + order.length;
    viewer.querySelector('a').href = url(i);
  }
  album.addEventListener('click', event => {
    const card = event.target.closest('[data-photo]');
    if (card) {
      show(order.indexOf(Number(card.dataset.photo)));
      viewer.showModal();
      return;
    }
    switch (event.target.closest('[data-control]')?.dataset.control) {
      case 'prev': show(position - 1); break;
      case 'next': show(position + 1); break;
      case 'close': viewer.close(); break;
      case 'zoom': setZoom(!stage.classList.contains('enlarged')); break;
    }
  });
  image.addEventListener('click', () => setZoom(!stage.classList.contains('enlarged')));
  viewer.addEventListener('keydown', event => {
    if (event.target === stage && stage.classList.contains('enlarged')) return;
    if (['ArrowLeft', 'ArrowRight'].includes(event.key)) {
      event.preventDefault();
      show(position + (event.key === 'ArrowRight' ? 1 : -1));
    }
  });
};
