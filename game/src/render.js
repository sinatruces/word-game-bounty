// Everything the player sees: the board, the thread, the prompt, the feedback and the end screen.

import { BOARD_SIZE, tileRow, tileColumn, neighbours } from './board.js';
import { requiredStart, nextLetterHint, rankFor, WORDS_PER_BOARD } from './game.js';

const boardEl = document.getElementById('board');
const promptEl = document.getElementById('prompt');
const feedbackEl = document.getElementById('feedback');
const scoreEl = document.getElementById('score');
const threadEl = document.getElementById('thread');
const endEl = document.getElementById('end');
const stageEl = document.getElementById('stage');

export function drawBoard(state, typed, onTileClick) {
  boardEl.textContent = '';
  const start = requiredStart(state);
  const live = new Set();
  if (start !== -1) live.add(start);
  for (const index of state.used) {
    live.add(index);
    for (const near of neighbours(index)) live.add(near);
  }
  for (let index = 0; index < state.letters.length; index++) {
    const tile = document.createElement('div');
    tile.className = 'tile';
    tile.textContent = state.letters[index];
    if (state.used.includes(index)) tile.classList.add('used');
    if (index === start) tile.classList.add('next');
    if (state.used.length > 0 && !live.has(index)) tile.classList.add('dead');
    tile.addEventListener('click', () => onTileClick(index));
    boardEl.appendChild(tile);
  }
  markTyped(typed, state);
}

export function markTyped(typed, state) {
  const tiles = boardEl.querySelectorAll('.tile');
  tiles.forEach((tile, index) => tile.classList.toggle('cursor', typed.includes(index)));
  promptEl.textContent = typed.length
    ? `Your word: ${typed.map((index) => state.letters[index]).join('')}`
    : `Next word starts on ${nextLetterHint(state)} — ${state.thread.length} of ${WORDS_PER_BOARD} words woven.`;
}

export function showFeedback(state) {
  feedbackEl.textContent = state.feedback.text;
  feedbackEl.classList.toggle('bad', state.feedback.bad);
}

export function showScore(state) {
  scoreEl.textContent = String(state.score);
  threadEl.textContent = state.thread.length
    ? `Thread: ${state.thread.map((entry) => entry.word).join(' → ')}`
    : 'Thread: empty';
}

export function showEnd(state) {
  stageEl.hidden = true;
  endEl.hidden = false;
  document.getElementById('final-score').textContent = `${state.score} points`;
  document.getElementById('final-rank').textContent = `Rank: ${rankFor(state.score)}`;
  document.getElementById('final-best').textContent = state.best.word
    ? `Best word: ${state.best.word} (${state.best.points} points)`
    : 'No word was woven.';
  document.getElementById('final-thread').textContent = state.words.length
    ? `Your thread: ${state.words.join(' → ')}`
    : '';
}

export function showStage() {
  endEl.hidden = true;
  stageEl.hidden = false;
}

export function tileAt(index) {
  return boardEl.children[index];
}

export function boardGeometry() {
  return { size: BOARD_SIZE, row: tileRow, column: tileColumn };
}
