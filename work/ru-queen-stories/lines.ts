import type {Business} from '../ru-quiet-lines/model'

export const queenAsides={
  q12:[
    ['«Дорогая я!» Дальше — личное.', '“Dearest me!” The rest is private.'],
    ['Почерк мой. А духи-то ЧЬИ?!', 'My handwriting. Whose perfume is THAT?!'],
    ['Гонец! Отнеси мне. Я подожду.', 'Page! Take this to me. I’ll wait.'],
    ['Сама себе пишу. А вдруг не отвечу?', 'I wrote to myself. What if I ghost me?'],
  ],
  q13:[
    ['Маску просила попроще. Кто её короновал?!', 'A plain mask, I said. Who crowned it?!'],
    ['Нет, я её сестра. Корона у нас одна.', 'I’m her sister. We share the crown.'],
    ['На цыпочках, свита! Все триста!', 'Tiptoe, please! All three hundred of you!'],
    ['Я в списке гостей под буквой «Тс-с».', 'On the guest list. Look under “Shh”.'],
  ],
  q14:[
    ['Стойте! Я на крошки не падаю.', 'Hold it! I won’t faint on crumbs.'],
    ['Нет, на бис я падаю в другую сторону.', 'For the encore I fall the other way.'],
    ['Кто меня ловит? Латы-то холодные!', 'Who’s catching me? That armour’s cold!'],
    ['Сняли? Тогда я ещё полежу.', 'Got the shot? Good. I’ll have a nap.'],
  ],
} satisfies Record<string,Business>

export const queenTerms={
  q12:'письмо письмом любовное записка конвертом печать сердечки сердечками сердца гирлянда гирляндой гармошка поклонник letter love envelope seal hearts valentine chain garland folds mail',
  q13:'маске маской маскарадной карнавал крадётся цыпочках инкогнито корона короной пружина реверанс mask masquerade carnival tiptoe incognito disguise spring curtsy',
  q14:'подушка подушку подушкой подушке подбрасывает ловит кисточки веер веером обмахивается падает cushion pillow tassels toss catch fan flutter faint nap',
}
