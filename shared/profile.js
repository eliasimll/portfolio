// One place for every fact and link the prototypes share.
window.PROFILE = {
  name: 'Elias',
  email: 'eliasimloul@gmail.com',
  github: 'https://github.com/eliasimll',
  instagram: 'https://www.instagram.com/eliasimll/',
};

// soon: not finished, so nothing about it is said or shown anywhere. The page pictures of these three are drawings, not screenshots.
// live: the site allows other pages to show it, so visitors can use it inside the portfolio.
window.PROJECTS = [
  {
    id: 'crochet', name: 'Crochet by Nes', handle: '@crochetbynvs', url: 'https://crochet-by-nes.pages.dev',
    what: 'Handmade crochet, made to order',
    text: 'A shop for one person and her crochet hook. It speaks French, Arabic and English, flips right-to-left, and has its own back office.',
    stack: ['React', 'TypeScript', 'FastAPI', 'PostgreSQL'], color: '#b0406a', tint: '#fbe0dd', ink: '#5a2145',
    d: [1100, 4201], m: [560, 8000],
  },
  {
    id: 'soon1', soon: true, name: 'Soon',
    what: 'A site I’m still building',
    text: 'It isn’t finished, so it stays covered. Look all you like, it won’t tell you much.',
    stack: [], color: '#151514', tint: '#eceae4', ink: '#151514',
    d: [1100, 4827], m: [560, 5461],
  },
  {
    id: 'soon2', soon: true, name: 'Bientôt',
    what: 'Also under wraps',
    text: 'Same story, in French. Come back when the cover comes off.',
    stack: [], color: '#23272b', tint: '#23272b', ink: '#eef0ee',
    d: [1100, 4726], m: [560, 5461],
  },
  {
    id: 'soon3', soon: true, name: 'Almost',
    what: 'The last one, for now',
    text: 'No name, no pictures, no hints. You’ll see it when it’s ready.',
    stack: [], color: '#f4c534', tint: '#f4c534', ink: '#17140a',
    d: [1100, 4626], m: [560, 5312],
  },
];
// There is nothing to visit yet, so their link writes to me instead.
for (const p of window.PROJECTS) if (p.soon) p.url = `mailto:${window.PROFILE.email}?subject=${encodeURIComponent('Tell me when it’s ready')}`;
