const base={align:.70,rock:.73,delay:.607,move:.725,tuck:0,start:.516,pitch:.175,up:-.25,lean:.104,short:0,bend:.31,stand:.085,waist:-.053}
const sweep={
  lean:base,
  high:{...base,stand:.127,waist:-.07,bend:.382,hold:.682},
  tip:{...base,bend:.41,hold:.681,look:.7},
  dip:{...base,bend:.441,hold:.687,look:.95,waist:-.065},
  rise:{...base,bend:.344,hold:.695,look:.85,waist:-.04,favor:.022},
  show:{...base,bend:.483,hold:.682,look:.72,waist:-.049,favor:.016}
}
console.log(JSON.stringify(sweep))
