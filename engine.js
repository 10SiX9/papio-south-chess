/* Small chess computer for Papio South Chess Club. Runs as a Web Worker (importScripts chess.js)
   or on the page as window.ChessEngine. */
(function () {
  const isWorker = typeof importScripts === 'function' && typeof window === 'undefined';
  if (isWorker && typeof Chess === 'undefined') importScripts('chess.js');
  const ChessCtor = typeof Chess !== 'undefined' ? Chess : (typeof require === 'function' ? require('./chess.js').Chess : null);

  const V = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };
  // piece-square tables, white's view, index 0 = a8
  const PST = {
    p: [0,0,0,0,0,0,0,0, 50,50,50,50,50,50,50,50, 10,10,20,30,30,20,10,10, 5,5,10,25,25,10,5,5, 0,0,0,20,20,0,0,0, 5,-5,-10,0,0,-10,-5,5, 5,10,10,-20,-20,10,10,5, 0,0,0,0,0,0,0,0],
    n: [-50,-40,-30,-30,-30,-30,-40,-50, -40,-20,0,0,0,0,-20,-40, -30,0,10,15,15,10,0,-30, -30,5,15,20,20,15,5,-30, -30,0,15,20,20,15,0,-30, -30,5,10,15,15,10,5,-30, -40,-20,0,5,5,0,-20,-40, -50,-40,-30,-30,-30,-30,-40,-50],
    b: [-20,-10,-10,-10,-10,-10,-10,-20, -10,0,0,0,0,0,0,-10, -10,0,5,10,10,5,0,-10, -10,5,5,10,10,5,5,-10, -10,0,10,10,10,10,0,-10, -10,10,10,10,10,10,10,-10, -10,5,0,0,0,0,5,-10, -20,-10,-10,-10,-10,-10,-10,-20],
    r: [0,0,0,0,0,0,0,0, 5,10,10,10,10,10,10,5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, 0,0,0,5,5,0,0,0],
    q: [-20,-10,-10,-5,-5,-10,-10,-20, -10,0,0,0,0,0,0,-10, -10,0,5,5,5,5,0,-10, -5,0,5,5,5,5,0,-5, 0,0,5,5,5,5,0,-5, -10,5,5,5,5,5,0,-10, -10,0,5,0,0,0,0,-10, -20,-10,-10,-5,-5,-10,-10,-20],
    k: [-30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30, -20,-30,-30,-40,-40,-30,-30,-20, -10,-20,-20,-20,-20,-20,-20,-10, 20,20,0,0,0,0,20,20, 20,30,10,0,0,10,30,20]
  };
  function evaluate(ch) {
    const b = ch.board(); let s = 0;
    for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
      const p = b[r][c]; if (!p) continue;
      const i = p.color === 'w' ? r * 8 + c : (7 - r) * 8 + c;
      const v = V[p.type] + PST[p.type][i];
      s += p.color === 'w' ? v : -v;
    }
    return s;
  }
  const mscore = m => (m.captured ? 10 * V[m.captured] - V[m.piece] + 1000 : 0) + (m.promotion ? 800 : 0);
  const order = ms => ms.sort((a, b) => mscore(b) - mscore(a));
  let deadline = Infinity, nodes = 0;
  const TIME = {};
  function quiesce(ch, alpha, beta, color, qd) {
    if ((++nodes & 255) === 0 && Date.now() > deadline) throw TIME;
    const stand = color * evaluate(ch);
    if (stand >= beta) return beta;
    if (stand > alpha) alpha = stand;
    if (qd <= 0) return alpha;
    const caps = order(ch.moves({ verbose: true }).filter(m => m.captured || m.promotion));
    for (const m of caps) {
      ch.move(m); const s = -quiesce(ch, -beta, -alpha, -color, qd - 1); ch.undo();
      if (s >= beta) return beta;
      if (s > alpha) alpha = s;
    }
    return alpha;
  }
  function negamax(ch, depth, alpha, beta, color, qd, ply) {
    if ((++nodes & 255) === 0 && Date.now() > deadline) throw TIME;
    const moves = ch.moves({ verbose: true });
    if (!moves.length) return ch.in_check() ? -100000 + ply : 0;
    if (depth === 0) return quiesce(ch, alpha, beta, color, qd);
    order(moves);
    let best = -Infinity;
    for (const m of moves) {
      ch.move(m); const s = -negamax(ch, depth - 1, -beta, -alpha, -color, qd, ply + 1); ch.undo();
      if (s > best) best = s;
      if (s > alpha) alpha = s;
      if (alpha >= beta) break;
    }
    return best;
  }
  const LEVELS = [
    { depth: 0, qd: 0, noise: 0, time: 0 },        // Beginner
    { depth: 1, qd: 1, noise: 90, time: 800 },     // Easy
    { depth: 2, qd: 2, noise: 25, time: 1500 },    // Medium
    { depth: 4, qd: 3, noise: 0, time: 2500 }      // Hard
  ];
  function pick(moves, level, start) {
    const ch = start ? new ChessCtor(start) : new ChessCtor();
    for (const m of moves) ch.move(m);
    const legal = ch.moves({ verbose: true });
    if (!legal.length) return null;
    const L = LEVELS[level] || LEVELS[2];
    const color = ch.turn() === 'w' ? 1 : -1;
    if (L.depth === 0) {
      const mate = legal.find(m => { ch.move(m); const x = ch.in_checkmate(); ch.undo(); return x; });
      if (mate) return mate;
      const caps = legal.filter(m => m.captured);
      const pool = caps.length && Math.random() < 0.6 ? caps : legal;
      return pool[Math.floor(Math.random() * pool.length)];
    }
    deadline = Date.now() + L.time;
    let ranked = order(legal.slice()).map(m => ({ m, s: 0 }));
    for (let d = 1; d <= L.depth; d++) {
      try {
        let alpha = -Infinity;
        const res = [];
        for (const r of ranked) {
          ch.move(r.m);
          const s = -negamax(ch, d - 1, -Infinity, L.noise ? Infinity : -alpha, -color, L.qd, 1);
          ch.undo();
          res.push({ m: r.m, s });
          if (s > alpha) alpha = s;
        }
        ranked = res.sort((a, b) => b.s - a.s);
      } catch (e) {
        if (e !== TIME) throw e;
        while (ch.history().length > moves.length) ch.undo();
        break;
      }
    }
    if (L.noise) {
      const noisy = ranked.map(r => ({ m: r.m, s: r.s + (Math.random() * 2 - 1) * L.noise }));
      noisy.sort((a, b) => b.s - a.s);
      return noisy[0].m;
    }
    return ranked[0].m;
  }
  function evalPos(ch) {
    const legal = ch.moves({ verbose: true });
    if (!legal.length) return { s: ch.in_check() ? (ch.turn() === 'w' ? -2000 : 2000) : 0, best: null };
    const color = ch.turn() === 'w' ? 1 : -1, n0 = ch.history().length;
    deadline = Date.now() + 700;
    let ranked = order(legal.slice()).map(m => ({ m, s: 0 }));
    for (let d = 1; d <= 3; d++) {
      try {
        let alpha = -Infinity; const res = [];
        for (const r of ranked) {
          ch.move(r.m); const s = -negamax(ch, d - 1, -Infinity, -alpha, -color, 3, 1); ch.undo();
          res.push({ m: r.m, s }); if (s > alpha) alpha = s;
        }
        ranked = res.sort((a, b) => b.s - a.s);
      } catch (e) { if (e !== TIME) throw e; while (ch.history().length > n0) ch.undo(); break; }
    }
    const s = Math.max(-2000, Math.min(2000, color * ranked[0].s));
    return { s, best: ranked[0].m.san, from: ranked[0].m.from, to: ranked[0].m.to };
  }
  function analyze(moves, start, onEach) {
    const ch = start ? new ChessCtor(start) : new ChessCtor();
    const out = [];
    for (let i = 0; i <= moves.length; i++) {
      const r = evalPos(ch); out.push(r); if (onEach) onEach(i, r);
      if (i < moves.length && !ch.move(moves[i])) break;
    }
    return out;
  }
  const api = { pick, evaluate, analyze };
  if (isWorker) {
    self.onmessage = e => {
      const { id, moves, level, start, kind } = e.data;
      if (kind === 'analyze') {
        try { analyze(moves, start, (i, r) => self.postMessage({ id, step: i, r })); } catch (err) {}
        self.postMessage({ id, done: true });
        return;
      }
      let m = null;
      try { m = pick(moves, level, start); } catch (err) { m = null; }
      self.postMessage({ id, move: m ? { from: m.from, to: m.to, promotion: m.promotion } : null });
    };
  } else if (typeof window !== 'undefined') window.ChessEngine = api;
  else if (typeof module !== 'undefined') module.exports = api;
})();
