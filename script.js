const root = document.documentElement;
const themeButton = document.querySelector('.theme-toggle');
const colorPreference = window.matchMedia('(prefers-color-scheme: dark)');
const themeKey = 'henry-ihm-color-theme';
let selectedTheme;

try {
  selectedTheme = localStorage.getItem(themeKey);
} catch {
  // The site can still follow the system preference when storage is unavailable.
}

function applyTheme() {
  const dark = selectedTheme ? selectedTheme === 'dark' : colorPreference.matches;
  root.dataset.bsTheme = dark ? 'dark' : 'light';
  themeButton.setAttribute('aria-pressed', String(dark));
}

applyTheme();
themeButton.hidden = false;
colorPreference.addEventListener('change', applyTheme);
themeButton.addEventListener('click', () => {
  selectedTheme = root.dataset.bsTheme === 'dark' ? 'light' : 'dark';
  applyTheme();
  try {
    localStorage.setItem(themeKey, selectedTheme);
  } catch {
    // The selected theme remains active for this visit.
  }
});

const menuButton = document.querySelector('.menu-toggle');
const menu = document.querySelector('#site-menu');
const mobile = window.matchMedia('(max-width: 767.98px)');
const links = [...menu.querySelectorAll('a')];
const sections = links.map(link => document.querySelector(link.hash));

function setMenu(open) {
  menuButton.setAttribute('aria-expanded', String(open));
  menu.hidden = mobile.matches && !open;
}

root.classList.add('menu-ready');
menuButton.hidden = false;
setMenu(false);

mobile.addEventListener('change', () => {
  const focusWasInMenu = menu.contains(document.activeElement);
  setMenu(false);
  if (mobile.matches && focusWasInMenu) menuButton.focus();
});

menuButton.addEventListener('click', () => {
  const open = menuButton.getAttribute('aria-expanded') === 'true';
  setMenu(!open);
  if (!open) links[0].focus();
});

document.querySelector('.site-header').addEventListener('keydown', event => {
  if (event.key === 'Escape' && menuButton.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menuButton.focus();
  }
});

links.forEach((link, index) => {
  link.addEventListener('click', event => {
    if (!mobile.matches || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    setMenu(false);
    sections[index].focus({ preventScroll: true });
  });
});

const header = document.querySelector('.site-header');
const footer = document.querySelector('.site-footer');
let sectionObserver;

function updateCurrentSection() {
  const readingLine = Math.min(header.offsetHeight + 52, window.innerHeight - 1);
  let current = 0;
  sections.forEach((section, index) => {
    if (section.getBoundingClientRect().top <= readingLine) current = index;
  });

  if (footer.getBoundingClientRect().bottom <= window.innerHeight + 1) {
    current = sections.length - 1;
  }

  links.forEach((link, index) => {
    if (index === current) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}

function observeSections() {
  sectionObserver?.disconnect();
  const readingLine = Math.min(header.offsetHeight + 52, window.innerHeight - 1);
  sectionObserver = new IntersectionObserver(updateCurrentSection, {
    rootMargin: `-${readingLine}px 0px -${window.innerHeight - readingLine - 1}px 0px`,
  });
  sections.forEach(section => sectionObserver.observe(section));
  updateCurrentSection();
}

if ('IntersectionObserver' in window) {
  observeSections();
  const footerObserver = new IntersectionObserver(updateCurrentSection, { threshold: 1 });
  footerObserver.observe(footer);
  window.addEventListener('resize', observeSections);
}

window.addEventListener('hashchange', updateCurrentSection);

const caseTabList = document.querySelector('.case-tabs');
const caseTabs = [...caseTabList.querySelectorAll('[role="tab"]')];
const casePanels = caseTabs.map(tab => document.getElementById(tab.getAttribute('aria-controls')));

function selectCaseTab(selectedTab) {
  caseTabs.forEach((tab, index) => {
    const selected = tab === selectedTab;
    tab.setAttribute('aria-selected', String(selected));
    tab.tabIndex = selected ? 0 : -1;
    casePanels[index].hidden = !selected;
  });
  updateCurrentSection();
}

casePanels.forEach((panel, index) => {
  panel.setAttribute('role', 'tabpanel');
  panel.setAttribute('aria-labelledby', caseTabs[index].id);
  panel.tabIndex = 0;
});

selectCaseTab(caseTabs[0]);
caseTabList.hidden = false;

caseTabs.forEach((tab, index) => {
  tab.addEventListener('click', () => selectCaseTab(tab));
  tab.addEventListener('keydown', event => {
    let nextIndex;
    switch (event.key) {
      case 'ArrowLeft':
        nextIndex = (index - 1 + caseTabs.length) % caseTabs.length;
        break;
      case 'ArrowRight':
        nextIndex = (index + 1) % caseTabs.length;
        break;
      case 'Home':
        nextIndex = 0;
        break;
      case 'End':
        nextIndex = caseTabs.length - 1;
        break;
      default:
        return;
    }
    event.preventDefault();
    const nextTab = caseTabs[nextIndex];
    selectCaseTab(nextTab);
    nextTab.focus();
  });
});

