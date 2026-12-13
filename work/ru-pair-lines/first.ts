import {house,royal} from '../ru-balcony/balcony'
import {radio} from '../ru-radio-six/radio'
import {six} from '../ru-six-voices/six'
import {transport} from './transport'
import type { Exchange } from '../russian-comedy/pairs'

/** Three shared dialogues and a period reading for each company.
 * In each exchange 1 gives the first line to the departing piece. */
export type Page = readonly [Exchange,Exchange,Exchange,Exchange,Exchange,Exchange]

export const first = {
  ...six,...transport,...radio,...house,...royal,
  pr:[
    [1,'Кто там?','Who’s out there?','Теперь вы.','You are now.'],
    [0,'У вас звонок работает?','Does your doorbell work?','В обоих ушах звенит.','Both my ears are ringing.'],
    [1,'А вы адрес не перепутали?','Are you sure this is the address?','Дом точно был здесь.','The house was right here.'],
    [1,'Доложить королю?','Shall I tell the king?','Кирпич отнесите. Он поймёт.','Bring him a brick. He’ll understand.'],
    [1,'А где ваш таран?','Where’s your battering ram?','Рукав засучить?','Shall I roll my sleeve up?'],
    [1,'Пароль?','Password?','Ещё раз нажать «Ввод»?','Shall I hit Enter again?'],
  ],
  qn:[
    [1,'А вы меня подхватите?','Will you catch me?','На бис.','On the encore.'],
    [0,'Слышите, нам хлопают?','Hear the applause?','Это я об паркет.','That’s me hitting the floor.'],
    [1,'Ещё по одной?','One more round?','Вы ещё эту не выстояли.','You’re still going down from this one.'],
    [1,'Кланяться до пола?','How low should I bow?','Паркет вас уже узнал.','The floor remembers you.'],
    [0,'На одно колено, прошу.','One knee, please.','А остальное куда?','Where do I put the rest of me?'],
    [0,'Страховка у нас есть?','We’re insured, right?','Была. Вы меня держали.','We were. You were holding me.'],
  ],
  kq:[
    [1,'На чьё имя?','Who shall I make it out to?','На ваше. Это пропуск на выход.','Yourself. It’s your exit pass.'],
    [0,'И дату, пожалуйста.','And the date, please.','Вчерашнюю?! А за сегодня кто заплатит?','Yesterday?! Who’s paying me for today?'],
    [1,'Кому посвятить?','Who gets the dedication?','Тишине. Мы так скучали.','To silence. We’ve missed her.'],
    [0,'Это для моей коллекции.','It’s for my collection.','Собираете отречения?','You collect abdications?'],
    [1,'А где печать?','Where’s the wax seal?','На двери. С той стороны.','On the door. On the outside.'],
    [1,'А где моя копия?','Where’s my copy?','Уже репетирует.','She’s already rehearsing.'],
  ],
} as const satisfies Record<string,Page>
