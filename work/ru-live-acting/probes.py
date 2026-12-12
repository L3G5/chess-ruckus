from pathlib import Path
# Adapt the existing curved mesh measurement and stage capture probes for a
# variable role pair and two lines per reading. Output lives beside this file.
source=Path('work/ru-acting')
dest=Path('work/ru-live-acting')
s=(source/'clearance.ts').read_text()
s=s.replace("import { anecdotes } from '../anekdot'", "import { liveBits } from '../ru-live'\nimport { pair } from './pairs'")
s=s.replace("from './cast'","from '../ru-acting/cast'").replace('sketchPose','livePose').replace('1.10','1.14')
s=s.replace('for (const scene of anecdotes) for (const seed of seeds) {', '''for (const key of Object.keys(liveBits) as (keyof typeof liveBits)[]) for (const seed of seeds) for(const exchange of liveBits[key].keys()) {
    const roles = pair(key, exchange, seed)''')
s=s.replace('scene.pair[0]','roles[0]').replace('scene.pair[1]','roles[1]')
s=s.replace('let line = 0; line < scene.lines.length; line++','const line of [0,1] as const')
s=s.replace('mark = [scene.id,','mark = [key+"-"+exchange,')
s=s.replace('livePose(scene.id,','livePose(key, exchange,')
s=s.replace('if (process.env.DETAIL && label === \'hands gap\' && value < .03)',"if (process.env.DETAIL && label === (process.env.METRIC || 'hands gap') && value < .03)")
(dest/'clearance.ts').write_text(s)
s=(source/'stills.mjs').read_text().replace("'work/ru-acting'","'work/ru-live-acting'").replace('5258','5367').replace('1.10','1.14')
s=s.replace('{sketchPose}, {anecdotes}, {player}', '{livePose}, {liveBits}, {player}, {pair}')
s=s.replace("import('/work/ru-acting/index.ts'), import('/work/anekdot/index.ts'), import('/work/ru-acting/cast.ts')", "import('/work/ru-live-acting/index.ts'), import('/work/ru-live/index.ts'), import('/work/ru-acting/cast.ts'), import('/work/ru-live-acting/pairs.ts')")
s=s.replace('const readings = (choices.length ? choices.map(id=>anecdotes.find(s=>s.id===id)) : anecdotes)', '''const readings = Object.entries(liveBits).flatMap(([key, rows]) => rows.map((entry,index) => ({
      key, index, id:key+'-'+index, pair:pair(key,index,seed)
    }))).filter(({key,id}) => !choices.length||choices.includes(key)||choices.includes(id))''')
s=s.replace('const len = scene.lines.length','const len = 2').replace('[.35,1.45,2.44,len-1.44,len-.55,len]','[.28,.65,.95,1.27,1.65,len]')
s=s.replace('sketchPose(scene.id,','livePose(scene.key,scene.index,')
s=s.replace("choices.length?'review-':''","choices.length?choices[0]+'-':''")
(dest/'stills.mjs').write_text(s)
