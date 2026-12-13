const base={lean:.129,reach:-.012,raise:.017}
const options={
  turn:{...base,roll:.7},
  tall:{...base,roll:.86,raise:.044},
  try:{...base,roll:.92,raise:.04,lean:.16},
  raise:{...base,roll:.72,lean:.147,raise:.047},
  soft:{...base,roll:.8,raise:.062,lean:.105},
  far:{...base,roll:.86,reach:-.048,raise:.04,lean:.147},
}
console.log(JSON.stringify(options))
