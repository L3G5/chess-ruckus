import type { clubBits } from '../ru-club'

type Edit = {
  key: keyof typeof clubBits
  row: 0 | 1 | 2 | 3 | 4 | 5
  ru1?: string
  en1?: string
  ru2?: string
  en2?: string
}

// Rows are zero-based. Keep every field omitted here, including the opening actor.
export const edits = [
  { key: 'mirror', row: 1, en2: 'You should see your face!' },
  { key: 'mirror', row: 3,
    ru2: 'Я прыгну, а ты скажешь «плюх»?',
    en2: 'You’ll just say “Splash!” again!' },
  { key: 'rim', row: 1,
    ru2: 'Кис-кис… Нет, кот ещё там.',
    en2: 'Here, kitty… Nope. Still there.' },
  { key: 'rim', row: 3, en2: 'I’m done. Blow your own breeze!' },
  { key: 'stable', row: 3,
    ru2: 'Мой меня на круг обогнал!',
    en2: 'Mine’s a lap ahead of me!' },
  { key: 'fianchetto', row: 0, en2: 'Straight ahead? I’d get lost!' },
  { key: 'fianchetto', row: 1, ru2: 'Мам, у нас что, няня — слон?!' },
  { key: 'pin', row: 2,
    ru2: 'А король? С его-то коленями?',
    en2: 'And your king? With those knees?' },
  { key: 'pin', row: 3,
    ru2: 'Шагомер уже пять вёрст насчитал!',
    en2: 'My watch says five miles!' },
  { key: 'battery', row: 0,
    ru2: 'По одному, Ваше Величество?',
    en2: 'One each, Your Majesty?' },
  { key: 'battery', row: 1, en2: 'Quit breathing into the phone.' },
  { key: 'battery', row: 3,
    ru2: 'Раз! Королева всегда первая!',
    en2: 'One! Queens always come first!' },
  { key: 'battery', row: 4, en2: 'Your train’s got passengers!' },
  { key: 'connected', row: 5,
    en1: 'Let’s do a running hug!',
    en2: 'Which of us has brakes?' },
  { key: 'opposition', row: 3, en2: 'Just the pepper, thanks.' },
  { key: 'opposition', row: 5,
    ru1: 'Объявим клетку нейтральной.',
    en1: 'Let’s declare it neutral ground.' },
] as const satisfies readonly Edit[]
