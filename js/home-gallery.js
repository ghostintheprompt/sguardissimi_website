(function(){
  /* ── shared lightbox: opens any collection by data-col/data-n ── */
  var lb=document.getElementById('lb'),limg=document.getElementById('lbimg'),
      cnt=document.getElementById('lbcount'),hs=document.getElementById('lbhouse'),
      wh=document.getElementById('lbwhere'),col=null,total=0,at=1,last=null;
  function url(n){return 'https://photos.sguardissimi.com/'+col+'/'+col+'_'+n+'.jpg';}
  function go(n){
    at=((n-1+total)%total)+1;
    limg.src=url(at); limg.alt=hs.textContent+', look '+at;
    cnt.textContent=String(at).padStart(2,'0')+' / '+total;
    [at+1,at-1].forEach(function(k){var i=new Image();i.src=url(((k-1+total)%total)+1);});
  }
  window.openGallery=function(dataCol,dataN,house,where){
    col=dataCol; total=+dataN; hs.textContent=house; wh.textContent=where||'';
    last=document.activeElement; lb.classList.add('open');
    document.body.style.overflow='hidden'; go(1); document.getElementById('lbnext').focus();
  };
  function close(){lb.classList.remove('open');document.body.style.overflow='';
    limg.removeAttribute('src'); if(last)last.focus();}
  document.getElementById('lbnext').addEventListener('click',function(){go(at+1);});
  document.getElementById('lbprev').addEventListener('click',function(){go(at-1);});
  document.getElementById('lbx').addEventListener('click',close);
  lb.addEventListener('click',function(e){if(e.target===lb)close();});
  document.addEventListener('keydown',function(e){
    if(!lb.classList.contains('open'))return;
    if(e.key==='Tab'){var controls=Array.from(lb.querySelectorAll('button'));var first=controls[0],end=controls[controls.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();end.focus();}else if(!e.shiftKey&&document.activeElement===end){e.preventDefault();first.focus();}}
    if(e.key==='Escape')close(); else if(e.key==='ArrowRight')go(at+1); else if(e.key==='ArrowLeft')go(at-1);
  });

  /* wire every .fig card in "In evidenza" to the shared lightbox */
  document.querySelectorAll('.fig[data-col]').forEach(function(fig){
    var launch=document.createElement('button'); launch.type='button'; launch.className='gallery-open'; launch.textContent='Apri galleria'; fig.appendChild(launch);
    fig.addEventListener('click',function(e){
      if(e.target.closest('a')) return; // let captions still link to the article
      var house=fig.querySelector('figcaption b').textContent.trim();
      var where=fig.querySelector('figcaption span').textContent.trim();
      window.openGallery(fig.getAttribute('data-col'),fig.getAttribute('data-n'),house,where);
    });
  });
})();
