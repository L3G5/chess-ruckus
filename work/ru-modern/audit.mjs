import { classicRu } from '../ru-classic/index.ts'
import { medievalRu } from '../ru-medieval/index.ts'
import { auditEra } from '../ru-medieval/era-audit.mjs'

await auditEra('modern', 'staff', import.meta.url, { ...classicRu, ...medievalRu })
