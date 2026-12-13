const base={lean:.227,advance:.20,step:.591,arrive:.665,delay:.86,turn:.638,end:.735}
const options={
  base,
  turn:{lean:.135,advance:.22,delay:.9,turn:.65,end:.736},
  early:{...base,step:.598,arrive:.673,turn:.625},
  show:{...base,lean:.202,advance:.235,turn:.631,end:.737,raise:.018},
  reach:{...base,lean:.13,advance:.213,turn:.635,end:.73,reach:.026,raise:.016},
  front:{lean:.122,reach:.09,raise:-.105},
  fixed:{...base,lean:.17,advance:0,turn:.664,end:.744},
}
console.log(JSON.stringify(options))
