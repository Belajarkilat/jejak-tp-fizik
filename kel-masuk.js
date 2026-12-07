/* Anak NaikGred: satu akaun dan satu pautan anak untuk ketujuh-tujuh subjek (7 Dis 2026).
   Fail ini SAMA dalam 7 repo (cikgunani, jejaktpmath, jejaksejarah, jejakenglish,
   jejaktpkimia, jejaktpfizik, jejaktpbiologi). Ubah di cikgunani dahulu, kemudian salin.

   1. #kel_th=...      ibu bapa datang dari subjek lain: tukar kepada sesi, terus masuk paparan ibu bapa.
   2. ?kel=KOD&m=&p=   pautan anak (satu untuk semua subjek): cari kod kelas subjek ini, terus ke peta.
   3. Klik subjek dalam paparan ibu bapa (.kel-subjek a, a[data-kel]): log masuk automatik di subjek itu.
   4. ngKelBar(no): bar subjek di peta anak, untuk anak yang masuk melalui pautan keluarga.
   Fungsi pelayan: kel-masuk (projek Sains cqokow). */
(function(){
  var ASAL={lo:"https://jejaktpsains.naikgred.com",jm:"https://jejaktpmath.naikgred.com",js:"https://jejaktpsejarah.naikgred.com",
    je:"https://jejaktpenglish.naikgred.com",jk:"https://jejaktpkimia.naikgred.com",jf:"https://jejaktpfizik.naikgred.com",jb:"https://jejaktpbiologi.naikgred.com"};
  var NAMA={lo:"Sains",jm:"Matematik",js:"Sejarah",je:"English",jk:"Kimia",jf:"Fizik",jb:"Biologi"};
  var URUT=["lo","jm","js","je","jk","jf","jb"];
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
    var ke=location.pathname+"?keluarga=1";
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
      .then(function(d){ location.href=(d&&d.th)?ASAL[ke]+"/?keluarga=1#kel_th="+encodeURIComponent(d.th):a.href; })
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

  var css=document.createElement("style");
  css.textContent=".kel-subjek.ng-anak{margin:0 0 12px}"+
    ".kel-lagi{margin-top:10px}.kel-lagi>summary{cursor:pointer;font-size:14px;color:var(--ink2,#555);padding:6px 0}"+
    ".kel-lagi .actions{margin-top:6px}.kel-wa-utama{display:flex!important;width:100%;box-sizing:border-box;justify-content:center;align-items:center;text-align:center;white-space:normal;line-height:1.3;padding-top:12px;padding-bottom:12px}";
  document.head.appendChild(css);
})();
