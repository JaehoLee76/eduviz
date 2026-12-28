var S01_ACT=[[1,4],[3,5],[0,6],[5,7],[3,9],[5,9],[6,10],[8,11]],S01_VAL=[2,9,1,3,4,1,6,2];
function s01_ex(){return S01_ACT.map(function(a,i){return {s:a[0],f:a[1],v:S01_VAL[i],i:i};});}
function s01_ge(a){var b=s01_byEnd(a),last=-1000,v=0,c=0,pick=[];b.forEach(function(x){if(x.s>=last){last=x.f;v+=x.v;c++;pick.push(x.i);}});return {v:v,c:c,pick:pick};}
function s01_dp(a){var b=s01_byEnd(a),n=b.length,F=b.map(function(x){return x.f;}),opt=[0],P=[0],pr=0,i,lo,hi,mid,pick=[],k;
  for(i=1;i<=n;i++){lo=0;hi=i-1;while(lo<hi){mid=(lo+hi)>>1;pr++;if(F[mid]<=b[i-1].s)lo=mid+1;else hi=mid;}P.push(lo);opt.push(Math.max(opt[i-1],b[i-1].v+opt[lo]));}
  k=n;while(k>0){if(opt[k]===opt[k-1])k--;else{pick.push(b[k-1].i);k=P[k];}}
  return {v:opt[n],opt:opt,P:P,probes:pr,sorted:b,pick:pick.reverse()};}
function s01_ov(x,y){return !(x.f<=y.s||y.f<=x.s);}
function s01_exs(){var a=s01_ex(),g=s01_ge(a),d=s01_dp(a),u=s01_ge(a.map(function(x){return {s:x.s,f:x.f,v:1,i:x.i};}));return {a:a,g:g,d:d,u:u};}
function s01_gv(a){var b=a.slice().sort(function(x,y){return y.v-x.v||x.f-y.f||x.s-y.s||x.i-y.i;}),ch=[],v=0;
  b.forEach(function(x){if(ch.every(function(y){return !s01_ov(x,y);})){ch.push(x);v+=x.v;}});return {v:v};}
var E=s01_exs();console.log(JSON.stringify(E.a),"greedy",E.g.v,"dp",E.d.v);