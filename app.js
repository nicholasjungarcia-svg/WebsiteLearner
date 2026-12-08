const form = document.querySelector('#learn-form');
const input = document.querySelector('#target-url');
const modeTabs = [...document.querySelectorAll('.mode-tab')];
const quickChips = [...document.querySelectorAll('.quick-chip')];
const exploreCards = [...document.querySelectorAll('.explore-card')];
const clearButton = document.querySelector('.clear-input');
let mode = 'site';
let gameTimer;
let player = { x: 0, y: 0 };
let gameWon = false;

const walls = new Set(['1,0','1,1','3,1','4,1','5,1','0,3','1,3','2,3','4,3','4,4','4,5','2,5','3,5']);
const goal = { x: 6, y: 6 };
const gridSize = 7;

function setMode(nextMode) {
  mode = nextMode;
  modeTabs.forEach(tab => {
    const selected = tab.dataset.mode === mode;
    tab.classList.toggle('selected', selected);
    tab.setAttribute('aria-selected', String(selected));
  });
  document.querySelector('#input-label').textContent = mode === 'game' ? 'WHAT GAME WOULD YOU LIKE TO LEARN?' : 'WHAT ARE YOU TRYING TO FIGURE OUT?';
  input.placeholder = mode === 'game' ? 'Paste a game URL, or try the maze demo' : 'Paste a website URL to get started';
  document.querySelector('#input-hint').textContent = mode === 'game' ? 'For this prototype, try the built-in maze demo.' : 'Try a site you already know, or explore a demo below.';
  document.querySelector('#submit-label').textContent = mode === 'game' ? 'Learn this game' : 'Start learning';
}

modeTabs.forEach(tab => tab.addEventListener('click', () => setMode(tab.dataset.mode)));
input.addEventListener('input', () => { clearButton.hidden = !input.value; });
clearButton.addEventListener('click', () => { input.value = ''; clearButton.hidden = true; input.focus(); });

quickChips.forEach(chip => chip.addEventListener('click', () => {
  input.value = chip.dataset.url;
  clearButton.hidden = false;
  if (chip.dataset.url === 'demo:maze') setMode('game');
  input.focus();
}));

exploreCards.forEach(card => card.addEventListener('click', () => {
  setMode(card.dataset.mode);
  input.value = card.dataset.url;
  clearButton.hidden = false;
  if (card.dataset.url === 'demo:maze') startLearning('demo:maze');
  else { input.focus(); document.querySelector('#learn-form').scrollIntoView({ behavior: 'smooth', block: 'center' }); }
}));

function normalizeTarget(value) {
  const trimmed = value.trim();
  if (trimmed.toLowerCase() === 'demo:maze') return { demo: true, url: trimmed };
  const withProtocol = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const url = new URL(withProtocol);
    if (!url.hostname.includes('.') || url.hostname.startsWith('.') || url.hostname.endsWith('.')) return null;
    return { demo: false, url: url.href, host: url.hostname.replace(/^www\./, '') };
  } catch { return null; }
}

form.addEventListener('submit', event => {
  event.preventDefault();
  startLearning(input.value);
});

function startLearning(rawValue) {
  const target = normalizeTarget(rawValue);
  const hint = document.querySelector('#input-hint');
  if (!target) {
    hint.textContent = 'Enter a complete website address, like example.com.';
    hint.style.color = '#b2604b';
    input.focus();
    return;
  }
  hint.style.color = '';
  if (target.demo) setMode('game');
  const host = target.demo ? 'Waypoint Maze' : target.host;
  const name = target.demo ? 'Maze demo' : host.split('.')[0].replace(/[-_]/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
  document.querySelector('#target-name').textContent = name;
  document.querySelector('#target-domain').textContent = target.demo ? 'Interactive practice game' : target.url;
  document.querySelector('#target-favicon').textContent = target.demo ? '✳' : name.charAt(0).toUpperCase();
  document.querySelector('#result-title').textContent = target.demo ? 'Let’s learn the rules, then play.' : 'Your first steps are ready.';
  document.querySelector('#session-disclaimer').textContent = target.demo
    ? 'This is a local demo game. The route finder only operates inside this practice board.'
    : 'This prototype did not open or inspect this external page. Connect an approved browser agent to generate a site-specific playbook.';
  document.querySelector('#approach-copy').textContent = target.demo
    ? 'Observe the board, make a small move, and use the route finder when you want a hint.'
    : `Start with the basics on ${host}: look for the main navigation, try one low-risk task, and note what changes.`;
  const steps = target.demo ? [
    ['Know the goal', 'Move from the top-left start to the green exit at the bottom-right.'],
    ['Read the board', 'Dark tiles are walls. Open tiles are safe to step on.'],
    ['Choose your style', 'Use the arrow keys to explore, or ask Waypoint to reveal a route.']
  ] : [
    ['Find your bearings', `Open ${host} yourself and identify the main menu, search, and help areas.`],
    ['Try one simple task', 'Choose a low-risk action you understand. Notice what happens and how to undo it.'],
    ['Build your own playbook', 'Write down the steps that worked. Avoid entering sensitive information in a practice session.']
  ];
  document.querySelector('#steps-list').innerHTML = steps.map((step, index) => `<div class="step-row"><span class="step-number">0${index + 1}</span><div><strong>${step[0]}</strong><p>${step[1]}</p></div></div>`).join('');
  document.querySelector('#demo-button').hidden = !target.demo;
  document.querySelector('#result-area').hidden = false;
  document.querySelector('#popular-section').hidden = true;
  document.querySelector('#game-panel').hidden = true;
  document.querySelector('#result-area').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

document.querySelector('#new-session').addEventListener('click', () => {
  document.querySelector('#result-area').hidden = true;
  document.querySelector('#popular-section').hidden = false;
  document.querySelector('#game-panel').hidden = true;
  input.value = '';
  clearButton.hidden = true;
  input.focus();
});
document.querySelector('#demo-button').addEventListener('click', showGame);
document.querySelector('#close-game').addEventListener('click', () => { document.querySelector('#game-panel').hidden = true; });

function showGame() {
  document.querySelector('#game-panel').hidden = false;
  resetGame();
  document.querySelector('#game-panel').scrollIntoView({ behavior: 'smooth', block: 'center' });
}

function renderMaze() {
  const maze = document.querySelector('#maze');
  maze.innerHTML = '';
  for (let y = 0; y < gridSize; y++) {
    for (let x = 0; x < gridSize; x++) {
      const cell = document.createElement('div');
      cell.className = 'maze-cell';
      cell.setAttribute('role', 'gridcell');
      if (walls.has(`${x},${y}`)) cell.classList.add('wall');
      if (x === goal.x && y === goal.y) { cell.classList.add('goal'); cell.setAttribute('aria-label', 'Exit'); }
      if (x === player.x && y === player.y) { cell.classList.add('player'); cell.textContent = '●'; cell.setAttribute('aria-label', 'You'); }
      maze.appendChild(cell);
    }
  }
}

function resetGame() {
  clearInterval(gameTimer);
  player = { x: 0, y: 0 };
  gameWon = false;
  renderMaze();
  document.querySelector('#game-message').textContent = 'Ready when you are.';
  document.querySelector('#solve-button').disabled = false;
}

document.querySelector('#reset-game').addEventListener('click', resetGame);
document.addEventListener('keydown', event => {
  if (document.querySelector('#game-panel').hidden || gameWon || !['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(event.key)) return;
  if (document.activeElement && ['INPUT','TEXTAREA'].includes(document.activeElement.tagName)) return;
  event.preventDefault();
  const move = { ArrowUp: [0,-1], ArrowDown: [0,1], ArrowLeft: [-1,0], ArrowRight: [1,0] }[event.key];
  movePlayer(move[0], move[1]);
});

function movePlayer(dx, dy) {
  const x = player.x + dx, y = player.y + dy;
  if (x < 0 || y < 0 || x >= gridSize || y >= gridSize || walls.has(`${x},${y}`)) {
    document.querySelector('#game-message').textContent = 'That way is blocked. Try another direction.';
    return;
  }
  player = { x, y };
  renderMaze();
  if (player.x === goal.x && player.y === goal.y) winGame();
  else document.querySelector('#game-message').textContent = 'Nice move. What path will you try next?';
}

function findPath() {
  const queue = [[0, 0]];
  const parents = new Map([['0,0', null]]);
  const moves = [[0,-1],[0,1],[-1,0],[1,0]];
  while (queue.length) {
    const [x,y] = queue.shift();
    if (x === goal.x && y === goal.y) break;
    for (const [dx,dy] of moves) {
      const nx = x + dx, ny = y + dy, key = `${nx},${ny}`;
      if (nx < 0 || ny < 0 || nx >= gridSize || ny >= gridSize || walls.has(key) || parents.has(key)) continue;
      parents.set(key, `${x},${y}`);
      queue.push([nx,ny]);
    }
  }
  const path = [];
  let key = `${goal.x},${goal.y}`;
  while (key && key !== '0,0') {
    const [x,y] = key.split(',').map(Number);
    path.unshift({x,y});
    key = parents.get(key);
  }
  return path;
}

document.querySelector('#solve-button').addEventListener('click', () => {
  if (gameWon) return;
  resetGame();
  const path = findPath();
  let index = 0;
  document.querySelector('#game-message').textContent = `Route found: ${path.length} moves. Watch the route unfold.`;
  document.querySelector('#solve-button').disabled = true;
  gameTimer = setInterval(() => {
    if (index >= path.length) { clearInterval(gameTimer); winGame(); return; }
    player = path[index++];
    renderMaze();
    if (index === path.length) winGame();
  }, 230);
});

function winGame() {
  gameWon = true;
  clearInterval(gameTimer);
  document.querySelector('#game-message').textContent = 'You made it! You reached the exit and beat the maze.';
  document.querySelector('#solve-button').disabled = false;
}

document.querySelector('.nav-item[data-view="learn"]').addEventListener('click', () => switchView('learn'));
document.querySelector('.nav-item[data-view="library"]').addEventListener('click', () => switchView('library'));
document.querySelector('#back-to-learn').addEventListener('click', () => switchView('learn'));
function switchView(view) {
  document.querySelector('#learn-view').hidden = view === 'library';
  document.querySelector('#library-view').hidden = view !== 'library';
  document.querySelector('#breadcrumb-label').textContent = view === 'library' ? 'My playbooks' : 'Learn something';
  document.querySelectorAll('.nav-item').forEach(item => item.classList.toggle('active', item.dataset.view === view));
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

renderMaze();
