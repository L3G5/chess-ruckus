from pathlib import Path
from beats import make_beats
# Each substitution preserves the actor order. Keep scene numbers stable for acting and sound.
edits={
 'twins': {
   0: 'Нас опять за одну приняли!|They only counted one of us!|Тсс! Билет-то один!|Shh! We’ve only got one ticket!',
   4: 'Мы под одну шапку влезем?|Can we fit under one hat?|Влезем. Уши внутрь!|Sure. Fold your ears in!',
 },
 'chain': {
   0: 'Прикроешь, если мама спросит?|Cover for me if Mom asks?|Ты у меня. Дроби. Номер пять.|My place. Fractions. Page five.',
   3: 'У тебя тут ниточка торчит.|You’ve got a loose thread.|Не тяни! Это весь свитер!|Stop! That’s the whole sweater!',
 },
 'mirror': {
   2: 'Вместе налево! Раз…|Together now! Left! One…|Стой! Налево — это чьё налево?|Wait! Whose left are we using?',
   0: 'Сядь, как я, на шпагат!|Try doing the splits like me!|А ты встань. Я засеку.|Now get back up. I’ll time you.',
   1: 'Эй! Отражения не хохочут!|Hey! Reflections don’t giggle!|Ты б себя отсюда видела!|You should see it from my side!',
   3: 'Вместе в лужу прыгнем?|Jump in the puddle together?|Ты в тот раз ртом булькнула!|Last time you just went “Plop!”',
 },
 'rim': {
   2: 'Край! Ещё бы шаг, и всё!|The edge! One more step and…|А кто кричал «Дальше, дальше»?!|Who kept yelling “Keep going”?!',
   3: 'Как грива развевается, а?|Look at my mane in the breeze!|Всё, я выдохся. Теперь сам дуй.|I’m out of puff. Your turn.',
 },
 'stable': {
   0: 'Спи спокойно. Я тебя охраняю.|Sleep tight. I’m on guard.|Так я ж тебя… Хр-р-р…|But I’m guarding you… Zzz…',
   1: 'Никого ко мне не подпускай!|Don’t let anyone near me!|Я только яблоко пропущу.|I’ll just let the apple through.',
   3: 'Зачем ты мне хвост плетёшь?|Why are you braiding my tail?|Свой третий круг догоняю!|I keep chasing mine in circles!',
   5: 'Я за тебя в огонь и в воду!|I’d swim an ocean for you!|Давай в воду. И с мылом.|Please do. Take some soap.',
 },
 'fianchetto': {
   0: 'Я вам вид не загораживаю?|Am I blocking your view?|Только прямо. А я туда ни ногой!|Just ahead. I only do diagonals.',
   1: 'Отсюда весь ваш двор видно!|I can see your whole yard!|Мам! У нас теперь слон в нянях?!|Mom! A bishop for a babysitter?!',
   4: 'Кто там сопит у меня за спиной?|Who’s snuffling behind me?|Тсс! Я в засаде. Апчхи!|Shh! I’m in hiding. Achoo!',
 },
 'pin': {
   0: 'А хвостом махнуть можно?|Can I swish my tail?|Можно. Королю как раз жарко.|Do. Your king could use a fan.',
   1: 'А что ж вы даже не дрожите?|How come you never tremble?|За меня вон король дрожит.|My king does it for me.',
   3: 'Что это вы на месте скачете?|Why are you jogging in place?|Мне до нормы пять шагов!|Five more steps to hit my goal!',
   4: 'За мной король. Не смешите!|My king’s watching. Be serious!|А он вам заячьи уши делает!|He’s giving you bunny ears!',
 },
 'battery': {
   3: 'На счёт «три». Раз… Два…|On three. One… Two…|Я королева! Я буду «раз»!|I’m the queen! I get to be one!',
   4: 'Слон, что вы так пыхтите?|Bishop, why are you panting?|У вас на шлейфе дети едут!|Kids are riding on your skirt!',
 },
 'connected': {
   1: 'Соседка! Мне бы щепотку соли!|Can I borrow a pinch of salt?|Лови! Ой, я с солонкой!|Catch! Oops, shaker and all!',
   4: 'Ну как я издалека?|How do I look from a distance?|Красавица! Ближе не надо.|Gorgeous! Don’t come any closer.',
   5: 'Бежим друг другу навстречу!|Run into my arms! I’ll run too!|А тормозить-то мы умеем?|Do we know how to stop?',
 },
 'openFile': {
   2: 'Как ты всех пешек выманила?|How’d you lure the pawns away?|«Кому добавки — вон туда!»|“Seconds, anyone? That way!”',
   3: 'Сейчас как разгонюсь!|Open road! I’m flooring it!|Стой! Я «СТОП» не дописал!|Wait! I’m still writing STOP!',
   5: 'Ваша дорожка, государь!|All clear for you, Sire!|Нумеруй. Я в классики!|Number the squares. Hopscotch!',
 },
 'opposition': {
   0: 'Между нами пустая клетка.|One empty square between us.|Осторожно! У меня там картошка!|Careful! My potatoes are there!',
   3: 'Руку мне пожать хотите?|Want to shake my hand?|Да я до перца тянусь!|I’m reaching for the pepper!',
 },
 'early': {
   3: 'Выход королевы! Где оркестр?|I’m on! Where’s the band?|Пока храпят. Но в ноту!|Still snoring. In tune, though!',
   5: 'Чего ты ждёшь? Я ж вышла!|I’m out! What’s the holdup?|Вашего «Ой, ключи!»|Your usual “Oops! My keys!”',
 },
}
src=Path('second.bilingual').read_text().splitlines()
cues=Path('first.ru').read_text().splitlines()
for n,row in enumerate(src):
    if row.startswith('# '):
        key=row[2:]
        start=n+1
    else:
        idx=n-start
        if idx in edits.get(key,{}):
            src[n]=row[:2]+edits[key][idx]
        op,a,b,c,d=src[n].split('|')
        old=cues[n].split('|')
        assert old[0]==op
        cues[n]='|'.join([op,a,c,old[3]])
        for t in (a,b,c,d):
            if len(t)>32: print('Long',len(t),key,idx,t)
Path('final.bilingual').write_text('\n'.join(src)+'\n')
notes='\n'.join(cues)+'\n'
notes=notes.replace('A measures width.', 'A measures a shared hat.').replace('asks for lotion','asks for sunscreen')
notes=notes.replace('B checks wrist, speeds up.', 'B checks wrist at the fifth hop.').replace('A stretches past it and shakes salt.', 'A stretches past it and shakes pepper.')
notes=notes.replace('B points to corner.', 'B points to a corner with a view of the TV.')
notes=notes.replace('A holds up enormous train with effort.', 'A strains to lift the gown’s train under the stowaways.').replace('A pats pockets.', 'A pats pockets for keys.')
Path('final.ru').write_text(notes)
make_beats('final.ru')
