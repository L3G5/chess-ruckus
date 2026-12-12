# Office gala in Russian

The writing pass followed the supplied material on distinct voices, economy and misplaced priorities. In the modern show, every department treats the live broadcast as a normal working day. Sports commentator Тихон whispers a secret to a national audience. Сэл’s entire audience is her mother. The CEO has an open door and wants to know how to lock it.

I read setup, answer and callback together, then kept the accents of each job. Broadcasters, security and payroll use different vocabulary. The new recruit’s promotion to a pundit includes a headset and the first call goes to Mum. The proofread tightened long captions, kept the six lunch orders consistent and checked the speaker and clothing references against the other shows.

The `.ru` rehearsal tables use actor names, pairs or numbered script identifiers. An exclamation point marks strong language. A single equals sign copies a shared line. `rows.txt` lists the source cues. The audit and runtime test share helpers with the medieval set.

Run `node --import tsx work/ru-modern/audit.mjs` to check the result, `--list` to print the working list, or `--write` to regenerate. Run `node --import tsx --test work/ru-modern/modern.test.ts` to check all 552 scenes, both casts, names, shared lines, length and language.

The checks passed. The modern sources supply 589 English strings. Nine already had translations and 580 are new. With the unchanged classic lines, the director has all 1,168 strings for the gala.
