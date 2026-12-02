import './style.css';
import { artUrl } from './art';
import { catalog, getOdu, reference } from './catalog';
import { calculateCross, explainPoint, formatDate, isoDate, order, positions, todayLocal, validateDate, type Cross, type Position } from './calculation';
import { makeReading } from './reading';
import { createPng, downloadPng } from './export';

const root = document.querySelector<HTMLDivElement>('#app')!;
let cross: Cross | null = null;
let view: 'home' | 'cross' | 'detail' | 'reading' = 'home';
let selected: Position = 'centro';
let savedBlob: Blob | null = null;
let savedUrl: string | null = null;
let generation = 0;
let deferredInstall: (Event & { prompt(): Promise<void>; userChoice: Promise<{ outcome: string }> }) | null = null;
const standalone = matchMedia('(display-mode: standalone)');
const isIos = () => /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const installed = () => standalone.matches || !!(navigator as Navigator & { standalone?: boolean }).standalone;
const brand = '<span class="brand-mark" aria-hidden="true">✦</span><span>Cruz de Odus</span>';
const privacy = 'Sua data e sua leitura são calculadas neste aparelho. O aplicativo não envia nem mantém histórico dessas informações.';
const icon = (number: number, cls = '') => '<img class="odu-art ' + cls + '" src="' + artUrl(number) + '" alt="" width="120" height="120" />';
const escape = (value: string) => value.replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]!);

function header() {
  return '<header class="site-header"><a class="brand" href="./" aria-label="Cruz de Odus, início">' + brand + '</a><nav aria-label="Navegação principal"><button class="text-button" data-about>Sobre a leitura</button><button class="install-button" id="install"' + (installed() ? ' hidden' : '') + '>Instalar app</button></nav></header>';
}
function about() {
  return '<section class="about-section" aria-labelledby="about-heading"><div><span class="eyebrow">CONHECER COM RESPEITO</span><h2 id="about-heading">Sobre esta leitura</h2><p>Uma ferramenta de reflexão, com espaço para sua experiência e para as diferentes tradições.</p></div><div class="accordions">' +
  '<details id="about"><summary>Tradição, referência e limites</summary><p>Adotamos a cruz de cinco posições pela data, apresentada por <a href="' + reference + '" target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer">Filha da Umbanda: Cabala de Odus</a> (consulta em 02/12/2026). Nomes e associações seguem essa referência. Há variações entre casas e tradições.</p><p>O orixá associado a um odu calculado pela data não determina por si só o orixá de cabeça de uma pessoa. Esta leitura simbólica não substitui a orientação de uma comunidade religiosa ou a consulta tradicional ao oráculo.</p><p>As palavras de síntese nos detalhes resumem a referência. Os exercícios, perguntas e conexões de “Minha leitura” são criações editoriais do app: possibilidades para pensar, sem previsões, diagnósticos ou promessas.</p><p>As ilustrações de natureza são escolhas artísticas autorais. Não são grafismos rituais nem representações canônicas dos odus.</p></details>' +
  '<details id="method"><summary>Como calculamos</summary><p>Convenção: cruz de cinco posições, também chamada cabala pela data ou Odu de parimento. Não usamos nomes nem outras tabelas.</p><ol><li>Separamos a data em quatro pares: DD, MM, os dois primeiros e os dois últimos algarismos do ano, preservando zeros.</li><li>Testa: soma dos segundos algarismos. Nuca: soma dos primeiros.</li><li>Fronte direita: testa + nuca. Fronte esquerda: testa + nuca + fronte direita. Usamos esses resultados já reduzidos.</li><li>Centro: soma dos oito algarismos originais.</li></ol><p>Enquanto a soma for maior que 16, somamos seus algarismos. De 1 a 16, conservamos o resultado: 16 permanece 16; 17 vira 8; 29 vira 11. Zero não define um odu. Nesse caso, também não interpretamos pontos que dependam dele.</p><p>Na leitura integrada, começamos pelo centro, usamos a testa para projetos e complementamos com os outros pontos. Agrupamos odus repetidos e identificamos as posições. As frontes não recebem significados religiosos individuais inventados.</p></details>' +
  '<details><summary>Os 16 odus desta convenção</summary><p>Catálogo de consulta. Selecione um ponto da sua cruz para explorar seu cálculo e as reflexões.</p><div class="catalog-grid">' + catalog.map(odu => '<div>' + icon(odu.number) + '<strong>' + odu.number + ' · ' + odu.name + '</strong><span>' + odu.orixa + '</span><small>' + odu.symbol + ' · ' + odu.strength + '</small></div>').join('') + '</div></details>' +
  '<details><summary>Privacidade e uso offline</summary><p>' + privacy + '</p><p>Ao recarregar ou reabrir, você começa com o campo vazio. Apenas os arquivos públicos do aplicativo são armazenados para o uso offline após uma primeira carga online completa. A hospedagem pode manter registros técnicos de acesso.</p><p>Salvar ou compartilhar cria uma imagem somente quando você pede. O arquivo salvo passa a ficar sob seu controle e não é enviado pelo app a um servidor.</p><p id="offline-note" role="status">Preparando disponibilidade offline…</p></details></div></section>';
}
function home() {
  return '<section class="intro"><div class="intro-copy"><span class="eyebrow">AUTOCONHECIMENTO · TRADIÇÃO · CAMINHOS</span><h1>Um encontro com<br>os seus <em>caminhos.</em></h1><p class="lead">Sua data revela uma cruz de cinco odus.<br>Explore seus símbolos e encontre um novo<br class="desktop-break"> ponto de partida para olhar para si.</p>' +
  '<form id="birth-form" novalidate autocomplete="off"><label for="birth-date">Data de nascimento</label><div class="date-field"><input id="birth-date" type="text" inputmode="numeric" placeholder="DD/MM/AAAA" maxlength="10" autocomplete="off" spellcheck="false" aria-describedby="date-hint date-error" /><button type="button" id="calendar-open" aria-label="Escolher data no calendário"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="5" width="16" height="16" rx="2"/><path d="M8 3v5m8-5v5M4 11h16m-12 4h2m4 0h2"/></svg></button></div><p class="field-hint" id="date-hint">Digite dia, mês e ano ou use o calendário.</p><p class="error" id="date-error" role="alert"></p><button class="primary" type="submit">Gerar minha cruz <span aria-hidden="true">✦</span></button></form>' +
  '<p class="privacy"><span aria-hidden="true">◇</span>' + privacy + '</p></div>' +
  '<div class="preview-panel" aria-label="Ilustração decorativa de uma cruz de cinco pontos"><span class="panel-caption">CINCO PONTOS. MUITAS POSSIBILIDADES.</span><div class="decorative-cross" aria-hidden="true"><div class="orbit orbit-one"></div><div class="orbit orbit-two"></div><span class="spark spark-one">✦</span><span class="spark spark-two">✧</span><div class="decor-point top">' + icon(8) + '<span>TESTA</span></div><div class="decor-point left">' + icon(14) + '<span>FRONTE ESQUERDA</span></div><div class="decor-point middle">' + icon(10) + '<span>CENTRO</span></div><div class="decor-point right">' + icon(11) + '<span>FRONTE DIREITA</span></div><div class="decor-point bottom">' + icon(4) + '<span>NUCA</span></div></div><p>O caminho começa em você.</p><small>Composição artística · sua cruz será calculada pela data</small></div></section>' +
  '<section class="how-intro" aria-label="Como explorar"><div><span class="step-index">01</span><div><h3>Informe sua data</h3><p>Um ponto de partida, só seu.</p></div></div><div><span class="step-index">02</span><div><h3>Explore sua cruz</h3><p>Cada ponto, um convite a conhecer.</p></div></div><div><span class="step-index">03</span><div><h3>Leve a reflexão com você</h3><p>Leia, reflita e salve sua arte.</p></div></div></section>';
}
function pointButton(position: Position) {
  const point = cross!.points[position]; const odu = point.value !== null ? getOdu(point.value) : null;
  return '<button class="cross-point point-' + position + '" data-point="' + position + '" aria-label="' + positions[position].name + ': ' + (odu ? odu.number + ', ' + odu.name : 'não definido, entender motivo') + '"><span class="position-label">' + positions[position].name + '</span>' + (odu ? icon(odu.number) : '<span class="undefined-art">—</span>') + '<strong>' + (odu ? '<span>' + odu.number + '</span> ' + odu.name : 'Não definido') + '</strong>' + (position === 'centro' ? '<small>Seu odu central</small>' : '') + '</button>';
}
function crossView() {
  const central = getOdu(cross!.points.centro.value!);
  const partial = order.some(position => cross!.points[position].value === null);
  return '<section class="result-header"><span class="eyebrow">UM MAPA PARA REFLETIR</span><h1 tabindex="-1">Sua cruz de Odus</h1><p>Leitura de <strong>' + formatDate(cross!.date) + '</strong><span class="dot-separator">·</span><button class="inline-link" id="change-date">Usar outra data</button></p></section>' +
  (partial ? '<p class="partial-note" role="status">Esta data tem uma coluna com soma zero. Algumas posições não são definidas por esta convenção. Os pontos independentes continuam disponíveis.</p>' : '') +
  '<div class="result-layout"><section class="cross-panel" aria-label="Cruz de cinco posições"><p class="cross-instruction">Toque em um ponto para explorar</p><div class="interactive-cross">' + order.map(pointButton).join('') + '</div><p class="art-note">Ilustrações artísticas · posições vistas por quem olha a tela</p></section><aside class="reading-invitation"><span class="eyebrow">NO CENTRO DA SUA CRUZ</span><h2>' + central.name + '</h2><p class="central-number">Odu ' + central.number + ' · ' + central.orixa + '</p><div class="fine-line"></div><p class="invitation-quote">Um convite a olhar <br>para <em>' + central.symbol + '.</em></p><p>O centro é o começo. Os outros pontos acrescentam temas para você explorar, no seu tempo.</p><button class="primary" id="reading-open">Minha leitura <span aria-hidden="true">✦</span></button><button class="secondary" id="save-image">Salvar imagem</button><button class="text-button clear-button" id="clear-reading">Limpar leitura</button><p class="small-note">Uma leitura simbólica, aberta à sua experiência.</p></aside></div>';
}
function detailView() {
  const point = cross!.points[selected]; const odu = point.value === null ? null : getOdu(point.value);
  return '<section class="detail-page"><button class="back-button" id="back-cross">Voltar à cruz</button><div class="detail-heading">' + (odu ? icon(odu.number) : '<span class="undefined-art">—</span>') + '<span class="eyebrow">' + positions[selected].name + ' · ' + formatDate(cross!.date) + '</span><h1 tabindex="-1">' + (odu ? odu.number + ' · ' + odu.name : 'Posição não definida') + '</h1><p>' + positions[selected].role + '</p></div>' +
  (odu ? '<div class="detail-grid"><article><span class="eyebrow">SÍNTESE DA REFERÊNCIA</span><h2>O que esse odu simboliza?</h2><p class="symbol-word">' + odu.symbol + '</p><dl><div><dt>Traço de personalidade</dt><dd>' + odu.traits + '</dd></div><div><dt>Força</dt><dd>' + odu.strength + '</dd></div><div><dt>Desafio</dt><dd>' + odu.challenge + '</dd></div></dl><p class="small-note">São temas simbólicos, não afirmações sobre quem você é.</p></article><article><span class="eyebrow">NA CONVENÇÃO ADOTADA</span><h2>Orixá associado nesta tradição</h2><p class="orixa-name">' + odu.orixa + '</p><p>Esta associação não determina seu orixá de cabeça. As correspondências variam entre tradições.</p><a href="' + odu.reference + '" target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer">Consultar a referência</a></article></div>' : '<p class="partial-note">' + point.reason + ' Nenhuma interpretação foi atribuída a este ponto.</p>') +
  '<article class="calculation-card"><span class="eyebrow">PASSO A PASSO DA SUA DATA</span><h2>Como foi calculado</h2><div class="date-pairs" aria-label="Quatro pares da data">' + cross!.pairs.map(pair => '<span>' + pair + '</span>').join('') + '</div><p>' + (selected === 'testa' ? 'Segundos algarismos de cada par.' : selected === 'nuca' ? 'Primeiros algarismos de cada par.' : selected === 'centro' ? 'Todos os oito algarismos originais.' : selected === 'direita' ? 'Testa + nuca, já reduzidas.' : 'Testa + nuca + fronte direita, já reduzidas.') + '</p><ol class="calculations">' + explainPoint(point).map(step => '<li>' + step + '</li>').join('') + '</ol></article>' +
  (odu ? '<aside class="reflection"><span class="eyebrow">PERGUNTA CRIADA PARA O APP</span><h2>' + odu.question + '</h2><p>Um tema para explorar sem uma resposta certa.</p></aside>' : '') + '</section>';
}
function readingView() {
  const reading = makeReading(cross!);
  const sections = reading.sections;
  const renderSection = (s: typeof sections[number]) => '<article class="reading-section"><h2>' + s.title + '</h2><p>' + s.text + '</p><span class="source-tag">' + s.source + '</span></article>';
  return '<section class="reading-page"><button class="back-button" id="back-cross">Voltar à cruz</button><div class="reading-title"><span class="eyebrow">UM CONVITE, NÃO UMA DEFINIÇÃO</span><h1 tabindex="-1">Minha leitura</h1><p>' + formatDate(cross!.date) + ' · Reflexões a partir dos seus cinco pontos</p></div><p class="editorial-note">As conexões e os exercícios abaixo são criações editoriais do app. Use o que fizer sentido para você; estes símbolos não preveem seu futuro nem descrevem sua personalidade de forma definitiva.</p>' +
  renderSection(sections[0]) + '<article class="reading-section"><h2>Forças e desafios</h2><p>Cada tema aparece uma vez. Quando um odu se repete, reunimos suas posições; isso não é uma medida de intensidade nem uma previsão.</p><div class="theme-list">' + reading.groups.map(group => '<div class="theme">' + icon(group.odu.number) + '<div><h3>' + group.odu.name + '</h3><p>Explore <strong>' + group.odu.strength + '</strong> como recurso e observe os limites de <strong>' + group.odu.challenge + '</strong>. O que sua experiência acrescenta a esse contraste?</p><span class="source-tag">' + group.source + (group.positions.length > 1 ? ' · tema repetido' : '') + '</span></div></div>').join('') + '</div></article>' + sections.slice(1).map(renderSection).join('') +
  '<aside class="reflection"><span class="eyebrow">PARA LEVAR COM VOCÊ</span><h2>' + reading.question + '</h2><p class="source-tag">' + reading.questionSource + ' · pergunta editorial</p></aside><button class="secondary" id="reading-back-bottom">Voltar à cruz</button></section>';
}
function render(focus = true) {
  root.innerHTML = header() + '<main id="main">' + (view === 'home' ? home() : view === 'cross' ? crossView() : view === 'detail' ? detailView() : readingView()) + about() + '</main><footer><a href="./" class="brand footer-brand">' + brand + '</a><p>Autoconhecimento com respeito às tradições.</p><span>Feito para refletir. Feito para você.</span></footer><dialog id="app-dialog" aria-labelledby="dialog-title"></dialog>';
  bind();
  updateOfflineNote();
  if (focus) { window.scrollTo({ top: 0, behavior: 'instant' }); document.querySelector<HTMLElement>('h1')?.focus(); }
}
function openModal(html: string) {
  const dialog = document.querySelector<HTMLDialogElement>('#app-dialog')!;
  dialog.innerHTML = '<button class="dialog-close" aria-label="Fechar">×</button>' + html;
  dialog.querySelector('button')!.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); }, { once: true });
  dialog.addEventListener('close', () => { dialog.innerHTML = ''; }, { once: true });
  dialog.showModal();
  return dialog;
}
function clearReading() {
  generation++; cross = null; view = 'home'; selected = 'centro'; savedBlob = null;
  if (savedUrl) URL.revokeObjectURL(savedUrl); savedUrl = null;
  render(false); window.scrollTo({ top: 0, behavior: 'instant' }); document.querySelector<HTMLInputElement>('#birth-date')!.focus();
}
function goBack() { view = 'cross'; render(); document.querySelector<HTMLElement>('[data-point="' + selected + '"]')?.focus({ preventScroll: true }); }
function bind() {
  document.querySelectorAll<HTMLAnchorElement>('.brand').forEach(link => link.addEventListener('click', event => { event.preventDefault(); if (cross) { view='cross'; render(); } else { window.scrollTo({top:0,behavior:'smooth'}); } }));
  document.querySelector('[data-about]')?.addEventListener('click', () => { const detail = document.querySelector<HTMLDetailsElement>('#about')!; detail.open=true; detail.scrollIntoView({behavior:'smooth',block:'start'}); detail.querySelector('summary')?.focus(); });
  document.querySelector('#install')?.addEventListener('click', installApp);
  document.querySelector('#birth-form')?.addEventListener('submit', event => {
    event.preventDefault();
    const input = document.querySelector<HTMLInputElement>('#birth-date')!;
    const result = validateDate(input.value);
    if (result.error) { document.querySelector('#date-error')!.textContent=result.error; input.setAttribute('aria-invalid','true'); input.focus(); return; }
    if (!result.date) return;
    cross=calculateCross(result.date); input.value=''; view='cross'; render();
  });
  document.querySelector<HTMLInputElement>('#birth-date')?.addEventListener('input', event => {
    const input = event.currentTarget as HTMLInputElement;
    if (/^\d{8}$/.test(input.value)) input.value=input.value.slice(0,2)+'/'+input.value.slice(2,4)+'/'+input.value.slice(4);
    input.removeAttribute('aria-invalid'); document.querySelector('#date-error')!.textContent='';
  });
  document.querySelector('#calendar-open')?.addEventListener('click', () => {
    const current = validateDate(document.querySelector<HTMLInputElement>('#birth-date')!.value);
    const dialog = openModal('<h2 id="dialog-title">Escolher data</h2><label for="calendar-date">Data de nascimento no calendário</label><input type="date" id="calendar-date" min="0001-01-01" max="' + isoDate(todayLocal()) + '" value="' + (current.date ? isoDate(current.date) : '') + '" /><p>O calendário segue o formato do seu aparelho. O campo principal mostra DD/MM/AAAA.</p><p id="calendar-error" class="error" role="alert"></p><button class="primary" id="calendar-confirm">Usar esta data</button>');
    dialog.querySelector('#calendar-confirm')!.addEventListener('click', () => {
      const value = dialog.querySelector<HTMLInputElement>('#calendar-date')!.value;
      const [year,month,day] = value.split('-'); const text = day + '/' + month + '/' + year;
      const result = validateDate(value ? text : '');
      if (result.error) { dialog.querySelector('#calendar-error')!.textContent=result.error; return; }
      document.querySelector<HTMLInputElement>('#birth-date')!.value=text; dialog.close(); document.querySelector<HTMLInputElement>('#birth-date')!.focus();
    });
  });
  document.querySelectorAll<HTMLButtonElement>('[data-point]').forEach(button => button.addEventListener('click', () => { selected=button.dataset.point as Position; view='detail'; render(); }));
  document.querySelector('#reading-open')?.addEventListener('click', () => { view='reading'; render(); });
  for (const id of ['back-cross','reading-back-bottom']) document.getElementById(id)?.addEventListener('click',goBack);
  for (const id of ['clear-reading','change-date']) document.getElementById(id)?.addEventListener('click',clearReading);
  document.querySelector('#save-image')?.addEventListener('click', saveImage);
}
async function saveImage() {
  if (!cross) return;
  const run = generation;
  const button = document.querySelector<HTMLButtonElement>('#save-image')!;
  button.disabled=true; button.textContent='Preparando imagem…';
  try {
    const blob = await createPng(cross);
    if (run !== generation) return;
    savedBlob=blob; if(savedUrl) URL.revokeObjectURL(savedUrl); savedUrl=URL.createObjectURL(blob);
    const file = new File([blob], 'cruz-de-odus.png', {type:'image/png'});
    const canShare = !!navigator.canShare?.({ files:[file] });
    const canDownload = 'download' in document.createElement('a');
    if (canDownload && !isIos()) downloadPng(blob);
    const dialog = openModal('<h2 id="dialog-title">Sua arte está pronta</h2><p>PNG em alta resolução · 1800 × 2100 px</p><img class="export-preview" src="' + savedUrl + '" alt="Arte da sua cruz com as cinco posições" /><div class="export-actions">' + (canDownload ? '<button class="primary" id="download-again">Baixar PNG</button>' : '') + (canShare ? '<button class="secondary" id="share-image">Compartilhar arquivo</button>' : '') + '<a class="secondary" href="' + savedUrl + '" target="_blank" rel="noopener">Abrir imagem</a></div><p class="small-note">Se o download não aparecer, abra a imagem e use a opção de salvar do navegador. No celular, mantenha a imagem pressionada.</p><p id="export-status" role="status"></p>');
    dialog.querySelector('#download-again')?.addEventListener('click', () => { if(savedBlob) downloadPng(savedBlob); });
    dialog.querySelector('#share-image')?.addEventListener('click', async () => {
      try { await navigator.share({files:[file]}); } catch(error) { if (!(error instanceof DOMException && error.name==='AbortError')) dialog.querySelector('#export-status')!.textContent='Não foi possível compartilhar. Use “Baixar PNG” ou “Abrir imagem”.'; }
    });
  } catch {
    openModal('<h2 id="dialog-title">Não foi possível gerar a imagem</h2><p>Sua leitura continua disponível. Feche esta mensagem e tente salvar novamente.</p>');
  } finally { button.disabled=false; button.textContent='Salvar imagem'; }
}
async function installApp() {
  if (deferredInstall) {
    const prompt=deferredInstall; deferredInstall=null;
    try { await prompt.prompt(); await prompt.userChoice; } catch { showInstallHelp(); }
    return;
  }
  showInstallHelp();
}
function showInstallHelp() {
  const text = isIos()
    ? 'No iPhone ou iPad, abra este endereço no Safari. Toque em Compartilhar e depois em “Adicionar à Tela de Início”. Confirme em “Adicionar”.'
    : /Firefox/.test(navigator.userAgent)
      ? 'No Firefox para Android, abra o menu do navegador e procure “Instalar” ou “Adicionar à tela inicial”. No computador, abra este endereço no Chrome ou Edge para instalar como aplicativo.'
      : 'No Chrome ou Edge, abra o menu do navegador e procure “Instalar Cruz de Odus”, “Instalar aplicativo” ou “Adicionar à tela inicial”. Se a opção não aparecer, você pode continuar usando pelo navegador. A instalação depende do suporte do navegador.';
  openModal('<h2 id="dialog-title">Leve seus caminhos com você</h2><p>' + escape(text) + '</p><p>Depois da primeira carga completa, o cálculo, a leitura e a arte ficam disponíveis offline.</p>');
}
window.addEventListener('beforeinstallprompt', event => { event.preventDefault(); deferredInstall=event as typeof deferredInstall; });
window.addEventListener('appinstalled', () => { deferredInstall=null; const button=document.querySelector<HTMLButtonElement>('#install'); if(button) button.hidden=true; });
standalone.addEventListener('change', () => { const button=document.querySelector<HTMLButtonElement>('#install'); if(button) button.hidden=installed(); });
let offlineReady = false;
function updateOfflineNote() {
  const note = document.querySelector('#offline-note');
  if(note) note.textContent = offlineReady ? 'Pronto para usar offline neste navegador.' : import.meta.env.DEV ? 'Modo de desenvolvimento. O offline é ativado na versão de produção.' : 'A disponibilidade offline será confirmada após carregar os arquivos do app.';
}
render(false);
window.addEventListener('pageshow', event => { if(event.persisted) clearReading(); });
window.addEventListener('pagehide', () => { cross=null; savedBlob=null; if(savedUrl) URL.revokeObjectURL(savedUrl); savedUrl=null; generation++; });
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  const base = new URL('./', document.baseURI);
  navigator.serviceWorker.register(new URL('sw.js', base), {scope:base.pathname}).then(() => navigator.serviceWorker.ready).then(() => { offlineReady=true; updateOfflineNote(); }).catch(() => {
    const note=document.querySelector('#offline-note'); if(note) note.textContent='O navegador não habilitou o offline. Você pode continuar usando com conexão.';
  });
}
