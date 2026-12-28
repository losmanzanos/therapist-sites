/* drag to compare: pointer, touch and arrow keys */
(function(){
  [].forEach.call(document.querySelectorAll('.cmp-box'),function(b){
    var r=b.querySelector('input'),down=false;
    function set(v){v=Math.max(2,Math.min(98,v));b.style.setProperty('--p',v+'%');r.value=Math.round(v);}
    function at(e){var c=b.getBoundingClientRect();set((e.clientX-c.left)/c.width*100);}
    b.addEventListener('pointerdown',function(e){if(e.button)return;down=true;at(e);try{b.setPointerCapture(e.pointerId);}catch(x){}if(e.pointerType==='mouse')e.preventDefault();});
    b.addEventListener('pointermove',function(e){if(down)at(e);});
    ['pointerup','pointercancel','lostpointercapture'].forEach(function(n){b.addEventListener(n,function(){down=false;});});
    r.addEventListener('input',function(){set(+r.value);});
  });
})();
