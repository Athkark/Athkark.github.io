/* أذكارك — shared app logic. Each module self-inits only if its root element exists. */
(function(){
  "use strict";

  /* ---------- Shared helpers ---------- */
  function ar(n){ return String(n).replace(/[0-9]/g, function(d){ return "٠١٢٣٤٥٦٧٨٩"[d]; }); }
  function pad3(n){ return (n < 10 ? "00" : n < 100 ? "0" : "") + n; }
  function fmtTime(s){ s = Math.floor(s || 0); var m = Math.floor(s/60), ss = s%60; return m + ":" + (ss<10?"0":"") + ss; }

  var SURAHS = ["الفاتحة","البقرة","آل عمران","النساء","المائدة","الأنعام","الأعراف","الأنفال","التوبة","يونس","هود","يوسف","الرعد","إبراهيم","الحِجر","النحل","الإسراء","الكهف","مريم","طه","الأنبياء","الحج","المؤمنون","النور","الفرقان","الشعراء","النمل","القصص","العنكبوت","الروم","لقمان","السجدة","الأحزاب","سبأ","فاطر","يس","الصافات","ص","الزمر","غافر","فصلت","الشورى","الزخرف","الدخان","الجاثية","الأحقاف","محمد","الفتح","الحجرات","ق","الذاريات","الطور","النجم","القمر","الرحمن","الواقعة","الحديد","المجادلة","الحشر","الممتحنة","الصف","الجمعة","المنافقون","التغابن","الطلاق","التحريم","الملك","القلم","الحاقة","المعارج","نوح","الجن","المزمل","المدثر","القيامة","الإنسان","المرسلات","النبأ","النازعات","عبس","التكوير","الانفطار","المطففين","الانشقاق","البروج","الطارق","الأعلى","الغاشية","الفجر","البلد","الشمس","الليل","الضحى","الشرح","التين","العلق","القدر","البينة","الزلزلة","العاديات","القارعة","التكاثر","العصر","الهُمَزة","الفيل","قريش","الماعون","الكوثر","الكافرون","النصر","المسد","الإخلاص","الفلق","الناس"];

  var toastTimer;
  function showToast(msg){
    var t = document.getElementById("toast");
    if(!t) return;
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function(){ t.classList.remove("show"); }, 2300);
  }

  /* ---------- Top nav (hamburger toggle) ---------- */
  (function(){
    var navToggle = document.getElementById("nav-toggle");
    var navLinks = document.getElementById("nav-links");
    if(!navToggle || !navLinks) return;
    navToggle.addEventListener("click", function(){
      var open = navLinks.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
  })();

  /* ---------- Install (PWA) + Share (home page) ---------- */
  (function(){
    var SHARE_URL = "https://athkark.github.io/";
    var SHARE_TEXT = "أذكارك — أذكار الصباح والمساء مكتوبة";

    var deferredPrompt = null;
    window.addEventListener("beforeinstallprompt", function(e){ e.preventDefault(); deferredPrompt = e; });
    window.addEventListener("appinstalled", function(){ deferredPrompt = null; showToast("تم تثبيت التطبيق ✓"); });
    function isStandalone(){ return window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true; }
    function showInstallHelp(ios){
      var m = document.getElementById("install-help");
      var t = document.getElementById("install-help-text");
      var shareIc = '<svg viewBox="0 0 24 24" fill="none" stroke="#007aff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width:24px;height:24px;vertical-align:-6px"><path d="M12 15V3"/><path d="M8 7l4-4 4 4"/><path d="M6 11H5a2 2 0 00-2 2v6a2 2 0 002 2h14a2 2 0 002-2v-6a2 2 0 00-2-2h-1"/></svg>';
      if(t){
        if(ios){
          t.innerHTML = 'ثبّته كتطبيق بخطوتين سهلتين:'
            + '<br><br>١) اضغط زر المشاركة ' + shareIc + ' في أسفل Safari.'
            + '<br>٢) اختر «إضافة إلى الشاشة الرئيسية».'
            + '<br><br>وبيصير عندك تطبيق يفتح بدون إنترنت.';
        } else {
          t.innerHTML = 'افتح قائمة المتصفح (⋮) واختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».'
            + '<br><br>وبيصير عندك تطبيق يفتح بدون إنترنت.';
        }
      }
      if(m) m.hidden = false;
    }
    function installApp(){
      if(isStandalone()){ showToast("التطبيق مثبّت بالفعل ✓"); return; }
      if(deferredPrompt){
        deferredPrompt.prompt();
        if(deferredPrompt.userChoice){ deferredPrompt.userChoice.then(function(){ deferredPrompt = null; }).catch(function(){}); }
        return;
      }
      var ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
      showInstallHelp(ios);
    }

    var wa = document.getElementById("share-wa");
    var tg = document.getElementById("share-tg");
    var x  = document.getElementById("share-x");
    if(wa) wa.href = "https://wa.me/?text=" + encodeURIComponent(SHARE_TEXT + " " + SHARE_URL);
    if(tg) tg.href = "https://t.me/share/url?url=" + encodeURIComponent(SHARE_URL) + "&text=" + encodeURIComponent(SHARE_TEXT);
    if(x)  x.href  = "https://twitter.com/intent/tweet?text=" + encodeURIComponent(SHARE_TEXT) + "&url=" + encodeURIComponent(SHARE_URL);

    var nat = document.getElementById("share-native");
    if(nat && navigator.share){
      nat.hidden = false;
      nat.addEventListener("click", function(){ navigator.share({ title: "أذكارك", text: SHARE_TEXT, url: SHARE_URL }).catch(function(){}); });
    }
    function fallbackCopy(){
      try{
        var ta = document.createElement("textarea");
        ta.value = SHARE_URL; ta.setAttribute("readonly", "");
        ta.style.position = "absolute"; ta.style.left = "-9999px";
        document.body.appendChild(ta); ta.select();
        document.execCommand("copy"); ta.remove();
        showToast("تم نسخ الرابط ✓");
      }catch(e){ showToast(SHARE_URL); }
    }
    var copy = document.getElementById("share-copy");
    if(copy){
      copy.addEventListener("click", function(){
        if(navigator.clipboard && navigator.clipboard.writeText){
          navigator.clipboard.writeText(SHARE_URL).then(function(){ showToast("تم نسخ الرابط ✓"); }).catch(fallbackCopy);
        } else { fallbackCopy(); }
      });
    }
    var inst = document.getElementById("btn-install");
    if(inst) inst.addEventListener("click", installApp);
    var ih = document.getElementById("install-help");
    var ihc = document.getElementById("install-help-close");
    if(ihc) ihc.addEventListener("click", function(){ if(ih) ih.hidden = true; });
    if(ih) ih.addEventListener("click", function(e){ if(e.target === ih) ih.hidden = true; });
  })();

  /* ---------- Adhkar reader (home page) ---------- */
  (function(){
    var reader = document.getElementById("reader");
    if(!reader) return;

    function readList(id){
      var box = document.getElementById(id);
      if(!box) return [];
      return Array.prototype.map.call(box.querySelectorAll(".dhikr"), function(el){
        return {
          text: el.querySelector(".dhikr-text").innerHTML.trim(),
          count: Math.max(1, parseInt(el.getAttribute("data-count"),10) || 1),
          label: (el.querySelector(".count-label") ? el.querySelector(".count-label").textContent.trim() : ""),
          note: el.getAttribute("data-note") || "",
          ref: (el.querySelector(".ref") ? el.querySelector(".ref").textContent.trim() : "")
        };
      });
    }

    var DATA = { morning: readList("list-morning"), evening: readList("list-evening") };
    var MODE_TEXT = { morning: "أذكار الصباح", evening: "أذكار المساء" };

    var el = {
      home: document.getElementById("home"),
      reader: reader,
      done: document.getElementById("done"),
      tapArea: document.getElementById("tap-area"),
      scroll: document.getElementById("scroll"),
      scrollInner: document.querySelector("#scroll .scroll-inner"),
      counter: document.getElementById("counter"),
      counterLabel: document.getElementById("counter-label"),
      live: document.getElementById("dhikr-live"),
      note: document.getElementById("dhikr-note"),
      ref: document.getElementById("dhikr-ref"),
      modeWrap: document.getElementById("reader-mode"),
      modeText: document.getElementById("reader-mode-text"),
      progressChip: document.getElementById("reader-progress-chip"),
      progressBar: document.getElementById("progress-bar"),
      hint: document.getElementById("tap-hint-text"),
      btnPrev: document.getElementById("btn-prev"),
      btnNext: document.getElementById("btn-next"),
      doneSub: document.getElementById("done-sub")
    };

    var state = { mode:null, list:[], index:0, remaining:0 };

    function start(mode){
      state.mode = mode;
      state.list = DATA[mode];
      state.index = 0;
      show("reader");
      el.modeWrap.className = "mode " + mode;
      el.modeText.textContent = MODE_TEXT[mode];
      loadDhikr(0);
      try{ history.pushState({screen:"reader"}, ""); }catch(e){}
    }

    function loadDhikr(i){
      var d = state.list[i];
      state.index = i;
      state.remaining = d.count;
      el.live.innerHTML = d.text;
      if(d.note){ el.note.textContent = d.note; el.note.hidden = false; } else { el.note.hidden = true; }
      if(d.ref){ el.ref.textContent = d.ref; el.ref.hidden = false; } else { el.ref.hidden = true; }
      el.btnPrev.disabled = (i === 0);
      renderCounter();
      renderProgress();
      if(el.scroll){ el.scroll.scrollTop = 0; }
      fitTextSoon();
    }

    function fitText(){
      if(!el.scroll || !el.scrollInner) return;
      var avail = el.scroll.clientHeight;
      if(avail <= 0) return;
      var max = window.innerWidth >= 640 ? 40 : 30;
      var min = 14;
      var size = max;
      el.live.style.fontSize = size + "px";
      var guard = 0;
      while(el.scrollInner.scrollHeight > avail && size > min && guard < 60){
        size -= 1;
        el.live.style.fontSize = size + "px";
        guard++;
      }
    }
    function fitTextSoon(){ requestAnimationFrame(function(){ requestAnimationFrame(fitText); }); }

    function renderCounter(){
      if(state.remaining > 0){
        el.counter.textContent = ar(state.remaining);
        el.counter.classList.remove("done");
        el.counterLabel.textContent = "المتبقّي من التكرار";
        el.hint.textContent = "المس الشاشة للعدّ";
      } else {
        el.counter.textContent = "✓";
        el.counter.classList.add("done");
        el.counterLabel.textContent = "تمّ هذا الذكر";
        el.hint.textContent = (state.index < state.list.length - 1) ? "المس للانتقال إلى الذكر التالي" : "المس للإنهاء";
      }
    }

    function renderProgress(){
      var total = state.list.length;
      var cur = state.index + 1;
      el.progressChip.textContent = "الذكر " + ar(cur) + " من " + ar(total);
      el.progressBar.style.width = (cur/total*100) + "%";
    }

    function tap(){
      if(state.remaining > 0){
        state.remaining--;
        el.counter.classList.remove("pulse");
        void el.counter.offsetWidth;
        el.counter.classList.add("pulse");
        if(navigator.vibrate){ try{ navigator.vibrate(state.remaining===0?35:12); }catch(e){} }
        renderCounter();
      } else { next(); }
    }

    function next(){ if(state.index < state.list.length - 1){ loadDhikr(state.index + 1); } else { finish(); } }
    function prev(){ if(state.index > 0){ loadDhikr(state.index - 1); } }

    function finish(){
      show("done");
      el.doneSub.textContent = "تقبّل الله منك — " + MODE_TEXT[state.mode];
      if(navigator.vibrate){ try{ navigator.vibrate([25,40,25]); }catch(e){} }
    }

    function show(screen){
      el.home.style.display = (screen==="home") ? "flex" : "none";
      el.reader.classList.toggle("active", screen==="reader");
      el.reader.setAttribute("aria-hidden", screen==="reader" ? "false" : "true");
      el.done.classList.toggle("active", screen==="done");
      el.done.setAttribute("aria-hidden", screen==="done" ? "false" : "true");
      window.scrollTo(0,0);
    }
    function goHome(){ show("home"); }

    Array.prototype.forEach.call(document.querySelectorAll("[data-start]"), function(b){
      b.addEventListener("click", function(){ start(b.getAttribute("data-start")); });
    });
    el.tapArea.addEventListener("click", tap);
    el.tapArea.addEventListener("keydown", function(e){ if(e.key === " " || e.key === "Enter"){ e.preventDefault(); tap(); } });
    el.btnNext.addEventListener("click", function(e){ e.stopPropagation(); next(); });
    el.btnPrev.addEventListener("click", function(e){ e.stopPropagation(); prev(); });
    var bh = document.getElementById("btn-home"); if(bh) bh.addEventListener("click", goHome);
    var br = document.getElementById("btn-restart"); if(br) br.addEventListener("click", function(){ start(state.mode); });
    var bdh = document.getElementById("btn-done-home"); if(bdh) bdh.addEventListener("click", goHome);

    window.addEventListener("popstate", function(){
      if(el.done.classList.contains("active")){ goHome(); }
      else if(el.reader.classList.contains("active")){ goHome(); }
    });

    var resizeTimer;
    window.addEventListener("resize", function(){
      if(!el.reader.classList.contains("active")) return;
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(fitText, 120);
    });
    window.addEventListener("orientationchange", function(){
      if(el.reader.classList.contains("active")) setTimeout(fitText, 220);
    });
  })();

  /* ---------- Quran listening ---------- */
  (function(){
    var qScreen = document.getElementById("quran");
    if(!qScreen) return;

    var qAudio = document.getElementById("q-audio");
    var qGrid = document.getElementById("q-grid");
    var qPlayer = document.getElementById("q-player");
    var qpName = document.getElementById("qp-name");
    var qpTime = document.getElementById("qp-time");
    var qpSeek = document.getElementById("qp-seek");
    var qpPlay = document.getElementById("qp-play");
    var qCur = 0, qSeeking = false;

    var html = "";
    for(var i=0;i<SURAHS.length;i++){
      var n = i+1;
      html += '<div class="qcard" data-s="'+n+'" role="button" tabindex="0" aria-label="تشغيل سورة '+SURAHS[i]+'">'
            +   '<span class="qplay-ic" aria-hidden="true">▶</span>'
            +   '<span class="qnum">'+ar(n)+'</span>'
            +   '<span class="qname">'+SURAHS[i]+'</span>'
            +   '<span class="qmeta">سورة رقم '+ar(n)+'</span>'
            + '</div>';
    }
    qGrid.innerHTML = html;
    Array.prototype.forEach.call(qGrid.querySelectorAll(".qcard"), function(c){
      var n = parseInt(c.getAttribute("data-s"),10);
      c.addEventListener("click", function(){ playSurah(n); });
      c.addEventListener("keydown", function(e){ if(e.key==="Enter"||e.key===" "){ e.preventDefault(); playSurah(n); } });
    });

    function highlightQCard(){
      Array.prototype.forEach.call(qGrid.querySelectorAll(".qcard"), function(c){
        c.classList.toggle("playing", parseInt(c.getAttribute("data-s"),10) === qCur);
      });
    }
    function setMediaSession(n){
      if("mediaSession" in navigator){
        try{
          navigator.mediaSession.metadata = new MediaMetadata({ title: "سورة " + SURAHS[n-1], artist: "ماهر المعيقلي", album: "القرآن الكريم — أذكارك" });
          navigator.mediaSession.setActionHandler("play", function(){ qAudio.play(); });
          navigator.mediaSession.setActionHandler("pause", function(){ qAudio.pause(); });
          navigator.mediaSession.setActionHandler("previoustrack", prevSurah);
          navigator.mediaSession.setActionHandler("nexttrack", nextSurah);
        }catch(e){}
      }
    }
    function playSurah(n){
      if(n < 1 || n > 114) return;
      qCur = n;
      qAudio.src = "/quran/" + pad3(n) + ".mp3";
      qAudio.play().catch(function(){});
      qPlayer.hidden = false;
      qpName.textContent = "سورة " + SURAHS[n-1];
      qpTime.textContent = "0:00 / 0:00";
      qpSeek.value = 0;
      highlightQCard();
      setMediaSession(n);
    }
    function togglePlay(){
      if(!qCur){ playSurah(1); return; }
      if(qAudio.paused){ qAudio.play().catch(function(){}); } else { qAudio.pause(); }
    }
    function nextSurah(){ playSurah(qCur >= 114 ? 1 : qCur + 1); }
    function prevSurah(){ playSurah(qCur <= 1 ? 114 : qCur - 1); }

    qpPlay.addEventListener("click", togglePlay);
    document.getElementById("qp-next").addEventListener("click", nextSurah);
    document.getElementById("qp-prev").addEventListener("click", prevSurah);
    document.getElementById("q-back").addEventListener("click", function(){ location.href = "/"; });
    qAudio.addEventListener("play", function(){ qpPlay.textContent = "⏸"; });
    qAudio.addEventListener("pause", function(){ qpPlay.textContent = "▶"; });
    qAudio.addEventListener("ended", nextSurah);
    qAudio.addEventListener("timeupdate", function(){
      if(!qSeeking && qAudio.duration){
        qpSeek.value = (qAudio.currentTime / qAudio.duration * 1000) || 0;
        qpTime.textContent = fmtTime(qAudio.currentTime) + " / " + fmtTime(qAudio.duration);
      }
    });
    qpSeek.addEventListener("input", function(){ qSeeking = true; });
    qpSeek.addEventListener("change", function(){
      if(qAudio.duration){ qAudio.currentTime = qpSeek.value / 1000 * qAudio.duration; }
      qSeeking = false;
    });
  })();

  /* ---------- Quran reading (mushaf pages) ---------- */
  (function(){
    var qrScreen = document.getElementById("quran-read");
    if(!qrScreen) return;

    var qrGrid = document.getElementById("qr-grid");
    var qrReader = document.getElementById("qr-reader");
    var qrSname = document.getElementById("qr-sname");
    var qrSearch = document.getElementById("qr-search-input");
    var qrImg = document.getElementById("qr-img");
    var qrStage = document.getElementById("qr-stage");
    var qrPageInd = document.getElementById("qr-page");
    var curPage = 1;
    var QSPAGES = [1,2,50,77,106,128,151,177,187,208,221,235,249,255,262,267,282,293,305,312,322,332,342,350,359,367,377,385,396,404,411,415,418,428,434,440,446,453,458,467,477,483,489,496,499,502,507,511,515,518,520,523,526,528,531,534,537,542,545,549,551,553,554,556,558,560,562,564,566,568,570,572,574,575,577,578,580,582,583,585,586,587,587,589,590,591,591,592,593,594,595,595,596,596,597,597,598,598,599,599,600,600,601,601,601,602,602,602,603,603,603,604,604,604];
    function surahOfPage(p){ for(var i=QSPAGES.length-1;i>=0;i--){ if(p>=QSPAGES[i]) return i+1; } return 1; }

    var html = "";
    for(var i=0;i<SURAHS.length;i++){
      var n = i+1;
      html += '<div class="qcard" data-s="'+n+'" role="button" tabindex="0" aria-label="قراءة سورة '+SURAHS[i]+'">'
            +   '<span class="qnum">'+ar(n)+'</span>'
            +   '<span class="qname">'+SURAHS[i]+'</span>'
            +   '<span class="qmeta">اضغط للقراءة</span>'
            + '</div>';
    }
    qrGrid.innerHTML = html;
    Array.prototype.forEach.call(qrGrid.querySelectorAll(".qcard"), function(c){
      var n = parseInt(c.getAttribute("data-s"),10);
      c.addEventListener("click", function(){ openSurahPage(n); });
      c.addEventListener("keydown", function(e){ if(e.key==="Enter"||e.key===" "){ e.preventDefault(); openSurahPage(n); } });
    });

    function gotoPage(p){
      p = Math.max(1, Math.min(604, p));
      curPage = p;
      qrImg.src = "/quran-pages/page" + pad3(p) + ".png";
      qrPageInd.textContent = "صفحة " + ar(p) + " / " + ar(604);
      qrSname.textContent = "سورة " + SURAHS[surahOfPage(p)-1];
      if(qrStage) qrStage.scrollTop = 0;
    }
    function openSurahPage(n){ qrReader.classList.add("active"); gotoPage(QSPAGES[n-1] || 1); }

    document.getElementById("qr-home").addEventListener("click", function(){ location.href = "/"; });
    document.getElementById("qr-tolist").addEventListener("click", function(){ qrReader.classList.remove("active"); });
    document.getElementById("qr-prev").addEventListener("click", function(){ gotoPage(curPage - 1); });
    document.getElementById("qr-next").addEventListener("click", function(){ gotoPage(curPage + 1); });

    var tsX=0, tsY=0;
    qrStage.addEventListener("touchstart", function(e){ var t=e.changedTouches[0]; tsX=t.clientX; tsY=t.clientY; }, {passive:true});
    qrStage.addEventListener("touchend", function(e){
      var t=e.changedTouches[0]; var dx=t.clientX-tsX, dy=t.clientY-tsY;
      var w = qrStage.clientWidth || window.innerWidth;
      if(Math.abs(dx)<12 && Math.abs(dy)<12){ if(t.clientX < w*0.35){ gotoPage(curPage+1); } else if(t.clientX > w*0.65){ gotoPage(curPage-1); } return; }
      if(Math.abs(dx)>60 && Math.abs(dx)>Math.abs(dy)*1.4){ gotoPage(curPage + (dx>0?1:-1)); }
    }, {passive:true});

    if(qrSearch){
      qrSearch.addEventListener("input", function(){
        var q = qrSearch.value.trim();
        Array.prototype.forEach.call(qrGrid.querySelectorAll(".qcard"), function(c){
          var n = c.getAttribute("data-s");
          var name = SURAHS[parseInt(n,10)-1];
          var show = !q || name.indexOf(q) > -1 || ar(n).indexOf(q) > -1 || n.indexOf(q) > -1;
          c.style.display = show ? "" : "none";
        });
      });
    }
  })();

  /* ---------- Sadaqah creator ---------- */
  (function(){
    var sdScreen = document.getElementById("sadaqah");
    if(!sdScreen) return;

    var sdName = document.getElementById("sd-name");
    var sdLink = document.getElementById("sd-link");
    var sdResult = document.getElementById("sd-result");

    document.getElementById("sd-home").addEventListener("click", function(){ location.href = "/"; });
    document.getElementById("sd-gen").addEventListener("click", function(){
      var name = sdName.value.trim();
      if(!name){ showToast("اكتب اسم الشخص أولاً"); sdName.focus(); return; }
      var link = location.origin + location.pathname + "?sadaqah=" + encodeURIComponent(name);
      sdLink.value = link;
      var txt = "صدقة جارية عن " + name + " — استمع إلى القرآن الكريم كاملاً بصوت ماهر المعيقلي:";
      document.getElementById("sd-wa").href = "https://wa.me/?text=" + encodeURIComponent(txt + "\n" + link);
      document.getElementById("sd-tg").href = "https://t.me/share/url?url=" + encodeURIComponent(link) + "&text=" + encodeURIComponent(txt);
      sdResult.hidden = false;
    });
    document.getElementById("sd-copy").addEventListener("click", function(){
      function done(){ showToast("تم نسخ الرابط ✓"); }
      if(navigator.clipboard && navigator.clipboard.writeText){
        navigator.clipboard.writeText(sdLink.value).then(done).catch(function(){ try{ sdLink.select(); document.execCommand("copy"); done(); }catch(e){} });
      } else { try{ sdLink.select(); document.execCommand("copy"); done(); }catch(e){} }
    });
    document.getElementById("sd-open").addEventListener("click", function(){ if(sdLink.value) window.open(sdLink.value, "_blank"); });
  })();

  /* ---------- Sadaqah player (full Quran, continuous) ---------- */
  (function(){
    var spScreen = document.getElementById("sadaqah-play");
    if(!spScreen) return;

    var sAudio = document.getElementById("s-audio");
    var spName = document.getElementById("sp-name");
    var spStatus = document.getElementById("sp-status");
    var spPlay = document.getElementById("sp-play");
    var sCur = 0;

    function spUpdate(msg){ spStatus.textContent = msg || ("يُتلى الآن: سورة " + SURAHS[sCur-1]); }
    function sPlaySurah(n){
      sCur = n;
      sAudio.src = "/quran/" + pad3(n) + ".mp3";
      sAudio.play().catch(function(){});
      spUpdate();
      if("mediaSession" in navigator){
        try{ navigator.mediaSession.metadata = new MediaMetadata({ title: "سورة " + SURAHS[n-1], artist: "ماهر المعيقلي · صدقة جارية", album: "القرآن الكريم — أذكارك" }); }catch(e){}
      }
    }
    sAudio.addEventListener("ended", function(){ if(sCur < 114){ sPlaySurah(sCur + 1); } else { spUpdate("تمّت التلاوة كاملةً — تقبّل الله"); } });
    sAudio.addEventListener("play", function(){ spPlay.textContent = "⏸"; });
    sAudio.addEventListener("pause", function(){ spPlay.textContent = "▶"; });
    spPlay.addEventListener("click", function(){
      if(!sCur){ sPlaySurah(1); }
      else if(sAudio.paused){ sAudio.play().catch(function(){}); }
      else { sAudio.pause(); }
    });

    try{
      var name = new URLSearchParams(location.search).get("sadaqah");
      if(name){
        spName.textContent = name;
        spScreen.classList.add("active");
        spScreen.setAttribute("aria-hidden","false");
        spUpdate("اضغط للاستماع — القرآن كاملاً بصوت ماهر المعيقلي");
      }
    }catch(e){}
  })();

  /* ---------- Athkar categories (أذكار متنوعة) ---------- */
  (function(){
    var scr = document.getElementById("athkar");
    if(!scr) return;
    var grid = document.getElementById("ath-grid");
    var reader = document.getElementById("ath-reader");
    var body = document.getElementById("ath-body");
    var catName = document.getElementById("ath-cat-name");
    var search = document.getElementById("ath-search");
    var cats = Array.prototype.slice.call(document.querySelectorAll(".athkar-source .athkar-cat"));
    if(!grid || !cats.length) return;

    scr.classList.add("active");
    scr.setAttribute("aria-hidden", "false");

    grid.innerHTML = cats.map(function(c, i){
      var count = c.querySelectorAll(".dhikr").length;
      var title = c.getAttribute("data-title") || "";
      var icon = c.getAttribute("data-icon") || "📿";
      var countTxt = count === 1 ? "ذكر واحد" : count === 2 ? "ذكران" : ar(count) + " أذكار";
      return '<div class="qcard athcard" data-i="'+i+'" role="button" tabindex="0" aria-label="'+title+'">'
        +   '<span class="ath-ic" aria-hidden="true">'+icon+'</span>'
        +   '<span class="qname">'+title+'</span>'
        +   '<span class="qmeta">'+countTxt+'</span>'
        + '</div>';
    }).join("");

    function openCat(i){
      var c = cats[i];
      if(!c) return;
      catName.textContent = (c.getAttribute("data-icon") || "") + " " + (c.getAttribute("data-title") || "");
      body.innerHTML = Array.prototype.map.call(c.querySelectorAll(".dhikr"), function(a){ return a.outerHTML; }).join("");
      reader.classList.add("active");
      body.scrollTop = 0;
    }

    Array.prototype.forEach.call(grid.querySelectorAll(".athcard"), function(card){
      var i = parseInt(card.getAttribute("data-i"), 10);
      card.addEventListener("click", function(){ openCat(i); });
      card.addEventListener("keydown", function(e){ if(e.key==="Enter"||e.key===" "){ e.preventDefault(); openCat(i); } });
    });

    document.getElementById("ath-home").addEventListener("click", function(){ location.href = "/"; });
    document.getElementById("ath-tolist").addEventListener("click", function(){ reader.classList.remove("active"); });

    if(search){
      search.addEventListener("input", function(){
        var q = search.value.trim();
        Array.prototype.forEach.call(grid.querySelectorAll(".athcard"), function(card){
          var i = parseInt(card.getAttribute("data-i"), 10);
          var title = cats[i].getAttribute("data-title") || "";
          card.style.display = (!q || title.indexOf(q) > -1) ? "" : "none";
        });
      });
    }
  })();

  document.body.classList.add("js-ready");

  /* ---------- Service worker (PWA / offline) ---------- */
  if("serviceWorker" in navigator){
    window.addEventListener("load", function(){ navigator.serviceWorker.register("/sw.js").catch(function(){}); });
  }
})();
