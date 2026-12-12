from pathlib import Path
revisions={
'Я чёлку отрезала, чтоб различали.':'Я с чёлкой, чтоб нас не путали.',
'Ты что там с края удочкой ловишь?':'Что там на сахар ловится?',
'What are you fishing for?':'Any bites on that sugar cube?',
'Рыбу. Пока клюнул только я.':'Пока только я клюнул.',
'Fish. So far I’m the only bite.':'I’m the only one who bit.',
'А мой тапок там не видно?':'А тапок мой там не видать?',
'Can you see my slipper down there?':'Can you see my slipper there?',
'Only straight ahead. I don’t do that.':'Just ahead. I only do diagonals.',
'Turn around. We’ll do the cheeks.':'Turn around. Cheeks next.',
'If one does, please don’t scream.':'If one does, try not to scream.',
'Hang on! I’ll close the curtains.':'Quick! Let me draw the curtains.',
'I thought you were beating a rug.':'Thought you were beating a rug.',
'Get some chalk. Hopscotch! Me first!':'Get chalk. Hopscotch! Me first!',
'Trying to get boot number four on!':'Pulling on boot number four!',
'Still playing last night’s encore.':'Still on last night’s encore.',
'Who galloped in his sleep all night?':'Who galloped in his sleep?!',
'You’re due back for “Oh, I forgot!”':'Waiting for “Oops! Forgot…”',
'А вы отпустите руль!':'А вы руль-то отпустите!',
'Вон он, мой секрет. В короне.':'Секрет за мной стоит. В короне.',
'А он вам рожки ставит!':'А он вам ушки показывает!',
'Got bangs so they know it’s me.':'Got bangs so we look different.',
}
text=Path('draft.bilingual').read_text()
for old,new in revisions.items():
    if old!=new:
        assert text.count(old)==1, old
        text=text.replace(old,new)
Path('second.bilingual').write_text(text)
