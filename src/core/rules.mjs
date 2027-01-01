// One seven-point singles tiebreak. +1 = near side.
export function server(n){return Math.floor((n+1)/2)%2?-1:1}
export function won(a,b){return a>=7 && a-b>=2}
export function tennisPoint(a,b,scorer,noAd=false){
 a=Number.isFinite(a)?Math.max(0,Math.floor(a)):0;
 b=Number.isFinite(b)?Math.max(0,Math.floor(b)):0;
 if(scorer===1)a++;
 else if(scorer===-1)b++;
 const game=noAd?(a>=4&&(a-b>=2||b>=3)||b>=4&&(b-a>=2||a>=3)):(a>=4&&a-b>=2||b>=4&&b-a>=2);
 const winner=game?(a>b?1:-1):0;
 let label;
 if(game)label='Game';
 else if(a>=3&&b>=3)label=a===b?'Deuce':a>b?'Ad in':'Ad out';
 else{
  const point=n=>n<=0?'0':n===1?'15':n===2?'30':'40';
  label=point(a)+'-'+point(b);
 }
 return {a,b,winner,label};
}
