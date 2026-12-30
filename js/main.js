// Convierte los recorridos en pestañas. Sin JavaScript se muestran todos, uno debajo de otro.
const list = document.querySelector('.tabs');
const tabs = [...list.querySelectorAll('button')];
const panels = tabs.map((tab) => document.getElementById(tab.getAttribute('aria-controls')));

function select(index) {
  tabs.forEach((tab, i) => {
    const active = i === index;
    tab.setAttribute('aria-selected', active);
    tab.tabIndex = active ? 0 : -1;
    panels[i].hidden = !active;
  });
}

list.setAttribute('role', 'tablist');
list.setAttribute('aria-label', 'Recorridos');
tabs.forEach((tab, i) => {
  tab.setAttribute('role', 'tab');
  panels[i].setAttribute('role', 'tabpanel');
  panels[i].setAttribute('aria-labelledby', tab.id);
  panels[i].tabIndex = 0;
  panels[i].querySelectorAll('li').forEach((li, n) => li.style.setProperty('--i', n));
  tab.addEventListener('click', () => select(i));
});

list.addEventListener('keydown', (event) => {
  const current = tabs.indexOf(document.activeElement);
  const next = {
    ArrowRight: (current + 1) % tabs.length,
    ArrowLeft: (current - 1 + tabs.length) % tabs.length,
    Home: 0,
    End: tabs.length - 1,
  }[event.key];
  if (next === undefined) return;
  event.preventDefault();
  select(next);
  tabs[next].focus();
});

list.hidden = false;
select(0);
