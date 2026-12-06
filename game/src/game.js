// The rules of Threadwords: what a word must do, what it scores, and what the game says back.

import { BOARDS, boardLetters, tracePath } from './board.js';
import { WORDS } from './words.js';

export const WORDS_PER_BOARD = 4;

export function newGame() {
  return {
    boardNumber: 0,
    letters: boardLetters(BOARDS[0]),
    thread: [],
    used: [],
    words: [],
    score: 0,
    best: { word: '', points: 0 },
    feedback: { text: 'Type a word, or click tiles in order.', bad: false },
    over: false,
  };
}

function multiplier(state) {
  return Math.min(5, state.thread.length + 1);
}

/** The tile the next word has to start on: where the last word of the thread ended. */
export function requiredStart(state) {
  if (state.thread.length === 0) return -1;
  const last = state.thread[state.thread.length - 1];
  return last.path[last.path.length - 1];
}

export function nextLetterHint(state) {
  const start = requiredStart(state);
  return start === -1 ? 'any tile' : state.letters[start];
}

/** Try a word: check the dictionary, the thread rule and the path, then score it. */
export function playWord(state, rawWord) {
  const word = rawWord.trim().toUpperCase();
  if (word.length < 3) {
    state.feedback = { text: 'Words are three letters or longer.', bad: true };
    return false;
  }
  if (!WORDS.has(word)) {
    state.feedback = { text: `${word} is not in the word list.`, bad: true };
    return false;
  }
  const start = requiredStart(state);
  if (start !== -1 && state.letters[start] !== word[0]) {
    state.feedback = {
      text: `The thread breaks: ${word} must start on ${state.letters[start]}.`,
      bad: true,
    };
    return false;
  }
  const path = tracePath(state.letters, word, start);
  if (!path) {
    state.feedback = {
      text: `${word} cannot be traced across touching tiles from here.`,
      bad: true,
    };
    return false;
  }

  const points = word.length * multiplier(state);
  state.thread.push({ word, path, points });
  state.words.push(word);
  state.used.push(...path);
  state.score += points;
  if (points > state.best.points) state.best = { word, points };
  state.feedback = {
    text: `${word} for ${points} — next word starts on ${state.letters[path[path.length - 1]]}.`,
    bad: false,
  };

  if (state.thread.length === WORDS_PER_BOARD) nextBoard(state);
  return true;
}

function nextBoard(state) {
  state.boardNumber += 1;
  if (state.boardNumber >= BOARDS.length) {
    state.over = true;
    state.feedback = { text: 'The thread is finished.', bad: false };
    return;
  }
  state.letters = boardLetters(BOARDS[state.boardNumber]);
  state.thread = [];
  state.used = [];
  state.feedback = {
    text: `Board ${state.boardNumber + 1}: a fresh thread, start anywhere.`,
    bad: false,
  };
}

export function rankFor(score) {
  if (score >= 220) return 'Master weaver';
  if (score >= 150) return 'Steady hand';
  if (score >= 90) return 'Apprentice';
  return 'Loose thread';
}
