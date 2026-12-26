/* Anak NaikGred: satu akaun dan satu pautan anak untuk ketujuh-tujuh subjek (7 Dis 2026).
   Fail ini SAMA dalam 7 repo (cikgunani, jejaktpmath, jejaksejarah, jejakenglish,
   jejaktpkimia, jejaktpfizik, jejaktpbiologi, jejaktpgeografi). Ubah di cikgunani dahulu, kemudian salin.

   1. #kel_th=...      ibu bapa datang dari subjek lain: tukar kepada sesi, terus masuk paparan ibu bapa.
   2. ?kel=KOD&m=&p=   pautan anak (satu untuk semua subjek): cari kod kelas subjek ini, terus ke peta.
   3. Klik subjek dalam paparan ibu bapa (.kel-subjek a, a[data-kel]): log masuk automatik di subjek itu.
   4. ngKelBar(no): bar subjek di peta anak, untuk anak yang masuk melalui pautan keluarga.
   Fungsi pelayan: kel-masuk (projek Sains cqokow). */
(function(){
  var ASAL={lo:"https://jejaktpsains.naikgred.com",jm:"https://jejaktpmath.naikgred.com",js:"https://jejaktpsejarah.naikgred.com",
    je:"https://jejaktpenglish.naikgred.com",jk:"https://jejaktpkimia.naikgred.com",jf:"https://jejaktpfizik.naikgred.com",jb:"https://jejaktpbiologi.naikgred.com",jg:"https://jejaktpgeografi.naikgred.com"};
  var NAMA={lo:"Sains",jm:"Matematik",js:"Sejarah",je:"English",jk:"Kimia",jf:"Fizik",jb:"Biologi",jg:"Geografi"};
  var URUT=["lo","jm","js","je","jk","jf","jb","jg"];
  var FN="https://cqokowzzgseuvhcgpktj.supabase.co/functions/v1/kel-masuk";
  function appDari(host){ for(var a in ASAL) if(ASAL[a].indexOf("//"+host)>0) return a; return null; }
  var INI=appDari(location.hostname);
  function simpan(k,v){ try{ localStorage.setItem(k,v); }catch(e){} }
  function baca(k){ try{ return localStorage.getItem(k); }catch(e){ return null; } }
  function tunggu(teks){
    var s=document.createElement("style");
    s.textContent="body>*{display:none!important}html::after{content:'"+teks+"';position:fixed;inset:0;display:flex;align-items:center;justify-content:center;font:600 17px system-ui,sans-serif;color:#555;background:#fff}";
    document.head.appendChild(s);
  }

  /* 1. Ibu bapa: hashed token -> sesi Supabase (storageKey cn-auth) */
  var th=/[#&]kel_th=([^&]+)/.exec(location.hash);
  if(th&&window.CN_AWAN){
    tunggu("Membuka akaun keluarga...");
    var ke=location.pathname+"?keluarga=1"+(/[?&]naik=keluarga/.test(location.search)?"&naik=keluarga":"");
    fetch(CN_AWAN.url+"/auth/v1/verify",{method:"POST",headers:{apikey:CN_AWAN.kunci,"Content-Type":"application/json"},
      body:JSON.stringify({type:"magiclink",token_hash:decodeURIComponent(th[1])})})
      .then(function(r){ return r.json(); })
      .then(function(s){
        if(s&&s.access_token){
          if(!s.expires_at) s.expires_at=Math.floor(Date.now()/1000)+(s.expires_in||3600);
          simpan("cn-auth",JSON.stringify(s)); simpan("cn-keluarga","1");
        }
      })
      .catch(function(){})
      .then(function(){ location.replace(ke); });
    return;
  }

  /* 2. Anak: ?kel=KOD&m=NO&p=PIN */
  try{
    var u=new URL(location.href), kod=u.searchParams.get("kel");
    if(kod&&INI){
      var no=u.searchParams.get("m")||"", pin=u.searchParams.get("p")||"";
      simpan("ng-kel",JSON.stringify({kod:kod,no:no,pin:pin}));
      tunggu("Membuka Anak NaikGred "+NAMA[INI]+"...");
      ["kel","m","p","k"].forEach(function(x){ u.searchParams.delete(x); });
      var lain=u.searchParams.toString();
      fetch(FN,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({mod:"anak",ke:INI,kod:kod,no:no,pin:pin})})
        .then(function(r){ return r.json(); })
        .then(function(d){
          if(d&&d.k) location.replace(location.pathname+"?k="+d.k+"&m="+encodeURIComponent(no)+"&p="+pin+"&ank=1"+(lain?"&"+lain:""));
          else location.replace(location.pathname+"?ank=1");
        })
        .catch(function(){ location.replace(location.pathname+"?ank=1"); });
      return;
    }
  }catch(e){}

  /* 3. Ibu bapa tekan subjek lain: log masuk automatik */
  document.addEventListener("click",function(ev){
    var a=ev.target&&ev.target.closest&&ev.target.closest(".kel-subjek:not(.ng-anak) a[href], a[data-kel]");
    if(!a||!INI) return;
    var ke; try{ ke=appDari(new URL(a.href).hostname); }catch(e){ return; }
    if(!ke||ke===INI) return;
    var s=null; try{ s=JSON.parse(baca("cn-auth")||"null"); }catch(e){}
    if(!s||!s.access_token) return;
    ev.preventDefault();
    a.setAttribute("aria-busy","true"); a.style.opacity=".6";
    fetch(FN,{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+s.access_token},
      body:JSON.stringify({mod:"ibu",dari:INI,ke:ke})})
      .then(function(r){ return r.json(); })
      .then(function(d){ location.href=(d&&d.th)?ASAL[ke]+"/?keluarga=1"+(/naik=keluarga/.test(a.href)?"&naik=keluarga":"")+"#kel_th="+encodeURIComponent(d.th):a.href; })
      .catch(function(){ location.href=a.href; });
  },true);

  /* 4. Bar subjek untuk anak */
  window.ngKelBar=function(no){
    var k=null; try{ k=JSON.parse(baca("ng-kel")||"null"); }catch(e){}
    if(!k||!k.kod||no==null||String(no)!==String(k.no)||!INI) return null;
    var w=document.createElement("div"); w.className="kel-subjek ng-anak";
    var n=document.createElement("nav"); n.setAttribute("aria-label","Tukar subjek");
    URUT.forEach(function(x){
      var a=document.createElement("a"); a.textContent=NAMA[x];
      if(x===INI){ a.className="aktif"; a.setAttribute("aria-current","page"); }
      else a.href=ASAL[x]+"/?kel="+encodeURIComponent(k.kod)+"&m="+encodeURIComponent(k.no)+"&p="+encodeURIComponent(k.pin);
      n.appendChild(a);
    });
    w.appendChild(n);
    return w;
  };

  /* 5. Butang subjek di bar atas (11 Dis 2026). Ibu bapa (Nani) tidak jumpa subjek lain:
     butang subjek dalam paparan ibu bapa putih-atas-putih dalam tema gelap, dan tab Main
     langsung tiada pilihan subjek. Kini setiap skrin keluarga ada butang "Sains ▾" di atas
     yang membuka senarai 7 subjek. */
  var IKON={lo:"🔬",jm:"➗",js:"📜",je:"🔤",jk:"⚗️",jf:"🧲",jb:"🧬"};
  function sesiIbu(){ var s=null; try{ s=JSON.parse(baca("cn-auth")||"null"); }catch(e){} return !!(s&&s.access_token); }
  function kelAnak(){ var k=null; try{ k=JSON.parse(baca("ng-kel")||"null"); }catch(e){} return (k&&k.kod)?k:null; }
  function modMain(){ var b=document.getElementById("btnMurid"); return !b||b.getAttribute("aria-pressed")!=="false"; }
  function untukKel(){
    if(/^Anak NaikGred/.test(document.title)) return true;
    if(baca("cn-keluarga")==="1"||kelAnak()) return true;
    try{ if(window.PROFIL&&window.PROFIL.keluarga) return true; }catch(e){}
    return /[?&](keluarga|ank)=/.test(location.search);
  }
  function pautanSubjek(x){
    var k=kelAnak();
    if(k&&(modMain()||!sesiIbu())) return {href:ASAL[x]+"/?kel="+encodeURIComponent(k.kod)+"&m="+encodeURIComponent(k.no)+"&p="+encodeURIComponent(k.pin),ibu:false};
    return {href:ASAL[x]+"/?keluarga=1",ibu:sesiIbu()};
  }
  function tutupHelai(){ var h=document.getElementById("ngHelai"); if(h) h.remove(); document.documentElement.classList.remove("ng-helai-buka"); var b=document.querySelector(".ng-subjek-btn"); if(b){ b.setAttribute("aria-expanded","false"); b.focus(); } }
  function bukaHelai(){
    if(document.getElementById("ngHelai")) return;
    var h=document.createElement("div"); h.id="ngHelai"; h.className="ng-helai";
    h.innerHTML='<div class="ng-helai-latar" data-tutup></div><div class="ng-helai-kotak" role="dialog" aria-modal="true" aria-labelledby="ngHelaiTajuk">'+
      '<div class="ng-helai-kep"><h2 id="ngHelaiTajuk">Pilih subjek</h2><button type="button" class="ng-helai-x" data-tutup aria-label="Tutup">✕</button></div>'+
      '<p class="ng-helai-nota">Satu akaun untuk ketujuh-tujuh subjek. Tidak perlu daftar atau log masuk semula.</p><div class="ng-helai-grid"></div></div>';
    var g=h.querySelector(".ng-helai-grid");
    URUT.forEach(function(x){
      var a=document.createElement("a"); a.className="ng-sub"+(x===INI?" aktif":"");
      a.innerHTML='<span class="i" aria-hidden="true">'+IKON[x]+'</span><span class="n">'+NAMA[x]+'</span>'+(x===INI?'<span class="s">Sedang dibuka</span>':'');
      if(x===INI){ a.href="#"; a.setAttribute("aria-current","page"); a.onclick=function(ev){ ev.preventDefault(); tutupHelai(); }; }
      else { var p=pautanSubjek(x); a.href=p.href; if(p.ibu) a.setAttribute("data-kel",x); }
      g.appendChild(a);
    });
    h.addEventListener("click",function(ev){ if(ev.target.closest("[data-tutup]")) tutupHelai(); });
    h.addEventListener("keydown",function(ev){ if(ev.key==="Escape") tutupHelai(); });
    document.body.appendChild(h); document.documentElement.classList.add("ng-helai-buka");
    var b=document.querySelector(".ng-subjek-btn"); if(b) b.setAttribute("aria-expanded","true");
    var f=g.querySelector("a:not(.aktif)"); if(f) f.focus();
  }
  function pasangButang(){
    if(!INI||!untukKel()) return;
    var br=document.querySelector(".topbar .brand"); if(!br||br.querySelector(".ng-subjek-btn")) return;
    var b=document.createElement("button"); b.type="button"; b.className="ng-subjek-btn";
    b.setAttribute("aria-haspopup","dialog"); b.setAttribute("aria-expanded","false");
    b.setAttribute("aria-label","Subjek: "+NAMA[INI]+". Tekan untuk tukar subjek");
    b.innerHTML='<small>Anak NaikGred</small><b>'+NAMA[INI]+' <i aria-hidden="true">▾</i></b>';
    b.onclick=bukaHelai;
    br.classList.add("ng-ada"); br.appendChild(b);
  }
  function mulaButang(){ pasangButang(); var n=0, t=setInterval(function(){ pasangButang(); if(++n>40) clearInterval(t); },500); }
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",mulaButang); else mulaButang();
  /* Bila tab Main/Ibu bapa ditukar, pautan helai ikut mod baharu */
  document.addEventListener("click",function(ev){ if(ev.target&&ev.target.closest&&ev.target.closest("#btnMurid,#btnCikgu")) tutupHelai(); });

  var css=document.createElement("style");
  css.textContent=
    /* Butang subjek dalam paparan ibu bapa: ikut warna tema (dulu putih atas putih dalam tema gelap) */
    ".kel-subjek nav{display:grid!important;grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:8px!important}"+
    ".kel-subjek nav a{display:flex;align-items:center;justify-content:center;min-height:46px;padding:8px 10px!important;border-radius:12px!important;"+
      "background:var(--surface2,#f4f6fa)!important;color:var(--ink,#111)!important;border:1.5px solid var(--line2,rgba(0,0,0,.18))!important;font-weight:700;font-size:15px!important;text-decoration:none;text-align:center}"+
    ".kel-subjek nav a.aktif{background:var(--ink,#1f2937)!important;color:var(--ground,#fff)!important;border-color:var(--ink,#1f2937)!important}"+
    /* Butang subjek di bar atas */
    ".topbar .brand.ng-ada>*:not(.ng-subjek-btn){display:none!important}"+
    ".ng-subjek-btn{display:flex;flex-direction:column;align-items:flex-start;gap:1px;min-width:0;max-width:100%;min-height:44px;justify-content:center;"+
      "padding:4px 12px 4px 11px;border-radius:12px;border:1.5px solid var(--line2,#ccc);background:var(--surface2,#f4f6fa);color:var(--ink,#111);cursor:pointer;font:inherit;text-align:left}"+
    ".ng-subjek-btn small{font-size:10.5px;line-height:1.1;color:var(--ink3,#667);font-weight:600;white-space:nowrap}"+
    ".ng-subjek-btn b{font-size:15.5px;line-height:1.15;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%;display:block!important}"+
    ".ng-subjek-btn i{font-style:normal;font-size:12px;opacity:.75}"+
    ".ng-subjek-btn:focus-visible{outline:3px solid var(--teal,#0E8C7F);outline-offset:2px}"+
    /* Helai pilih subjek */
    ".ng-helai{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:flex-end;justify-content:center}"+
    ".ng-helai-latar{position:absolute;inset:0;background:rgba(0,0,0,.55)}"+
    ".ng-helai-kotak{position:relative;width:100%;max-width:520px;max-height:88vh;overflow:auto;background:var(--surface,#fff);color:var(--ink,#111);"+
      "border-radius:20px 20px 0 0;padding:18px 16px calc(18px + env(safe-area-inset-bottom));box-shadow:0 -10px 40px rgba(0,0,0,.35)}"+
    "@media (min-width:600px){.ng-helai{align-items:center}.ng-helai-kotak{border-radius:20px}}"+
    ".ng-helai-kep{display:flex;align-items:center;justify-content:space-between;gap:10px}"+
    ".ng-helai-kep h2{font-size:21px;margin:0}"+
    ".ng-helai-x{width:44px;height:44px;border-radius:50%;border:1px solid var(--line2,#ccc);background:var(--surface2,#f4f6fa);color:var(--ink,#111);font-size:17px;cursor:pointer}"+
    ".ng-helai-nota{margin:6px 0 14px;font-size:14px;line-height:1.45;color:var(--ink2,#445)}"+
    ".ng-helai-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}"+
    ".ng-sub{display:flex;flex-direction:column;align-items:flex-start;gap:4px;min-height:76px;padding:12px 14px;border-radius:14px;text-decoration:none;"+
      "background:var(--surface2,#f4f6fa);color:var(--ink,#111);border:1.5px solid var(--line2,#ccc)}"+
    ".ng-sub .i{font-size:24px;line-height:1}.ng-sub .n{font-size:17px;font-weight:800}"+
    ".ng-sub .s{font-size:12px;font-weight:700;color:var(--teal,#0E8C7F)}"+
    ".ng-sub.aktif{border-color:var(--teal,#0E8C7F);box-shadow:inset 0 0 0 1.5px var(--teal,#0E8C7F)}"+
    ".ng-sub[aria-busy=true]{opacity:.6}"+
    ".ng-sub:focus-visible{outline:3px solid var(--teal,#0E8C7F);outline-offset:2px}"+
    "html.ng-helai-buka{overflow:hidden}"+
    ".kel-subjek.ng-anak{margin:0 0 12px}"+
    ".kel-lagi{margin-top:10px}.kel-lagi>summary{cursor:pointer;font-size:14px;color:var(--ink2,#555);padding:6px 0}"+
    ".kel-lagi .actions{margin-top:6px}.kel-wa-utama{display:flex!important;width:100%;box-sizing:border-box;justify-content:center;align-items:center;text-align:center;white-space:normal;line-height:1.3;padding-top:12px;padding-bottom:12px}";
  document.head.appendChild(css);
})();
