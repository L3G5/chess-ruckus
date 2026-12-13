import type {Business} from '../ru-quiet-lines/model'

export const kingAsides={
  k12:[
    ['Кеша, «вольно» тоже выучи!', 'Polly, learn “at ease” too!'],
    ['За что мне семечку? А, за прыжок.', 'A seed for me? Oh, for the jump.'],
    ['«Я король!» Повтори! Да не ты, Я!', '“I’m the king!” Say it! No, ME!'],
    ['У Кеши жёрдочка. В клетке сижу я.', 'Polly gets the perch. I get the cage.'],
  ],
  k13:[
    ['На гербе лев. По паспорту Васька.', 'A lion on my crest. Mittens on his ID.'],
    ['Кто смотал в клубок родословную?!', 'Who wound up the family tree?!'],
    ['Вяжу льву намордник. Крадёт нитки.', 'I knit him a muzzle. He steals the yarn.'],
    ['Он по ночам на чей герб ходит?', 'Whose crest does he sneak off to at night?'],
  ],
  k14:[
    ['Кто мне ириску дал, встать! Все?!', 'Who gave me toffee? Stand up! ALL of you?!'],
    ['Писарь, хватит! Там одна буква «а»!', 'Enough, scribe! Just one A in “Ah”!'],
    ['Пломбу на ЗУБ! Распечатать дворец!', 'Seal the TOOTH! Unseal my palace!'],
    ['Чуть рот открыл — уже единогласно.', 'Barely opened my mouth. Unanimous.'],
  ],
} satisfies Record<string,Business>

export const kingTerms={
  k12:'попугай попугая кеша жёрдочка жёрдочке птица дрессировка прыгает шах крылья машет parrot polly bird perch check jumps squawk wings flap',
  k13:'лев льва кот котик герб гербе фамильный клубок нитки пряжа лапа рычит играет lion crest heraldry coat arms cat kitten paw yarn ball pounce growl',
  k14:'зуб зубной зубному врач доктор зеркало рот свита встают сидят речь скамья министры tooth teeth toothache dentist mirror open wide court rises sit speech bench ministers',
}
