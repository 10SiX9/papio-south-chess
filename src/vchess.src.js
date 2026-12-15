// VChess: a small chess.js-0.10-style wrapper around chessops, for variants chess.js can't play.
import { setupPosition, defaultPosition } from 'chessops/variant';
import { parseFen, makeFen } from 'chessops/fen';
import { makeSan, parseSan } from 'chessops/san';
import { parseSquare, makeSquare, roleToChar, charToRole, opposite } from 'chessops/util';

const RULES = { crazyhouse: 'crazyhouse', atomic: 'atomic', horde: 'horde', bughouse: 'crazyhouse', antichess: 'antichess', racingkings: 'racingkings' };
const C = c => (c === 'white' ? 'w' : 'b');
const ROLES = ['pawn', 'knight', 'bishop', 'rook', 'queen'];

class VChess {
  constructor(variant, fen) {
    this.variant = variant;
    this.rules = RULES[variant] || 'chess';
    this.external = variant === 'bughouse';
    this.pos = fen ? setupPosition(this.rules, parseFen(fen).unwrap()).unwrap() : defaultPosition(this.rules);
    this._hist = [];
    this._stack = [];
    this._seen = [this._key()];
  }
  _key() { return makeFen(this.pos.toSetup()).split(' ').slice(0, 4).join(' '); }
  fen() { return makeFen(this.pos.toSetup()); }
  turn() { return C(this.pos.turn); }
  get(sq) { const p = this.pos.board.get(parseSquare(sq)); return p ? { type: roleToChar(p.role), color: C(p.color) } : null; }
  board() {
    const out = [];
    for (let r = 7; r >= 0; r--) { const row = []; for (let f = 0; f < 8; f++) { const p = this.pos.board.get(r * 8 + f); row.push(p ? { type: roleToChar(p.role), color: C(p.color) } : null); } out.push(row); }
    return out;
  }
  pocket(color) {
    const pk = this.pos.pockets; if (!pk) return null;
    const side = pk[color === 'w' ? 'white' : 'black'], o = {};
    for (const r of ROLES) if (side[r] > 0) o[roleToChar(r)] = side[r];
    return o;
  }
  addPocket(color, ch, n = 1) { const pk = this.pos.pockets; if (!pk) return; const r = charToRole(ch); pk[color === 'w' ? 'white' : 'black'][r] = Math.max(0, pk[color === 'w' ? 'white' : 'black'][r] + n); }
  hasPockets() { return !!this.pos.pockets; }
  _verbose(move, san, before, captured) {
    const color = C(before.turn);
    if (move.role) return { color, from: null, to: makeSquare(move.to), piece: roleToChar(move.role), drop: true, flags: 'd', san };
    const p = before.board.get(move.from), t = before.board.get(move.to);
    let flags = '';
    if (captured) flags += 'c';
    if (p.role === 'pawn' && Math.abs(move.to - move.from) === 16) flags += 'b';
    if (p.role === 'pawn' && !t && (move.to - move.from) % 8 !== 0) flags += 'e';
    if (move.promotion) flags += 'p';
    if (p.role === 'king' && (t && t.color === p.color || Math.abs(move.to - move.from) === 2)) flags += 'k';
    const v = { color, from: makeSquare(move.from), to: makeSquare(move.to), piece: roleToChar(p.role), flags: flags || 'n', san };
    if (captured) v.captured = captured;
    if (move.promotion) v.promotion = roleToChar(move.promotion);
    // chess.js reports castling as king to g/c file; chessops uses king-takes-rook
    if (p.role === 'king' && t && t.color === p.color) v.to = makeSquare((move.to > move.from ? 6 : 2) + (move.from & ~7));
    return v;
  }
  _toMove(m) {
    if (typeof m === 'string') {
      if (/^[pnbrqk]?@?[a-h][1-8]$/i.test(m) && m.includes('@')) { const [r, sq] = m.split('@'); return { role: charToRole((r || 'p').toLowerCase()), to: parseSquare(sq) }; }
      return parseSan(this.pos, m);
    }
    if (m.drop) return { role: charToRole(m.piece || m.drop), to: parseSquare(m.to) };
    const from = parseSquare(m.from); let to = parseSquare(m.to);
    const p = this.pos.board.get(from);
    if (p && p.role === 'king' && this.rules !== 'antichess') {
      // translate chess.js style castling (e1g1) into king-takes-rook
      const d = to - from;
      if (Math.abs(d) === 2 && (from & 7) === 4) {
        const ctx = this.pos.ctx(), dests = this.pos.dests(from, ctx);
        const rookSq = d > 0 ? (from | 7) : (from & ~7);
        if (dests.has(rookSq) && !dests.has(to)) to = rookSq; else if (dests.has(rookSq)) to = rookSq;
      }
    }
    const mv = { from, to };
    if (m.promotion) mv.promotion = charToRole(m.promotion);
    else if (p && p.role === 'pawn' && (to >> 3 === 7 || to >> 3 === 0)) mv.promotion = 'queen';
    return mv;
  }
  move(m) {
    const mv = this._toMove(m);
    if (!mv || !this.pos.isLegal(mv)) return null;
    const before = this.pos.clone();
    const san = makeSan(this.pos, mv);
    const tgt = mv.role ? null : before.board.get(mv.to);
    let captured = tgt && tgt.color !== before.turn ? roleToChar(tgt.role) : null;
    if (!mv.role && !captured) { const p = before.board.get(mv.from); if (p.role === 'pawn' && before.epSquare === mv.to) captured = 'p'; }
    const pkBefore = this.pos.pockets ? this.pos.pockets[before.turn].clone ? this.pos.pockets[before.turn].clone() : { ...this.pos.pockets[before.turn] } : null;
    this.pos.play(mv);
    const v = this._verbose(mv, san, before, captured);
    if (this.external && pkBefore && !mv.role) {
      const side = this.pos.pockets[before.turn];
      for (const r of ROLES) if (side[r] > pkBefore[r]) { v.gift = roleToChar(r); side[r] = pkBefore[r]; }
    }
    this._stack.push(before);
    this._hist.push(v);
    this._seen.push(this._key());
    return v;
  }
  undo() { if (!this._stack.length) return null; this.pos = this._stack.pop(); this._seen.pop(); return this._hist.pop(); }
  moves(o = {}) {
    const ctx = this.pos.ctx(), out = [];
    if (this.pos.isEnd(ctx)) return [];
    const pushFrom = from => {
      const p = this.pos.board.get(from); if (!p || p.color !== this.pos.turn) return;
      for (const to of this.pos.dests(from, ctx)) {
        const promo = p.role === 'pawn' && (to >> 3 === 7 || to >> 3 === 0);
        const list = promo ? (this.rules === 'antichess' ? ['queen', 'rook', 'bishop', 'knight', 'king'] : ['queen', 'rook', 'bishop', 'knight']) : [undefined];
        for (const pr of list) {
          const mv = { from, to }; if (pr) mv.promotion = pr;
          const san = makeSan(this.pos, mv);
          const tgt = this.pos.board.get(to);
          let captured = tgt && tgt.color !== this.pos.turn ? roleToChar(tgt.role) : null;
          if (!captured && p.role === 'pawn' && this.pos.epSquare === to) captured = 'p';
          out.push(this._verbose(mv, san, this.pos, captured));
        }
      }
    };
    if (o.square) { if (o.square[0] !== '@') pushFrom(parseSquare(o.square)); }
    else for (const [from] of this.pos.allDests(ctx)) pushFrom(from);
    if (this.pos.pockets && (!o.square || o.square[0] === '@')) {
      const side = this.pos.pockets[this.pos.turn], dd = this.pos.dropDests(ctx);
      for (const r of ROLES) {
        if (!side[r]) continue;
        if (o.square && o.square !== '@' + roleToChar(r)) continue;
        for (const to of dd) {
          if (r === 'pawn' && (to >> 3 === 0 || to >> 3 === 7)) continue;
          const mv = { role: r, to };
          if (!this.pos.isLegal(mv, ctx)) continue;
          out.push(this._verbose(mv, makeSan(this.pos, mv), this.pos, null));
        }
      }
    }
    return o.verbose ? out : out.map(m => m.san);
  }
  history(o = {}) { return o.verbose ? this._hist.slice() : this._hist.map(m => m.san); }
  in_check() { return this.pos.isCheck(); }
  in_checkmate() { return this.pos.isCheckmate(); }
  in_stalemate() { return this.pos.isStalemate(); }
  insufficient_material() { return this.pos.isInsufficientMaterial(); }
  in_threefold_repetition() { const k = this._seen[this._seen.length - 1]; return this._seen.filter(x => x === k).length >= 3; }
  in_draw() { return this.in_stalemate() || this.insufficient_material() || this.in_threefold_repetition() || this.pos.halfmoves >= 100; }
  // { winner: 'w'|'b'|null } when the variant's own rule ended the game (atomic king blown up, horde wiped out, etc.)
  variant_end() { const ctx = this.pos.ctx(); if (!this.pos.isVariantEnd()) return null; const o = this.pos.variantOutcome(ctx); return o ? { winner: o.winner ? C(o.winner) : null } : null; }
  game_over() { return this.pos.isEnd(); }
}
window.VChess = VChess;
