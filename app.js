const $ = selector => document.querySelector(selector);
const addressForm = $('#addressForm');
const searchForm = $('#searchForm');
const addressInput = $('#addressInput');
const searchInput = $('#searchInput');
const home = $('#home');
const frame = $('#frame');
const back = $('#back');
const forward = $('#forward');
const reload = $('#reload');
const status = $('#status');
const tabTitle = $('#tabTitle');
const menuDialog = $('#menuDialog');
const settingsDialog = $('#settingsDialog');
const searchEngine = $('#searchEngine');

let pages = [];
let pageIndex = -1;
const savedEngine = localStorage.getItem('angkor-search-engine');
if (savedEngine) searchEngine.value = savedEngine;

function destination(query) {
  query = query.trim();
  if (!query) return null;
  const isUrl = /^(https?:\/\/|www\.|localhost(?::|\/)|[^\s]+\.[^\s]{2,})/i.test(query);
  if (isUrl) return /^https?:\/\//i.test(query) ? query : `https://${query}`;
  return `${searchEngine.value}${encodeURIComponent(query)}`;
}

function navigate(query) {
  const url = destination(query);
  if (!url) return;
  pages = pages.slice(0, pageIndex + 1);
  pages.push(url);
  pageIndex = pages.length - 1;
  addressInput.value = url;
  home.hidden = true;
  frame.hidden = false;
  status.textContent = 'Loading…';
  frame.src = url;
  updateButtons();
}

function goHome() {
  pages = [];
  pageIndex = -1;
  addressInput.value = '';
  searchInput.value = '';
  frame.hidden = true;
  frame.src = 'about:blank';
  home.hidden = false;
  tabTitle.textContent = 'Angkor';
  status.textContent = 'Angkor Web Explorer';
  updateButtons();
}

function updateButtons() {
  back.disabled = pageIndex <= 0;
  forward.disabled = pageIndex >= pages.length - 1;
}

addressForm.addEventListener('submit', event => { event.preventEvent?.(); event.preventDefault(); navigate(addressInput.value); });
searchForm.addEventListener('submit', event => { event.preventEvent?.(); event.preventDefault(); navigate(searchInput.value); });

back.addEventListener('click', () => {
  if (pageIndex > 0) { pageIndex--; frame.src = pages[pageIndex]; addressInput.value = pages[pageIndex]; updateButtons(); }
});
forward.addEventListener('click', () => {
  if (pageIndex < pages.length - 1) { pageIndex++; frame.src = pages[pageIndex]; addressInput.value = pages[pageIndex]; updateButtons(); }
});
reload.addEventListener('click', () => { if (!frame.hidden) frame.src = frame.src; });

frame.addEventListener('load', () => {
  if (frame.hidden) return;
  status.textContent = 'Page loaded';
  try {
    const title = frame.contentDocument.title;
    if (title) { tabTitle.textContent = title; status.textContent = title; }
  } catch {}
});

document.querySelectorAll('.favorites a').forEach(link => {
  link.addEventListener('click', event => { event.preventDefault(); navigate(link.href); });
});

$('#menu').addEventListener('click', () => menuDialog.showModal());
$('#settings').addEventListener('click', () => settingsDialog.showModal());
$('#settingsMenu').addEventListener('click', () => { menuDialog.close(); settingsDialog.showModal(); });
$('#homeMenu').addEventListener('click', () => { menuDialog.close(); goHome(); });
$('#newTab').addEventListener('click', goHome);
document.querySelector('.tab i').addEventListener('click', event => { event.stopPropagation(); goHome(); });
searchEngine.addEventListener('change', () => localStorage.setItem('angkor-search-engine', searchEngine.value));

window.addEventListener('keydown', event => {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'l') {
    event.preventDefault(); addressInput.focus(); addressInput.select();
  }
});
