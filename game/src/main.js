// Wiring: keyboard and mouse input, the redraw after every move, and the ?shot= screens
// the maker's screenshots are taken from.

import { newGame, playWord, requiredStart } from './game.js';
import { tracePath } from './board.js';
import { drawBoard, markTyped, showFeedback, showScore, showEnd, showStage } from './render.js';

let state = newGame();
let typed = [];

function redraw() {
  if (state.over) {
    showEnd(state);
    return;
  }
  showStage();
  drawBoard(state, typed, onTileClick);
  showFeedback(state);
  showScore(state);
}

function submitTyped() {
  if (typed.length === 0) return;
  const word = typed.map((index) => state.letters[index]).join('');
  playWord(state, word);
  typed = [];
  redraw();
}

function onTileClick(index) {
  if (state.over) return;
  if (typed.includes(index)) {
    typed = typed.filter((tile) => tile !== index);
  } else {
    typed.push(index);
  }
  markTyped(typed, state);
}

function typeLetter(letter) {
  const start = typed.length === 0 ? requiredStart(state) : typed[typed.length - 1];
  const path = tracePath(state.letters, letter, start === -1 ? -1 : start);
  const options = state.letters
    .map((value, index) => ({ value, index }))
    .filter((tile) => tile.value === letter && !typed.includes(tile.index));
  if (options.length === 0) return;
  const chosen = path && path.length === 1 ? path[0] : options[0].index;
  typed.push(chosen);
  markTyped(typed, state);
}

window.addEventListener('keydown', (event) => {
  if (state.over) return;
  const key = event.key;
  if (key === 'Enter') {
    event.preventDefault();
    submitTyped();
  } else if (key === 'Backspace') {
    event.preventDefault();
    typed.pop();
    markTyped(typed, state);
  } else if (key === 'Escape') {
    typed = [];
    markTyped(typed, state);
  } else if (/^[a-zA-Z]$/.test(key)) {
    typeLetter(key.toUpperCase());
  }
});

document.getElementById('again').addEventListener('click', () => {
  state = newGame();
  typed = [];
  redraw();
});

// The screenshot states: each one plays the game with a fixed seed of moves.
function applyShot(shot) {
  if (shot === 'howto') return;
  if (shot === 'play') {
    playWord(state, 'RATE');
    playWord(state, 'END');
  } else if (shot === 'miss') {
    playWord(state, 'RATE');
    playWord(state, 'SLOP');
  } else if (shot === 'end') {
    for (const word of ['RATE', 'END', 'DUG', 'GUM', 'CARE', 'ERA', 'ALP', 'PIG', 'STAR', 'RIND', 'DUG', 'GUM']) {
      playWord(state, word);
    }
  }
}

applyShot(new URLSearchParams(window.location.search).get('shot'));
redraw();
