from pathlib import Path
first=Path('draft.bilingual').read_text()
changes={
 'She says, “Does it cover your ears?”':'She says, “Good. Now one for each ear.”',
 'Да мне овса кинули!':'Да это мне овса кинули!',
 'Как же на той доске вас-то взяли?':'Как это на той доске вас-то взяли?',
 'Эх, недолгое вышло повышение…':'А меня ведь только вчера повысили!',
 'Well, that promotion didn’t last long.':'I only got promoted yesterday!',
 'Форму жалко. Только-только сшили!':'Форму жалко. На заказ ведь шили!',
 'I’d just had my new uniform made!':'Such a waste. A whole custom uniform!',
 'Благодар… Буль-буль-буль!|Thank y… Glug, glug, glug!':'Благода… Буль-буль-буль!|Thank you, thank— GLUG GLUG GLUG!',
 'Вы мне цветок от солнца загородили!|You’re blocking my flower’s sun!':'Вы же ему всё солнце загородили!|You’re blocking his sunlight!',
 'А вы б его подвинули.|Why not move it?':'А вы бы цветок подвинули.|Why not move your flower?',
 'Мы с ним тут с весны! Поливаю каждый день!|Been here since spring! I water it daily!':'Я его тут с весны каждый день поливаю!|I water him here every day. Since spring!',
 'А если пригнуться? Так? А вот так?':'А если я вот так? А так? А вот так?',
 'Water it! It’s been dry for three days!':'Water him! Three days without a drink!',
 'А этого мишку пешки не хватятся?':'И этого мишку тоже пешки забыли?',
 'Shh… He’s doing fine without you.':'Shh… He nodded off just fine without you.',
 'Вам шлейф моей дверью зажало.':'Да вам шлейф дверью прищемило.',
 'Some castle! I thought we’d never arrive!':'I thought that castle would never end!',
 'Не на меня! Мне ж назад по клеточке!|Aim away! It’s one square a turn back!':'Не сдуйте! Мне ж сюда по клеточке!|I’ll have to walk back square by square!',
 'На счастье|For Good Luck':'Добрая примета|A Lucky Charm',
}
for a,b in changes.items():
    assert first.count(a)==1,a
    first=first.replace(a,b)
Path('second.bilingual').write_text(first)
