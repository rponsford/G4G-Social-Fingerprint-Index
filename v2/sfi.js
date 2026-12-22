/*! Gateway for Good · Social Fingerprint Index · VERSION 2 (preview) · embeddable build
 * Four stages: Causes -> Strengths -> Mission -> Actions, with a milestone (share / invite / continue) after each of the first three,
 * a journey trail that shows where people are, the giving statement written inside the Index, and the full report at the end.
 * Usage: <div id="social-fingerprint" data-index="g4g"></div>
 *        <script src="https://tools.gatewayforgood.com/v2/sfi.js" defer></script>
 * Cards, questions and settings come from ../content.json (the "v2" block holds this version's flow, stages and wording).
 * All words, cards, questions and organization settings live in content.json next to this file.
 */
(function(){
  var me = document.currentScript;
  var BASE = me ? me.src.replace(/[^\/]*(\?.*)?$/,"").replace(/v2\/$/,"") : ""; // content.json and images live one folder up
  if(!document.getElementById("sfi-fonts")){
    var l=document.createElement("link"); l.id="sfi-fonts"; l.rel="stylesheet";
    l.href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500;12..96,700&family=Figtree:wght@400;500;600&display=swap";
    document.head.appendChild(l);
  }
  var CSS = "\n/* Layout: one phone-width column, one task per screen; cards are the hero, controls sit under the thumb. */\n:host{all:initial;display:block;\n  --bg:#f3f5ef; --surface:#ffffff; --fg:#1d2a1f; --muted:#5d6b5f; --line:#d9e0d4;\n  --brand:#2e7d32; --brand-ink:#ffffff; --brand-soft:#e3efe0;\n  --maybe:#b7791f; --maybe-soft:#fbf0dc; --out:#8a8f88; --out-soft:#eceeea;\n  --shadow:0 10px 30px rgba(29,42,31,.14);\n  --display:\"Bricolage Grotesque\",system-ui,sans-serif;\n  --body:\"Figtree\",system-ui,-apple-system,\"Segoe UI\",sans-serif;\n}\n*,*::before,*::after{box-sizing:border-box}\nimg{max-width:100%}\n[hidden]{display:none!important}\n.sfi{background:var(--bg);border-radius:20px;color:var(--fg);font:16px/1.5 var(--body);-webkit-tap-highlight-color:transparent}\n#app{max-width:460px;margin:0 auto;padding-inline:16px;padding-block:18px 28px;display:flex;flex-direction:column;gap:16px}\nh1,h2{font-family:var(--display);font-weight:700;line-height:1.1;text-wrap:balance;margin:0}\nh1{font-size:2rem} h2{font-size:1.5rem}\np{margin:0}\n.eyebrow{font-size:.75rem;letter-spacing:.08em;text-transform:uppercase;color:var(--brand);font-weight:600}\n.muted{color:var(--muted)}\n.note{font-size:.85rem;color:var(--muted);border-left:3px solid var(--line);padding-left:10px}\n.top{display:flex;align-items:center;justify-content:space-between;gap:12px}\n.bar{height:6px;border-radius:3px;background:var(--line);overflow:hidden;flex:1}\n.bar>i{display:block;height:100%;background:var(--brand);transition:width .3s}\n.count{font-variant-numeric:tabular-nums;font-size:.85rem;color:var(--muted);white-space:nowrap}\nbutton{font:inherit;cursor:pointer;border:0;border-radius:14px;padding:14px 18px;font-weight:600}\nbutton:focus-visible,input:focus-visible,.pick:focus-visible{outline:3px solid var(--brand);outline-offset:2px}\n.primary{background:var(--brand);color:var(--brand-ink);width:100%}\n.primary:disabled{opacity:.4;cursor:default}\n.ghost{background:transparent;color:var(--muted);padding:8px 10px}\ninput[type=text]{font:inherit;width:100%;padding:14px;border-radius:12px;border:1.5px solid var(--line);background:var(--surface);color:var(--fg)}\n/* card */\n.stage{position:relative;display:grid;place-items:center;min-height:0}\n.card{width:min(78vw,330px);aspect-ratio:1/1.2;perspective:1200px;touch-action:pan-y;user-select:none;position:relative}\n.inner{position:absolute;inset:0;transition:transform .45s;transform-style:preserve-3d}\n.card.flipped .inner{transform:rotateY(180deg)}\n.face{position:absolute;inset:0;backface-visibility:hidden;-webkit-backface-visibility:hidden;border-radius:20px;overflow:hidden;background:var(--surface);box-shadow:var(--shadow);display:flex;flex-direction:column}\n.face img{width:100%;aspect-ratio:1;object-fit:cover;display:block;pointer-events:none}\n.face .label{flex:1;display:flex;align-items:center;justify-content:center;padding:6px 12px;font-family:var(--display);font-weight:700;font-size:1.1rem;text-align:center;line-height:1.15}\n.back{transform:rotateY(180deg);padding:18px 18px 14px;gap:8px;overflow:auto}\n.back h3{font-family:var(--display);margin:0;font-size:1.15rem}\n.back .tag{font-style:italic;color:var(--muted);font-size:.95rem}\n.back ul{margin:0;padding-left:18px;font-size:.92rem}\n.back .hint{margin-top:auto;font-size:.75rem;color:var(--muted);text-align:center}\n.info{position:absolute;top:10px;right:10px;z-index:2;width:36px;height:36px;padding:0;border-radius:50%;background:rgba(255,255,255,.92);color:#1d2a1f;font:700 1rem/36px var(--display);box-shadow:0 2px 8px rgba(0,0,0,.2)}\n.stamp{position:absolute;top:22px;z-index:3;padding:6px 12px;border:3px solid;border-radius:10px;font:700 1.1rem var(--display);letter-spacing:.05em;opacity:0;pointer-events:none;background:var(--surface)}\n.stamp.keep{left:18px;color:var(--brand);transform:rotate(-12deg)}\n.stamp.out{right:18px;color:var(--out);transform:rotate(12deg)}\n.actions{display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px}\n.actions button{padding:14px 4px;font-size:.9rem;white-space:nowrap}\n.b-out{background:var(--out-soft);color:var(--fg)}\n.b-maybe{background:var(--maybe-soft);color:var(--fg)}\n.b-keep{background:var(--brand);color:var(--brand-ink)}\n.actions.two{grid-template-columns:1fr 1fr}\n.piles{display:flex;justify-content:center;gap:16px;font-size:.85rem;color:var(--muted);font-variant-numeric:tabular-nums}\n.piles b{color:var(--fg)}\n/* grids */\n.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}\n.pick{position:relative;border-radius:14px;overflow:hidden;background:var(--surface);box-shadow:0 2px 10px rgba(0,0,0,.08);border:3px solid transparent;padding:0;text-align:left;color:var(--fg);font-weight:500}\n.pick img{width:100%;aspect-ratio:1;object-fit:cover;display:block}\n.pick span{display:block;padding:6px 7px 8px;font-size:.75rem;line-height:1.2}\n.pick.on{border-color:var(--brand)}\n.pick.on::after{content:\"\u2713\";position:absolute;top:6px;right:6px;width:24px;height:24px;border-radius:50%;background:var(--brand);color:var(--brand-ink);display:grid;place-items:center;font-size:.85rem;font-weight:700}\n.sub{font-weight:600;font-size:.9rem;margin-top:4px}\n.sticky{position:sticky;bottom:0;padding-block:12px calc(12px + env(safe-area-inset-bottom,0px));background:linear-gradient(transparent,var(--bg) 30%)}\n.shake{animation:shake .35s}\n@keyframes shake{25%{transform:translateX(-6px)}75%{transform:translateX(6px)}}\n/* ring */\n.ring{position:relative;width:min(100%,380px);aspect-ratio:1/1.08;margin:0 auto}\n.ring .center{position:absolute;inset:31%;border-radius:50%;background:var(--brand-soft);display:grid;place-items:center;text-align:center;font-family:var(--display);font-weight:700;font-size:1.05rem;line-height:1.15;padding:8px}\n.ring .center small{display:block;font-family:var(--body);font-weight:500;font-size:.75rem;color:var(--muted)}\n.ring .pick{position:absolute;width:23%;transform:translate(-50%,-50%);transition:transform .25s,border-color .25s}\n.ring .pick.on{transform:translate(-50%,-50%) scale(1.07)}\n.ring .pick span{font-size:.64rem;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;height:2.9em;padding:4px 5px}\n.ring .pick.on::after{width:20px;height:20px;font-size:.75rem;top:4px;right:4px}\n/* rank */\n.rank{display:flex;flex-direction:column;gap:10px}\n.row{display:grid;grid-template-columns:34px 64px 1fr auto;align-items:center;gap:10px;background:var(--surface);border-radius:14px;padding:8px 10px;box-shadow:0 2px 10px rgba(0,0,0,.06)}\n.row .n{font:700 1.5rem var(--display);color:var(--brand);text-align:center}\n.row img{width:64px;height:64px;border-radius:10px;object-fit:cover}\n.row .nm{font-weight:600;line-height:1.2;min-width:0}\n.row .mv{display:flex;flex-direction:column;gap:4px}\n.row .mv button{padding:4px 10px;border-radius:8px;background:var(--brand-soft);color:var(--fg)}\n.row .mv button:disabled{opacity:.3}\n/* results */\n.print{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}\n.print figure{margin:0;display:flex;flex-direction:column;gap:4px}\n.print img{width:100%;aspect-ratio:1;object-fit:cover;border-radius:12px}\n.print figcaption{font-size:.78rem;line-height:1.2}\n.print b{font-family:var(--display);color:var(--brand)}\n.panel{background:var(--surface);border-radius:18px;padding:16px;display:flex;flex-direction:column;gap:12px;box-shadow:0 2px 12px rgba(0,0,0,.06)}\n.panel ul{margin:0;padding-left:18px}\n.toast{position:fixed;left:50%;bottom:calc(24px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);background:var(--fg);color:var(--bg);padding:10px 16px;border-radius:12px;font-size:.9rem;opacity:0;transition:opacity .2s;pointer-events:none}\n.toast.show{opacity:1}\n.hint-swipe{text-align:center;font-size:.85rem;color:var(--muted);margin-top:-4px}\n.card.nudge{animation:nudge 1.4s .5s ease-in-out}\n@keyframes nudge{20%{transform:translateX(22px) rotate(2deg)}45%{transform:translateX(-22px) rotate(-2deg)}65%{transform:none}}\n.steps{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(4,1fr);gap:6px;counter-reset:s}\n.steps li{counter-increment:s;font-size:.72rem;line-height:1.2;color:var(--muted);border-top:4px solid var(--line);padding-top:6px}\n.steps li::before{content:counter(s) \". \";font-weight:700}\n.steps li.done{border-color:var(--brand)}\n.steps li.now{border-color:var(--brand);color:var(--fg);font-weight:600}\n.strip{display:flex;flex-wrap:wrap;gap:6px}\n.strip img{width:calc((100% - 30px)/6);aspect-ratio:1;object-fit:cover;border-radius:8px}\n.opts{display:flex;flex-direction:column;gap:8px}\n.opt{display:flex;align-items:center;gap:12px;text-align:left;background:var(--surface);border:2px solid var(--line);color:var(--fg);font-weight:500;padding:12px 14px;line-height:1.3}\n.opt.on{border-color:var(--brand);background:var(--brand-soft)}\n.opt .num,.opt .box{flex:none;width:30px;height:30px;border-radius:50%;display:grid;place-items:center;font:700 .95rem var(--display);background:var(--brand-soft);color:var(--brand)}\n.opt .box{border-radius:8px;border:2px solid var(--line);background:var(--surface)}\n.opt.on .num,.opt.on .box{background:var(--brand);color:var(--brand-ink);border-color:var(--brand)}\n.ctx{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}\n.ctx figure{margin:0}.ctx img{width:100%;aspect-ratio:1;object-fit:cover;border-radius:10px}\n.ctx figcaption{font-size:.72rem;line-height:1.2;margin-top:3px;color:var(--muted)}\ntextarea{font:inherit;width:100%;padding:12px;border-radius:12px;border:1.5px solid var(--line);background:var(--surface);color:var(--fg);resize:vertical}\n.check{display:flex;gap:10px;align-items:flex-start;font-size:.92rem}\n.check input{width:22px;height:22px;accent-color:var(--brand);flex:none;margin-top:1px}\n.rec summary{cursor:pointer;font-weight:600;font-size:.9rem}\n.tbl{overflow-x:auto}.rec table{border-collapse:collapse;font-size:.8rem;width:100%}\n.rec th,.rec td{border-top:1px solid var(--line);padding:6px 4px;text-align:left;vertical-align:top}\n.rec th{font-weight:500;color:var(--muted);width:45%}\n.top .bar{max-width:none}\n#app>.prog{flex:0 0 6px}\n@media (prefers-reduced-motion:reduce){*{transition:none!important;animation:none!important}}\n.video{position:relative;width:100%;aspect-ratio:16/9;border-radius:14px;overflow:hidden;background:#000}\n.video iframe{position:absolute;inset:0;width:100%;height:100%;border:0}\n.loading{padding:40px 16px;text-align:center;color:var(--muted)}\nh1,h2,h3,p,ul,li,label,input,button,textarea{letter-spacing:normal;text-transform:none}\n\nselect{font:inherit;width:100%;padding:14px;border-radius:12px;border:1.5px solid var(--line);background:var(--surface);color:var(--fg)}\nselect:focus-visible{outline:3px solid var(--brand);outline-offset:2px}\n.check a{color:var(--brand);font-weight:600}\n/* bottom navigation */\n.nav{display:flex;gap:10px;align-items:stretch}\n.nav .primary{flex:1;width:auto}\n.navback{background:transparent;color:var(--muted);border:1.5px solid var(--line);padding:12px 16px;white-space:nowrap;font-weight:600}\nsup.r{font-size:.45em;vertical-align:super;line-height:0;margin-left:1px}\n/* tap to view a card */\n[data-view]{cursor:zoom-in}\n.viewer{font:16px/1.5 var(--body);color:var(--fg);position:fixed;inset:0;z-index:50;background:rgba(20,28,22,.72);display:grid;place-items:center;padding:16px}\n.viewer .card{width:min(86vw,360px)}\n.viewer .x{position:absolute;top:14px;right:14px;width:44px;height:44px;border-radius:50%;padding:0;background:#fff;color:#1d2a1f;font:700 1.2rem/44px var(--display)}\n.viewer .vhint{position:absolute;bottom:calc(18px + env(safe-area-inset-bottom,0px));left:0;right:0;text-align:center;color:#fff;font-size:.85rem}\n.tapnote{font-size:.78rem;color:var(--muted)}\n\n/* Next-step ranking rows (text only) and the share box */\n.row.text{grid-template-columns:34px 1fr auto;padding:12px 10px}\n.secondary{background:var(--brand-soft);color:var(--fg);width:100%}\n.sharebox{margin-top:16px}\n.share-alt{display:flex;flex-wrap:wrap;gap:8px}\n.share-alt[hidden],.share-note[hidden]{display:none}\n.share-alt a,.share-alt button{font:600 .9rem var(--body);color:var(--fg);background:var(--surface);border:1.5px solid var(--line);border-radius:999px;padding:8px 14px;text-decoration:none}\n\n/* Share my Social Fingerprint image */\n.fpshare .fpimg{width:100%;border-radius:14px;box-shadow:0 2px 10px rgba(0,0,0,.08);display:block}\n.fpshare .fpimg[hidden],.fpshare[hidden]{display:none}\n\n/* On-screen report (same HTML as the email) */\n.report{margin:0 -6px 8px}\n.report table{border-collapse:separate}\n.reportnote{text-align:center;margin:0 0 12px}\n";
  CSS += '\n/* ===== Version 2 ===== */\n/* Journey trail */\n.trail{display:block;width:100%;max-width:520px;margin:0 auto;overflow:visible}\n.trail .road{fill:none;stroke:#e4e9df;stroke-width:12;stroke-linecap:round}\n.trail .lane{fill:none;stroke:#fff;stroke-width:2;stroke-dasharray:3 7;stroke-linecap:round}\n.trail .done-road{fill:none;stroke:var(--brand);stroke-width:12;stroke-linecap:round}\n.trail .stop circle{fill:#fff;stroke:#c9d2c4;stroke-width:2.5}\n.trail .stop path{fill:#a3ad9f}\n.trail .stop text{font:600 10px var(--body);fill:var(--muted);text-anchor:middle}\n.trail .stop.now circle{stroke:var(--brand);stroke-width:3}\n.trail .stop.now path{fill:var(--brand)}\n.trail .stop.now text{fill:var(--fg);font-weight:700}\n.trail .stop.done circle{fill:var(--brand);stroke:var(--brand)}\n.trail .stop.done path{fill:#fff}\n.trail .stop.done text{fill:var(--brand);font-weight:700}\n.trail .stop .halo{fill:none;stroke:var(--brand);stroke-width:2;opacity:0}\n.trail .stop.now .halo{animation:halo 1.8s ease-out infinite}\n@keyframes halo{0%{r:13;opacity:.55}100%{r:22;opacity:0}}\n.trail .stop.pop>g{animation:pop .55s 1.05s cubic-bezier(.3,1.6,.5,1) both}\n@keyframes pop{0%{transform:scale(1)}50%{transform:scale(1.35)}100%{transform:scale(1)}}\n.trail .stop>g{transform-box:fill-box;transform-origin:center}\n.trail .pawn{fill:#fff;stroke:var(--brand);stroke-width:3.5}\n.trail .flag path{fill:#c9d2c4}.trail .flag.done path{fill:var(--brand)}\n.trail .flag text{font:600 10px var(--body);fill:var(--muted);text-anchor:middle}.trail .flag.done text{fill:var(--brand);font-weight:700}\n.trail .start text{font:600 9px var(--body);fill:var(--muted);text-anchor:middle}.trail .start circle{fill:#c9d2c4}\n.trailwrap{position:relative}\n.stagetag{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:.78rem;color:var(--muted)}\n.stagetag b{color:var(--brand)}\n/* Milestone */\n.ms-head{display:flex;flex-direction:column;align-items:center;text-align:center;gap:10px}\n.badge{width:92px;height:92px;border-radius:50%;display:grid;place-items:center;background:radial-gradient(circle at 35% 30%,#4caf50,#1b5e20);box-shadow:0 8px 22px rgba(27,94,32,.35),inset 0 0 0 5px rgba(255,255,255,.22);animation:badge .7s 1.2s cubic-bezier(.3,1.6,.5,1) both}\n.badge svg{width:44px;height:44px}.badge path{fill:#fff}\n@keyframes badge{0%{transform:scale(0) rotate(-30deg);opacity:0}100%{transform:none;opacity:1}}\n.ms-head .eyebrow{margin-top:2px}\n.confetti{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:5}\n.confetti i{position:absolute;top:-12px;width:8px;height:14px;border-radius:2px;opacity:0;animation:fall 2.4s 1.1s ease-in forwards}\n@keyframes fall{0%{opacity:1;transform:translateY(0) rotate(0)}100%{opacity:0;transform:translateY(520px) rotate(540deg)}}\n.choices{display:flex;flex-direction:column;gap:12px}\n.choice{display:flex;flex-direction:column;gap:10px}\n.choice h3{font-family:var(--display);font-size:1.1rem;margin:0}\n.later{font-size:.85rem;color:var(--muted);text-align:center}\n.stmtcard{background:linear-gradient(135deg,#1b5e20,#2e7d32);color:#fff;border-radius:18px;padding:20px 20px 18px;box-shadow:var(--shadow)}\n.stmtcard .eyebrow{color:#d7ecd5}\n.stmtcard p{font-family:var(--display);font-size:1.15rem;line-height:1.4;margin-top:6px}\n.stmtcard small{display:block;margin-top:8px;opacity:.9}\n/* Mission */\n.prompt{background:var(--surface);border-radius:16px;padding:14px;display:flex;flex-direction:column;gap:8px;box-shadow:0 2px 10px rgba(0,0,0,.05)}\n.prompt h3{font-family:var(--display);font-size:1.1rem;margin:0}\n.prompt h3 small{font-family:var(--body);font-weight:500;font-size:.8rem;color:var(--muted);margin-left:6px}\n.prompt ul{margin:0;padding-left:18px;font-size:.88rem;color:var(--muted)}\n.prompt textarea{min-height:84px}\n.quote{font-family:var(--display);font-size:1.05rem;line-height:1.35;color:var(--fg);border-left:4px solid var(--brand);padding:4px 0 4px 12px}\n.quote small{display:block;font-family:var(--body);font-size:.8rem;color:var(--muted);margin-top:4px}\n.ainote{font-size:.8rem;color:var(--muted);background:var(--surface);border-radius:12px;padding:10px 12px;border:1px dashed var(--line)}\n.ver{display:flex;flex-direction:column;gap:6px;text-align:left;background:var(--surface);border:2px solid var(--line);color:var(--fg);font-weight:500;padding:14px;border-radius:14px;line-height:1.4}\n.ver.on{border-color:var(--brand);background:var(--brand-soft)}\n.ver .sty{font-size:.72rem;letter-spacing:.08em;text-transform:uppercase;color:var(--brand);font-weight:700}\n.ver .cmb{font-family:var(--display);font-size:1.02rem}\n.ver details{font-size:.82rem;color:var(--muted)}\n.dots{display:inline-flex;gap:5px;vertical-align:middle}.dots i{width:8px;height:8px;border-radius:50%;background:var(--brand);animation:dot 1s infinite alternate}\n.dots i:nth-child(2){animation-delay:.2s}.dots i:nth-child(3){animation-delay:.4s}\n@keyframes dot{to{opacity:.25;transform:translateY(-3px)}}\n.err{color:#b3261e;font-size:.9rem}\n.field{display:flex;flex-direction:column;gap:6px;font-weight:600;font-size:.92rem}\n.field textarea{font-weight:400}\n.minirow{display:grid;grid-template-columns:1fr 1fr;gap:10px}\n.minirow .ctx{gap:6px}.minirow .ctx figure img{width:100%;max-width:58px;height:auto}\n.minirow .ctx figcaption{font-size:.68rem;line-height:1.2}\n.minirow .sub{font-size:.78rem;margin:0 0 4px}\n.savebar{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:.8rem;color:var(--muted);margin-top:-6px}\n.savebar span{display:inline-flex;align-items:center;gap:5px}\n.savebar svg{width:14px;height:14px;flex:none}\n.linkbtn{background:none;padding:6px 2px;border-radius:6px;color:var(--brand);font-weight:700;font-size:.82rem;text-decoration:underline;text-underline-offset:3px}\n.pausecard{text-align:center;align-items:center}\n.toast{font:500 .9rem/1.4 var(--body);max-width:calc(100% - 32px);text-align:center}\n.tapnote a{color:var(--brand);font-weight:600}\n.pausecard svg{width:56px;height:56px}\n/* Invite screen */\n.invite-art{display:flex;justify-content:center}.invite-art svg{width:min(240px,70%);height:auto}\n/* Results */\n.raside{display:flex;flex-direction:column;gap:14px}\n.raside .panel{gap:10px}\n/* Wider screens: use the room instead of one phone-width column */\n@media (min-width:760px){\n  #app{max-width:560px}\n  #app.wide{max-width:1120px}\n  .grid{grid-template-columns:repeat(4,1fr)}\n  .ms-grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:28px;align-items:start}\n  .ms-grid .choices{position:sticky;top:16px}\n}\n@media (min-width:980px){\n  .rwrap{display:grid;grid-template-columns:minmax(0,1fr) 340px;gap:28px;align-items:start}\n  .raside{position:sticky;top:16px}\n  .report>table[role=presentation]{max-width:760px!important}\n}\n';
  var ytQueue=[];
  function whenYT(fn){
    if(window.YT&&window.YT.Player){fn();return}
    ytQueue.push(fn);
    if(!document.getElementById("sfi-yt-api")){
      var prev=window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady=function(){ if(prev) try{prev()}catch(e){} ytQueue.splice(0).forEach(function(f){f()}) };
      var t=document.createElement("script"); t.id="sfi-yt-api"; t.src="https://www.youtube.com/iframe_api"; document.head.appendChild(t);
    }
  }
  function boot(){
    var hosts=document.querySelectorAll("#social-fingerprint,[data-social-fingerprint]");
    if(!hosts.length) return;
    fetch(BASE+"content.json",{cache:"no-cache"}).then(function(r){return r.json()}).then(function(CONTENT){
      hosts.forEach(function(h){ if(!h.shadowRoot) mount(h,CONTENT) });
    }).catch(function(e){ hosts.forEach(function(h){h.textContent="The Social Fingerprint Index could not load. Please refresh the page."}); console.error(e) });
  }
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",boot); else boot();

  function mount(host, CONTENT){
    const root = host.attachShadow({mode:"open"});
    root.innerHTML = "<style>"+CSS+"</style><div class=\"sfi\"><div id=\"app\"></div></div><div class=\"toast\" id=\"toast\"></div><div class=\"viewer\" id=\"viewer\" hidden></div>";
    const params = new URLSearchParams(location.search);
    const idxId = (params.get("index") && CONTENT.indexes[params.get("index")]) ? params.get("index") : (host.dataset.index && CONTENT.indexes[host.dataset.index] ? host.dataset.index : Object.keys(CONTENT.indexes)[0]);
    const IDX = CONTENT.indexes[idxId];
    let GROUP = params.get("group") || host.dataset.group || ""; // let: a "finish later" link restores it
    const DEBUG = host.dataset.debug === "true" || params.get("sfi_debug") === "1";
    const DATA = {};
    for (const k of ["cause","strength"]) DATA[k] = CONTENT.cards[k].map(c=>Object.assign({}, c, {img: BASE+"images/"+k+"/"+c.id+".jpg"}));
    const TEXT = JSON.parse(JSON.stringify(CONTENT.sections));
    const Q = JSON.parse(JSON.stringify(CONTENT.questions));
    for (const id in Q) if (Q[id].opts === "FROM_INDEX") Q[id].opts = IDX.next_steps;
    const V2 = CONTENT.v2 || {};
    const FLOW = V2.flow;
    const STAGES = V2.stages; // [{id, n, name, title, done, next}]
    for (const k in (V2.sections||{})) TEXT[k]=Object.assign({}, TEXT[k], V2.sections[k]);
    const VIDEOS = Object.assign({}, CONTENT.videos||{}, V2.videos||{});
    let RID = (crypto.randomUUID ? crypto.randomUUID() : String(Date.now())+Math.random().toString(16).slice(2));
    function video(key){ let v=VIDEOS[key]; if(!v) return ""; if(typeof v==="string") v={id:v}; if(!v.id) return "";
      let q="rel=0&playsinline=1&modestbranding=1"; if(v.start) q+="&start="+parseInt(v.start,10); if(v.end) q+="&end="+parseInt(v.end,10);
      const skip=Array.isArray(v.skip)&&v.skip.length; if(skip) q+="&enablejsapi=1&origin="+encodeURIComponent(location.origin);
      return `<div class="video"><iframe ${skip?`data-skip='${JSON.stringify(v.skip)}'`:""} src="https://www.youtube-nocookie.com/embed/${v.id}?${q}" title="${esc(v.title||"Video")}" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowfullscreen loading="lazy"></iframe></div>` }
    function payload(){
      const ids = k => (S.results[k]||[]).map(x=>x.id);
      return { response_id: RID, submitted_at: new Date().toISOString(), index: idxId, group: GROUP, age_range: S.age||"",
        kajabi_tag: IDX.kajabi_tag, page: location.href.split("#")[0],
        first_name: S.name, email: (S.contact||{}).email||"", zip: (S.contact||{}).zip||"", subscribe: !!(S.contact||{}).sub,
        elapsed_s: S.started_at ? Math.round((Date.now()-S.started_at)/1000) : null, hp: S.hp||"",
        top_causes: ids("cause"), top_strengths: ids("strength"), answers: Object.assign({}, S.ans, {_v: CONTENT.content_version||1, _sfi_v: 2, _consent_at: S.consent_at||"", _policy: S.consent_at?(CONTENT.policy_version||""):""}),
        sfi_v: 2, stage_log: S.log||{}, mission: S.mission||null };
    }
    // Shared workbook used by the other Gateway for Good tools (My Mission and the Charity Analyzer read the same key).
    function remember(p){
      try{
        const KEY="gfg_workbook_v1"; let wb={};
        try{ wb=JSON.parse(localStorage.getItem(KEY))||{} }catch(e){ wb={} }
        wb.version=wb.version||1;
        const a=p.answers||{};
        wb.fingerprint={ causes:p.top_causes, strengths:p.top_strengths, source:"social-fingerprint", response_id:p.response_id, saved_at:p.submitted_at,
          answers:{ open_to:a.open_to||[], past12:a.past12||[], next_steps:a.next_steps||[] } };
        wb.person=wb.person||{};
        if(p.mission&&p.mission.combined){ wb.statements=Object.assign({}, wb.statements||{}, {purpose:p.mission.purpose, vision:p.mission.vision, mission:p.mission.mission, combined:p.mission.combined, updatedAt:p.submitted_at, source:"social-fingerprint"}) }
        if(S.age!=="under13" && p.first_name && !wb.person.first) wb.person.first=p.first_name;
        if(p.email && !wb.person.email) wb.person.email=p.email;
        if(p.zip && !wb.person.zip) wb.person.zip=p.zip;
        if(S.age) wb.person.age=S.age;
        localStorage.setItem(KEY, JSON.stringify(wb));
      }catch(e){ /* storage blocked (private mode, etc.): results still show */ }
    }
    // Saves progress at milestones (step = "causes", "strengths", "questions") and the
    // finished response (completed = true). Under 13: nothing leaves the browser.
    function submit(step, completed){
      const p = Object.assign(payload(), {step: step, completed: !!completed});
      if(completed||step==="mission") remember(p);
      if(S.age==="under13") return;
      if(!CONTENT.endpoint){ console.info("[Social Fingerprint] test mode, not sent:", p); return; }
      tsLoad();
      humanToken().then(function(tok){
        if(tok){ p.cf_turnstile=tok; S.verified=RID }
        try{ fetch(CONTENT.endpoint,{method:"POST",mode:"no-cors",keepalive:true,headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify(p)}); }catch(e){ console.error(e) }
      });
    }
    // Human check (Cloudflare Turnstile). Off until content.json has turnstile_sitekey.
    // Runs once per response, just before the first save; usually invisible. If Cloudflare
    // needs a click, the check floats at the bottom of the screen. It lives outside the
    // shadow DOM because Turnstile renders its own iframe into the page.
    const TS_KEY = CONTENT.turnstile_sitekey || "";
    let tsBox=null, tsId=null, tsUsed=false; const tsWait=[];
    function tsDone(t){ tsWait.splice(0).forEach(function(f){ f(t) }) }
    function tsRun(){ try{ if(tsUsed) window.turnstile.reset(tsId); tsUsed=true; window.turnstile.execute(tsId) }catch(e){ tsDone("") } }
    function tsLoad(){
      if(!TS_KEY || tsBox) return;
      tsBox=document.createElement("div"); tsBox.className="sfi-human-check";
      tsBox.style.cssText="position:fixed;left:50%;bottom:16px;transform:translateX(-50%);z-index:2147483000";
      document.body.appendChild(tsBox);
      const render=function(){ try{
        tsId=window.turnstile.render(tsBox,{sitekey:TS_KEY, execution:"execute", appearance:"interaction-only", action:"sfi",
          callback:function(t){ tsDone(t) }, "error-callback":function(){ tsDone(""); return true }, "timeout-callback":function(){ tsDone("") }});
        if(tsWait.length) tsRun();
      }catch(e){ tsDone("") } };
      if(window.turnstile) return render();
      (window.__sfiTs=window.__sfiTs||[]).push(render);
      if(!document.getElementById("sfi-ts-api")){
        window.__sfiTsReady=function(){ (window.__sfiTs||[]).splice(0).forEach(function(f){ f() }) };
        const t=document.createElement("script"); t.id="sfi-ts-api"; t.async=true;
        t.src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=__sfiTsReady"; document.head.appendChild(t);
      }
    }
    function humanToken(){
      return new Promise(function(res){
        if(!TS_KEY || S.verified===RID) return res("");
        let done=false; const fin=function(t){ if(!done){ done=true; res(t||"") } };
        setTimeout(function(){ fin("") }, 15000);
        tsWait.push(fin);
        if(tsId!=null && tsWait.length===1) tsRun();
      });
    }
const byId = {}; for (const k of ["cause","strength"]) DATA[k].forEach(c=>byId[k+":"+c.id]=c);
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
let S={name:"",sec:"cause",phase:"welcome",results:{},log:{}};
function fresh(sec){const free=DATA[sec].filter(c=>!c.pin_last).map(c=>c.id), last=DATA[sec].filter(c=>c.pin_last).map(c=>c.id);return {sec,deck:shuffle(free).concat(last),idx:0,keep:[],maybe:[],out:[],hist:[],sel:[],ring:[],ranked:[]}}
let T=fresh("cause");
const $=s=>root.querySelector(s), app=$("#app");
const get=id=>byId[T.sec+":"+id];
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
function toast(m){const t=$("#toast");t.textContent=m;t.classList.add("show");clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove("show"),1800)}
// History for the Back button: a snapshot of the state before each screen change.
let H=[];
const snap=()=>JSON.stringify({S,T});
function toTop(){const r=host.getBoundingClientRect();if(r.top<0||r.top>innerHeight*0.6)host.scrollIntoView({behavior:"smooth",block:"start"})}
function go(p,s){H.push(s||snap());S.phase=p;render();toTop()}
function back(){ if(!H.length) return; const keepAns=S.ans, keepContact=S.contact; const o=JSON.parse(H.pop()); S=o.S; T=o.T;
  S.ans=Object.assign({},S.ans,keepAns); if(keepContact) S.contact=keepContact; render(); toTop() }
// Bottom bar: Back (when there is somewhere to go) plus the screen's main button.
function nav(primary,sticky){ const b=H.length?`<button class="navback" id="back">← Back</button>`:""; if(!b&&!primary) return ""; return `<div class="nav ${sticky?"sticky":""}">${b}${primary||""}</div>` }

function cardHTML(c){
  const back=c.items.length?`<ul>${c.items.map(i=>`<li>${esc(i)}</li>`).join("")}</ul>`:"";
  const lbl=T.sec==="strength"&&c.items.length?`<div class="sub">How this strength can help</div>`:"";
  return `<div class="card" id="card">
    <button class="info" id="flip" aria-label="Show details">i</button>
    <div class="stamp keep" id="sk">KEEP</div><div class="stamp out" id="so">NOT FOR ME</div>
    <div class="inner">
      <div class="face front"><img src="${c.img}" alt=""><div class="label">${esc(c.name)}</div></div>
      <div class="face back"><h3>${esc(c.name)}</h3><p class="tag">${esc(c.tag)}</p>${lbl}${back}<p class="hint">Tap to turn back</p></div>
    </div></div>`;
}

const R={
welcome(){
  app.innerHTML=`<div class="eyebrow">${esc(IDX.eyebrow)}</div>
  <h1>Discover your Social Fingerprint<sup class="r">®</sup></h1>${S.notice?`<p class="note">${esc(S.notice)}</p>`:""}${video("welcome")}
  ${trailHTML({pos:0,done:0,big:true})}
  <p class="muted">${esc(V2.welcome_text||"Four stages: your causes, your strengths, your mission, and your actions. After each one you can share what you found. Your full Social Fingerprint Report comes at the end. About 15 minutes.")}</p>
  <label for="nm" class="sub">What's your first name?</label>
  <input type="text" id="nm" autocomplete="given-name" placeholder="First name" value="${esc(S.name)}">
  <label for="ag" class="sub">Your age</label>
  <select id="ag"><option value="">Choose your age range</option>${(CONTENT.ages||[]).map(([v,t])=>`<option value="${v}" ${S.age===v?"selected":""}>${esc(t)}</option>`).join("")}</select>
  <p class="note" id="kid" ${S.age==="under13"?"":"hidden"}>Welcome! You can do the whole thing and see your results. Because you're under 13, we won't save your answers or ask for your email.</p>
  <label class="check" id="okwrap" ${S.age==="under13"?"hidden":""}><input type="checkbox" id="ok" ${S.consent_at?"checked":""}><span>I agree to the <a href="${esc(CONTENT.terms_url||"#")}" target="_blank" rel="noopener">Terms of Use</a> and have read the <a href="${esc(CONTENT.privacy_url||"#")}" target="_blank" rel="noopener">Privacy Policy</a>.</span></label>
  <button class="primary" id="go">Let's begin</button>
  `;
  const ready=()=>{ const a=$("#ag").value, kid=a==="under13"; $("#kid").hidden=!kid; $("#okwrap").hidden=kid; $("#go").disabled=!(a&&(kid||$("#ok").checked)) };
  $("#ag").onchange=ready; $("#ok").onchange=ready; ready();
  $("#nm").addEventListener("keydown",e=>{if(e.key==="Enter"&&!$("#go").disabled)$("#go").click()});
  $("#go").onclick=()=>{S.name=$("#nm").value.trim();S.age=$("#ag").value;S.consent_at=S.age==="under13"?"":new Date().toISOString();S.started_at=Date.now();S.step=0;S.ans={};S.contact=null;S.log={};S.mission=null;S.mnotes={};H=[];if(S.age!=="under13"&&CONTENT.endpoint)tsLoad();enter()};
},
intro(){
  const x=TEXT[T.sec];
  app.innerHTML=`${trailHTML()}<div class="eyebrow">${x.eyebrow}</div><h1>${esc(S.name?x.title_named.replace("{name}",S.name):x.title)}</h1><p>${x.intro}</p>
  <div class="panel"><div class="sub">How it works</div><ul>
  <li>Swipe right or tap <b>Keep</b>. Swipe left or tap <b>Not for me</b>.</li>
  <li>Tap a card or the <b>i</b> to see what it includes.</li>
  <li>Then you'll pick your top 3 and rank them. (Keep more than 6? You'll narrow to 6 first.)</li></ul></div>
  ${video(x.video_intro||"")}
  ${nav(`<button class="primary" id="go">Start sorting</button>`)}`;
  $("#go").onclick=()=>go("sort");
},
sort(){ sortScreen(false) },
maybe(){ sortScreen(true) },
six(){
  const pool = T.keep.length>6 ? T.keep : T.keep.concat(T.maybe, T.out.filter(id=>!T.maybe.includes(id)));
  if(!T.sel.length && T.keep.length<=6) T.sel=[...T.keep];
  const over=T.keep.length>6, need=over?6:3, min=over?6:1;
  const head = over ? `You kept ${T.keep.length}. Choose the 6 that matter most.` :
    `You didn't keep any yet. Pick up to 3 that feel closest to you.`;
  const grid=(ids)=>`<div class="grid">${ids.map(id=>{const c=get(id);return `<button class="pick ${T.sel.includes(id)?"on":""}" data-id="${id}" aria-pressed="${T.sel.includes(id)}"><img src="${c.img}" alt=""><span>${esc(c.name)}</span></button>`}).join("")}</div>`;
  let body = over ? grid(T.keep) : grid(pool);
  app.innerHTML=`<div class="eyebrow">${TEXT[T.sec].eyebrow}</div><h2>${over?"Narrow to 6":"Choose a few"}</h2><p class="muted">${head}</p>${body}
  ${nav(`<button class="primary" id="go" ${T.sel.length>=min&&T.sel.length<=need?"":"disabled"}>${T.sel.length} of ${need} chosen · Continue</button>`,true)}`;
  app.querySelectorAll(".pick").forEach(b=>b.onclick=()=>{
    const id=b.dataset.id,i=T.sel.indexOf(id);
    if(i>=0)T.sel.splice(i,1); else if(T.sel.length<need)T.sel.push(id); else{b.classList.add("shake");setTimeout(()=>b.classList.remove("shake"),400);toast(`You already have ${need}. Tap one to swap it out.`);return}
    const y=scrollY;render();scrollTo(0,y);
  });
  $("#go").onclick=()=>afterKeep([...T.sel]);
},
ring(){
  app.innerHTML=`<div class="eyebrow">${TEXT[T.sec].eyebrow}</div><h2>Now choose your top 3</h2>
  <p class="muted">Tap three to pull them into your circle. Tap again to let one go.</p>
  <div class="ring" id="ring"><div class="center" id="ctr"></div>${T.six.map(id=>{const c=get(id);return `<button class="pick" data-id="${id}"><img src="${c.img}" alt=""><span>${esc(c.name)}</span></button>`}).join("")}</div>
  ${nav(`<button class="primary" id="go" disabled>Continue</button>`,true)}`;
  const place=()=>{
    const ring=$("#ring");
    ring.querySelectorAll(".pick").forEach((b,i)=>{
      const on=T.ring.includes(b.dataset.id), a=(i*360/T.six.length-90)*Math.PI/180, r=36;
      b.style.left=`${50+r*Math.cos(a)}%`; b.style.top=`${50+r*Math.sin(a)}%`;
      b.classList.toggle("on",on); b.setAttribute("aria-pressed",on);
    });
    const n=T.ring.length;
    $("#ctr").innerHTML= n===3?`Your top 3<small>Next, put them in order</small>`:`${n} of 3<small>chosen</small>`;
    $("#go").disabled=n!==3;
  };
  $("#ring").querySelectorAll(".pick").forEach(b=>b.onclick=()=>{
    const id=b.dataset.id,i=T.ring.indexOf(id);
    if(i>=0)T.ring.splice(i,1); else if(T.ring.length<3)T.ring.push(id); else{toast("You have 3. Tap one in the circle to swap.");return}
    place();
  });
  place();
  $("#go").onclick=()=>{T.ranked=[...T.ring];go("rank")};
},
rank(){
  const one=T.ranked.length===1;
  app.innerHTML=`<div class="eyebrow">${TEXT[T.sec].eyebrow}</div><h2>${one?`Your top ${esc(TEXT[T.sec].noun)}`:"Put them in order"}</h2>
  <p class="muted">${one?`This is the ${esc(TEXT[T.sec].noun)} that stood out to you. You can go back and add more if you like.`:`Which ${TEXT[T.sec].noun} matters most to you? Use the arrows to move it to the top.`}</p>
  <div class="rank">${T.ranked.map((id,i)=>{const c=get(id);return `<div class="row"><div class="n">${i+1}</div><img data-view="${T.sec}:${id}" src="${c.img}" alt=""><div class="nm">${esc(c.name)}</div>
  <div class="mv"><button data-i="${i}" data-d="-1" aria-label="Move up" ${i===0?"disabled":""}>▲</button><button data-i="${i}" data-d="1" aria-label="Move down" ${i===T.ranked.length-1?"disabled":""}>▼</button></div></div>`}).join("")}</div>
  ${nav(`<button class="primary" id="go">${T.sec==="cause"?"Lock in my causes":"Lock in my strengths"}</button>`,true)}`;
  app.querySelectorAll(".mv button").forEach(b=>b.onclick=()=>{const i=+b.dataset.i,j=i+ +b.dataset.d;[T.ranked[i],T.ranked[j]]=[T.ranked[j],T.ranked[i]];render()});
  $("#go").onclick=()=>{
    S.results[T.sec]=T.ranked.map(id=>get(id));
    next();
  };
},
results(){
  // Full report (same as the email) from the Worker; the simple view below is the fallback,
  // and the only view for under 13 (nothing leaves the browser for them).
  if(S.age!=="under13"&&CONTENT.endpoint&&!REPORT_FAIL){
    if(REPORT) return resultsReport();
    app.innerHTML=`<div class="eyebrow">Your results</div><h1>Building your report${S.name?", "+esc(S.name):""}...</h1><p class="muted">Just a moment.</p>`;
    loadReport(); return;
  }
  const c=S.results.cause,s=S.results.strength, who=S.name?`${esc(S.name)}'s`:"Your";
  const fig=(list,sec)=>`<div class="print">${list.map((x,i)=>`<figure><img data-view="${sec}:${x.id}" src="${x.img}" alt=""><figcaption><b>${i+1}</b> ${esc(x.name)}</figcaption></figure>`).join("")}</div>`;
  const s1=s.find(x=>x.items.length)||s[0];
  app.innerHTML=`${trailHTML({pos:STAGES.length+1,done:STAGES.length})}<div class="eyebrow">Your results</div><h1>${who} Social Fingerprint</h1>
  ${S.mission?`<div class="stmtcard"><div class="eyebrow">My Giving Statement</div><p>\u201c${esc(S.mission.combined)}\u201d</p></div>`:""}
  <div class="panel"><div class="sub">Causes you care about most</div>${fig(c,"cause")}</div>
  <div class="panel"><div class="sub">Strengths you bring</div>${fig(s,"strength")}<p class="tapnote">Tap a card to see more.</p></div>
  ${fpShareHTML()}
  <div class="panel"><div class="sub">A place to start</div>
  <p>Put your <b>${esc(s1.name)}</b> strength to work for <b>${esc(c[0].name)}</b>:</p>
  <ul>${s1.items.slice(0,3).map(i=>`<li>${esc(i)}</li>`).join("")}</ul>
  </div>
  ${S.contact&&S.contact.email?`<p class="muted">Your full report is on its way to <b>${esc(S.contact.email)}</b>.</p>`:""}
  ${shareHTML()}
  ${DEBUG?recordHTML():""}
  <button class="primary" id="again">Start over</button>`;
  wireShare(); wireFpShare();
  $("#again").onclick=()=>{startOver()};
}
};

function sortScreen(isMaybe){
  if(T.idx>=T.deck.length){ return afterSort(isMaybe) }
  const c=get(T.deck[T.idx]), total=T.deck.length;
  app.innerHTML=`<div class="top">
    <div class="bar"><i style="width:${T.idx/total*100}%"></i></div><div class="count">${T.idx+1} of ${total}</div></div>
    ${isMaybe?`<p class="muted" style="text-align:center">Your Maybe pile. Keep it or let it go.</p>`:""}
    <div class="stage">${cardHTML(c)}</div>
    <div class="actions ${isMaybe?"two":""}"><button class="b-out" id="bo"><span aria-hidden="true">← </span>Not for me</button>${isMaybe?"":`<button class="b-maybe" id="bm">Maybe</button>`}<button class="b-keep" id="bk">Keep<span aria-hidden="true"> →</span></button></div>
    ${T.idx===0&&!isMaybe?`<p class="hint-swipe">Swipe right to keep, left to pass, or tap a button. Tap the card to see what it includes.</p>`:""}
    ${savebarHTML()}
    <div class="piles"><span>Kept <b>${T.keep.length}</b></span><span>Maybe <b>${isMaybe?T.deck.length-T.idx:T.maybe.length}</b></span><span>Not for me <b>${T.out.length}</b></span></div>
    <div class="nav"><button class="navback" id="back">← Back</button></div>`;
  const card=$("#card");
  if(T.idx===0&&!isMaybe&&!T["nudged"]){T.nudged=true;card.classList.add("nudge")}
  const decide=(pile)=>{
    const id=T.deck[T.idx]; T.hist.push({id,pile,maybe:isMaybe});
    if(isMaybe){T.maybe=T.maybe.filter(x=>x!==id)}
    T[pile].push(id); T.idx++;
    const dir=pile==="keep"?1:pile==="out"?-1:0;
    card.style.transition="transform .25s, opacity .25s";
    card.style.transform=dir?`translateX(${dir*120}%) rotate(${dir*14}deg)`:"translateY(-30px) scale(.9)";
    card.style.opacity="0"; setTimeout(render,200);
  };
  $("#bk").onclick=()=>decide("keep"); $("#bo").onclick=()=>decide("out"); if(!isMaybe)$("#bm").onclick=()=>decide("maybe");
  $("#back").onclick=()=>{ if(!undoCard()) back() };
  $("#flip").onclick=e=>{e.stopPropagation();card.classList.toggle("flipped")};
  // swipe
  let x0=null,y0=0,dx=0,moved=false;
  card.addEventListener("pointerdown",e=>{if(e.target.id==="flip")return;x0=e.clientX;y0=e.clientY;dx=0;moved=false;card.setPointerCapture(e.pointerId)});
  card.addEventListener("pointermove",e=>{if(x0===null)return;dx=e.clientX-x0;if(Math.abs(dx)>8)moved=true;if(!moved)return;
    card.style.transition="none";card.style.transform=`translateX(${dx}px) rotate(${dx/18}deg)`;
    $("#sk").style.opacity=Math.max(0,Math.min(1,dx/90));$("#so").style.opacity=Math.max(0,Math.min(1,-dx/90))});
  const end=()=>{if(x0===null)return;x0=null;
    if(!moved){card.classList.toggle("flipped");return}
    if(dx>90)decide("keep"); else if(dx<-90)decide("out");
    else{card.style.transition="transform .25s";card.style.transform="";$("#sk").style.opacity=0;$("#so").style.opacity=0}};
  card.addEventListener("pointerup",end); card.addEventListener("pointercancel",end);
}
// Undo the last card decision in the current deck. Returns false when there is none.
function undoCard(){const h=T.hist.pop(); if(!h)return false; T[h.pile]=T[h.pile].filter(x=>x!==h.id); if(h.maybe&&!T.maybe.includes(h.id))T.maybe.push(h.id); T.idx--; render(); return true}
function afterSort(isMaybe){
  T.lastMaybe = isMaybe;
  T.cp = (!isMaybe && T.maybe.length) ? "maybe" : "narrow";
  S.phase="checkpoint"; render(); 
}
R.checkpoint=function(){
  const x=TEXT[T.sec], k=T.keep.length, m=T.maybe.length, pl=x.plural, nm=S.name?`, ${esc(S.name)}`:"";
  let title,msg,step,btn;
  if(T.cp==="maybe"){
    title=`You made it through all ${DATA[T.sec].length}${nm}!`;
    msg=`You kept <b>${k}</b> and marked <b>${m}</b> as Maybe. First, a quick second look at your Maybes. Then you'll see everything you kept together and narrow it to your top 6.`;
    step=0; btn="Review my Maybes";
  } else if(k>6){
    title="Great sorting!"; msg=`You kept <b>${k}</b> ${pl}. Next you'll see them all together and choose the <b>6</b> that matter most. After that you'll pick your top 3.`; step=1; btn="Narrow to 6";
  } else if(k>3){
    title=k===6?"Exactly 6!":"Great sorting!"; msg=`You kept <b>${k}</b> ${pl}, so you can skip ahead. Next, pick your top 3.`; step=2; btn="Pick my top 3";
  } else if(k>0){
    title="Great sorting!"; msg=k===1?`You kept <b>1</b> ${esc(x.noun)}. That's your top choice. Next, lock it in.`:`You kept <b>${k}</b> ${pl}. Those are your top choices. Next, put them in order.`; step=3; btn=k===1?"Lock it in":"Put them in order";
  } else {
    title="Nothing jumped out?"; msg=`That's OK. Next you'll see all ${DATA[T.sec].length} again and pick up to <b>3</b> that feel closest to you.`; step=1; btn="Choose a few";
  }
  const steps=["Sort all "+DATA[T.sec].length,k>0&&k<=6?null:(k>6?"Narrow to 6":"Choose a few"),k>0&&k<=3?null:"Pick top 3","Rank"].map((t,i)=>t&&{t,i}).filter(Boolean);
  app.innerHTML=`<div class="eyebrow">${x.eyebrow}</div>
  <ol class="steps">${steps.map(({t,i})=>`<li class="${i<step?"done":i===step?"now":""}">${t}</li>`).join("")}</ol>
  <h2>${title}</h2><p>${msg}</p>
  ${k?`<p class="count">Kept so far <span class="tapnote">· tap a card to see more</span></p><div class="strip">${T.keep.map(id=>`<img data-view="${T.sec}:${id}" src="${get(id).img}" alt="${esc(get(id).name)}">`).join("")}</div>`:""}
  <div class="nav"><button class="navback" id="back">← Back</button><button class="primary" id="go">${btn}</button></div>`;
  $("#back").onclick=()=>{ S.phase=T.lastMaybe?"maybe":"sort"; if(!undoCard()){ S.phase="checkpoint"; back() } };
  $("#go").onclick=()=>{
    if(T.cp==="maybe"){T.deck=shuffle(T.maybe);T.idx=0;T.hist=[];go("maybe");return}
    T.sel=[]; if(k>0&&k<=6) afterKeep([...T.keep]); else go("six");
  };
};
// After sorting: 4 to 6 cards -> pick the top 3; 1 to 3 cards -> they are the top choices, just put them in order.
// (Version 2: nobody has to add cards only to take them away again.)
function afterKeep(list){
  T.six=list; T.ring=[];
  if(list.length<=3) T.ranked=[...list];
  go(TEXT[T.sec].video_after_six?"sixvideo":(list.length>3?"ring":"rank"));
}

// Stages: everything before the first milestone is stage 1 (causes), and so on. Stage 4 (actions) runs to the end.
function stageAt(i){ let n=0; for(let k=0;k<i&&k<FLOW.length;k++) if(FLOW[k]&&FLOW[k].milestone) n++; return Math.min(n,STAGES.length-1) }
function stageSpan(n){ let a=0,b=FLOW.length-1,m=0; for(let k=0;k<FLOW.length;k++){ if(FLOW[k]&&FLOW[k].milestone){ if(m===n){b=k;break} m++; a=k+1 } } return [a,b] }
// Where the pawn sits on the trail: 0 = start, 1..4 = the stage stops, 5 = the report.
function trailPos(){ if(S.phase==="results") return STAGES.length+1; const n=stageAt(S.step||0), [a,b]=stageSpan(n); const f=b>a?((S.step||0)-a)/(b-a):0; return n+Math.max(0,Math.min(.92,f)) }
function stageStart(){
  const st=STAGES[stageAt(S.step)]; if(!st||!S.log) return;
  const k=st.id+"_start"; if(S.log[k]) return;
  S.log[k]=new Date().toISOString(); submit(st.id+"_start", false);
}
function enter(s){s=s||snap();const f=FLOW[S.step]; stageStart();
  if(f&&f.milestone){ S.ms=f.milestone; return go("milestone",s) }
  if(typeof f==="object"){T=fresh(f.sort);go("intro",s)} else if(Q[f]){S.q=f;go("q",s)} else go(f,s)}
function next(){const s=snap();S.step++;enter(s)}
function progress(){return trailHTML()}
function scaleHTML(q,a){
  const all=q.opts.map((t,i)=>({v:i+1,t})); if(q.extra)all.push({v:0,t:q.extra});
  return `<div class="opts" role="radiogroup">${all.map(o=>`<button class="opt ${a===o.v?"on":""}" role="radio" aria-checked="${a===o.v}" data-v="${o.v}"><span class="num">${o.v||"–"}</span><span>${esc(o.t)}</span></button>`).join("")}</div>`;
}
R.q=function(){
  const id=S.q,q=Q[id]; let a=S.ans[id];
  const ctx=q.show&&S.results[q.show]?`<div class="ctx">${S.results[q.show].map((x,i)=>`<figure><img data-view="${q.show}:${x.id}" src="${x.img}" alt=""><figcaption>${i+1}. ${esc(x.name)}</figcaption></figure>`).join("")}</div>`:"";
  let body="";
  if(q.type==="scale"){
    body=scaleHTML(q,a)+nav("");
  } else if(q.type==="multi"){
    a=a||[];
    body=`<div class="opts">${q.opts.map(t=>`<button class="opt ${a.includes(t)?"on":""}" aria-pressed="${a.includes(t)}" data-t="${esc(t)}"><span class="box">${a.includes(t)?"✓":""}</span><span>${esc(t)}</span></button>`).join("")}</div>
    ${nav(`<button class="primary" id="go" ${a.length?"":"disabled"}>Continue</button>`,true)}`;
  } else {
    body=`<textarea id="tx" rows="5" placeholder="Type here">${esc(a||"")}</textarea>${nav(`<button class="primary" id="go">${a?"Continue":"Skip"}</button>`)}`;
  }
  app.innerHTML=`${progress()}
  <div class="eyebrow">${esc(stageLabel())}</div>${ctx}<h2>${esc(q.prompt)}</h2>${q.help?`<p class="muted">${q.help}</p>`:""}${body}`;
  if(q.type==="scale") app.querySelectorAll(".opt").forEach(b=>b.onclick=()=>{S.ans[id]=+b.dataset.v;render();setTimeout(next,260)});
  if(q.type==="multi"){
    app.querySelectorAll(".opt").forEach(b=>b.onclick=()=>{
      const t=b.dataset.t; let cur=(S.ans[id]||[]).slice(); const ex=q.excl||[];
      if(cur.includes(t))cur=cur.filter(x=>x!==t); else { cur = ex.includes(t)?[t]:cur.filter(x=>!ex.includes(x)).concat(t) }
      S.ans[id]=cur; const y=scrollY; render(); scrollTo(0,y);
    });
    $("#go").onclick=()=>{ if(id==="next_steps"&&rankable().length>1) go("nextrank"); else next() };
  }
  if(q.type==="text"){const tx=$("#tx");tx.oninput=()=>{S.ans[id]=tx.value.trim();$("#go").textContent=S.ans[id]?"Continue":"Skip"};$("#go").onclick=next}
};
// Next steps: put the ones they checked in order. Saved as answers.next_steps (first = top priority).
function rankable(){ const ex=Q.next_steps.excl||[]; return (S.ans.next_steps||[]).filter(t=>!ex.includes(t)) }
R.nextrank=function(){
  const list=rankable();
  app.innerHTML=`${progress()}<div class="eyebrow">${esc(stageLabel())}</div><h2>Which will you do first?</h2>
  <p class="muted">Use the arrows to put your top priority first. Your action plan will start there.</p>
  <div class="rank">${list.map((t,i)=>`<div class="row text"><div class="n">${i+1}</div><div class="nm">${esc(t)}</div>
  <div class="mv"><button data-i="${i}" data-d="-1" aria-label="Move up" ${i===0?"disabled":""}>▲</button><button data-i="${i}" data-d="1" aria-label="Move down" ${i===list.length-1?"disabled":""}>▼</button></div></div>`).join("")}</div>
  ${nav(`<button class="primary" id="go">Continue</button>`,true)}`;
  app.querySelectorAll(".mv button").forEach(b=>b.onclick=()=>{const i=+b.dataset.i,j=i+ +b.dataset.d;[list[i],list[j]]=[list[j],list[i]];S.ans.next_steps=list.slice();render()});
  $("#go").onclick=()=>{S.ans.next_steps=list.slice();S.ans.next_steps_ranked=true;next()};
};
// ---------- On-screen report ----------
let REPORT=null, REPORT_FAIL=false;
function loadReport(){
  const p=reportBody();
  const url=CONTENT.endpoint.replace(/\/sfi\/?$/,"/sfi/report");
  const ctl=window.AbortController?new AbortController():null; const t=setTimeout(()=>ctl&&ctl.abort(),10000);
  fetch(url,{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify(p),signal:ctl?ctl.signal:undefined})
    .then(r=>r.ok?r.json():Promise.reject(r.status)).then(d=>{ if(!d||!d.html) throw 0; REPORT=d.html })
    .catch(e=>{ console.warn("[Social Fingerprint] report unavailable, showing the simple view",e); REPORT_FAIL=true })
    .then(()=>{ clearTimeout(t); if(S.phase==="results") render() });
}
function resultsReport(){
  app.innerHTML=`<div class="rwrap"><div class="rmain">
  ${S.contact&&S.contact.email?`<p class="muted reportnote">A copy of this report, with a printable PDF, is on its way to <b>${esc(S.contact.email)}</b>.</p>`:""}
  <div class="report">${REPORT.replace("<!--SFI_SHARE-->","")}</div></div>
  <aside class="raside">
  <div class="panel">${trailHTML({pos:STAGES.length+1,done:STAGES.length})}<div class="sub" style="text-align:center">All four stages complete!</div>
  <button class="primary" id="pdf">Download my report (PDF)</button><p class="tapnote" id="pdfnote">A printable copy to save, or to bring to an event.</p></div>
  ${fpShareHTML("all")}
  ${shareHTML()}
  ${DEBUG?recordHTML():""}
  <button class="ghost" id="again">Start over</button></aside></div>`;
  wireShare(); wireFpShare();
  $("#pdf").onclick=()=>downloadPdf($("#pdf"));
  $("#again").onclick=()=>{startOver()};
}
// Download my report (PDF): a real PDF file built by the Worker. If that fails, fall back to the print window.
function reportBody(){ const p=payload(); delete p.email; delete p.zip; delete p.hp; delete p.page; return p }
async function downloadPdf(btn){
  const label=btn.textContent; btn.disabled=true; btn.textContent="Preparing your PDF…";
  const name=(S.name?S.name.replace(/[^A-Za-z0-9 ]/g,"").trim().replace(/\s+/g,"-")+"-":"My-")+"Social-Fingerprint-Report.pdf";
  let how="file";
  try{
    const r=await fetch(CONTENT.endpoint.replace(/\/sfi\/?$/,"/sfi/pdf"),{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify(reportBody())});
    if(!r.ok) throw r.status;
    const blob=await r.blob(); if(!blob.size) throw 0;
    const url=URL.createObjectURL(new Blob([blob],{type:"application/pdf"}));
    const a=document.createElement("a"); a.href=url; a.download=name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),60000);
    const n=$("#pdfnote"); if(n) n.textContent="Your PDF is downloading. On a Mac it lands in Downloads; on iPhone, tap the download icon to open it.";
  }catch(e){
    console.warn("[Social Fingerprint] PDF file unavailable, using the print window",e);
    how=REPORT?reportPdf(REPORT.replace("<!--SFI_SHARE-->",""),(S.name?S.name+"'s ":"My ")+"Social Fingerprint Report"):"none";
  }
  btn.disabled=false; btn.textContent=label;
  try{ if(typeof window.gtag==="function") window.gtag("event","sfi_pdf",{index:idxId,method:how,sfi_v:2}) }catch(e){}
}
// ---------- Download my report (PDF) ----------
// Opens the report as its own clean page and brings up the print window, where "Save as PDF" makes the file
// (Mac: Save as PDF in the print dialog; iPhone/iPad: Share, then Save to Files). Same helper as My Mission.
function pdfDoc(html,title){
  const e=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${e(title)}</title>
<style>html,body{margin:0;background:#f3f5ef}body{font-family:Helvetica,Arial,sans-serif;-webkit-text-size-adjust:100%}
.bar{position:sticky;top:0;z-index:2;background:#1b5e20;color:#fff;padding:12px 16px;display:flex;gap:12px;align-items:center;justify-content:space-between;flex-wrap:wrap;font-size:14px;line-height:1.4}
.bar button{font:inherit;font-weight:bold;font-size:15px;background:#fff;color:#1b5e20;border:0;border-radius:10px;padding:10px 16px;cursor:pointer}
.wrap{max-width:680px;margin:0 auto;background:#fff}img{max-width:100%;height:auto}
@page{margin:12mm}
@media print{.bar{display:none}html,body{background:#fff}.wrap{max-width:none}*{-webkit-print-color-adjust:exact;print-color-adjust:exact}tr,td>table{break-inside:avoid;page-break-inside:avoid}a{text-decoration:none}}
</style></head><body><div class="bar"><span>Choose <b>Save as PDF</b> in the print window. On iPhone or iPad, tap Share, then <b>Save to Files</b>.</span><button type="button" onclick="window.print()">Save as PDF</button></div>
<div class="wrap">${html}</div>
<script>window.addEventListener("load",function(){setTimeout(function(){try{window.print()}catch(e){}},500)});<\/script></body></html>`;
}
// win: a window opened during the tap (My Mission opens it before it fetches). Returns how it opened.
function reportPdf(html,title,win){
  const doc=pdfDoc(html,title);
  win=win||window.open("","_blank");
  if(win){ try{ win.document.open(); win.document.write(doc); win.document.close(); return "window" }catch(e){ try{win.close()}catch(_){} } }
  // Pop-ups blocked: print from a hidden frame on this page instead.
  const f=document.createElement("iframe"); f.setAttribute("aria-hidden","true");
  f.style.cssText="position:fixed;right:0;bottom:0;width:0;height:0;border:0";
  f.srcdoc=doc.replace(/<script>[\s\S]*?<\/script>/,"");
  f.onload=()=>{ try{ f.contentWindow.focus(); f.contentWindow.print() }catch(e){} setTimeout(()=>f.remove(),60000) };
  document.body.appendChild(f);
  return "frame";
}
// Share my Social Fingerprint: a 1080 x 1080 image of their top 3 causes and strengths
// (first name on it unless they opt out; never for under 18), shared through the phone's
// share sheet, or downloaded with a copyable caption. Nothing is posted for them.
// Under 13: not offered. The link in the caption is tagged so GA4 can count arrivals.
const FP_URL=(CONTENT.share_url||"https://www.gatewayforgood.com/social-fingerprint")+"?utm_source=fingerprint_share&utm_medium=social&utm_campaign=social_fingerprint";
const FP_SHOW=CONTENT.share_display||"GatewayForGood.com/social-fingerprint"; // the address printed on the image
let fpBlob=null, fpUrl="", fpNoName=false;
const fpAdult=()=>S.age&&S.age!=="13-17"&&S.age!=="under13";
let fpKind="all"; // "cause" | "strength" (causes + strengths) | "mission" | "all"
const FP_WORDS={cause:["Share my causes","Show the people in your life what moves you. They can find theirs too.","my-causes"],
  strength:["Share my causes and strengths","Show what you care about and what you bring. They can find theirs too.","my-social-fingerprint"],
  mission:["Share my Giving Statement","Post it to inspire friends, or save it as a daily reminder of why you give.","my-giving-statement"],
  all:["Share my Social Fingerprint","Show the people in your life what you care about. They can find theirs too.","my-social-fingerprint"]};
function fpShareHTML(kind){
  if(S.age==="under13") return "";
  fpKind=kind||"all"; const w=FP_WORDS[fpKind];
  return `<div class="panel fpshare" id="fpbox"><div class="sub">${w[0]}</div>
  <p class="muted">${w[1]}</p>
  <img class="fpimg" id="fpimg" alt="${esc(w[0])}: image" hidden>
  ${fpAdult()&&S.name?`<label class="check"><input type="checkbox" id="fpnoname" ${fpNoName?"checked":""}><span>Leave my name off</span></label>`:""}
  <button class="primary" id="fpshare">${w[0]}</button>
  <div class="share-alt"><button id="fpdl">Download image</button><button id="fpcopy">Copy caption</button></div>
  <p class="muted share-note" id="fpnote" hidden></p></div>`;
}
const fpLoad=src=>new Promise(res=>{const i=new Image();i.crossOrigin="anonymous";i.onload=()=>res(i);i.onerror=()=>res(null);i.src=src+(src.includes("?")?"&":"?")+"cors=1"});
function fpCaption(){
  const n=k=>(S.results[k]||[]).map(x=>x.name), list=a=>a.length>2?a.slice(0,-1).join(", ")+" and "+a[a.length-1]:a.join(" and ");
  if(fpKind==="cause") return `The causes I care about most: ${list(n("cause"))}. What moves you? Discover your Social Fingerprint with Gateway for Good: ${FP_URL} #MakeADifference #GatewayForGood`;
  if(fpKind==="mission"&&S.mission) return `My Giving Statement: "${S.mission.combined}" Discover your Social Fingerprint with Gateway for Good: ${FP_URL} #MakeADifference #GatewayForGood`;
  return `My Social Fingerprint: the causes I care about most are ${list(n("cause"))}, and the strengths I bring are ${list(n("strength"))}. Find yours with Gateway for Good: ${FP_URL} #MakeADifference #GatewayForGood`;
}
async function fpRender(){
  try{ if(document.fonts&&document.fonts.ready) await document.fonts.ready }catch(e){}
  const Z=1080, c=document.createElement("canvas"); c.width=Z; c.height=Z; const x=c.getContext("2d");
  const F=(w,px,fam)=>`${w} ${px}px ${fam==="d"?'"Bricolage Grotesque", system-ui, sans-serif':'Figtree, system-ui, -apple-system, "Segoe UI", sans-serif'}`;
  const rr=(X,Y,W,H,R)=>{x.beginPath(); if(x.roundRect) x.roundRect(X,Y,W,H,R); else x.rect(X,Y,W,H)};
  const spaced=(t,X,Y,sp)=>{ let cx=X; for(const ch of t){ x.fillText(ch,cx,Y); cx+=x.measureText(ch).width+sp } return cx-X };
  const GREEN="#2e7d32", DARK="#1b5e20", INK="#1d2a1f";
  // white surround, then one rounded panel that holds everything (white, not transparent,
  // so platforms that flatten PNGs don't turn the corners black)
  const IN=24, RAD=44;
  x.fillStyle="#ffffff"; x.fillRect(0,0,Z,Z);
  x.save(); x.shadowColor="rgba(29,42,31,.16)"; x.shadowBlur=20; x.shadowOffsetY=4; x.fillStyle="#f3f5ef"; rr(IN,IN,Z-2*IN,Z-2*IN,RAD); x.fill(); x.restore();
  x.save(); rr(IN,IN,Z-2*IN,Z-2*IN,RAD); x.clip();
  x.fillStyle="#f3f5ef"; x.fillRect(0,0,Z,Z);
  const g=x.createLinearGradient(0,0,Z,210); g.addColorStop(0,DARK); g.addColorStop(1,GREEN);
  x.fillStyle=g; x.fillRect(0,0,Z,210);
  x.fillStyle="rgba(255,255,255,.07)"; x.beginPath(); x.arc(Z-90,40,190,0,Math.PI*2); x.fill(); x.beginPath(); x.arc(Z-250,230,110,0,Math.PI*2); x.fill();
    const name=fpAdult()&&S.name&&!fpNoName?S.name:"";
  x.textAlign="left"; x.fillStyle="rgba(255,255,255,.85)"; x.font=F(700,24,"b"); spaced(fpKind==="all"||fpKind==="strength"?"GATEWAY FOR GOOD":"MY SOCIAL FINGERPRINT \u00b7 STAGE "+(fpKind==="cause"?"1":"3"),80,82,4);
  const title=fpKind==="cause"?(name?name+"'s Causes":"The Causes I Care About"):fpKind==="mission"?(name?name+"'s Giving Statement":"My Giving Statement"):(name?name+"'s Social Fingerprint":"My Social Fingerprint");
  let tp=64; x.font=F(700,tp,"d"); while(x.measureText(title).width>Z-160&&tp>40){ tp-=2; x.font=F(700,tp,"d") }
  x.fillStyle="#ffffff"; x.fillText(title,80,158);
  const SZ=230, M=110, GAP=(Z-2*M-3*SZ)/2;
  const wrapTxt=(t,max)=>{const w=t.split(" "),L=[];let l="";w.forEach(v=>{const q=l?l+" "+v:v;if(x.measureText(q).width>max&&l){L.push(l);l=v}else l=q});if(l)L.push(l);return L.slice(0,2)};
  function label(t,y){
    x.textAlign="left"; x.fillStyle=GREEN; x.font=F(800,26,"b"); const w=spaced(t.toUpperCase(),M,y,3);
    x.strokeStyle="#cfdcc9"; x.lineWidth=3; x.beginPath(); x.moveTo(M+w+18,y-9); x.lineTo(Z-M,y-9); x.stroke();
  }
  async function row(t,list,top){
    label(t,top);
    const imgs=await Promise.all(list.map(it=>fpLoad(it.img)));
    const off=(3-list.length)*(SZ+GAP)/2;
    imgs.forEach((im,i)=>{ const X=M+off+i*(SZ+GAP), Y=top+24;
      x.save(); x.shadowColor="rgba(29,42,31,.18)"; x.shadowBlur=18; x.shadowOffsetY=6; x.fillStyle="#fff"; rr(X,Y,SZ,SZ,22); x.fill(); x.restore();
      x.save(); rr(X,Y,SZ,SZ,22); x.clip();
      if(im){ const s=Math.min(im.width,im.height); x.drawImage(im,(im.width-s)/2,(im.height-s)/2,s,s,X,Y,SZ,SZ) } x.restore();
      x.textAlign="center"; x.fillStyle=INK; x.font=F(700,25,"b");
      wrapTxt(list[i].name,SZ+GAP-16).forEach((l,k)=>x.fillText(l,X+SZ/2,Y+SZ+38+k*29));
    });
    if(imgs.some(im=>!im)) throw new Error("card image");
  }
  if(fpKind==="cause"){
    await row("Causes I care about most",S.results.cause,330);
    x.textAlign="center"; x.fillStyle=INK; x.font=F(700,54,"d"); x.fillText("What moves you?",Z/2,780);
    x.fillStyle="#5d6b5f"; x.font=F(500,30,"b"); x.fillText("Discover your causes, strengths, and mission.",Z/2,836);
  }
  else if(fpKind==="mission"){
    // The statement, large, in quotes; then the causes and strengths behind it as small chips
    const t="\u201c"+(S.mission&&S.mission.combined||"")+"\u201d"; let fs=58, L;
    const wl=(txt,max)=>{const w=txt.split(" "),o=[];let l="";w.forEach(v=>{const q=l?l+" "+v:v;if(x.measureText(q).width>max&&l){o.push(l);l=v}else l=q});if(l)o.push(l);return o};
    do{ x.font=F(700,fs,"d"); L=wl(t,Z-200); fs-=2 }while((L.length*fs*1.28>560)&&fs>28);
    const lh=(fs+2)*1.28, top=270+(560-L.length*lh)/2;
    x.fillStyle=INK; x.textAlign="left"; L.forEach((l,i)=>x.fillText(l,100,top+lh*(i+.8)));
    if(name){ x.fillStyle=GREEN; x.font=F(700,30,"b"); x.fillText("\u2014 "+name,100,top+lh*L.length+40) }
    x.strokeStyle="#cfdcc9"; x.lineWidth=6; x.beginPath(); x.moveTo(76,top); x.lineTo(76,top+lh*L.length+(name?52:12)); x.stroke();
  }
  else { await row("Causes I care about most",S.results.cause,268); await row("Strengths I bring",S.results.strength,634) }
  // footer band
  x.fillStyle="#ffffff"; x.fillRect(0,950,Z,130); x.fillStyle="#d9e0d4"; x.fillRect(0,950,Z,3);
  x.textAlign="left"; x.fillStyle=GREEN; x.font=F(800,26,"b"); x.fillText("Find yours",80,996);
  x.fillStyle=INK; x.font=F(600,26,"b"); x.fillText(FP_SHOW,80,1030);
  const logo=await fpLoad(BASE+"purposelens/img/g4g-logo.png");
  if(logo){ const w=200,h=Math.round(w*logo.height/logo.width); x.drawImage(logo,Z-80-w,1004-h/2,w,h) }
  x.restore();
  x.strokeStyle="#cfdcc9"; x.lineWidth=2; rr(IN,IN,Z-2*IN,Z-2*IN,RAD); x.stroke();
  fpBlob=await new Promise(r=>c.toBlob(r,"image/png")); // throws if a picture blocked cross-site use
  if(!fpBlob) throw new Error("no image");
  if(fpUrl) URL.revokeObjectURL(fpUrl); fpUrl=URL.createObjectURL(fpBlob);
}
function wireFpShare(){
  const box=$("#fpbox"); if(!box) return;
  const note=t=>{const n=$("#fpnote");if(!n)return;n.textContent=t;n.hidden=!t};
  const ga=how=>{ S.ans.shares=(S.ans.shares||[]).concat([fpKind+":"+how]).slice(-12); try{ if(typeof window.gtag==="function") window.gtag("event","sfi_share",{method:how,content:fpKind+"_image",index:idxId,sfi_v:2}) }catch(e){}};
  let ready=null;
  const build=()=>{ ready=fpRender().then(()=>{ const im=$("#fpimg"); if(im){ im.src=fpUrl; im.hidden=false } return true }).catch(e=>{ console.warn("[Social Fingerprint] share image unavailable",e); box.hidden=true; return false }); return ready };
  build();
  const nn=$("#fpnoname"); if(nn) nn.onchange=()=>{ fpNoName=nn.checked; build() };
  const copy=async()=>{ try{ await navigator.clipboard.writeText(fpCaption()); return true }catch(e){ return false } };
  const fname=FP_WORDS[fpKind][2]+".png";
  const save=()=>{ const a=document.createElement("a"); a.href=fpUrl; a.download=fname; document.body.appendChild(a); a.click(); a.remove() };
  $("#fpshare").onclick=async()=>{
    if(!await ready) return;
    const f=new File([fpBlob],fname,{type:"image/png"});
    if(navigator.canShare&&navigator.canShare({files:[f]})){
      const copied=await copy();
      try{ await navigator.share({files:[f],text:fpCaption(),title:"My Social Fingerprint"}); ga("image_share_sheet"); note(copied?"Shared! Your caption is also copied, in case the app didn't fill it in.":"Shared!") }
      catch(e){ if(!(e&&e.name==="AbortError")) note("That didn't go through. Try Download image instead.") }
      return;
    }
    save(); const ok=await copy(); ga("image_download");
    note("Your image is saved"+(ok?" and your caption is copied":"")+". Attach the image to a post or message"+(ok?" and paste the caption.":"."));
  };
  $("#fpdl").onclick=async()=>{ if(await ready){ save(); ga("image_download"); note("Your image is saved.") } };
  $("#fpcopy").onclick=async()=>{ const ok=await copy(); ga("copy_caption"); note(ok?"Caption copied. Paste it with your image.":"Copy this caption: "+fpCaption()) };
}
// Share this experience: the phone's share sheet when there is one; otherwise copy / text / email.
const SHARE_URL=CONTENT.share_url||"https://www.gatewayforgood.com/social-fingerprint";
const SHARE_TEXT="I'm discovering my Social Fingerprint with Gateway for Good: the causes I care about, the strengths I bring, and why I give. Discover yours, it's free:";
function shareHTML(){
  return `<div class="panel sharebox"><div class="sub">Invite others to discover their Social Fingerprint</div>
  <p class="muted">Send a link to family, friends, or colleagues so they can find their own. It's free, and your results stay yours.</p>
  <button class="secondary" id="share">Invite others</button>
  <div class="share-alt" id="share-alt" hidden><button id="share-copy">Copy link</button>
  <a id="share-sms" href="sms:?&body=${encodeURIComponent(SHARE_TEXT+" "+SHARE_URL)}" target="_top">Text it</a>
  <a id="share-mail" href="mailto:?subject=${encodeURIComponent("Find your Social Fingerprint")}&body=${encodeURIComponent(SHARE_TEXT+" "+SHARE_URL)}" target="_top">Email it</a></div>
  <p class="muted share-note" id="share-note" hidden></p></div>`;
}
// Counts invitations in the answers (where, and from which screen), so we can see whether people invite others.
function invited(how){ S.ans.invites=(S.ans.invites||[]).concat([S.phase+":"+how]).slice(-12); if(typeof onInvited==="function") onInvited(how) }
let onInvited=null;
function wireShare(){
  const note=t=>{const n=$("#share-note");if(!n)return;n.textContent=t;n.hidden=!t};
  const ga=how=>{try{ if(typeof window.gtag==="function") window.gtag("event","sfi_share",{method:how,index:idxId}) }catch(e){}};
  $("#share").onclick=async()=>{
    if(navigator.share){ try{ await navigator.share({title:"Social Fingerprint",text:SHARE_TEXT,url:SHARE_URL}); ga("share_sheet"); invited("share_sheet"); return }catch(e){ if(e&&e.name==="AbortError") return } }
    $("#share-alt").hidden=false; invited("options");
  };
  $("#share-copy").onclick=async()=>{ try{ await navigator.clipboard.writeText(SHARE_URL); note("Link copied. Paste it into a text, email, or post.") }catch(e){ note("Copy this link: "+SHARE_URL) } ga("copy"); invited("copy") };
  $("#share-sms").addEventListener("click",()=>{ga("text");invited("text")}); $("#share-mail").addEventListener("click",()=>{ga("email");invited("email")});
}
// ================= Version 2: journey trail, milestones, Mission, Actions, Invite =================
const ICONS={
  cause:"M12 20.5s-7.4-4.5-9.3-9C1.4 8.3 3.4 4.6 6.8 4.6c2 0 3.4 1.1 4.2 2.4.8-1.3 2.2-2.4 4.2-2.4 3.4 0 5.4 3.7 4.1 6.9-1.9 4.5-7.3 9-7.3 9z",
  strength:"M12 2.6l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17l-5.7 3.1 1.2-6.4-4.7-4.4 6.4-.8z",
  mission:"M12 1.8c.8 5.9 3.4 8.5 9.3 9.3-5.9.8-8.5 3.4-9.3 9.3-.8-5.9-3.4-8.5-9.3-9.3 5.9-.8 8.5-3.4 9.3-9.3z",
  action:"M13.6 2.2L4.6 13.4h6.1l-1.4 8.4 9.1-11.4h-6.2z"};
const PTS=[[16,62],[76,36],[142,66],[208,36],[274,66],[340,38]]; // start, 4 stops, report
function roadD(){ let d=`M${PTS[0][0]} ${PTS[0][1]}`; for(let i=1;i<PTS.length;i++){const [a,b]=PTS[i-1],[c,e]=PTS[i];d+=` C${a+28} ${b} ${c-28} ${e} ${c} ${e}`} return d }
function stageLabel(){ const st=STAGES[stageAt(S.step||0)]; return st?`Stage ${st.n} of ${STAGES.length} · ${st.title}`:"" }
// pos: 0..5 along the trail. done: how many stages are complete. from: animate the pawn from here. pop: the stop that just got its badge.
function trailHTML(o){
  o=o||{}; const pos=o.pos!=null?o.pos:trailPos(), done=o.done!=null?o.done:STAGES.filter(st=>S.log&&S.log[st.id+"_done"]).length;
  const now=Math.min(STAGES.length-1,Math.floor(pos));
  const stops=STAGES.map((st,i)=>{const [x,y]=PTS[i+1], top=y<50, cls=i<done?"done":(i===now&&done<STAGES.length?"now":"");
    return `<g class="stop ${cls} ${o.pop===i+1?"pop":""}"><circle class="halo" cx="${x}" cy="${y}" r="13"/><g><circle cx="${x}" cy="${y}" r="13"/><path transform="translate(${x-8.4} ${y-8.4}) scale(.7)" d="${ICONS[st.id]}"/></g>
      <text x="${x}" y="${top?y-20:y+27}">${esc(st.name)}</text></g>`}).join("");
  const [fx,fy]=PTS[PTS.length-1], fdone=done>=STAGES.length;
  return `<div class="trailwrap"><svg class="trail" viewBox="0 0 360 100" role="img" aria-label="Your journey: ${done} of ${STAGES.length} stages complete" data-pos="${pos}" data-from="${o.from!=null?o.from:""}">
    <path class="road" d="${roadD()}"/><path class="done-road" d="${roadD()}" style="stroke-dasharray:0 2000"/><path class="lane" d="${roadD()}"/>
    <g class="start"><circle cx="${PTS[0][0]}" cy="${PTS[0][1]}" r="4"/><text x="${PTS[0][0]}" y="${PTS[0][1]+20}">Start</text></g>
    <circle class="pawn" r="6.5" cx="${PTS[0][0]}" cy="${PTS[0][1]}"/>
    ${stops}
    <g class="flag ${fdone?"done":""}"><path d="M${fx-6} ${fy+12}h2.4v-26h-2.4z M${fx-3.6} ${fy-14}h13l-3.4 5 3.4 5.2h-13z"/><text x="${fx}" y="${fy+27}">Report</text></g>
  </svg>${!o.big&&!["results","milestone","pause","paused"].includes(S.phase)?savebarHTML():""}</div>`;
}
// Position the pawn and the green road; glide from data-from when it is set (milestones).
function wireTrail(){
  root.querySelectorAll("svg.trail").forEach(svg=>{
    if(svg.dataset.wired) return; svg.dataset.wired="1";
    const road=svg.querySelector(".road"), green=svg.querySelector(".done-road"), pawn=svg.querySelector(".pawn");
    let L; try{ L=road.getTotalLength() }catch(e){ return } if(!L) return;
    const atX=x=>{let lo=0,hi=L;for(let k=0;k<24;k++){const m=(lo+hi)/2;if(road.getPointAtLength(m).x<x)lo=m;else hi=m}return lo};
    const lens=PTS.map(p=>atX(p[0]));
    const lenAt=p=>{p=Math.max(0,Math.min(PTS.length-1,p));const i=Math.floor(p),f=p-i;return i>=PTS.length-1?lens[i]:lens[i]+(lens[i+1]-lens[i])*f};
    const put=p=>{const l=lenAt(p),pt=road.getPointAtLength(l);pawn.setAttribute("cx",pt.x);pawn.setAttribute("cy",pt.y);green.style.strokeDasharray=`${l} ${L+50}`};
    const to=+svg.dataset.pos, from=svg.dataset.from===""?null:+svg.dataset.from;
    const still=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
    if(from==null||still){ put(to); return }
    put(from); const t0=performance.now(), dur=1100;
    const step=t=>{const k=Math.min(1,(t-t0)/dur), e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2; put(from+(to-from)*e); if(k<1&&svg.isConnected) requestAnimationFrame(step)};
    setTimeout(()=>requestAnimationFrame(step),250);
  });
}
function confetti(){ const cols=["#2e7d32","#66bb6a","#f9a825","#29b6f6","#ef5350","#ab47bc"];
  return `<div class="confetti" aria-hidden="true">${Array.from({length:26},(_,i)=>`<i style="left:${(i*37)%100}%;background:${cols[i%cols.length]};animation-delay:${1.05+(i%7)*.08}s;transform:rotate(${i*29}deg)"></i>`).join("")}</div>` }
function cardsRow(list,sec){ return `<div class="ctx">${(list||[]).map((x,i)=>`<figure><img data-view="${sec}:${x.id}" src="${x.img}" alt=""><figcaption>${i+1}. ${esc(x.name)}</figcaption></figure>`).join("")}</div>` }

// ---------- Milestone: after Causes, Strengths and Mission ----------
R.milestone=function(){
  const i=STAGES.findIndex(st=>st.id===S.ms), st=STAGES[i], nx=STAGES[i+1];
  if(!S.log[st.id+"_done"]){ S.log[st.id+"_done"]=new Date().toISOString(); submit(st.id==="cause"?"causes":st.id==="strength"?"strengths":"mission", false) }
  const nm=S.name?", "+esc(S.name):"";
  const topN=k=>{const n=(S.results[k]||[]).length;return n===3?`Your top 3 ${TEXT[k].plural}`:n===1?`Your top ${TEXT[k].noun}`:`Your top ${TEXT[k].plural}`};
  const shown = st.id==="cause" ? `<div class="sub">${topN("cause")}</div>${cardsRow(S.results.cause,"cause")}`
    : st.id==="strength" ? `<div class="sub">${topN("cause")}</div>${cardsRow(S.results.cause,"cause")}<div class="sub">${topN("strength")}</div>${cardsRow(S.results.strength,"strength")}`
    : `<div class="stmtcard"><div class="eyebrow">My Giving Statement</div><p>\u201c${esc((S.mission||{}).combined||"")}\u201d</p>${(S.mission||{}).who?`<small>— ${esc(S.mission.who)}</small>`:""}</div>`;
  const kind = st.id==="cause"?"cause":st.id==="strength"?"strength":"mission";
  app.innerHTML=`${confetti()}<div class="ms-grid"><div class="ms-left">
    ${trailHTML({from:i+.92,pos:i+1,done:i+1,pop:i+1})}
    <div class="ms-head"><div class="badge" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="${ICONS[st.id]}"/></svg></div>
    <div class="eyebrow">Stage ${st.n} of ${STAGES.length} complete</div>
    <h1>${esc(st.done.replace("{name}",nm))}</h1><p class="muted">${esc(st.done_text||"")}</p></div>
    ${video("milestone_"+st.id)}
    ${shown}
  </div>
  <div class="choices">
    ${fpShareHTML(kind)}
    ${shareHTML()}
    ${nav(`<button class="primary" id="go">Continue to Stage ${nx.n}: ${esc(nx.title)} →</button>`)}
    <p class="later">${esc(V2.report_note||"Your full Social Fingerprint Report comes at the end of Stage 4.")}</p>
    ${canPause()?`<button class="ghost" data-pause>Need a break? Email me a link to finish later</button>`:""}
  </div></div>`;
  wireShare(); wireFpShare();
  $("#go").onclick=next;
};

// ---------- Stage 3: Mission (giving statement) ----------
const DRAFT_URL=()=>CONTENT.endpoint.replace(/\/sfi\/?$/,"/draft");
const kid=()=>S.age==="under13";
R.mission_intro=function(){
  const m=V2.mission||{};
  app.innerHTML=`${trailHTML()}<div class="eyebrow">${esc(stageLabel())}</div>
  <h1>${esc((m.title||"Why do you give?").replace("{name}",S.name?", "+S.name:""))}</h1>
  <p>${esc(m.intro||"")}</p>
  ${video("mission")}
  <div class="sub">What you've found so far</div>${cardsRow(S.results.cause,"cause")}${cardsRow(S.results.strength,"strength")}
  <p class="quote">"The two most important days in your life are the day you are born and the day you find out why."<small>Mark Twain</small></p>
  ${nav(`<button class="primary" id="go">Write my giving statement</button>`)}`;
  $("#go").onclick=next;
};
R.mission_notes=function(){
  const n=S.mnotes=S.mnotes||{}, m=V2.mission||{};
  const box=(k,h,sub,qs,ph)=>`<div class="prompt"><h3>${h}<small>${sub}</small></h3><ul>${qs.map(q=>`<li>${esc(q)}</li>`).join("")}</ul>
    <textarea id="n-${k}" maxlength="1500" placeholder="${esc(ph)}" aria-label="${h} notes">${esc(n[k]||"")}</textarea></div>`;
  app.innerHTML=`${trailHTML()}<div class="eyebrow">${esc(stageLabel())}</div>
  <div class="minirow"><div><div class="sub">Your causes</div>${cardsRow(S.results.cause,"cause")}</div><div><div class="sub">Your strengths</div>${cardsRow(S.results.strength,"strength")}</div></div>
  <h2>Jot down a few notes</h2>
  <p class="muted">${kid()?"Answer in your own words. A few words for each is plenty.":"Rough notes are fine. Rather talk than type? Tap a box, then tap the microphone on your keyboard."}</p>
  ${box("purpose","1. Purpose","Why you care",["Why do these causes matter to you?","What experiences or values make it personal?"],"e.g. My grandmother volunteered at the shelter every week…")}
  ${box("vision","2. Vision","What success looks like",["What impact do you want to create?","What will be different, however small, because of what you've done?"],"e.g. Fewer families in my town wondering where dinner comes from…")}
  ${box("mission","3. Mission","How you'll make it happen",["How will you use your time, strengths, or resources?","What steps will you take, alone or with others?"],"e.g. Host a monthly dinner that raises money for the food bank…")}
  <p class="err" id="err" hidden></p>
  ${kid()?"":`<button class="primary" id="draft">Draft my statement with Gigi</button>`}
  ${nav(kid()?`<button class="primary" id="own">Write my statement</button>`:`<button class="secondary" id="own" style="flex:1">I'd rather write it myself</button>`)}
  ${kid()?"":`<p class="ainote"><b>Drafting uses AI.</b> ${esc(m.ai_note||"Gigi, our AI giving intern (powered by Claude from Anthropic), turns your notes and picks into suggested wording. Your notes and picks are sent to write the drafts; your name and email aren't. Please leave out health, financial, or other sensitive details.")}</p>`}`;
  ["purpose","vision","mission"].forEach(k=>{const t=$("#n-"+k);t.oninput=()=>{n[k]=t.value}});
  const any=()=>["purpose","vision","mission"].some(k=>(n[k]||"").trim());
  if($("#draft")) $("#draft").onclick=()=>{ if(!any()){ const e=$("#err");e.textContent="Add a few words to at least one box, and Gigi will take it from there.";e.hidden=false;return } S.drafts=null; go("mission_pick") };
  $("#own").onclick=()=>{ S.mdraft={purpose:n.purpose||"",vision:n.vision||"",mission:n.mission||"",combined:"",drafted:false}; go("mission_refine") };
};
let drafting=false;
function fetchDrafts(){
  if(drafting) return; drafting=true;
  const n=S.mnotes||{};
  fetch(DRAFT_URL(),{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify({notes:{purpose:n.purpose||"",vision:n.vision||"",mission:n.mission||""},
    causes:(S.results.cause||[]).map(x=>x.id),strengths:(S.results.strength||[]).map(x=>x.id),isGroup:false})})
    .then(r=>r.json().then(d=>({ok:r.ok,status:r.status,d})))
    .then(({ok,status,d})=>{ if(!ok||!d.options||!d.options.length) throw (status===429?"limit":d&&d.error==="daily_limit"?"rest":"fail"); S.drafts=d.options; S.dpick=null })
    .catch(e=>{ S.drafts={error:e==="limit"||e==="rest"?e:"fail"} })
    .then(()=>{ drafting=false; if(S.phase==="mission_pick") render() });
}
R.mission_pick=function(){
  if(!S.drafts){ fetchDrafts();
    app.innerHTML=`${trailHTML()}<div class="eyebrow">${esc(stageLabel())}</div><h2>Which of these sounds most like you?</h2>
    <p class="muted"><span class="dots"><i></i><i></i><i></i></span> Gigi is reading your notes and drafting three versions…</p>${nav("")}`; return }
  if(S.drafts.error){
    app.innerHTML=`${trailHTML()}<div class="eyebrow">${esc(stageLabel())}</div><h2>Let's write it together</h2>
    <p>${S.drafts.error==="limit"?"Gigi has drafted all she can for today on this connection.":S.drafts.error==="rest"?"Gigi is resting until tomorrow.":"Gigi couldn't draft right now."} You can write your statement yourself. Your notes are already filled in.</p>
    ${nav(`<button class="primary" id="own">Write it myself</button>`)}`;
    $("#own").onclick=()=>{ const n=S.mnotes||{}; S.mdraft={purpose:n.purpose||"",vision:n.vision||"",mission:n.mission||"",combined:"",drafted:false}; go("mission_refine") };
    return;
  }
  app.innerHTML=`${trailHTML()}<div class="eyebrow">${esc(stageLabel())}</div><h2>Which of these sounds most like you?</h2>
  <p class="muted">Pick the one closest to how you'd say it. You can change any word next.</p>
  <div class="opts" role="radiogroup">${S.drafts.map((o,i)=>`<button class="ver ${S.dpick===i?"on":""}" role="radio" aria-checked="${S.dpick===i}" data-i="${i}">
    <span class="sty">${esc(o.style||"Version "+(i+1))}</span><span class="cmb">\u201c${esc(o.combined)}\u201d</span>
    <span class="tapnote">Purpose: ${esc(o.purpose)} · Vision: ${esc(o.vision)} · Mission: ${esc(o.mission)}</span></button>`).join("")}</div>
  <button class="ghost" id="more">Show me three more</button>
  ${nav(`<button class="primary" id="use" ${S.dpick==null?"disabled":""}>Use this version</button>`,true)}`;
  app.querySelectorAll(".ver").forEach(b=>b.onclick=()=>{S.dpick=+b.dataset.i;const y=scrollY;render();scrollTo(0,y)});
  $("#more").onclick=()=>{S.drafts=null;render()};
  $("#use").onclick=()=>{ const o=S.drafts[S.dpick]; S.mdraft={purpose:o.purpose||"",vision:o.vision||"",mission:o.mission||"",combined:o.combined||"",drafted:true}; go("mission_refine") };
};
R.mission_refine=function(){
  const d=S.mdraft=S.mdraft||{purpose:"",vision:"",mission:"",combined:""}, adult=fpAdult();
  const f=(k,l,h,rows)=>`<label class="field" for="e-${k}">${l}${h?` <span class="tapnote" style="font-weight:400">${h}</span>`:""}<textarea id="e-${k}" rows="${rows}" maxlength="1000">${esc(d[k]||"")}</textarea></label>`;
  app.innerHTML=`${trailHTML()}<div class="eyebrow">${esc(stageLabel())}</div><h2>Make it yours</h2>
  <p class="muted">Change anything that doesn't sound like you. Short and memorable beats complete.</p>
  ${f("combined","Your Giving Statement","Purpose, vision, and mission in one or two sentences. Your North Star.",4)}
  ${f("purpose","Purpose","",2)}${f("vision","Vision","",2)}${f("mission","Mission","",2)}
  ${adult&&S.name?`<label class="check"><input type="checkbox" id="showname" ${d.showName===false?"":"checked"}><span>Put my first name under my statement in my report</span></label>`:""}
  <p class="err" id="err" hidden></p>
  ${nav(`<button class="primary" id="save">This is my Giving Statement</button>`)}`;
  ["combined","purpose","vision","mission"].forEach(k=>{const t=$("#e-"+k);t.oninput=()=>{d[k]=t.value}});
  const sn=$("#showname"); if(sn) sn.onchange=()=>{d.showName=sn.checked};
  $("#save").onclick=()=>{
    if(!(d.combined||"").trim()){ const e=$("#err");e.textContent="Your Giving Statement is the one piece we need. Add a sentence or two.";e.hidden=false;$("#e-combined").focus();return }
    S.mission={purpose:(d.purpose||"").trim(),vision:(d.vision||"").trim(),mission:(d.mission||"").trim(),combined:d.combined.trim(),drafted:!!d.drafted,
      showName:d.showName!==false, who:adult&&S.name&&d.showName!==false?S.name:""};
    next();
  };
};

// ---------- Stage 4 intro ----------
R.actions_intro=function(){
  const a=V2.actions||{};
  app.innerHTML=`${trailHTML()}<div class="eyebrow">${esc(stageLabel())}</div><h1>${esc((a.title||"Last stage: your actions").replace("{name}",S.name?", "+S.name:""))}</h1>
  <p>${esc(a.intro||"")}</p>${video("wrap")}
  ${nav(`<button class="primary" id="go">Let's go</button>`)}`;
  $("#go").onclick=next;
};

// ---------- Invite others (its own screen, after the actions are prioritized) ----------
function indexArt(){
  const rings=[10,18,26,34,42,50,58].map((r,i)=>`<ellipse cx="80" cy="84" rx="${r*.78}" ry="${r}" fill="none" stroke="${i%2?"#66bb6a":"#2e7d32"}" stroke-width="4" stroke-linecap="round" stroke-dasharray="${r*2.2} ${8+i*3}" transform="rotate(${i*17-30} 80 84)"/>`).join("");
  const ic=STAGES.map((st,i)=>{const a=(-120+i*80)*Math.PI/180, x=80+Math.cos(a)*74+40, y=84+Math.sin(a)*74;
    return `<g><circle cx="${x}" cy="${y}" r="17" fill="#2e7d32"/><path transform="translate(${x-10} ${y-10}) scale(.83)" d="${ICONS[st.id]}" fill="#fff"/></g>`}).join("");
  return `<div class="invite-art" aria-hidden="true"><svg viewBox="0 -4 240 180">${`<g transform="translate(40 0)">${rings}</g>`}${ic}</svg></div>`;
}
R.invite=function(){
  const v=V2.invite||{};
  app.innerHTML=`${trailHTML()}<div class="eyebrow">${esc(stageLabel())}</div>
  ${indexArt()}
  <h2>${esc(v.title||"Who else should discover their Social Fingerprint?")}</h2>
  <p class="muted">${esc(v.text||"")}</p>${video("invite")}
  <div class="panel sharebox" style="margin-top:0"><button class="primary" id="share">Invite others</button>
  <div class="share-alt" id="share-alt" hidden><button id="share-copy">Copy link</button>
  <a id="share-sms" href="sms:?&body=${encodeURIComponent(SHARE_TEXT+" "+SHARE_URL)}" target="_top">Text it</a>
  <a id="share-mail" href="mailto:?subject=${encodeURIComponent("Discover your Social Fingerprint")}&body=${encodeURIComponent(SHARE_TEXT+" "+SHARE_URL)}" target="_top">Email it</a></div>
  <p class="muted share-note" id="share-note" hidden></p></div>
  <div id="after">${S.ans.invite_choice==="invited"?nav(`<button class="primary" id="go">Continue</button>`):nav(`<button class="secondary" id="no" style="flex:1">No, I don't want to invite others</button>`)}</div>`;
  wireShare();
  onInvited=()=>{ S.ans.invite_choice="invited"; const a=$("#after"); if(a&&!$("#go")){ a.innerHTML=nav(`<button class="primary" id="go">Continue</button>`); $("#go").onclick=()=>{onInvited=null;next()}; const b=$("#back"); if(b) b.onclick=back } };
  const g=$("#go"); if(g) g.onclick=()=>{onInvited=null;next()};
  const no=$("#no"); if(no) no.onclick=()=>{ S.ans.invite_choice="declined"; onInvited=null; next() };
};

R.wrap=function(){
  app.innerHTML=`${progress()}<div class="eyebrow">Wrapping up</div><h1>Almost there${S.name?", "+esc(S.name):""}!</h1>
  <p>You've found your top causes and strengths. A few quick questions, and then we'll build your Social Fingerprint.</p>
  ${video("wrap")}
  ${nav(`<button class="primary" id="go">Keep going</button>`)}`;
  $("#go").onclick=next;
};
R.contact=function(){
  if(!S.savedQuestions){ S.savedQuestions=true; submit("questions", false) }
  if(S.log&&!S.log.action_done) S.log.action_done=new Date().toISOString();
  if(S.age==="under13"){
    app.innerHTML=`${progress()}<div class="eyebrow">Your results</div><h2>Your Social Fingerprint is ready${S.name?", "+esc(S.name):""}!</h2>
    <p class="muted">Take a look at your top causes and strengths. Ask a parent or teacher to help you put them to work.</p>
    ${nav(`<button class="primary" id="go">See my results</button>`)}`;
    $("#go").onclick=()=>{S.contact={email:"",zip:"",sub:false,skipped:true};submit("complete",true);next()};
    return;
  }
  const minor=S.age==="13-17";
  const c=S.contact||{email:"",zip:"",sub:!minor};
  app.innerHTML=`${progress()}<div class="eyebrow">Your report</div><h2>Where should we send your full report${S.name?", "+esc(S.name):""}?</h2>
  <p class="muted">You'll see your report next. We'll also email it to you with a printable PDF attached, so you can save it or bring it to an event.</p>
  <label class="sub" for="em">Email</label><input type="text" inputmode="email" id="em" autocomplete="email" placeholder="you@example.com" value="${esc(c.email)}">
  <label class="sub" for="zp">ZIP code <span class="muted">(optional, for opportunities near you)</span></label><input type="text" inputmode="numeric" id="zp" autocomplete="postal-code" maxlength="10" value="${esc(c.zip)}">
  ${minor?"":`<label class="check"><input type="checkbox" id="sb" ${c.sub?"checked":""}><span>${esc(IDX.subscribe_label)}</span></label>`}
  <div aria-hidden="true" style="position:absolute;left:-10000px;top:auto;width:1px;height:1px;overflow:hidden"><label for="hp">Leave this blank</label><input type="text" id="hp" name="website" tabindex="-1" autocomplete="off"></div>
  ${nav(`<button class="primary" id="go">Send my report and see results</button>`)}
  <button class="ghost" id="skip">Skip for now and just show my results</button>
  ${CONTENT.endpoint?"":`<p class="note">Test mode: responses are not being saved yet.</p>`}`;
  const valid=()=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test($("#em").value.trim());
  const upd=()=>{$("#go").disabled=!valid()}; $("#em").oninput=upd; upd();
  const save=()=>{S.hp=$("#hp").value;return {email:$("#em").value.trim(),zip:$("#zp").value.trim(),sub:!minor&&!!($("#sb")&&$("#sb").checked)}};
  $("#go").onclick=()=>{S.contact=save();submit("complete",true);next()};
  $("#skip").onclick=()=>{S.contact={email:"",zip:$("#zp").value.trim(),sub:false,skipped:true};submit("complete",true);next()};
};
function recordHTML(){
  const rows=[["First name",S.name||"(blank)"]];
  const fmt=(id,v)=>{const q=Q[id]; if(v===undefined||v===""||(Array.isArray(v)&&!v.length))return "(no answer)";
    if(q.type==="scale")return v===0?q.extra:`${v} · ${q.opts[v-1]}`; if(Array.isArray(v))return v.join("; "); return v};
  const add=id=>{ if(Q[id]) rows.push([Q[id].prompt,fmt(id,S.ans[id])]) };
  ["past12"].forEach(add);
  rows.push(["Top causes (ranked)",(S.results.cause||[]).map(x=>x.name).join("; ")]);
  ["narrowing","why_causes","giving_align"].forEach(add);
  rows.push(["Top strengths (ranked)",(S.results.strength||[]).map(x=>x.name).join("; ")]);
  ["vol_align","barriers","open_to","belief_post","next_steps","comments"].forEach(add);
  if(S.mission) rows.push(["Giving statement",S.mission.combined]);
  rows.push(["Stage log",JSON.stringify(S.log||{})]);
  const c=S.contact||{}; rows.push(["Email",c.email||"(skipped)"],["ZIP",c.zip||"(blank)"],["Subscribe to G4G",c.sub?"Yes":"No"]);
  return `<details class="panel rec"><summary>Review: what we'd record for this person</summary><div class="tbl"><table>${rows.map(r=>`<tr><th>${esc(r[0])}</th><td>${esc(r[1])}</td></tr>`).join("")}</table></div></details>`;
}

R.sixvideo=function(){
  const x=TEXT[T.sec];
  const qid=x.six_question, q=qid&&Q[qid];
  const n=T.six.length, few=n<=3;
  const ttl=n===6?(x.six_title||"Your top 6"):n===1?`You've found your top ${x.noun}`:`You've found your top ${n}`;
  const txt=few?`Before you lock ${n===1?"it":"them"} in, take a moment with this short video about picking your ${x.plural}.`:(x.six_text||"").replace("final three","top 3");
  app.innerHTML=`<div class="eyebrow">${x.eyebrow}</div><h2>${esc(ttl)}</h2>
  <div class="strip">${T.six.map(id=>`<img data-view="${T.sec}:${id}" src="${get(id).img}" alt="${esc(get(id).name)}">`).join("")}</div>
  <p>${esc(txt)}</p>${video(x.video_after_six)}
  ${q?`<h2 style="font-size:1.25rem">${esc(q.prompt)}</h2>${scaleHTML(q,S.ans[qid])}`:""}
  ${nav(`<button class="primary" id="go" ${q&&!S.ans[qid]?"disabled":""}>${esc(few?(n===1?"Lock it in":"Put them in order"):(x.six_button||"Continue"))}</button>`)}`;
  if(q) app.querySelectorAll(".opt").forEach(b=>b.onclick=()=>{S.ans[qid]=+b.dataset.v;const y=scrollY;render();scrollTo(0,y)});
  $("#go").onclick=()=>go(few?"rank":"ring");
};
function wireVideos(){
  root.querySelectorAll("iframe[data-skip]").forEach(f=>{
    if(f.dataset.wired) return; f.dataset.wired="1";
    let skips; try{ skips=JSON.parse(f.dataset.skip) }catch(e){ return }
    whenYT(()=>{
      const pl=new YT.Player(f,{events:{onStateChange:e=>{
        clearInterval(f._t);
        if(e.data===YT.PlayerState.PLAYING) f._t=setInterval(()=>{
          if(!f.isConnected){clearInterval(f._t);return}
          const t=pl.getCurrentTime();
          for(const [a,b] of skips) if(t>=a&&t<b){pl.seekTo(b,true);break}
        },200);
      }}});
    });
  });
}
const WIDE=["results","milestone"];
// "Finish later" on every screen once the age is known (Dec 22). Screens without the trail get the bar at the top.
const NOPAUSE=["welcome","results","pause","paused","resumeload","resume"];
function addSavebar(){ if(!canPause()||NOPAUSE.includes(S.phase)||app.querySelector("[data-pause]"))return; app.insertAdjacentHTML("afterbegin",savebarHTML()) }
function render(){app.classList.toggle("wide",WIDE.includes(S.phase));R[S.phase]();addSavebar();const b=$("#back");if(b&&!b.onclick)b.onclick=back;wireVideos();wireTrail();track();keepPlace()}
// Google Analytics (already on the Kajabi site): one event per new screen, so drop-off shows as a funnel.
let lastStep="";
function track(){
  const st=S.phase==="q"?S.q:S.phase==="milestone"?"milestone_"+S.ms:(["intro","sort","maybe","checkpoint","six","sixvideo","ring","rank"].includes(S.phase)?T.sec+"_"+S.phase:S.phase);
  if(st===lastStep) return; lastStep=st;
  try{ const ev=S.phase==="results"?"sfi_complete":"sfi_step", prm={step:st, index:idxId, sfi_v:2, stage:(STAGES[stageAt(S.step||0)]||{}).id||""};
    if(typeof window.gtag==="function") window.gtag("event",ev,prm); else if(Array.isArray(window.dataLayer)) window.dataLayer.push(Object.assign({event:ev},prm)); }catch(e){}
}
// Remember my place: progress is kept in this browser so a refresh doesn't lose it.
const PLACE="sfi_progress_v2", PLACE_DAYS=30;
function keepPlace(){
  try{
    if(S.phase==="results"||S.phase==="resume"){ localStorage.removeItem(PLACE); return }
    if(["welcome","pause","paused","resumeload"].includes(S.phase)) return;
    localStorage.setItem(PLACE, JSON.stringify({v:CONTENT.content_version||1, idx:idxId, at:Date.now(), rid:RID, S, T, H}));
  }catch(e){}
}
function savedPlace(){
  try{ const o=JSON.parse(localStorage.getItem(PLACE)); if(!o) return null;
    if(o.v!==(CONTENT.content_version||1) || o.idx!==idxId || Date.now()-o.at>PLACE_DAYS*864e5){ localStorage.removeItem(PLACE); return null }
    return o }catch(e){ return null }
}
function startOver(){
  try{ localStorage.removeItem(PLACE) }catch(e){}
  RID=(crypto.randomUUID ? crypto.randomUUID() : String(Date.now())+Math.random().toString(16).slice(2));
  S={name:"",sec:"cause",phase:"welcome",results:{},log:{}}; T=fresh("cause"); H=[]; lastStep=""; REPORT=null; REPORT_FAIL=false; render(); toTop();
}
R.resume=function(){
  const o=savedPlace(); if(!o){ S.phase="welcome"; return render() }
  const nm=o.S.name?`, ${esc(o.S.name)}`:"";
  app.innerHTML=`<div class="eyebrow">${esc(IDX.eyebrow)}</div><h1>Welcome back${nm}!</h1>
  <p>You were partway through your Social Fingerprint<sup class="r">®</sup>. Pick up where you left off?</p>
  <button class="primary" id="go">Pick up where I left off</button>
  <button class="ghost" id="new">Start over</button>`;
  $("#go").onclick=()=>{ RID=o.rid; S=o.S; T=o.T; H=o.H||[]; render(); toTop() };
  $("#new").onclick=startOver;
};

// ---------- Save and finish later ----------
// Offered on every screen with the trail and on the milestones. Saves this spot on our server and emails a link back to it
// (any device, 30 days). Not for under 13: nothing of theirs is stored.
function savebarHTML(){ return canPause()?`<div class="savebar"><span><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.5l3 3 7-7" fill="none" stroke="currentColor" stroke-width="2"/></svg>Progress saved on this device</span><button class="linkbtn" data-pause>Finish later</button></div>`:"" }
const canPause=()=>!!CONTENT.endpoint&&S.age&&S.age!=="under13";
const PAUSE_URL=()=>CONTENT.endpoint.replace(/\/sfi\/?$/,"/sfi/pause"), RESUME_URL=()=>CONTENT.endpoint.replace(/\/sfi\/?$/,"/sfi/resume");
let pauseSnap=null;
function startPause(){ pauseSnap=JSON.stringify({S,T}); go("pause") }
app.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("[data-pause]"); if(t){e.preventDefault();startPause()}});
R.pause=function(){
  const minor=S.age==="13-17", c=S.contact||{}, st=STAGES[stageAt(S.step||0)]||{};
  app.innerHTML=`${trailHTML()}<div class="eyebrow">Save my progress</div><h2>Finish later${S.name?", "+esc(S.name):""}</h2>
  <p class="muted">We'll email you a link that brings you right back to this spot, on any phone or computer. It works for 30 days.</p>
  <label class="sub" for="pem">Email</label><input type="text" inputmode="email" id="pem" autocomplete="email" placeholder="you@example.com" value="${esc(c.email||"")}">
  ${minor?"":`<label class="check"><input type="checkbox" id="prm"><span>Send me one reminder in a few days if I haven't finished</span></label>
  <label class="check"><input type="checkbox" id="psb" ${c.sub?"checked":""}><span>${esc(IDX.subscribe_label)}</span></label>`}
  <p class="err" id="perr" hidden></p>
  <div aria-hidden="true" style="position:absolute;left:-10000px;top:auto;width:1px;height:1px;overflow:hidden"><label for="php">Leave this blank</label><input type="text" id="php" tabindex="-1" autocomplete="off"></div>
  ${nav(`<button class="primary" id="psend" disabled>Email me my link</button>`)}
  <button class="ghost" id="pno">Never mind, keep going</button>
  <p class="tapnote">We use your email to send this link${minor?"":" (and the reminder, if you tick it)"}. <a href="${esc(CONTENT.privacy_url||"#")}" target="_blank" rel="noopener">Privacy Policy</a></p>`;
  const valid=()=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test($("#pem").value.trim());
  $("#pem").oninput=()=>{$("#psend").disabled=!valid()}; $("#psend").disabled=!valid();
  $("#pno").onclick=back;
  $("#psend").onclick=async()=>{
    const b=$("#psend"), err=$("#perr"); b.disabled=true; b.textContent="Sending…"; err.hidden=true;
    const email=$("#pem").value.trim(), remind=!!($("#prm")&&$("#prm").checked), sub=!!($("#psb")&&$("#psb").checked);
    const snap=JSON.parse(pauseSnap||JSON.stringify({S,T}));
    const body=Object.assign(payload(),{email,subscribe:sub,remind,hp:$("#php").value,stage:st.id||"",
      state:{v:CONTENT.content_version||1,idx:idxId,rid:RID,group:GROUP,S:snap.S,T:snap.T}});
    try{
      const r=await fetch(PAUSE_URL(),{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify(body)});
      if(!r.ok) throw r.status;
      S.contact=Object.assign({zip:""},S.contact||{},{email,sub:sub||!!(S.contact||{}).sub}); // the email screen at the end is prefilled
      S.pausedTo=email;
      try{ if(typeof window.gtag==="function") window.gtag("event","sfi_pause",{index:idxId,stage:st.id||"",remind,sfi_v:2}) }catch(e){}
      go("paused");
    }catch(e){
      b.disabled=false; b.textContent="Email me my link";
      err.textContent=e===429?"That's a lot of links today. Please try again tomorrow, or keep going now.":"We couldn't send that just now. Please check the address and try again.";
      err.hidden=false;
    }
  };
};
R.paused=function(){
  app.innerHTML=`<div class="panel pausecard"><svg viewBox="0 0 56 56" aria-hidden="true"><circle cx="28" cy="28" r="27" fill="#e3efe0"/><path d="M15 20h26v17H15z M15 20l13 10 13-10" fill="none" stroke="#2e7d32" stroke-width="2.5" stroke-linejoin="round"/></svg>
  <h2>Check your inbox${S.name?", "+esc(S.name):""}</h2>
  <p class="muted">We sent a link to <b>${esc(S.pausedTo||"")}</b>. Open it any time in the next 30 days, on any device, and you'll be right back here.</p>
  <p class="tapnote">Don't see it in a few minutes? Check your spam or promotions folder.</p></div>
  <button class="primary" id="keep">Keep going now</button>
  <p class="muted" style="text-align:center">Or close this page. Your progress is saved.</p>`;
  $("#keep").onclick=()=>{ const o=JSON.parse(pauseSnap); S=Object.assign(o.S,{contact:S.contact}); T=o.T; H.pop(); H.pop(); render(); toTop() };
};
R.resumeload=function(){ app.innerHTML=`<div class="loading"><span class="dots"><i></i><i></i><i></i></span><p>Finding your saved spot…</p></div>` };
// Opening a "finish later" link: ?resume=<token>
async function resumeFromLink(tok){
  try{ history.replaceState(null,"",location.pathname+location.search.replace(/([?&])resume=[^&]*&?/,"$1").replace(/[?&]$/,"")+location.hash) }catch(e){}
  S.phase="resumeload"; render();
  let d=null, status=0;
  try{ const r=await fetch(RESUME_URL(),{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify({token:tok})}); status=r.status; d=await r.json() }catch(e){}
  const st=d&&d.state;
  if(st&&st.S&&st.v===(CONTENT.content_version||1)&&st.idx===idxId){
    RID=st.rid||RID; if(st.group) GROUP=st.group; S=st.S; T=st.T||fresh("cause"); H=[];
    render(); toTop(); toast(`Welcome back${S.name?", "+S.name:""}! You're right where you left off.`);
    return;
  }
  S={name:"",sec:"cause",phase:"welcome",results:{},log:{}}; T=fresh("cause"); H=[];
  S.notice = status===410 ? "That link has expired (links last 30 days), so you're starting fresh. It only takes about 15 minutes."
    : st ? "The Social Fingerprint Index has been updated since you saved your spot, so you're starting fresh."
    : "We couldn't find that saved spot, so you're starting fresh.";
  render();
}
// Tap a still card image to see it large; tap the card to flip it.
const viewer=$("#viewer");
function openViewer(key){
  const c=byId[key]; if(!c) return; const sec=key.split(":")[0];
  const bk=c.items.length?`<ul>${c.items.map(i=>`<li>${esc(i)}</li>`).join("")}</ul>`:"";
  const lbl=sec==="strength"&&c.items.length?`<div class="sub">How this strength can help</div>`:"";
  viewer.innerHTML=`<button class="x" id="vx" aria-label="Close">✕</button>
    <div class="card" id="vcard" role="button" tabindex="0" aria-label="${esc(c.name)}. Tap to flip.">
      <div class="inner"><div class="face front"><img src="${c.img}" alt=""><div class="label">${esc(c.name)}</div></div>
      <div class="face back"><h3>${esc(c.name)}</h3><p class="tag">${esc(c.tag)}</p>${lbl}${bk}<p class="hint">Tap to turn back</p></div></div></div>
    <div class="vhint">Tap the card to flip it</div>`;
  viewer.hidden=false;
  const card=viewer.querySelector("#vcard"); card.onclick=e=>{e.stopPropagation();card.classList.toggle("flipped")};
  card.onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();card.classList.toggle("flipped")}};
  viewer.querySelector("#vx").focus();
}
function closeViewer(){viewer.hidden=true;viewer.innerHTML=""}
viewer.addEventListener("click",e=>{if(e.target===viewer||e.target.id==="vx")closeViewer()});
root.addEventListener("keydown",e=>{if(e.key==="Escape"&&!viewer.hidden)closeViewer()});
app.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("[data-view]"); if(t){e.preventDefault();openViewer(t.dataset.view)}});
const resumeTok=params.get("resume");
if(resumeTok&&CONTENT.endpoint) resumeFromLink(resumeTok);
else { if(savedPlace()) S.phase="resume"; render(); }

  }
})();
