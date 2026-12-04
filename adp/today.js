/* 「오늘 할 것」 — ADP Master 와 빅데이터 허브가 함께 쓰는 부품.
   1) 복습할 때가 된 것  2) 보던 것 이어서  3) 아직 안 본 새 실험실.
   기록(adp_srs·adp_recent)은 두 트랙이 같은 키를 쓰되, 부르는 허브가 넘긴 목록(labs)에 있는 항목만 보여 준다.
   쓰는 법: AdpToday.render(window.ADP_LABS, 'todayBox', 'today')  (상자는 display:none 으로 두면 할 것이 있을 때만 열린다) */
(function(){
  var css = document.createElement('style');
  css.textContent =
    '.today-row{display:flex;align-items:center;gap:.6rem;min-height:52px;padding:.5rem .9rem;margin:0 0 .5rem;' +
    'background:var(--card);border:1px solid var(--rule);border-left:4px solid var(--accent);border-radius:12px;' +
    'color:var(--ink);text-decoration:none;font-size:.92rem}' +
    '.today-row .why{margin-left:auto;font-size:.76rem;color:var(--soft);flex:none}' +
    '.today-row b{color:var(--accent)}';
  document.head.appendChild(css);

  function load(k, def){ try{ return JSON.parse(localStorage.getItem(k) || def); }catch(e){ return JSON.parse(def); } }
  window.AdpToday = {
    render: function(LABS, boxId, listId){
      var mine = function(h){ return LABS.some(function(l){ return l.href === h; }); };
      var all = load('adp_srs', '{}'), S = {};
      Object.keys(all).forEach(function(h){ if(mine(h)) S[h] = all[h]; });
      var recent = load('adp_recent', '[]').filter(function(x){ return mine(x.href); });
      var now = Date.now(), rows = [];
      Object.keys(S).forEach(function(h){
        if(S[h].due && S[h].due <= now) rows.push({ href:h, title:S[h].title, why:'복습할 때', b:'↻' });
      });
      var r = recent[0];
      if(r && !rows.some(function(x){ return x.href === r.href; }) && S[r.href] === undefined)
        rows.push({ href:r.href, title:r.title, why:'보던 것', b:'↩' });
      var fresh = LABS.filter(function(l){ return l.done && !S[l.href] && !recent.some(function(x){ return x.href === l.href; }); })[0];
      if(fresh) rows.push({ href:fresh.href, title:fresh.title, why:'새 학습', b:'＋' });

      var box = document.getElementById(boxId);
      if(!rows.length){ box.style.display = 'none'; return; }
      box.style.display = '';
      document.getElementById(listId).innerHTML = rows.slice(0, 4).map(function(x){
        return '<a class="today-row" href="' + x.href + '"><b>' + x.b + '</b><span>' + x.title + '</span><span class="why">' + x.why + '</span></a>';
      }).join('');
    }
  };
})();
