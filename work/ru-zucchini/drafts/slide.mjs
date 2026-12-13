const base={lean:.138,reach:-.012}
const options={
  step:{...base,side:.11},
  walk:{...base,side:.145,lean:.12},
  hop:{...base,side:.157,lean:.078},
  show:{...base,delay:.71,advance:.205,turn:.64,end:.73,step:.592,arrive:.666},
  share:{...base,delay:.66,advance:.235,turn:.646,end:.729,step:.596,arrive:.666,lean:.176},
  pass:{...base,delay:.72,advance:.264,turn:.655,end:.733,step:.604,arrive:.678,lean:.168},
  reach:{...base,delay:.70,advance:.24,turn:.642,end:.742,step:.605,arrive:.674,lean:.165,reach:-.006}
}
console.log(JSON.stringify(options))
