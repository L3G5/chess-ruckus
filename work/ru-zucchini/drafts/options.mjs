const turn={lean:.16,advance:.20,step:.595,arrive:.677,delay:.91,turn:.638,end:.725}
const tuck={lean:.133,reach:.085,raise:-.05}
const options={
  turn,
  slower:{...turn,delay:.8,turn:.627,end:.738,lean:.208},
  light:{...turn,advance:.12,lean:.205,turn:.644},
  steady:{...turn,advance:0,lean:.174,turn:.653,end:.738},
  tuck,
  swing:{...tuck,roll:.16,reach:.047,lean:.158,raise:-.042},
  curl:{...tuck,roll:.27,reach:.049,lean:.151,raise:-.05},
  clasp:{...tuck,lean:.108,reach:.093,raise:-.061},
}
console.log(JSON.stringify(options))
