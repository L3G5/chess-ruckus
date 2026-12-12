"""Independent differential oracle for development. This never ships to a browser."""
import json
import random
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / '.reference'))
import chess
import chess.variant

random.seed(20261212)
games = int(sys.argv[1]) if len(sys.argv) > 1 else 32


def emit(*fields):
    print(json.dumps(fields, separators=(',', ':')))


def fen(board):
    return board.fen(shredder=board.chess960, en_passant='fen')


def verify(board, variant, index=None):
    moves = list(board.legal_moves)
    emit('verify', variant, index, fen(board), sorted(board.uci(m) for m in moves),
         board.is_check(), board.is_insufficient_material() if variant != 'bughouse' else False)


def play(board, index=0, partner=None):
    moves = list(board.legal_moves)
    if not moves or (partner is None and board.is_game_over(claim_draw=False)):
        return False
    castle = [m for m in moves if board.is_castling(m)]
    promotion = [m for m in moves if m.promotion]
    ep = [m for m in moves if board.is_en_passant(m)]
    move = random.choice(castle or promotion or ep or moves)
    san = board.san(move)
    if move.drop == chess.PAWN:
        san = 'P' + san
    emit('move', index, fen(board), sorted(board.uci(m) for m in moves), board.uci(move), san)
    color = board.turn
    pocket_type = None
    if partner and board.is_capture(move):
        pocket_type = chess.PAWN if board.is_en_passant(move) or board.promoted & chess.BB_SQUARES[move.to_square] else board.piece_type_at(move.to_square)
    board.push(move)
    if pocket_type:
        # Crazyhouse adds a captured piece to the mover's pocket. Route it
        # to the opposite-colored partner instead, preserving its base role.
        board.pockets[color].remove(pocket_type)
        partner.pockets[not color].add(pocket_type)
    if move.drop == chess.PAWN:
        # This game's bughouse FEN treats pawn drops as pawn moves.
        board.halfmove_clock = 0
    return True


for i in range(960):
    b = chess.Board.from_chess960_pos(i)
    verify(b, 'chess960', i)
    # Leave both pawn ranks to keep the other side's rook rays out of the way.
    for sq, piece in list(b.piece_map().items()):
        if piece.piece_type not in (chess.ROOK, chess.KING, chess.PAWN):
            b.remove_piece_at(sq)
    for turn in [True, False]:
        b.turn = turn
        verify(b, 'chess960')
    for _ in range(3):
        probe = b.copy()
        probe.turn = bool(random.getrandbits(1))
        for _ in range(8):
            sq = random.randrange(64)
            if not probe.piece_at(sq):
                role = random.choice([chess.KNIGHT, chess.ROOK, chess.BISHOP, chess.QUEEN])
                probe.set_piece_at(sq, chess.Piece(role, bool(random.getrandbits(1))))
        if probe.is_valid():
            verify(probe, 'chess960')

for variant in ('standard', 'chess960'):
    for _ in range(games):
        b = chess.Board() if variant == 'standard' else chess.Board.from_chess960_pos(random.randrange(960))
        emit('start', variant, fen(b))
        for _ in range(220):
            if b.is_repetition(3) or b.halfmove_clock >= 100 or not play(b):
                break

for _ in range(games):
    boards = [chess.variant.CrazyhouseBoard(), chess.variant.CrazyhouseBoard()]
    emit('start', 'bughouse', fen(boards[0]))
    for _ in range(260):
        i = random.randint(0, 1)
        if not play(boards[i], i, boards[1-i]):
            break
        if boards[i].is_checkmate() or boards[i].is_stalemate():
            break
