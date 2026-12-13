# Python chess is the optional local oracle used in work/chess/verification.
import sys,json,itertools
sys.path.insert(0,'work/chess/.reference')
import chess

for home in sorted({x for (left,king,right) in itertools.combinations(range(8),3) for x in [(king,left,right),(king,left),(king,right)]}):
    k,*rooks=home
    for enemy in (0,chess.PAWN,chess.KNIGHT,chess.BISHOP,chess.ROOK,chess.QUEEN):
        for dest in (range(64) if enemy else [-1]):
            if dest in home or (enemy==chess.PAWN and (dest<8 or dest>55)):continue
            b=chess.Board(None,chess960=True)
            b.set_piece_at(k,chess.Piece(chess.KING,chess.WHITE))
            for r in rooks:b.set_piece_at(r,chess.Piece(chess.ROOK,chess.WHITE))
            b.castling_rights=b.rooks
            if enemy:b.set_piece_at(dest,chess.Piece(enemy,chess.BLACK))
            black_king=next(s for s in range(56,64) if s!=dest and s-56 not in rooks)
            b.set_piece_at(black_king,chess.Piece(chess.KING,chess.BLACK))
            assert b.is_valid()
            for p in (b,b.mirror()):
                moves=sorted(m.uci() for m in p.generate_legal_moves() if p.piece_type_at(m.from_square)==chess.KING)
                print(json.dumps([p.shredder_fen(),moves]))
