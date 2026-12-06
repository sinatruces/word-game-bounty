// The letter board: a 4x4 grid of tiles, which tiles touch, and how a word is traced across them.

export const BOARDS = [
  ['RATE', 'SLIN', 'OPDC', 'MUGH'],
  ['CARE', 'SLON', 'TIPD', 'MUGH'],
  ['STAR', 'ELIN', 'OPDC', 'MUGH'],
];

export const BOARD_SIZE = 4;

export function boardLetters(board) {
  return board.join('').split('');
}

export function tileIndex(row, column) {
  return row * BOARD_SIZE + column;
}

export function tileRow(index) {
  return Math.floor(index / BOARD_SIZE);
}

export function tileColumn(index) {
  return index % BOARD_SIZE;
}

/** The tiles a tile touches: sideways, vertical and diagonal, never itself. */
export function neighbours(index) {
  const row = tileRow(index);
  const column = tileColumn(index);
  const found = [];
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (dr === 0 && dc === 0) continue;
      const r = row + dr;
      const c = column + dc;
      if (r < 0 || c < 0 || r >= BOARD_SIZE || c >= BOARD_SIZE) continue;
      found.push(tileIndex(r, c));
    }
  }
  return found;
}

/**
 * A path of touching tiles spelling `word`, each tile used once, starting on `start`
 * (or on any tile when `start` is -1). Returns the tile indices in order, or null.
 */
export function tracePath(letters, word, start = -1) {
  const steps = [];
  const walk = (index, at) => {
    if (letters[index] !== word[at]) return false;
    steps.push(index);
    if (at === word.length - 1) return true;
    for (const next of neighbours(index)) {
      if (steps.includes(next)) continue;
      if (walk(next, at + 1)) return true;
    }
    steps.pop();
    return false;
  };
  const starts = start === -1 ? letters.map((_, index) => index) : [start];
  for (const first of starts) {
    steps.length = 0;
    if (walk(first, 0)) return [...steps];
  }
  return null;
}
