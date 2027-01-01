// Dax Mini Arcade. Six games that run on this device with no internet.
(() => {
  const $ = id => document.getElementById(id);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pick = a => a[Math.floor(Math.random() * a.length)];

  const TRIVIA = [
    ['What is the largest planet in the Solar System?', ['Jupiter', 'Saturn', 'Earth', 'Mars'], 0],
    ['How many legs does a spider have?', ['6', '8', '10', '12'], 1],
    ['Which gas do plants take in for photosynthesis?', ['Oxygen', 'Nitrogen', 'Carbon dioxide', 'Helium'], 2],
    ['Which is the largest ocean on Earth?', ['Atlantic', 'Indian', 'Arctic', 'Pacific'], 3],
    ['What is the capital of France?', ['Lyon', 'Paris', 'Nice', 'Marseille'], 1],
    ['How many continents are there?', ['5', '6', '7', '8'], 2],
    ['At what temperature in Celsius does water freeze?', ['0', '10', '50', '100'], 0],
    ['Which is the tallest animal in the world?', ['Elephant', 'Giraffe', 'Ostrich', 'Horse'], 1],
    ['What is the chemical symbol for gold?', ['Go', 'Gd', 'Au', 'Ag'], 2],
    ['How many sides does a hexagon have?', ['5', '6', '7', '8'], 1],
    ['Who wrote Romeo and Juliet?', ['Charles Dickens', 'William Shakespeare', 'Jane Austen', 'Mark Twain'], 1],
    ['Which planet is known as the Red Planet?', ['Venus', 'Mars', 'Mercury', 'Neptune'], 1],
    ['What is 9 × 8?', ['72', '69', '81', '64'], 0],
    ['What is the hardest natural substance?', ['Gold', 'Iron', 'Diamond', 'Quartz'], 2],
    ['How many bones are in the adult human body?', ['106', '206', '306', '156'], 1],
    ['What is the capital of Japan?', ['Kyoto', 'Osaka', 'Tokyo', 'Seoul'], 2],
    ['What is the smallest prime number?', ['0', '1', '2', '3'], 2]
  ];
  const WORDS = [
    ['ELEPHANT', 'A large animal with a trunk'], ['PLANET', 'It orbits a star'], ['VOLCANO', 'A mountain that can erupt'],
    ['GUITAR', 'A stringed instrument'], ['BUTTERFLY', 'An insect with coloured wings'], ['RAINBOW', 'Colours in the sky after rain'],
    ['CASTLE', 'A medieval fortress'], ['DOLPHIN', 'A smart sea mammal'], ['PYRAMID', 'An ancient Egyptian tomb'], ['SCHOOL', 'Where you learn every day']
  ];
  const EMOJI = ['🐶', '🐱', '🐸', '🐵', '🦊', '🐼', '🐨', '🐯'];


  // ---------- Chess vs Dax (simplified: no castling or en passant; pawns promote to queens) ----------
  function chessGame(w, back) {
    const SYM = { wK: '♔', wQ: '♕', wR: '♖', wB: '♗', wN: '♘', wP: '♙', bK: '♚', bQ: '♛', bR: '♜', bB: '♝', bN: '♞', bP: '♟' };
    const VAL = { P: 1, N: 3, B: 3, R: 5, Q: 9, K: 0 };
    const inb = (r, c) => r >= 0 && r < 8 && c >= 0 && c < 8;
    const start = () => { const b = Array.from({ length: 8 }, () => Array(8).fill(null)); const row = ['R', 'N', 'B', 'Q', 'K', 'B', 'N', 'R']; for (let c = 0; c < 8; c++) { b[0][c] = 'b' + row[c]; b[1][c] = 'bP'; b[6][c] = 'wP'; b[7][c] = 'w' + row[c]; } return b; };
    const pseudo = (b, r, c) => {
      const p = b[r][c]; if (!p) return []; const col = p[0], t = p[1], out = [];
      const add = (rr, cc) => { if (!inb(rr, cc)) return false; const q = b[rr][cc]; if (!q) { out.push([rr, cc]); return true; } if (q[0] !== col) out.push([rr, cc]); return false; };
      if (t === 'P') { const d = col === 'w' ? -1 : 1, st = col === 'w' ? 6 : 1; if (inb(r + d, c) && !b[r + d][c]) { out.push([r + d, c]); if (r === st && !b[r + 2 * d][c]) out.push([r + 2 * d, c]); } for (const dc of [-1, 1]) { const rr = r + d, cc = c + dc; if (inb(rr, cc) && b[rr][cc] && b[rr][cc][0] !== col) out.push([rr, cc]); } }
      if (t === 'N') for (const [dr, dc] of [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]]) add(r + dr, c + dc);
      if (t === 'K') for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) add(r + dr, c + dc);
      const slide = dirs => { for (const [dr, dc] of dirs) { let rr = r + dr, cc = c + dc; while (inb(rr, cc) && add(rr, cc)) { rr += dr; cc += dc; } } };
      if (t === 'R' || t === 'Q') slide([[1, 0], [-1, 0], [0, 1], [0, -1]]);
      if (t === 'B' || t === 'Q') slide([[1, 1], [1, -1], [-1, 1], [-1, -1]]);
      return out;
    };
    const attacked = (b, r, c, by) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { const p = b[i][j]; if (!p || p[0] !== by) continue; if (p[1] === 'P') { const d = by === 'w' ? -1 : 1; if (i + d === r && Math.abs(j - c) === 1) return true; } else if (pseudo(b, i, j).some(([x, y]) => x === r && y === c)) return true; } return false; };
    const inCheck = (b, col) => { let k = null; for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) if (b[r][c] === col + 'K') k = [r, c]; return k ? attacked(b, k[0], k[1], col === 'w' ? 'b' : 'w') : false; };
    const apply = (b, m) => { const nb = b.map(r => r.slice()); let p = nb[m.from[0]][m.from[1]]; nb[m.from[0]][m.from[1]] = null; if (p[1] === 'P' && (m.to[0] === 0 || m.to[0] === 7)) p = p[0] + 'Q'; nb[m.to[0]][m.to[1]] = p; return nb; };
    const legal = (b, col) => { const out = []; for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) { if (!b[r][c] || b[r][c][0] !== col) continue; for (const [tr, tc] of pseudo(b, r, c)) { const m = { from: [r, c], to: [tr, tc] }; if (!inCheck(apply(b, m), col)) out.push(m); } } return out; };
    const score = b => { let s = 0; for (const row of b) for (const p of row) if (p) s += (p[0] === 'b' ? 1 : -1) * VAL[p[1]]; return s; };
    const daxMove = b => {
      let best = null, bestS = -Infinity;
      for (const m of legal(b, 'b')) {
        const nb = apply(b, m); const replies = legal(nb, 'w');
        let s;
        if (!replies.length) s = inCheck(nb, 'w') ? 1000 : 0;
        else s = Math.min(...replies.map(r => score(apply(nb, r))));
        if (s > bestS || (s === bestS && Math.random() < 0.3)) { bestS = s; best = m; }
      }
      return best;
    };
    let board = start(), sel = null, targets = [], msg = 'You are white. Tap a piece, then where it goes.', over = false;
    const draw = () => {
      const cells = [];
      for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
        const p = board[r][c], dark = (r + c) % 2 === 1, hit = targets.some(([x, y]) => x === r && y === c), on = sel && sel[0] === r && sel[1] === c;
        cells.push(`<button type="button" data-sq="${r},${c}" style="font-size:22px;aspect-ratio:1;padding:0;border-radius:0;background:${on ? '#7c5cff' : hit ? '#2f8f5b' : dark ? '#5b4a8a' : '#e8e3f5'};color:${p && p[0] === 'w' ? '#fff' : '#111'}">${p ? SYM[p] : hit ? '•' : ''}</button>`);
      }
      w.innerHTML = `<h3>Chess vs Dax</h3><p>You are white (bottom). Dax is black.</p><div style="display:grid;grid-template-columns:repeat(8,1fr);max-width:360px">${cells.join('')}</div><div id="agOut" class="tool-result">${esc(msg)}</div><p class="tool-help-note">Simplified rules: no castling or en passant. Pawns promote to queens.</p><button type="button" id="agNew">New game</button>${back}`;
      w.querySelectorAll('[data-sq]').forEach(b => b.onclick = () => click(b.dataset.sq.split(',').map(Number)));
      $('agNew').onclick = () => { board = start(); sel = null; targets = []; over = false; msg = 'New game. Your move.'; draw(); };
    };
    const endCheck = (b, col) => { if (legal(b, col).length) return false; over = true; msg = inCheck(b, col) ? (col === 'b' ? 'Checkmate! You win.' : 'Checkmate! Dax wins.') : 'Stalemate. It is a draw.'; return true; };
    const click = ([r, c]) => {
      if (over) return;
      if (sel && targets.some(([x, y]) => x === r && y === c)) {
        board = apply(board, { from: sel, to: [r, c] }); sel = null; targets = [];
        if (endCheck(board, 'b')) { draw(); return; }
        msg = 'Dax is thinking…'; draw();
        setTimeout(() => {
          const m = daxMove(board); if (!m) { endCheck(board, 'b'); draw(); return; }
          board = apply(board, m); msg = `Dax moved. Your move.` + (inCheck(board, 'w') ? ' You are in check!' : '');
          if (endCheck(board, 'w')) { draw(); return; }
          draw();
        }, 350);
        return;
      }
      const p = board[r][c];
      if (p && p[0] === 'w') { sel = [r, c]; targets = legal(board, 'w').filter(m => m.from[0] === r && m.from[1] === c).map(m => m.to); msg = targets.length ? 'Pick a highlighted square.' : 'That piece cannot move.'; }
      else { sel = null; targets = []; }
      draw();
    };
    draw();
  }

  // ---------- Checkers vs Dax (American rules: men move forward, kings both ways, captures are mandatory) ----------
  function checkersGame(w, back) {
    const inb = (r, c) => r >= 0 && r < 8 && c >= 0 && c < 8;
    const init = () => { const b = Array.from({ length: 8 }, () => Array(8).fill(null)); for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) if ((r + c) % 2 === 1) { if (r < 3) b[r][c] = { c: 'b', k: false }; else if (r > 4) b[r][c] = { c: 'r', k: false }; } return b; };
    const dirsOf = p => p.k ? [[1, 1], [1, -1], [-1, 1], [-1, -1]] : (p.c === 'r' ? [[-1, 1], [-1, -1]] : [[1, 1], [1, -1]]);
    const gen = (b, r, c, p, path, caps, out) => {
      let any = false;
      for (const [dr, dc] of dirsOf(p)) {
        const r1 = r + dr, c1 = c + dc, r2 = r + 2 * dr, c2 = c + 2 * dc;
        if (inb(r2, c2) && b[r1][c1] && b[r1][c1].c !== p.c && !b[r2][c2] && !caps.some(([x, y]) => x === r1 && y === c1)) { any = true; gen(b, r2, c2, p, [...path, [r2, c2]], [...caps, [r1, c1]], out); }
      }
      if (any) return;
      if (caps.length) { out.push({ path, caps }); return; }
      for (const [dr, dc] of dirsOf(p)) { const r1 = r + dr, c1 = c + dc; if (inb(r1, c1) && !b[r1][c1]) out.push({ path: [[r, c], [r1, c1]], caps: [] }); }
    };
    const legal = (b, color) => { const all = []; for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) if (b[r][c] && b[r][c].c === color) gen(b, r, c, b[r][c], [[r, c]], [], all); const caps = all.filter(m => m.caps.length); return caps.length ? caps : all; };
    const apply = (b, m) => { const nb = b.map(r => r.map(p => p ? { ...p } : null)); const p = { ...nb[m.path[0][0]][m.path[0][1]] }; nb[m.path[0][0]][m.path[0][1]] = null; for (const [r, c] of m.caps) nb[r][c] = null; const [er, ec] = m.path[m.path.length - 1]; if ((p.c === 'r' && er === 0) || (p.c === 'b' && er === 7)) p.k = true; nb[er][ec] = p; return nb; };
    const score = b => { let s = 0; for (const row of b) for (const p of row) if (p) { const v = p.k ? 1.6 : 1; s += p.c === 'b' ? v : -v; } return s; };
    const daxMove = b => {
      let best = null, bestS = -Infinity;
      for (const m of legal(b, 'b')) {
        const nb = apply(b, m); const replies = legal(nb, 'r');
        const s = replies.length ? Math.min(...replies.map(x => score(apply(nb, x)))) : 100;
        if (s > bestS || (s === bestS && Math.random() < 0.3)) { bestS = s; best = m; }
      }
      return best;
    };
    let board = init(), sel = null, moves = [], msg = 'You are red (bottom). Red moves first. Captures are mandatory.', over = false;
    const draw = () => {
      const cells = [];
      for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
        const dark = (r + c) % 2 === 1, p = board[r][c];
        const hit = moves.some(m => m.path[m.path.length - 1][0] === r && m.path[m.path.length - 1][1] === c && m.path[0][0] === sel[0] && m.path[0][1] === sel[1]);
        const on = sel && sel[0] === r && sel[1] === c;
        cells.push(`<button type="button" data-ck="${r},${c}" style="font-size:20px;aspect-ratio:1;padding:0;border-radius:0;background:${on ? '#7c5cff' : hit ? '#2f8f5b' : dark ? '#5b4a8a' : '#e8e3f5'}">${p ? `<span style="color:${p.c === 'r' ? '#e33' : '#111'}">${p.k ? '♛' : '●'}</span>` : hit ? '•' : ''}</button>`);
      }
      w.innerHTML = `<h3>Checkers vs Dax</h3><p>You are red (bottom). Dax is black. ♛ means king.</p><div style="display:grid;grid-template-columns:repeat(8,1fr);max-width:360px">${cells.join('')}</div><div id="agOut" class="tool-result">${esc(msg)}</div><button type="button" id="agNew">New game</button>${back}`;
      w.querySelectorAll('[data-ck]').forEach(b => b.onclick = () => click(b.dataset.ck.split(',').map(Number)));
      $('agNew').onclick = () => { board = init(); sel = null; moves = []; over = false; msg = 'New game. Your move.'; draw(); };
    };
    const finish = (b, color) => { if (legal(b, color).length) return false; over = true; msg = color === 'b' ? 'You win! Dax has no moves left.' : 'Dax wins! You have no moves left.'; return true; };
    const click = ([r, c]) => {
      if (over) return;
      if (sel) {
        const m = moves.find(x => x.path[x.path.length - 1][0] === r && x.path[x.path.length - 1][1] === c && x.path[0][0] === sel[0] && x.path[0][1] === sel[1]);
        if (m) {
          board = apply(board, m); sel = null; moves = [];
          if (finish(board, 'b')) { draw(); return; }
          msg = 'Dax is thinking…'; draw();
          setTimeout(() => {
            const d = daxMove(board); if (!d) { finish(board, 'r'); draw(); return; }
            board = apply(board, d); msg = 'Dax moved. Your move.';
            if (finish(board, 'r')) { draw(); return; }
            draw();
          }, 400);
          return;
        }
      }
      const p = board[r][c];
      if (p && p.c === 'r') { const all = legal(board, 'r').filter(m => m.path[0][0] === r && m.path[0][1] === c); sel = all.length ? [r, c] : null; moves = all; msg = all.length ? 'Pick a green square.' : 'That piece cannot move. Captures are mandatory.'; }
      else { sel = null; moves = []; }
      draw();
    };
    draw();
  }

  function menu() {
    const workspace = $('offlineToolWorkspace');
    if (workspace) workspace.classList.add('dax-arcade-active');
    return `<div class="dax-arcade-shell"><div class="dax-arcade-hero"><span class="dax-arcade-kicker">PLAY • LEARN • HAVE FUN</span><h2>🎮 Dax Mini Arcade</h2><p>12 colourful offline games. Pick one and play!</p></div><p>Offline games – no Wi-Fi required.</p>
      <div class="hub-row">
        <button type="button" data-game="guess"><b>Guess the Number</b><br><small>Guess the secret number.</small></button>
        <button type="button" data-game="ttt"><b>Tic-Tac-Toe</b><br><small>Play against Dax.</small></button>
        <button type="button" data-game="rps"><b>Rock Paper Scissors</b><br><small>Challenge Dax.</small></button>
        <button type="button" data-game="word"><b>Word Guess</b><br><small>Guess hidden words.</small></button>
        <button type="button" data-game="trivia"><b>Trivia Quiz</b><br><small>Answer questions.</small></button>
        <button type="button" data-game="memory"><b>Memory Match</b><br><small>Find the pairs.</small></button>
        <button type="button" data-game="chess"><b>Chess</b><br><small>Play against Dax.</small></button>
        <button type="button" data-game="checkers"><b>Checkers</b><br><small>Beat Dax at checkers.</small></button>
        <button type="button" data-game="hangman"><b>Hangman</b><br><small>Guess the hidden word.</small></button>
        <button type="button" data-game="scramble"><b>Word Scramble</b><br><small>Unscramble letters.</small></button>
        <button type="button" data-game="maths"><b>Math Sprint</b><br><small>Solve quick maths questions.</small></button>
        <button type="button" data-game="sequence"><b>Sequence Memory</b><br><small>Remember the number pattern.</small></button>
      </div></div>`;
  }
  function openGame(name) {
    const w = $('offlineToolWorkspace'); if (!w) return;
    w.classList.add('dax-arcade-active');
    const back = `<div class="tool-actions"><button type="button" data-game="menu">← Back to arcade</button></div>`;
    if (name === 'guess') {
      let secret = Math.floor(Math.random() * 50) + 1, tries = 0;
      w.innerHTML = `<h3>Guess the Number</h3><p>I'm thinking of a number from 1 to 50.</p><input id="ag" type="number" min="1" max="50"><button type="button" id="agGo">Guess</button><div id="agOut" class="tool-result">Make your first guess.</div><button type="button" id="agNew">New game</button>${back}`;
      $('agGo').onclick = () => { const g = Number($('ag').value); if (!g || g < 1 || g > 50) { $('agOut').textContent = 'Type a number from 1 to 50.'; return; } tries++; if (g === secret) { $('agOut').textContent = `Correct! It was ${secret}. You took ${tries} tries.`; } else $('agOut').textContent = (g < secret ? 'Higher!' : 'Lower!') + ` (${tries} tries)`; };
      $('agNew').onclick = () => { secret = Math.floor(Math.random() * 50) + 1; tries = 0; $('agOut').textContent = 'New number chosen. Make your first guess.'; };
    }
    if (name === 'rps') {
      let you = 0, dax = 0;
      const moves = ['Rock 🪨', 'Paper 📄', 'Scissors ✂️'];
      w.innerHTML = `<h3>Rock Paper Scissors</h3><div class="hub-row"><button type="button" data-rps="0">Rock 🪨</button><button type="button" data-rps="1">Paper 📄</button><button type="button" data-rps="2">Scissors ✂️</button></div><div id="agOut" class="tool-result">Pick a move.</div><p>You ${you} – Dax ${dax}</p>${back}`;
      w.querySelectorAll('[data-rps]').forEach(b => b.onclick = () => {
        const u = Number(b.dataset.rps), d = Math.floor(Math.random() * 3);
        let res = 'Draw!'; if ((u + 1) % 3 === d) { res = 'Dax wins this round!'; dax++; } else if ((d + 1) % 3 === u) { res = 'You win this round!'; you++; }
        $('agOut').textContent = `You: ${moves[u]}  ·  Dax: ${moves[d]}\n${res}`; w.querySelector('p').textContent = `You ${you} – Dax ${dax}`;
      });
    }
    if (name === 'ttt') {
      let board = Array(9).fill(''), over = false;
      const lines = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
      const winner = b => { for (const [a, c, e] of lines) if (b[a] && b[a] === b[c] && b[a] === b[e]) return b[a]; return b.every(x => x) ? 'draw' : null; };
      const minimax = (b, turn) => {
        const wn = winner(b); if (wn === 'O') return { s: 1 }; if (wn === 'X') return { s: -1 }; if (wn === 'draw') return { s: 0 };
        let best = { s: turn === 'O' ? -2 : 2, i: -1 };
        b.forEach((v, i) => { if (v) return; b[i] = turn; const r = minimax(b, turn === 'O' ? 'X' : 'O'); b[i] = ''; if (turn === 'O' ? r.s > best.s : r.s < best.s) best = { s: r.s, i }; });
        return best;
      };
      const draw = msg => {
        w.innerHTML = `<h3>Tic-Tac-Toe</h3><p>You are X. Dax is O.</p><div class="ttt">${board.map((v, i) => `<button type="button" data-cell="${i}" class="ttt-cell">${v || ''}</button>`).join('')}</div><div id="agOut" class="tool-result">${esc(msg)}</div><button type="button" id="agNew">New game</button>${back}`;
        w.querySelectorAll('[data-cell]').forEach(c => c.onclick = () => play(Number(c.dataset.cell)));
        $('agNew').onclick = () => { board = Array(9).fill(''); over = false; draw('New game. Your turn.'); };
      };
      const finish = () => { const wn = winner(board); if (!wn) return false; over = true; draw(wn === 'draw' ? 'A draw!' : wn === 'X' ? 'You win!' : 'Dax wins!'); return true; };
      const play = i => { if (over || board[i]) return; board[i] = 'X'; if (finish()) return; const r = minimax(board.slice(), 'O'); board[r.i] = 'O'; if (!finish()) draw('Your turn.'); };
      draw('Your turn. Tap a square.');
    }
    if (name === 'word') {
      const [word, hint] = pick(WORDS); let guessed = new Set(), lives = 6;
      const shown = () => word.split('').map(c => guessed.has(c) ? c : '_').join(' ');
      const draw = msg => {
        w.innerHTML = `<h3>Word Guess</h3><p>Hint: ${esc(hint)}</p><p style="font-size:22px;letter-spacing:4px">${shown()}</p><p>Lives: ${'❤️'.repeat(lives)}</p><input id="agQ" maxlength="1" placeholder="Type a letter"><button type="button" id="agGo">Guess</button><div id="agOut" class="tool-result">${esc(msg)}</div>${back}`;
        $('agGo').onclick = () => { const c = ($('agQ').value || '').toUpperCase(); if (!/^[A-Z]$/.test(c)) return; if (guessed.has(c)) { draw('You already guessed that.'); return; } guessed.add(c); if (word.includes(c)) { if (!shown().includes('_')) { draw(`You got it! The word was ${word}.`); return; } draw('Good guess!'); } else { lives--; if (lives === 0) { guessed = new Set(word.split('')); draw(`Out of lives. The word was ${word}.`); return; } draw('Not in the word.'); } };
      };
      draw('Guess a letter.');
    }
    if (name === 'trivia') {
      const qs = [...TRIVIA].sort(() => Math.random() - .5).slice(0, 5); let i = 0, score = 0;
      const ask = () => {
        if (i >= qs.length) { w.innerHTML = `<h3>Trivia Quiz</h3><p>Finished! Score: ${score} out of ${qs.length}.</p><button type="button" id="agNew">Play again</button>${back}`; $('agNew').onclick = () => openGame('trivia'); return; }
        const [q, opts] = qs[i];
        w.innerHTML = `<h3>Trivia Quiz</h3><p>Question ${i + 1} of ${qs.length}: ${esc(q)}</p><div class="hub-row">${opts.map((o, k) => `<button type="button" data-opt="${k}">${esc(o)}</button>`).join('')}</div><div id="agOut" class="tool-result">Score: ${score}</div>${back}`;
        w.querySelectorAll('[data-opt]').forEach(b => b.onclick = () => { const ok = Number(b.dataset.opt) === qs[i][2]; if (ok) score++; $('agOut').textContent = ok ? 'Correct!' : `Not quite. The answer is ${qs[i][1][qs[i][2]]}.`; i++; setTimeout(() => { if ($('agOut')) ask(); }, 1200); });
      };
      ask();
    }
    if (name === 'hangman') {
      const bank = ['FIJI','PLANET','RAINBOW','ELEPHANT','SCIENCE','PYRAMID','DOLPHIN','LIBRARY'];
      let answer = pick(bank), guessed = new Set(), wrong = 0, finished = false;
      const draw = () => {
        const shown = [...answer].map(c => guessed.has(c) ? c : '_').join(' ');
        const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map(c => `<button type="button" data-letter="${c}" ${guessed.has(c)||finished?'disabled':''}>${c}</button>`).join('');
        w.innerHTML = `<h3>Hangman</h3><p>Guess the word: <b style="letter-spacing:5px">${shown}</b></p><p>Wrong guesses: ${wrong} / 6</p><div class="hub-row">${alphabet}</div><div id="agOut" class="tool-result">Choose a letter.</div><button type="button" id="agNew">New word</button>${back}`;
        w.querySelectorAll('[data-letter]').forEach(b=>b.onclick=()=>{const c=b.dataset.letter;guessed.add(c);if(!answer.includes(c))wrong++;if([...answer].every(x=>guessed.has(x))){finished=true; $('agOut').textContent='You got it! Great work.';}else if(wrong>=6){finished=true;$('agOut').textContent=`Out of guesses. The word was ${answer}.`;}else $('agOut').textContent=answer.includes(c)?'Good guess!':'Not in the word. Try again.';drawKeepMessage();});
        $('agNew').onclick=()=>{answer=pick(bank);guessed=new Set();wrong=0;finished=false;draw();};
      };
      const drawKeepMessage=()=>{const out=$('agOut');const msg=out&&out.textContent;draw();if($('agOut'))$('agOut').textContent=msg||'Choose a letter.';};
      draw();
    }
    if (name === 'scramble') {
      const bank = ['OCEAN','GARDEN','SCHOOL','PLANET','PUZZLE','FRIEND','ORANGE','MONKEY'];
      let answer=pick(bank), score=0, tries=0;
      const mix = word => { let a=word.split(''); for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];} return a.join(''); };
      let scrambled=mix(answer); if(scrambled===answer) scrambled=mix(answer);
      const draw=()=>{w.innerHTML=`<h3>Word Scramble</h3><p>Unscramble: <b style="letter-spacing:4px">${scrambled}</b></p><input id="agGuess" maxlength="12" placeholder="Your answer"><button id="agGo" type="button">Check</button><div id="agOut" class="tool-result">Score: ${score} · Round ${tries+1}</div><button id="agNew" type="button">New word</button>${back}`;
      $('agGo').onclick=()=>{tries++;if($('agGuess').value.trim().toUpperCase()===answer){score++;$('agOut').textContent=`Correct! Score: ${score}`;}else $('agOut').textContent=`Not quite. Try again! Score: ${score}`;};
      $('agNew').onclick=()=>{answer=pick(bank);scrambled=mix(answer);if(scrambled===answer)scrambled=mix(answer);draw();};}; draw();
    }
    if (name === 'maths') {
      let score=0, round=0, a,b,op,answer;
      const next=()=>{a=Math.floor(Math.random()*12)+1;b=Math.floor(Math.random()*12)+1;op=pick(['+','−','×']);answer=op==='+'?a+b:op==='−'?Math.abs(a-b):a*b;if(op==='−'&&a<b)[a,b]=[b,a];round++;w.innerHTML=`<h3>Math Sprint</h3><p>Question ${round}: <b>${a} ${op} ${b} = ?</b></p><input id="agAnswer" type="number" inputmode="numeric"><button id="agCheck" type="button">Submit</button><div id="agOut" class="tool-result">Score: ${score}</div><button id="agNext" type="button">Next question</button>${back}`;$('agCheck').onclick=()=>{$('agOut').textContent=Number($('agAnswer').value)===answer?(score++,'Correct! Score: '+score):`Not quite. The answer is ${answer}. Score: ${score}`;};$('agNext').onclick=next;}; next();
    }
    if (name === 'sequence') {
      let level=3, sequence=[], hidden=false;
      const draw=()=>{sequence=Array.from({length:level},()=>Math.floor(Math.random()*9)+1);hidden=false;w.innerHTML=`<h3>Sequence Memory</h3><p>Level ${level} — memorise this sequence:</p><h2 id="agPattern" style="letter-spacing:8px">${sequence.join(' ')}</h2><button id="agHide" type="button">Hide sequence</button><div id="agPlay"></div>${back}`;
        $('agHide').onclick=()=>{hidden=true;$('agPattern').textContent='? '.repeat(sequence.length).trim();$('agPlay').innerHTML=`<p>Type the numbers in order:</p><input id="agSeq" inputmode="numeric" placeholder="Example: 123"><button id="agCheck" type="button">Check</button><div id="agOut" class="tool-result"></div>`;$('agCheck').onclick=()=>{if($('agSeq').value.replace(/\D/g,'')===sequence.join('')){$('agOut').innerHTML=`Correct! <button type="button" id="agNextLevel">Next level</button>`;$('agNextLevel').onclick=()=>{level++;draw();};}else{$('agOut').textContent=`Not quite. The sequence was ${sequence.join(' ')}. Try this level again.`;}};};
      }; draw();
    }
    if (name === 'chess') chessGame(w, back);
    if (name === 'checkers') checkersGame(w, back);
    if (name === 'memory') {
      let cards = [...EMOJI, ...EMOJI].sort(() => Math.random() - .5), open = [], matched = new Set(), moves = 0, lock = false;
      const draw = () => {
        w.innerHTML = `<h3>Memory Match</h3><p>Moves: ${moves} · Pairs found: ${matched.size / 2} of ${EMOJI.length}</p><div class="mem">${cards.map((c, i) => `<button type="button" data-mem="${i}" class="mem-cell">${matched.has(i) || open.includes(i) ? c : '?'}</button>`).join('')}</div>${back}`;
        w.querySelectorAll('[data-mem]').forEach(b => b.onclick = () => flip(Number(b.dataset.mem)));
      };
      const flip = i => {
        if (lock || matched.has(i) || open.includes(i)) return;
        open.push(i); draw();
        if (open.length === 2) {
          moves++; lock = true;
          const [a, b] = open;
          if (cards[a] === cards[b]) { matched.add(a); matched.add(b); open = []; lock = false; draw(); if (matched.size === cards.length) { w.querySelector('p').textContent = `You matched them all in ${moves} moves!`; } }
          else setTimeout(() => { open = []; lock = false; draw(); }, 800);
        }
      };
      draw();
    }
  }

  function open() {
    const btn = $('offlineToolsBtn'); if (btn) btn.click();
    setTimeout(() => { const w = $('offlineToolWorkspace'); if (w) { w.innerHTML = menu(); bind(); } }, 200);
  }
  function bind() {
    const w = $('offlineToolWorkspace');
    if (!w || w.dataset.arcadeBound) return;
    w.dataset.arcadeBound = '1';
    w.addEventListener('click', e => { const b = e.target.closest('[data-game]'); if (!b) return; if (b.dataset.game === 'menu') { w.innerHTML = menu(); return; } openGame(b.dataset.game); });
  }
  function install() {
    const panel = $('offlineToolsPanel'); if (!panel || panel.dataset.arcadeInstalled) return;
    panel.dataset.arcadeInstalled = '1';
    const grid = panel.querySelector('.offline-tool-grid'); if (!grid) return;
    const b = document.createElement('button'); b.type = 'button'; b.dataset.arcade = '1';
    b.innerHTML = '🎮<b>Mini Arcade</b><small>Twelve games, no Wi-Fi needed</small>';
    grid.append(b);
    grid.addEventListener('click', e => {
      if (e.target.closest('[data-arcade]')) setTimeout(() => { const w = $('offlineToolWorkspace'); if (w) { w.innerHTML = menu(); bind(); } }, 0);
      else { const w = $('offlineToolWorkspace'); if (w) w.classList.remove('dax-arcade-active'); }
    });
  }
  // Also show Mini Arcade in the + menu next to the message bar.
  function installPlus() {
    const plus = $('plusMenu'); if (!plus || plus.dataset.arcadePlus) return;
    plus.dataset.arcadePlus = '1';
    const item = document.createElement('button'); item.type = 'button'; item.className = 'plus-item'; item.setAttribute('role', 'menuitem'); item.dataset.arcadePlusItem = '1';
    item.innerHTML = '🎮 <span><strong>Dax Mini Arcade</strong><small>Twelve games, no Wi-Fi needed</small></span>';
    plus.append(item);
    plus.addEventListener('click', e => {
      if (!e.target.closest('[data-arcade-plus-item]')) return;
      e.stopPropagation(); e.preventDefault();
      plus.hidden = true; $('plusBtn').setAttribute('aria-expanded', 'false');
      open();
    }, true);
  }
  new MutationObserver(() => { installPlus(); }).observe(document.body, { childList: true, subtree: true });
  new MutationObserver(install).observe(document.body, { childList: true, subtree: true });
  window.daxArcade = { open };
})();
