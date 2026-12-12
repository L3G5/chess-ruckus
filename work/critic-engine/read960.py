import io,json,sys
sys.path.insert(0,'work/chess/.reference')
import chess.pgn
rows=json.load(open('work/critic-engine/runs/chess960.json'))
for game in rows:
 g=chess.pgn.read_game(io.StringIO(game['record']))
 assert not g.errors
 assert g.board().chess960_pos() == game['index']
 assert g.end().board().fen(shredder=True,en_passant='fen')==game['fen']
print('parsed all',len(rows),'Chess960 records')
