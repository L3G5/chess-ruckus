"""Compare full move lists on both boards with the repo's optional chess reference."""
import json
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'chess' / '.reference'))
import chess
import chess.variant


def canonical(fen):
    # A pocket is a multiset in this reference, with no individual IDs.
    return re.sub(r'\[([A-Za-z]*)\]', lambda m: '[' + ''.join(sorted(m.group(1))) + ']', fen)


games = json.load(sys.stdin)
plies = transfers = drops = promotions = choices = 0
for index, game in enumerate(games):
    boards = [chess.variant.CrazyhouseBoard() for _ in range(2)]
    for ply, event in enumerate(game):
        board = boards[event['board']]
        partner = boards[1 - event['board']]
        actor = board.turn
        move = board.parse_uci(event['move'])
        san = board.san(move)
        if move.drop == chess.PAWN:
            san = 'P' + san
        assert san == event['san'], (index, ply, san, event)
        role = None
        if board.is_capture(move):
            reverted = board.is_en_passant(move) or board.promoted & chess.BB_SQUARES[move.to_square]
            role = chess.PAWN if reverted else board.piece_type_at(move.to_square)
        board.push(move)
        # Crazyhouse gives a capture to its taker. Bughouse passes it to
        # that taker's partner on the other board in the original color.
        if role:
            board.pockets[actor].remove(role)
            partner.pockets[not actor].add(role)
            transfers += 1
        if move.drop == chess.PAWN:
            board.halfmove_clock = 0
        drops += int(bool(move.drop))
        promotions += int(bool(move.promotion))
        plies += 1
        for ref, position in zip(boards, event['positions']):
            expected = canonical(ref.fen(en_passant='fen'))
            observed = canonical(position['fen'])
            assert expected == observed, (index, ply, expected, observed)
            legal = sorted(ref.uci(m) for m in ref.legal_moves)
            assert legal == position['legal'], (index, ply, expected, legal, position['legal'])
            choices += len(legal)

print(f'chess {chess.__version__} verified {len(games)} games, {plies} plies, {2*plies} positions, '
      f'{choices} legal choices, {transfers} transfers, {drops} drops and {promotions} promotions.')
