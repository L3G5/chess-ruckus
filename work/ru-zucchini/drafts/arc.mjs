const base={align:.87,rock:.61,delay:.607,move:.725,tuck:0,pitch:.18,up:-.185,short:0,lean:.108,pivot:.677,ease:.785}
const sweep={
  hold:base,
  higher:{...base,start:.523,up:-.239,dip:.085,stand:.108,pivot:.662},
  cradled:{...base,start:.531,tuck:.045,up:-.235,pitch:.10,waist:-.063,stand:.082,pivot:.656},
  squat:{...base,start:.521,up:-.267,tuck:.035,pitch:.10,waist:-.085,pivot:.645,ease:.772},
  late:{...base,start:.517,up:-.235,dip:.05,lean:.124,pitch:.15,waist:-.055,favor:.041,stand:.08,pivot:.688,ease:.791},
  hand:{...base,start:.517,up:-.235,dip:.05,lean:.124,pitch:.15,waist:-.086,short:.04,stand:.08,pivot:.68,ease:.78},
}
console.log(JSON.stringify(sweep))
