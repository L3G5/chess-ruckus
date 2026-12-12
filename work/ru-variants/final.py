from pathlib import Path
text=Path('second.bilingual').read_text()
for old,new in [
    ('По секрету|Just Between Us','На ушко|A Word in Your Ear'),
    ('Ну, как же?','Ну так как же?'),
    ('Such a waste. A whole custom uniform!', 'I just got this uniform tailored!'),
    ('I feel the pull too!', 'I’m drawn to you too!'),
    ('Не сдуйте! Мне ж сюда по клеточке!','Не сдуйте! Мне ж обратно по клеточке!'),
    ('I’ll have to walk back square by square!', 'Don’t! I’d walk back a square at a time!'),
    ('Thank you, thank— GLUG GLUG GLUG!', 'Thank you, thank… Glug, glug, glug!'),
]:
    assert old in text
    text=text.replace(old,new)
Path('final.bilingual').write_text(text)
