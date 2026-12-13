const step={align:.87,rock:.61,delay:.616,move:.731,tuck:0,pitch:.24,up:-.09,short:0,secondAim:1}
const sweep={
  extend:step,
  pivot:{...step,start:.525,finish:.657},
  wait:{...step,start:.543,finish:.67},
  brace:{...step,tuck:.055,up:-.16,pitch:.2},
  dip:{...step,start:.522,tuck:.038,up:-.18,pitch:.18,short:.15,secondRaise:-.17,secondAim:0},
  born:{...step,start:.512,tuck:.036,up:-.172,pitch:.08,short:.024,secondRaise:-.048,secondAim:.66}
}
console.log(JSON.stringify(sweep))
