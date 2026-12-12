import { classicRu } from '../ru-classic/index.ts'
import { auditEra } from './era-audit.mjs'

await auditEra('medieval', 'retinue', import.meta.url, classicRu)
