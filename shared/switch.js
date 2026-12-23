// Review helper: 1 to 9 opens that prototype, N and P go to the next and the previous one, 0 opens the overview. Remove before launch.
addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || e.repeat || /input|textarea|select/i.test(e.target.tagName)) return;
  const all = ['1-descent', '2-loom', '3-rue', '4-pack', '5-stretch', '6-studio', '7-piscine', '8-echo', '9-angle', '10-clay', '11-sand', '12-learner'];
  const now = all.findIndex((id) => location.pathname.includes(`/${id}/`)), k = e.key.toLowerCase();
  if (k === '0') location.href = '../';
  else if (k === 'n') location.href = `../${all[(now + 1) % all.length]}/`;
  else if (k === 'p') location.href = `../${all[(now + all.length - 1) % all.length]}/`;
  else if (/^[1-9]$/.test(k)) location.href = `../${all[k - 1]}/`;
});
