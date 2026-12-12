from pathlib import Path
script = Path(__file__).with_name('draft.bilingual').read_text()
for a,b in [
('Это кому ж такая справка?', 'А где ты в это время должна была быть?'),
('Who needs proof of that?', 'And where were you supposed to be?'),
('А то я сегодня скрипку прогуляла.', 'На уроке скрипки.'),
('My violin teacher. I skipped my lesson.', 'At my violin lesson.'),
('Love it! I just mated you with it!', 'Love it! I just won the game on it!'),
('I’ll cut it out. You can play at home.', 'I’ll cut it out. Go play on it at home.'),
('Why didn’t they turn a corner?', 'Why didn’t they go sideways?'),
('Ну-с? Мат я вам уже поставила.', 'А что же стоим? Мат я вам уже поставила.'),
('Been trying for three stops! My own men!', 'I’ve tried! My own men won’t budge!'),
('Граждане! Кто там у дверей?', 'Граждане, передайте водителю…'),
('Excuse me! You by the door!', 'Pass this up to the driver, please!'),
('Передайте, пожалуйста, меня на выход!', 'Да не мелочь! Меня!'),
('Could you pass me out through the crowd?', 'Keep the change! Pass ME!'),
('Детский мат сама придумала?', 'Детский мат. Сама додумалась?'),
('Ещё шесть. А то получится вкрутую.', 'Ещё шесть. На седьмой уже вкрутую.'),
('Six more. Any longer and it’ll be hard.', 'Six more. Seven and it’s hard-boiled.'),
('Из пешек в кони, и сразу мат!', 'Из пешек в кони — и сразу мат!'),
('Ох! За ушком почесать! У пешки-то где уши?', 'Ох, за ушком почесать! У пешек ушей нет!'),
('Ah! A scratch behind the ears! Pawns can’t.', 'Ahh, a good scratch! Pawns have no ears.'),
('Король переехал. Кровать подбираю.', 'Беру нашему кровать. Вы ж одного роста?'),
('My king just moved. He needs a bed.', 'Buying a bed. You’re both king-size.'),
('Then I hit high soprano. “Ma-a-ate!”', 'And me? Pure soprano! “Ma-a-ate!”'),
('I thought it was my snow boots!', 'But I ordered snow boots!'),
('А ты куда?', 'Ты меня тут одного оставишь?'),
('Where are you going?', 'You’re leaving me here?'),
('Шляпу подставлю! Уже мелочь кидают.', 'Да я за шляпой! Тебе уже мелочь кидают!'),
('To get a hat! They’re tossing coins!', 'I’ll get a hat! They’re tipping you!'),
('Hear that, honey?', 'Hear that, Zina?'),
]:
    assert script.count(a)==1,a
    script=script.replace(a,b)
a=script.index("      [0, 'offer', 'Ну, я")
b=script.index("      [0, 'insist', 'Руки за спину",a)
script=script[:a]+"""      [0, 'count', 'По пятьдесят ходов, и ни одного взятия!', 'Fifty moves each. Nobody took a thing!'],
      [1, 'celebrate', 'Ну, теперь-то я возьму пирожок!', 'Now I can take that pie!'],
      [0, 'panic', 'Стой! Счёт опять с нуля пойдёт!', 'Wait! The count will start over!'],
      [1, 'ponder', 'А как же быть?', 'What do we do, then?'],
"""+script[b:]
# Preserve the integrated index.ts when revisiting this earlier draft.
Path(__file__).with_name('second.bilingual').write_text(script)
