/* =========================================================
   Barómetro · Amigos
   Se carga aparte, después de abrir la app, para que el arranque no pese más.
   Usa las funciones y el estado de index.html (state, form, sb, userId, toast, openModal…).
   ========================================================= */
(() => {
'use strict';

/* ---------- Estilos ---------- */
const CSS = `
.amv{display:grid;gap:14px;max-width:640px;margin:0 auto}
.am-head{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:2px 2px 0}
.am-head h2{font-size:26px;font-weight:800;letter-spacing:-.03em}
.am-seg{display:grid;grid-template-columns:repeat(3,1fr);gap:2px;padding:3px;border-radius:14px;background:var(--surface-2);position:relative}
.am-seg button{height:38px;border-radius:11px;font-size:14px;font-weight:800;color:var(--muted);position:relative;z-index:1;transition:color .2s}
.am-seg button[aria-selected="true"]{color:var(--text)}
.am-seg .am-segind{position:absolute;top:3px;bottom:3px;left:3px;width:calc((100% - 6px) / 3);border-radius:11px;background:var(--seg-on,var(--surface));box-shadow:0 1px 3px rgba(0,0,0,.14);transition:transform .45s cubic-bezier(.3,1.25,.5,1)}
.am-cnt{display:inline-grid;place-items:center;min-width:18px;height:18px;border-radius:9px;background:var(--red);color:#fff;font-size:10.5px;padding:0 5px;margin-left:4px;vertical-align:1px}
.am-card{background:var(--surface);border:1px solid var(--border);border-radius:20px;box-shadow:var(--shadow);padding:14px;display:grid;gap:10px;min-width:0}
.am-card.hl{box-shadow:inset 0 0 0 1.5px var(--accent),var(--shadow)}
.am-lbl{font-size:11.5px;font-weight:800;letter-spacing:.07em;text-transform:uppercase;color:var(--muted)}
.am-row{display:flex;align-items:center;gap:10px;min-width:0}
.am-row.between{justify-content:space-between}
.am-grow{flex:1;min-width:0}
.am-t{font-weight:800;font-size:15px;line-height:1.25}
.am-s{font-size:13px;color:var(--muted);font-weight:600;line-height:1.35}
.am-s b{color:var(--text)}
.am-ell{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.am-big{font-size:20px;font-weight:800;letter-spacing:-.02em}
.am-list{display:grid;gap:2px}
.am-li{display:flex;align-items:center;gap:12px;padding:9px 4px;border-radius:14px;text-align:left;width:100%;min-width:0}
button.am-li:active{background:var(--surface-2)}
.am-av{width:36px;height:36px;font-size:15px}
.am-av.sm{width:26px;height:26px;font-size:12px}
.am-av.xs{width:18px;height:18px;font-size:9px}
.am-av.lg{width:52px;height:52px;font-size:22px}
.am-vi{width:36px;height:36px;border-radius:12px;background:var(--surface-2);display:grid;place-items:center;flex:none;font-size:18px}
.am-pill{display:inline-flex;align-items:center;gap:5px;height:24px;padding:0 9px;border-radius:99px;background:var(--surface-2);font-size:12px;font-weight:800;white-space:nowrap}
.am-pill.green{background:var(--green-bg);color:var(--green)}
.am-pill.red{background:var(--red-bg);color:var(--red)}
.am-pill.amber{background:color-mix(in srgb,var(--i-wait,#F5A524) 16%,transparent);color:color-mix(in srgb,var(--i-wait,#F5A524) 70%,var(--text))}
.am-chev{color:var(--faint);font-size:20px;font-weight:700}
.am-btns{display:flex;gap:8px;flex-wrap:wrap}
.am-btns .btn{flex:1}
.am-btn{height:42px;border-radius:13px;font-weight:800;font-size:14px;display:inline-flex;align-items:center;justify-content:center;gap:7px;padding:0 14px;background:var(--surface-2);transition:transform .15s}
.am-btn:active{transform:scale(.96)}
.am-btn.pri{background:var(--grad);color:var(--on-accent)}
.am-btn.am-del{color:var(--red);background:var(--red-bg)}.am-btn.am-ask{background:var(--red);color:#fff}
.am-btn.red{color:var(--red);background:var(--red-bg)}
.am-btn.sm{height:34px;font-size:13px;border-radius:11px;padding:0 11px}
.am-btn[disabled]{opacity:.45;pointer-events:none}
.am-chipset{display:flex;flex-wrap:wrap;gap:7px}
.am-c{height:38px;padding:0 13px;border-radius:99px;background:var(--surface-2);font-weight:700;font-size:13.5px;display:inline-flex;align-items:center;gap:6px;white-space:nowrap;transition:background .15s,color .15s,transform .15s}
.am-c:active{transform:scale(.94)}
.am-c[aria-pressed="true"]{background:var(--accent);color:var(--on-accent)}
.am-c.dash{background:transparent;border:1.5px dashed var(--faint);color:var(--muted)}
.am-c .am-av{margin-left:-8px}
.am-c input{height:30px;border:0;background:transparent;font:inherit;color:inherit;width:118px;outline:none}
.am-x{width:20px;height:20px;border-radius:50%;background:color-mix(in srgb,currentColor 18%,transparent);font-size:10px;display:grid;place-items:center;margin-right:-4px}
.am-opts{display:grid;gap:8px}
.am-opts.two{grid-template-columns:1fr 1fr}
.am-sw{width:46px;height:28px;border-radius:99px;background:var(--surface-3);position:relative;flex:none;transition:background .2s}
.am-sw::after{content:"";position:absolute;top:3px;left:3px;width:22px;height:22px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.25);transition:transform .25s cubic-bezier(.3,1.4,.5,1)}
.am-sw[aria-checked="true"]{background:var(--green)}
.am-sw[aria-checked="true"]::after{transform:translateX(18px)}
.am-info{display:flex;gap:10px;align-items:flex-start;padding:11px 13px;border-radius:14px;background:var(--surface-2);font-size:13px;font-weight:600;color:var(--muted);line-height:1.4}
.am-info .ic{flex:none;font-size:18px;margin-top:-1px}
.am-search{position:relative}
.am-search .ic{position:absolute;left:13px;top:50%;transform:translateY(-50%);color:var(--muted);font-size:18px}
.am-search .input{padding-left:40px}
.am-at{position:absolute;left:14px;top:50%;transform:translateY(-50%);font-weight:800;color:var(--muted)}
.am-grp{font-size:11.5px;font-weight:800;letter-spacing:.07em;text-transform:uppercase;color:var(--muted);margin:10px 4px 2px}
.am-ck{width:24px;height:24px;border-radius:8px;border:2px solid var(--faint);flex:none;display:grid;place-items:center;color:transparent;font-size:13px;font-weight:900;transition:background .15s,border-color .15s}
[aria-pressed="true"] > .am-ck{background:var(--accent);border-color:var(--accent);color:var(--on-accent)}
.am-radio{width:22px;height:22px;border-radius:50%;border:2px solid var(--faint);flex:none;transition:border .15s}
[aria-pressed="true"] > .am-radio{border:7px solid var(--accent)}
.am-stag > *{animation:amUp .42s var(--ease) both;animation-delay:calc(var(--i,0) * 55ms)}
@keyframes amUp{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
.am-in{animation:amUp .35s var(--ease) both}
.am-still .am-stag > *,.am-still .am-in,.am-still .am-gbar b{animation:none}
.am-gbar{height:8px;border-radius:99px;background:var(--surface-2);overflow:hidden}
.am-gbar b{display:block;height:100%;border-radius:99px;background:var(--grad);transform-origin:left;animation:amGrow .9s cubic-bezier(.2,.9,.25,1) both;animation-delay:calc(var(--i,0) * 80ms + 120ms)}
.am-gbar.big{height:12px}
@keyframes amGrow{from{transform:scaleX(0)}to{transform:none}}
.am-gas{display:grid;gap:6px;text-align:left;width:100%;padding:6px 2px}
.am-tiles{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.am-tile{display:grid;justify-items:center;gap:4px;padding:12px 6px;border-radius:16px;background:var(--surface-2);text-align:center}
.am-tile b{font-size:19px;font-weight:800;letter-spacing:-.02em}
.am-tile small{font-size:11.5px;color:var(--muted);font-weight:700;line-height:1.25}
.am-vote{position:relative;display:block;width:100%;text-align:left;border-radius:14px;background:var(--surface-2);overflow:hidden;padding:11px 12px;border:1.5px solid transparent;transition:border-color .2s}
.am-vote.on{border-color:var(--accent)}
.am-vfill{position:absolute;inset:0 auto 0 0;background:color-mix(in srgb,var(--accent) 22%,transparent);transition:width .6s cubic-bezier(.3,1.2,.5,1)}
.am-vtxt{position:relative;display:flex;align-items:center;gap:8px}
.am-vtxt b{flex:1;font-size:14px}
.am-vn{font-weight:800;font-size:14px;min-width:16px;text-align:right}
.am-faces{display:inline-flex}
.am-faces .am-av{margin-left:-6px;box-shadow:0 0 0 2px var(--surface)}
.am-faces .am-av:first-child{margin-left:0}
.am-map{display:flex;align-items:center;gap:12px;padding:10px;border-radius:16px;background:var(--surface-2);text-decoration:none;color:inherit}
.am-mini{width:54px;height:54px;border-radius:12px;overflow:hidden;flex:none;--block:color-mix(in srgb,var(--surface-3) 70%,var(--surface));--water:#9CC9F0;--street:var(--surface)}
.am-mini svg{width:100%;height:100%;display:block}
.am-go{display:inline-flex;align-items:center;gap:5px;height:34px;padding:0 11px;border-radius:11px;background:var(--surface);font-weight:800;font-size:13px;color:var(--accent-ink,var(--accent-2));white-space:nowrap}
.am-quote{font-size:14px;font-weight:600;line-height:1.45;padding:2px 2px}
.am-stars{color:#FFB800;letter-spacing:1px;font-size:13px}
.am-stars i{font-style:normal;opacity:.25}
.am-paper{background:var(--surface);border:1px solid var(--border);border-radius:16px;padding:6px;display:grid;gap:2px;box-shadow:var(--shadow)}
.am-tit{display:flex;align-items:center;gap:10px;padding:10px 8px;border-radius:12px;text-align:left;width:100%;transition:background .15s}
.am-tit.mine{background:var(--accent-soft)}
.am-tick{width:24px;height:24px;border-radius:8px;border:2px solid var(--faint);display:grid;place-items:center;color:transparent;font-weight:900;font-size:13px;flex:none;transition:all .15s}
.am-tit.mine .am-tick{background:var(--accent);border-color:var(--accent);color:var(--on-accent)}
.am-tit.pop .am-tick{animation:amTick .3s cubic-bezier(.3,1.6,.5,1)}
@keyframes amTick{0%{transform:scale(.6)}100%{transform:none}}
.am-tit b{font-size:14px;display:block}
.am-eur{font-weight:800;font-variant-numeric:tabular-nums;white-space:nowrap}
.am-total{display:flex;justify-content:space-between;padding:10px 8px 6px;border-top:1.5px dashed var(--border);margin-top:4px;font-weight:800}
.am-settle{display:flex;align-items:center;gap:8px;padding:10px;border-radius:14px;background:var(--surface-2)}
.am-arrow{color:var(--accent-ink,var(--accent-2));font-weight:900;animation:amArrow 1.4s ease-in-out infinite}
@keyframes amArrow{0%,100%{transform:translateX(-2px)}50%{transform:translateX(3px)}}
.am-ins{display:flex;align-items:center;gap:12px;text-align:left;width:100%;padding:13px 14px;border-radius:20px;background:linear-gradient(135deg,var(--accent-soft),var(--surface) 70%);border:1px solid var(--border);box-shadow:var(--shadow)}
.am-ins .ic{font-size:22px;flex:none;color:var(--accent-ink,var(--accent-2))}
.am-ins-t{flex:1;font-weight:700;font-size:14px;line-height:1.35;animation:amIns .5s var(--ease)}
@keyframes amIns{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
.am-dots{display:flex;gap:4px;flex:none}
.am-dots i{width:5px;height:5px;border-radius:50%;background:var(--faint);transition:background .3s,width .3s}
.am-dots i.on{background:var(--accent);width:12px;border-radius:3px}
.am-ban{display:flex;align-items:center;gap:12px;text-align:left;width:100%;padding:12px 14px;border-radius:20px;background:var(--surface);border:1px solid var(--border);box-shadow:var(--shadow)}
.am-ban .am-vi{background:var(--accent-soft);color:var(--accent-ink,var(--accent-2))}
.am-sheet .sheet-body{display:grid;gap:12px;align-content:start}
.am-sheet .sheet-head h3{font-size:20px;font-weight:800;letter-spacing:-.02em}
.am-sheet .sheet-head p{font-size:13px;color:var(--muted);font-weight:600}
.am-sheet .sheet-foot{display:flex;gap:10px}
.am-sheet .sheet-foot .btn{flex:1}
.am-ustate{font-size:13px;font-weight:700;min-height:18px}
.am-ustate.ok{color:var(--green)}.am-ustate.bad{color:var(--red)}
.am-hero{display:grid;justify-items:center;gap:8px;text-align:center;padding:6px 0 4px}
.am-hero .am-badges{display:flex;gap:10px}
.am-hero .am-badges span{width:50px;height:50px;border-radius:16px;display:grid;place-items:center;font-size:24px;background:var(--surface-2);animation:amFloat 3s ease-in-out infinite}
.am-hero .am-badges span:nth-child(2){animation-delay:.4s;background:var(--accent-soft)}
.am-hero .am-badges span:nth-child(3){animation-delay:.8s}
@keyframes amFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}
.am-hero h4{font-size:22px;font-weight:800;letter-spacing:-.02em}
.am-sem{display:inline-flex;align-items:center;gap:6px;font-weight:800;font-size:13px}
.am-sem i{width:12px;height:12px;border-radius:50%;background:var(--c);box-shadow:0 0 0 3px color-mix(in srgb,var(--c) 25%,transparent)}
.am-trophy{width:44px;height:44px;border-radius:14px;display:grid;place-items:center;font-size:24px;background:color-mix(in srgb,#FFB800 18%,transparent);color:#C98A00}
.am-input-row{display:flex;gap:8px}
.am-input-row .input{min-width:0}
.am-amt{font-weight:800;font-size:20px}
textarea.input{height:auto;padding:12px 14px;line-height:1.4;resize:none}
/* Mapa: sitios de amigos (círculo con su cara o inicial) y la burbuja de abajo a la izquierda para verlos */
.mpf{display:block}
.mpf .mpf-a{position:absolute;left:0;top:0;width:38px;height:38px;border-radius:50%;display:grid;place-items:center;overflow:hidden;background:var(--avc);color:#fff;font-weight:800;font-size:15px;border:2.5px solid #fff;box-shadow:0 6px 16px -4px rgba(0,0,0,.4);transition:transform .2s}
.mpf .mpf-a img{width:100%;height:100%;object-fit:cover}
.mpf::after{content:"";position:absolute;left:50%;top:33px;width:9px;height:9px;margin-left:-4.5px;background:#fff;transform:rotate(45deg);border-radius:2px;z-index:-1}
.mpf b{position:absolute;right:-7px;top:-6px;min-width:19px;height:19px;padding:0 4px;border-radius:10px;background:var(--surface);color:var(--text);font-size:11px;font-weight:800;display:grid;place-items:center;box-shadow:0 2px 6px rgba(0,0,0,.25)}
.mpf i{position:absolute;left:-6px;top:-5px;width:19px;height:19px;border-radius:50%;background:var(--surface);color:var(--text);display:grid;place-items:center;font-size:11px;font-style:normal;box-shadow:0 2px 6px rgba(0,0,0,.25)}
.dark-tiles .mpf .mpf-a{border-color:#1c1c20}.dark-tiles .mpf::after{background:#1c1c20}
.mpf:hover .mpf-a{transform:translateY(-2px)}
.am-mapbub{position:absolute;left:12px;bottom:30px;z-index:700;height:48px;border-radius:24px;padding:0 15px 0 8px;display:flex;align-items:center;gap:9px;max-width:calc(100% - 24px);color:var(--text);text-align:left;
  background:var(--mapui-bg,var(--surface));border:1px solid var(--mapui-line,var(--border));box-shadow:var(--mapui-sh,0 8px 22px -8px rgba(0,0,0,.35));-webkit-backdrop-filter:var(--mapui-blur,none);backdrop-filter:var(--mapui-blur,none);
  transition:transform .2s cubic-bezier(.3,1.3,.5,1),opacity .2s,background .2s,color .2s;-webkit-tap-highlight-color:transparent}
.am-mapbub:active{transform:scale(.95)}
.am-mapbub[aria-pressed="true"]{background:var(--grad,var(--accent));color:var(--on-accent,#fff);border-color:transparent}
[data-skin="cristal"] .am-mapbub[aria-pressed="true"]{background:var(--accent)}
.am-mapbub .am-avs{display:inline-flex;flex:none}
.am-mapbub .am-avs .am-av{width:30px;height:30px;font-size:12px;margin-left:-11px;border:2px solid var(--surface);flex:none}
.am-mapbub .am-avs .am-av:first-child{margin-left:0}
.am-mapbub span.t{font-weight:800;font-size:13.5px;line-height:1.15;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.am-mapbub small{display:block;font-weight:600;font-size:11px;opacity:.72}
.pmw:has(#pmCard:not([hidden])) .am-mapbub{opacity:0;transform:translateY(10px);pointer-events:none}
.am-empty{text-align:center;display:grid;gap:8px;justify-items:center;padding:18px 10px}
.am-empty .ic{font-size:34px;color:var(--faint)}
.am-num{font-variant-numeric:tabular-nums}
.am-photos{display:flex;gap:6px;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;margin:0 -2px;padding:2px}
.am-photos::-webkit-scrollbar{display:none}
.am-ph{flex:0 0 auto;width:132px;height:110px;border-radius:14px;overflow:hidden;scroll-snap-align:start;position:relative;background:var(--surface-2);display:block}
.am-ph img{width:100%;height:100%;object-fit:cover;display:block}
.am-photos.big .am-ph{width:86%;height:210px}
.am-ph.sel::after{content:"✓";position:absolute;top:6px;right:6px;width:24px;height:24px;border-radius:50%;background:var(--accent);color:var(--on-accent);display:grid;place-items:center;font-weight:900;font-size:13px}
.am-ph.off{opacity:.38}
.am-ph.add{border:1.5px dashed var(--faint);display:grid;place-items:center;align-content:center;gap:4px;color:var(--muted);font-weight:800;font-size:12px;width:96px;cursor:pointer}
.am-ph.add .ic{font-size:22px}
.am-acts{display:flex;align-items:center;gap:6px;flex-wrap:nowrap}
.am-acts .am-btn.sm{flex:none}
.am-like{display:inline-flex;align-items:center;gap:6px;height:34px;padding:0 11px;border-radius:11px;background:var(--surface-2);font-weight:800;font-size:13px;flex:none}
.am-like svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:2}
.am-like.on{color:#E5484D;background:color-mix(in srgb,#E5484D 13%,transparent)}
.am-like.on svg{fill:#E5484D;stroke:#E5484D}
.am-like.pop svg{animation:amLike .5s cubic-bezier(.3,1.6,.5,1)}
@keyframes amLike{0%{transform:scale(.6)}50%{transform:scale(1.35)}100%{transform:scale(1)}}
.am-with{display:flex;align-items:center;gap:6px;font-size:13px;font-weight:700;color:var(--muted)}
.am-cm{display:flex;gap:10px;align-items:flex-start;animation:amUp .35s var(--ease) both}
.am-cm .am-bub{background:var(--surface-2);border-radius:4px 16px 16px 16px;padding:8px 11px;display:grid;gap:4px;max-width:100%;min-width:0}
.am-cm .am-bub b{font-size:13px}
.am-cm .am-bub span{font-size:14px;line-height:1.35;overflow-wrap:anywhere}
.am-cm .am-bub .am-ph{width:160px;height:120px}
.am-cm small{font-size:11.5px;color:var(--faint);font-weight:700;margin-left:4px}
.am-composer{display:flex;gap:8px;align-items:center}
.am-composer .input{flex:1;height:46px}
.am-cbtn{width:46px;height:46px;border-radius:14px;background:var(--surface-2);display:grid;place-items:center;flex:none;font-size:20px;cursor:pointer}
.am-cbtn.send{background:var(--grad);color:var(--on-accent)}
.am-cprev{display:flex;align-items:center;gap:8px;font-size:12.5px;font-weight:700;color:var(--muted)}
.am-cprev .am-ph{width:56px;height:46px;border-radius:10px}
.pin.am-want{background:#fff!important;color:#0E7C86!important;box-shadow:0 0 0 2.5px #14B8C4,0 6px 14px -6px rgba(0,0,0,.5)!important}
.am-av{overflow:hidden}
.am-av img{width:100%;height:100%;object-fit:cover;display:block}
.am-lb{position:fixed;inset:0;z-index:95;background:rgba(0,0,0,.94);display:flex;flex-direction:column;opacity:0;transition:opacity .22s}
.am-lb.open{opacity:1}
.am-lb-track{flex:1;display:flex;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;overscroll-behavior:contain}
.am-lb-track::-webkit-scrollbar{display:none}
.am-lb-slide{flex:0 0 100%;scroll-snap-align:center;display:grid;place-items:center;padding:56px 0 64px;min-width:0}
.am-lb-slide img{max-width:100%;max-height:100%;object-fit:contain;transform:scale(.96);transition:transform .3s var(--ease)}
.am-lb.open .am-lb-slide img{transform:none}
.am-lb-top{position:absolute;top:0;left:0;right:0;display:flex;align-items:center;justify-content:space-between;padding:calc(10px + env(safe-area-inset-top)) 14px 10px;color:#fff;font-weight:800;font-size:14px;z-index:2}
.am-lb-x{width:44px;height:44px;border-radius:50%;background:rgba(255,255,255,.14);color:#fff;display:grid;place-items:center;padding:0}
.am-lb-x svg,.am-lb-nav svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round;display:block}
.am-lb-nav{position:absolute;top:50%;transform:translateY(-50%);width:44px;height:44px;border-radius:50%;background:rgba(255,255,255,.14);color:#fff;display:grid;place-items:center;padding:0;z-index:2}
.am-lb-nav.prev{left:10px}.am-lb-nav.next{right:10px}
.am-lb-nav[hidden]{display:none}
.am-lb-dots{position:absolute;bottom:calc(20px + env(safe-area-inset-bottom));left:0;right:0;display:flex;justify-content:center;gap:6px}
.am-lb-dots i{width:7px;height:7px;border-radius:4px;background:rgba(255,255,255,.35);transition:all .25s}
.am-lb-dots i.on{width:20px;background:#fff}
img[data-pp]{cursor:zoom-in}
.am-me-av{display:flex;align-items:center;gap:12px}
.am-me-av .am-av{width:56px;height:56px;font-size:22px}
.am-gift{display:inline-grid;place-items:center;width:22px;height:22px;border-radius:7px;background:color-mix(in srgb,var(--accent) 22%,transparent);color:var(--accent-ink,var(--accent-2));font-size:13px;flex:none}
/* Textos largos (sitios, direcciones, notas): nunca ensanchan la pantalla */
.amv,.am-card,.am-stag,.am-list,.am-paper,.am-sheet .sheet-body,.am-opts:not(.two),.am-tiles > *{grid-template-columns:minmax(0,1fr)}
.am-opts.two{grid-template-columns:repeat(2,minmax(0,1fr))}
.am-tiles{grid-template-columns:repeat(3,minmax(0,1fr))}
.amv > *,.am-stag > *,.am-card > *,.am-list > *,.am-sheet .sheet-body > *{min-width:0}
.am-t,.am-s,.am-quote,.am-tit b,.am-ins-t,.am-vtxt b{overflow-wrap:anywhere}
.am-ell{overflow-wrap:normal}
.am-pill,.am-c{max-width:100%;overflow:hidden;text-overflow:ellipsis}
.am-map,.am-ban,.am-li,.am-row,.am-settle,.am-vtxt,.am-tit{min-width:0}
.am-map .am-grow,.am-ban .am-grow{overflow:hidden}
.am-go,.am-eur,.am-vn,.am-btn,.am-chev,.am-x{flex:none}
.am-map b.am-t.am-ell{white-space:normal;display:-webkit-box!important;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow-wrap:anywhere;font-size:14px}
@media (max-width:380px){.am-go{padding:0 9px;font-size:12.5px}}
`;
const st0 = document.createElement('style'); st0.textContent = CSS; document.head.appendChild(st0);

/* ---------- Ayudantes ---------- */
const A = { st: null, uid: null, t: 0, p: null, sub: 'amigos', ins: 0, insList: [], insT: null, sheet: null, calSig: '', searchT: null };
const ic = id => icSvg(id);
const ready = () => CLOUD && !!userId && !!sb;
const ME = () => (A.st && A.st.me) || null;
const ck = k => `barometro:amigos:${k}:${userId}`;
const lsGet = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const AVC = ['#E8743B', '#7C5CE0', '#1F9E89', '#D6457A', '#3F7FE0', '#B7791F'];
const avc = u => { let x = 7; for (const c of String(u || '')) x = (x * 31 + c.charCodeAt(0)) >>> 0; return AVC[x % AVC.length]; };
const AVU = {};   // usuario → enlace de su foto de perfil
const avUrl = path => path ? `${CFG.supabaseUrl}/storage/v1/object/public/avatars/${path}` : '';
const av = (u, cls = '') => AVU[u] ? `<span class="am-av ${cls}" style="--avc:${avc(u)}"><img src="${esc(AVU[u])}" alt="" loading="lazy"></span>` : `<span class="am-av ${cls}" style="--avc:${avc(u)}">${esc(String(u || '?')[0])}</span>`;
const meAv = (cls = '') => ME() && AVU[ME().u] ? `<span class="am-av ${cls}"><img src="${esc(AVU[ME().u])}" alt=""></span>` : `<span class="am-av ${cls}" style="--avc:var(--accent);color:var(--on-accent)">${esc(String((ME() && ME().u) || '?')[0])}</span>`;
const avId = (id, cls) => id === userId ? meAv(cls) : av(uOf(id), cls);
const uOf = id => { if (id === userId) return ME() ? ME().u : 'tú'; const f = (A.st && A.st.friends || []).find(x => x.id === id); if (f) return f.u; for (const o of (A.st && A.st.outings) || []) for (const m of o.members || []) if (m.id === id && m.u) return m.u; for (const p of (A.st && A.st.plans) || []) for (const m of p.members || []) if (m.id === id && m.u) return m.u; return 'alguien'; };
const nmId = id => id === userId ? 'Tú' : '@' + uOf(id);
const friends = () => (A.st && A.st.friends) || [];
const DOW = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'], MON = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const addDays = (k, n) => { const d = parseYmd(k); d.setDate(d.getDate() + n); return ymd(d); };
function fday(k) {
  if (typeof k !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(k)) return '';
  const t = todayYmd();
  if (k === t) return 'hoy'; if (k === addDays(t, 1)) return 'mañana'; if (k === addDays(t, -1)) return 'ayer';
  const d = parseYmd(k); return `${DOW[d.getDay()]} ${d.getDate()} ${MON[d.getMonth()]}`;
}
const fwhen = (day, time) => `${fday(day)}${time ? ' a las ' + time : ''}`;
const stars = n => n ? '★'.repeat(n) + `<i>${'★'.repeat(5 - n)}</i>` : '';
const ago = iso => { const s = (Date.now() - Date.parse(iso)) / 1000; if (s < 3600) return `hace ${Math.max(1, Math.round(s / 60))} min`; if (s < 86400) return `hace ${Math.round(s / 3600)} h`; const d = Math.round(s / 86400); return d === 1 ? 'ayer' : d < 7 ? `hace ${d} días` : fday(String(iso).slice(0, 10)); };
const typeIc = t => ic(t === 'cafe' ? 'cafeteria' : TYPES[t] ? t : 'bar');
const mapsLink = p => p.lat != null && !p.address ? `https://www.google.com/maps/search/?api=1&query=${p.lat}%2C${p.lon}`
  : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent((p.place || p.name || '') + (p.address ? ', ' + p.address : ''))}`;
const MINIMAP = '<svg viewBox="0 0 60 60" aria-hidden="true"><rect width="60" height="60" fill="var(--block)"/><path d="M38 60 L60 40 L60 60Z" fill="var(--water)"/><g stroke="var(--street)" stroke-width="3" fill="none"><path d="M0 18 L60 10"/><path d="M0 42 L60 30"/><path d="M18 0 L26 60"/><path d="M44 0 L40 60"/></g><circle cx="31" cy="27" r="7" fill="var(--accent)" stroke="#fff" stroke-width="2.5"/></svg>';
const mapCard = p => `<a class="am-map" href="${esc(mapsLink(p))}" target="_blank" rel="noopener"><span class="am-mini">${MINIMAP}</span><span class="am-grow"><b class="am-t am-ell" style="display:block">${esc(p.place || p.name)}</b><span class="am-s am-ell" style="display:block">${esc(p.address || 'Abrir en Google Maps')}</span></span><span class="am-go">${ic('pin')} Cómo llegar</span></a>`;
async function rpc(fn, args) { const r = await sb.rpc(fn, args || {}); if (r.error) throw r.error; return r.data; }
function netErr(e) { console.warn(e); toast(navigator.onLine === false ? '📴 Sin conexión: inténtalo cuando vuelva' : '⚠️ No se pudo hacer. Inténtalo de nuevo'); }
async function flushPush() {
  try {
    const { data } = await sb.auth.getSession(); const t = data && data.session && data.session.access_token; if (!t) return;
    fetch(`${CFG.supabaseUrl}/functions/v1/amigos-push`, { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + t, apikey: CFG.supabaseAnonKey }, body: '{}' }).catch(() => {});
  } catch (e) {}
}
// Los números cuentan hasta su valor; al cambiar (marcar un plato, añadir un pago) van del anterior al nuevo
const CV = {};
function countUp(root, still) {
  (root || document).querySelectorAll('[data-count]').forEach(el => {
    const to = +el.dataset.count, f = el.dataset.fmt, t0 = performance.now(), k0 = el.dataset.ck, from = k0 && CV[k0] != null ? CV[k0] : still ? to : 0;
    if (k0) CV[k0] = to;
    const fmt = v => f === 'eur' ? eur(v) : f === 'pct' ? (to >= 0 ? '+' : '−') + Math.abs(Math.round(v)) + ' %' : f === 'dec' ? fmtNum(v, 1) : String(Math.round(v));
    if (from === to) { el.textContent = fmt(to); return; }
    const step = now => { const k = Math.min(1, (now - t0) / 650), e = 1 - Math.pow(1 - k, 3); el.textContent = fmt(from + (to - from) * e); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  });
}
const sortFriends = list => { const n = {}; for (const v of state.visits) for (const f of v.friends || []) n[f.id] = (n[f.id] || 0) + 1; return list.slice().sort((a, b) => (n[b.id] || 0) - (n[a.id] || 0) || a.u.localeCompare(b.u)); };
function timesWith(id) { let n = 0; for (const v of state.visits) if (v.friends && v.friends.some(f => f.id === id)) n++; return n; }

/* ---------- Datos del servidor ---------- */
function resetIfUserChanged() {
  if (A.uid === userId) return;
  A.uid = userId; A.st = userId ? lsGet(ck('st'), null) : null; A.t = 0; A.calSig = ''; A.sub = 'amigos';
  sigLoad();
}
// Los enlaces firmados de las fotos se guardan lo que les queda de su hora: al volver a abrir la app no hay que pedirlos otra vez
function sigLoad() {
  const o = userId ? lsGet(ck('sig'), null) : null, now = Date.now();
  [PH, MPH].forEach(c => Object.keys(c).forEach(k => delete c[k]));
  if (o) [[o.p, PH], [o.m, MPH]].forEach(([src, c]) => Object.entries(src || {}).forEach(([k, v]) => { if (v && v.u && v.exp > now + 120e3) c[k] = v; }));
}
let sigT = 0;
function sigSave() {
  clearTimeout(sigT);
  sigT = setTimeout(() => { if (!userId) return; const now = Date.now(), pick = c => Object.fromEntries(Object.entries(c).filter(([, v]) => v.exp > now + 120e3).slice(-250)); lsSet(ck('sig'), { p: pick(PH), m: pick(MPH) }); }, 1000);
}
async function refresh(force, minAge = 15000) {
  resetIfUserChanged();
  if (!ready()) return;
  if (A.p) return force ? (A.again || (A.again = A.p.then(() => { A.again = null; return refresh(true, minAge); }))) : A.p;   // forzada: espera a la que va y pide otra con lo nuevo
  if (!force && Date.now() - A.t < minAge) return;
  const uid = userId;
  A.p = (async () => {
    try {
      const st = await rpc('amigos_state');
      if (uid !== userId) return;
      A.st = st; A.t = Date.now(); lsSet(ck('st'), st);
      afterState();
    } catch (e) { console.warn('amigos', e); A.fail = Date.now(); }
    finally { A.p = null; }
  })();
  return A.p;
}
function afterState() {
  const st = A.st || {};
  for (const k of ['outings', 'plans', 'challenges']) (st[k] || []).forEach(x => { if (!x.members) x.members = []; }); // un reto sin miembros llega como null
  [st.me].concat(st.friends || [], st.req_in || []).forEach(x => { if (x && x.u) { if (x.avatar) AVU[x.u] = avUrl(x.avatar); else delete AVU[x.u]; } });
  updateBadge(); renderInicio(); renderSettings();
  $('#fabQuedar').hidden = !ready(); { const fp = document.getElementById('fabPost'); if (fp) fp.hidden = !ready(); }
  if (typeof renderUsuals === 'function') { renderUsuals.sig = null; renderUsuals(); }
  const sig = JSON.stringify(calMarksRaw());
  if (sig !== A.calSig) { A.calSig = sig; renderCalendar(); }
  if (document.body.dataset.tab === 'amigos') renderView();
  if (A.sheet && A.sheet.live && !A.sheet.el.contains(document.activeElement)) renderSheet();
  formSync();
  if (A.t) { autoAccept(); backfillSharer(); retryOutings(); setTimeout(recompressMine, 4000); }
  try { updateChallengeColor(); } catch (e) { console.warn('retos', e); } maybeTour(); maybeAskUsername(); handleUrl();
  renderWantsBox();
  if (A.mapOn() && typeof scheduleMap === 'function') scheduleMap();
  emit();
}

/* ---------- Pestaña Amigos: contador ---------- */
function inbox() {
  const st = A.st; if (!st || !st.me) return { outs: [], invs: [], polls: [], reqs: [], after: [] };
  const t = todayYmd();
  const outs = (st.outings || []).filter(o => o.owner !== userId && (o.members || []).some(m => m.id === userId && m.status === 'pending') && !state.visits.some(v => v.outingId === o.id));
  const live = (st.plans || []).filter(p => p.status === 'open');
  const invs = live.filter(p => p.day && p.day >= t && p.owner !== userId && myResp(p) === 'pending');
  const polls = live.filter(p => !p.day && p.options);
  const after = live.filter(p => p.day && p.day < t && myResp(p) === 'yes' && !p.outing_id && !lsGet(ck('after:' + p.id), false));
  return { outs, invs, polls, reqs: st.req_in || [], after };
}
const myResp = p => { const m = (p.members || []).find(x => x.id === userId); return m ? m.r : null; };
function updateBadge() {
  const b = inbox(), polls = b.polls.filter(p => p.owner !== userId && !((p.members.find(m => m.id === userId) || {}).votes || []).length);
  const n = b.outs.length + b.invs.length + polls.length + b.reqs.length + b.after.length;
  $('#amDot').textContent = n ? String(n > 9 ? '9+' : n) : '';
  return n;
}

/* ---------- Vista Amigos ---------- */
function renderView() {
  const el = $('#amigosView'); if (!el) return;
  resetIfUserChanged();
  let html;
  if (!CLOUD) html = head(false) + `<div class="am-card am-empty">${ic('grupo')}<div class="am-t">Amigos necesita una cuenta</div><div class="am-s">Con la versión con cuenta puedes compartir salidas, quedar y recomendar sitios.</div></div>`;
  else if (!userId) html = head(false) + `<div class="am-card am-empty">${ic('usuario')}<div class="am-t">Entra con tu cuenta</div></div>`;
  else if (!A.st) html = head(false) + `<div class="am-card am-empty"><span class="spinner"></span><div class="am-s">Cargando…</div></div>`;
  else if (!ME()) html = head(false) + `<div class="am-card">${userForm(false)}</div>`;
  else html = head(true) + seg() + `<div class="am-stag" style="display:grid;gap:14px">${A.sub === 'tablon' ? tablon() : A.sub === 'retos' ? retos() : amigosList()}</div>`;
  const y = window.scrollY, still = !A.anim; A.anim = false;
  if (still && el.__html === html) return;
  el.__html = html;
  el.classList.toggle('am-still', still);
  el.innerHTML = html;
  window.scrollTo(0, y);
  const ind = el.querySelector('.am-segind'); if (ind) ind.style.transform = `translateX(${['amigos', 'tablon', 'retos'].indexOf(A.sub) * 100}%)`;
  countUp(el, still);
  fillPhotos(el);
  if (!ME() && A.st) bindUserForm(el);
}
function head(full) {
  const btn = !full ? '' : A.sub === 'tablon' ? `<button type="button" class="am-btn pri sm" data-am="recommend">${ic('favorito')} Recomendar</button>`
    : A.sub === 'retos' ? `<button type="button" class="am-btn pri sm" data-am="newreto">${ic('trofeo')} Crear reto</button>`
    : `<button type="button" class="am-btn pri sm" data-am="add">${ic('usuario')} Añadir</button>`;
  return `<div class="am-head"><h2>Amigos</h2>${btn}</div>`;
}
function seg() {
  const b = inbox(), n = updateBadge();
  return `<div class="am-seg" role="tablist" aria-label="Apartados de Amigos"><span class="am-segind" aria-hidden="true"></span>${[['amigos', 'Amigos', n], ['tablon', 'Tablón', 0], ['retos', 'Retos', 0]].map(([k, l, c]) => `<button type="button" role="tab" data-am="sub" data-v="${k}" aria-selected="${A.sub === k}">${l}${c ? `<span class="am-cnt">${c}</span>` : ''}</button>`).join('')}</div>`;
}
function amigosList() {
  const me = ME(), b = inbox();
  let h = `<section class="am-card" style="--i:0"><div class="am-row">${meAv()}<div class="am-grow"><div class="am-t am-ell">@${esc(me.u)}</div><div class="am-s am-ell">Tu usuario · así te encuentran</div></div><button type="button" class="am-btn sm" data-am="invite">${ic('compartir')} Invitar</button></div></section>`;
  let i = 1;
  b.after.forEach(p => { h += afterCard(p, i++); });
  b.outs.forEach(o => { h += outCard(o, i++); });
  b.invs.forEach(p => { h += inviteCard(p, i++); });
  b.polls.forEach(p => { h += pollCard(p, i++); });
  if (b.reqs.length) h += `<section class="am-card" style="--i:${i++}"><div class="am-lbl">Solicitudes</div>${b.reqs.map(r => `<div class="am-row">${av(r.u)}<div class="am-grow"><div class="am-t">@${esc(r.u)}</div><div class="am-s">quiere ser tu amigo</div></div><button type="button" class="am-btn pri sm" data-am="reqok" data-id="${r.id}">Aceptar</button><button type="button" class="am-btn sm" data-am="reqno" data-id="${r.id}" aria-label="Rechazar">✕</button></div>`).join('')}</section>`;
  h += plansCard(i++);
  const fr = sortFriends(friends());
  h += `<section class="am-card" style="--i:${i++}"><div class="am-row between"><span class="am-t">Tus amigos</span><span class="am-s">${fr.length}</span></div>`;
  if (!fr.length) h += `<div class="am-empty" style="padding:8px">${ic('grupo')}<div class="am-s">Busca a tus amigos por su usuario o mándales tu enlace.</div><button type="button" class="am-btn pri" data-am="add">${ic('usuario')} Añadir amigos</button></div>`;
  else h += `<div class="am-list">${fr.map(f => { const n = timesWith(f.id), bal = balanceWith(f); return `<button type="button" class="am-li" data-am="friend" data-id="${f.id}">${av(f.u)}<div class="am-grow"><div class="am-t am-ell">@${esc(f.u)}</div><div class="am-s">${n ? `${n} ${n === 1 ? 'salida' : 'salidas'} juntos` : 'Aún no habéis salido juntos'}</div></div>${bal > 0.004 ? `<span class="am-pill green">Te debe ${eur(bal)}</span>` : bal < -0.004 ? `<span class="am-pill amber">Le debes ${eur(-bal)}</span>` : ''}<span class="am-chev">›</span></button>`; }).join('')}</div>`;
  const out = (A.st.req_out || []);
  if (out.length) h += `<div class="am-s">Esperando respuesta: ${out.map(r => '@' + esc(r.u)).join(', ')}</div>`;
  h += `</section>`;
  h += gastoCard(i++);
  h += `<button type="button" class="am-ban" data-am="night" style="--i:${i++}"><span class="am-vi">${ic('deben')}</span><span class="am-grow"><span class="am-t" style="display:block">Cuentas de la noche</span><span class="am-s">¿Habéis pagado varios? Apunta quién pagó qué y te dice cómo quedar en paz.</span></span><span class="am-chev">›</span></button>`;
  h += `<div class="am-info" style="--i:${i++}">${ic('candado')}<span>Tus amigos no ven tus salidas ni lo que gastas. Solo lo que compartes tú con ellos.</span></div>`;
  return h;
}

/* ---------- Deudas entre amigos ---------- */
function owedByFriend(f) { // lo que te debe (de tus visitas con "Pagué yo")
  let s = 0; const k = norm('@' + f.u);
  for (const v of state.visits) for (const d of v.debts || []) if (!d.paid && norm(d.who) === k) s += d.amount;
  return round2(s);
}
function iOwe(f) { // lo que le debes (salidas suyas en las que pagó él)
  let s = 0; const out = [];
  for (const o of (A.st && A.st.outings) || []) {
    if (o.owner !== f.id) continue;
    const m = (o.members || []).find(x => x.id === userId);
    if (!m || m.status !== 'saved' || m.paid) continue;
    if (o.split === 'night') { const t = nightCalc(o).tr.filter(x => x.from === userId && x.to === f.id); t.forEach(x => { s += x.v; out.push({ o, v: x.v }); }); }
    else if (o.paid && +m.share > 0) { s += +m.share; out.push({ o, v: +m.share }); }
  }
  return { total: round2(s), list: out };
}
const balanceWith = f => round2(owedByFriend(f) - iOwe(f).total);

/* ---------- Tarjetas: salidas que te comparten ---------- */
function outShare(o) {
  if (o.split === 'treat') return 0;
  const m = (o.members || []).find(x => x.id === userId) || {};
  if (o.split === 'items') return ticketCalc(o)[userId] || 0;
  if (o.split === 'night') return nightCalc(o).each;
  return m.share != null ? +m.share : null;
}
function outCard(o, i) {
  const share = outShare(o), others = (o.members || []).filter(m => m.id !== userId && m.id !== o.owner && m.status !== 'declined');
  const what = o.split === 'treat' ? `cuenta de ${eur(+o.total || 0)} · <b>corre de su cuenta</b> · 0,00 € para ti` : o.split === 'items' ? 'marca lo que tomaste en el ticket' : o.split === 'night' ? `cuentas de la noche · tu parte <b>${eur(share)}</b>`
    : share != null ? `cuenta de ${eur(+o.total || 0)} · <b>tu parte ${eur(share)}</b>${o.paid ? ` · se la debes a @${esc(uOf(o.owner))}` : ''}` : 'pon tu importe al guardarla';
  const tr = o.split === 'night' ? nightCalc(o).tr.filter(t => t.from === userId || t.to === userId) : [];
  return `<section class="am-card hl" style="--i:${i}"><div class="am-lbl">${o.split === 'night' ? 'Cuentas de la noche' : o.split === 'treat' ? 'Te han invitado' : 'Te han añadido a una salida'}</div>
    <div class="am-row">${av(uOf(o.owner))}<div class="am-grow"><div class="am-t am-ell">@${esc(uOf(o.owner))} · ${esc(o.place || TYPES[o.type].label)}</div><div class="am-s">${fday(o.date)}${others.length ? ' · también ' + others.map(m => '@' + esc(m.u)).join(', ') : ''} · ${what}</div></div></div>
    ${tr.map(t => `<div class="am-settle">${pAv(t.from, 'sm')}<span class="am-arrow">→</span>${pAv(t.to, 'sm')}<span class="am-grow am-s"><b>${esc(pName(t.from))}</b> ${t.from === userId ? 'pagas' : 'paga'} a <b>${esc(pName(t.to))}</b></span><b class="am-eur">${eur(t.v)}</b></div>`).join('')}
    ${share == null ? `<div class="am-input-row"><input class="input am-amt" id="amOutAmt-${o.id}" inputmode="decimal" placeholder="Tu importe" aria-label="Tu importe"><span class="am-t" style="align-self:center">€</span></div>` : ''}
    <div class="am-btns">${o.split === 'items' ? `<button type="button" class="am-btn pri" data-am="tkopen" data-id="${o.id}">${ic('ticket')} Marcar lo mío</button>` : `<button type="button" class="am-btn pri" data-am="outok" data-id="${o.id}">${ic('calendario')} Guardar en mi calendario</button>`}<button type="button" class="am-btn" data-am="outno" data-id="${o.id}">No fui</button></div></section>`;
}
// Tu visita de esa noche con quien comparte la salida (la apuntaste tú: «Me invitaron», o la apuntasteis los dos)
function ownVisitFor(o) {
  const mine = new Set(((A.st && A.st.outings) || []).filter(x => x.owner === userId).map(x => x.id));
  const c = state.visits.filter(v => !v.pending && v.date === o.date && (!v.outingId || mine.has(v.outingId)) && (v.friends || []).some(f => f.id === o.owner));
  return c.find(v => v.type === o.type) || c[0] || null;
}
function saveOuting(o, share, claims) {
  if (state.visits.some(v => v.outingId === o.id)) return null;
  const own = ownVisitFor(o);
  if (own) {
    if (!own.outingId) { own.outingId = o.id; const f = own.friends.find(x => x.id === o.owner); if (f) { f.o = 1; if (o.split === 'treat' && own.split === 'guest') f.inv = 1; } persist(); sync.push({ kind: 'upsert', v: { ...own } }); render(); }
    rpc('outing_respond', { oid: o.id, accept: true, p_share: own.amount, p_claims: claims || null }).then(refreshSoon).catch(() => {});
    return own;
  }
  const ppl = (o.members || []).filter(m => m.status !== 'declined');
  const v = sanitizeVisit({ id: uid(), date: o.date, type: o.type, amount: round2(share || 0), place: o.place || '', createdAt: Date.now(),
    total: +o.total > 0 ? +o.total : null, people: Math.max(ppl.length + (o.split === 'night' ? (o.items || []).length : 0), 1),
    split: o.split === 'treat' ? 'guest' : o.split === 'equal' || o.split === 'night' ? 'equal' : o.split === 'items' ? 'items' : null,
    friends: ppl.filter(m => m.id !== userId).map(m => ({ id: m.id, u: m.u || uOf(m.id), ...(m.id === o.owner ? { o: 1 } : {}), ...(m.id === o.owner && o.split === 'treat' ? { inv: 1 } : {}) })), outingId: o.id, moment: null });
  if (o.split === 'night') v.debts = nightCalc(o).tr.filter(t => t.to === userId).map(t => ({ who: t.from === userId ? 'Tú' : typeof t.from === 'string' && UUID_RE.test(t.from) ? '@' + uOf(t.from) : String(t.from), amount: round2(t.v), paid: false }));
  if (v.place) v.placeId = ensurePlace(v.place, { type: v.type, lat: o.lat, lon: o.lon, address: o.address || '' });
  state.visits.push(v); persist(); sync.push({ kind: 'upsert', v: { ...v } });
  render();
  rpc('outing_respond', { oid: o.id, accept: true, p_share: share, p_claims: claims || null }).then(refreshSoon).catch(() => {});
  return v;
}
const refreshSoon = () => setTimeout(() => refresh(true), 250);
function autoAccept() {
  const me = ME(); if (!me || !me.auto) return;
  inbox().outs.forEach(o => { const s = outShare(o); if (s != null && o.split !== 'items') { const v = saveOuting(o, s); if (v) toast(`${IC.calendario} Guardada en tu calendario: ${o.place || TYPES[o.type].label} · ${eur(s)}`); } });
}

/* ---------- Ticket compartido ---------- */
function claimsOf(o, id) { const m = (o.members || []).find(x => x.id === id); return (m && m.claims || []).map(Number); }
function ticketCalc(o, mine) {
  const ppl = (o.members || []).filter(m => m.status !== 'declined').map(m => m.id), res = {}; let free = 0;
  ppl.forEach(p => res[p] = 0);
  (o.items || []).forEach((it, i) => {
    const who = ppl.filter(p => (p === userId && mine ? mine : claimsOf(o, p)).includes(i));
    if (!who.length) free += +it.p || 0; else who.forEach(w => res[w] += (+it.p || 0) / who.length);
  });
  ppl.forEach(p => res[p] = round2(res[p] + free / Math.max(1, ppl.length)));
  return res;
}
function ticketSheet(o) {
  A.tk = A.tk && A.tk.id === o.id ? A.tk : { id: o.id, mine: claimsOf(o, userId) };
  const mine = A.tk.mine, t = ticketCalc(o, mine), tot = (o.items || []).reduce((a, x) => a + (+x.p || 0), 0);
  const ppl = (o.members || []).filter(m => m.status !== 'declined');
  return sheetWrap(`Ticket de ${esc(o.place || TYPES[o.type].label)}`, `${eur(tot)} · leído de la foto de @${esc(uOf(o.owner))}`,
    `<div class="am-s">Toca lo que has tomado tú. Lo compartido se divide entre quien lo marque y lo que nadie marca se reparte entre todos.</div>
    <div class="am-paper am-stag">${(o.items || []).map((it, i) => { const who = ppl.filter(p => (p.id === userId ? mine : claimsOf(o, p.id)).includes(i)); return `<button type="button" class="am-tit${mine.includes(i) ? ' mine' : ''}${A.pop === i ? ' pop' : ''}" data-am="tk" data-i="${i}" style="--i:${Math.min(i, 12)}"><span class="am-tick">✓</span><span class="am-grow"><b>${esc(it.n)}</b><span class="am-faces">${who.map(p => avId(p.id, 'xs')).join('') || '<small class="am-s">Nadie</small>'}</span></span><span class="am-eur">${eur(+it.p)}</span></button>`; }).join('')}
      <div class="am-total"><span>Total</span><b>${eur(tot)}</b></div></div>
    <div class="am-tiles am-stag">${ppl.slice(0, 6).map((p, i) => `<div class="am-tile" style="--i:${i}">${avId(p.id, 'sm')}<b class="am-num" data-count="${t[p.id] || 0}" data-fmt="eur" data-ck="tk${o.id}${p.id}">${eur(t[p.id] || 0)}</b><small>${nmId(p.id)}</small></div>`).join('')}</div>`,
    `<button type="button" class="btn primary" data-am="tkdone" data-id="${o.id}">Listo · tu parte ${eur(t[userId] || 0)}</button>`);
}

/* ---------- Invitaciones, votaciones y planes ---------- */
function inviteCard(p, i) {
  const others = (p.members || []).filter(m => m.id !== userId && m.id !== p.owner && m.r === 'yes');
  return `<section class="am-card hl" style="--i:${i}"><div class="am-lbl">Te invitan · día y hora ya decididos</div>
    <div class="am-row">${av(uOf(p.owner))}<div class="am-grow"><div class="am-t am-ell">@${esc(uOf(p.owner))} · ${esc(p.place)}</div><div class="am-s">${fwhen(p.day, p.time)}${others.length ? ' · también ' + others.map(m => '@' + esc(m.u)).join(', ') : ''}</div></div></div>
    ${mapCard(p)}
    <div class="am-btns"><button type="button" class="am-btn pri" data-am="rsvp" data-id="${p.id}" data-v="yes">${ic('visto')} Voy</button><button type="button" class="am-btn" data-am="rsvp" data-id="${p.id}" data-v="no">No puedo</button></div></section>`;
}
function pollCard(p, i) {
  const mine = ((p.members || []).find(m => m.id === userId) || {}).votes || [], own = p.owner === userId;
  const n = Math.max(2, (p.members || []).length);
  const opts = (p.options || []).map((o, k) => ({ ...o, k, who: (p.members || []).filter(m => (m.votes || []).map(Number).includes(k)) }));
  return `<section class="am-card${own ? '' : ' hl'}" style="--i:${i}"><div><div class="am-lbl">Plan por decidir · ${own ? 'lo propusiste tú' : 'de @' + esc(uOf(p.owner))}</div><div class="am-t">¿Cuándo vamos a ${esc(p.place)}?</div><div class="am-s">Marca todas las opciones que te vayan bien${own ? '. Cuando votéis, eliges' : ''}.</div></div>
    <div class="am-stag" style="display:grid;gap:8px">${opts.map(o => `<button type="button" class="am-vote${mine.map(Number).includes(o.k) ? ' on' : ''}" data-am="vote" data-id="${p.id}" data-i="${o.k}" style="--i:${o.k}"><span class="am-vfill" style="width:${o.who.length / n * 100}%"></span><span class="am-vtxt"><b>${fday(o.d)} · ${esc(o.t)}</b><span class="am-faces">${o.who.map(m => avId(m.id, 'xs')).join('')}</span><span class="am-vn">${o.who.length}</span></span></button>`).join('')}</div>
    ${own ? `<button type="button" class="am-btn pri" data-am="pollclose" data-id="${p.id}">Elegir el más votado y crear el plan</button>` : ''}</section>`;
}
function upcoming() {
  const t = todayYmd();
  return ((A.st && A.st.plans) || []).filter(p => p.status === 'open' && p.day && p.day >= t && (p.owner === userId || myResp(p) === 'yes'));
}
const RS = { yes: ['Va', 'green'], no: ['No puede', 'red'], pending: ['Sin responder', ''] };
function plansCard(i) {
  const list = upcoming();
  return `<section class="am-card" style="--i:${i}"><div class="am-row between"><span class="am-t">Próximos planes</span><button type="button" class="am-btn sm" data-am="quedar">${ic('calendario')} Quedar</button></div>
    ${list.length ? `<div class="am-list">${list.map(p => `<button type="button" class="am-li" data-am="plan" data-id="${p.id}"><span class="am-vi">${typeIc(p.type)}</span><div class="am-grow"><div class="am-t am-ell">${esc(p.place)}</div><div class="am-s">${fwhen(p.day, p.time)}</div><div class="am-chipset" style="margin-top:5px;gap:4px">${p.members.filter(m => m.id !== userId).map(m => `<span class="am-pill ${RS[m.r][1]}">${av(m.u, 'xs')}@${esc(m.u)} · ${RS[m.r][0].toLowerCase()}</span>`).join('')}</div></div><span class="am-chev">›</span></button>`).join('')}</div>`
      : `<div class="am-s">Propón sitio, día y hora y a tus amigos les llega para decir si van.</div>`}</section>`;
}
function planById(id) { return ((A.st && A.st.plans) || []).find(p => p.id === id); }
function planSheet(p) {
  const own = p.owner === userId, r = myResp(p), t = todayYmd();
  const ed = A.planEdit === p.id;
  return sheetWrap(esc(p.place), `${p.day ? fwhen(p.day, p.time) : 'Por decidir'} · ${own ? 'lo propusiste tú' : 'te invitó @' + esc(uOf(p.owner))}`,
    `${p.status === 'cancelled' ? `<div class="am-info">${ic('aviso')}<span>Este plan se ha cancelado.</span></div>` : ''}
    ${!p.day && p.options ? pollCard(p, 0) : ''}
    <section class="am-card"><div class="am-lbl">Quién va</div><div class="am-list">${p.members.map(m => `<div class="am-li">${avId(m.id)}<div class="am-grow"><div class="am-t">${nmId(m.id)}</div></div><span class="am-pill ${RS[m.r][1]}">${m.id === userId ? (m.r === 'yes' ? 'Vas' : m.r === 'no' ? 'No vas' : 'Sin responder') : RS[m.r][0]}</span></div>`).join('')}</div>${mapCard(p)}</section>
    ${!own && p.status === 'open' && p.day ? (r === 'yes'
      ? `<div class="am-row"><span class="am-pill green">${ic('visto')} Vas</span><span class="am-grow"></span><button type="button" class="am-btn red" data-am="rsvp" data-id="${p.id}" data-v="no">Me rajo</button></div>`
      : r === 'no' ? `<div class="am-row"><span class="am-pill red">No vas</span><span class="am-grow"></span><button type="button" class="link-btn" data-am="rsvp" data-id="${p.id}" data-v="yes">Al final sí puedo</button></div>`
      : `<div class="am-btns"><button type="button" class="am-btn pri" data-am="rsvp" data-id="${p.id}" data-v="yes">${ic('visto')} Voy</button><button type="button" class="am-btn" data-am="rsvp" data-id="${p.id}" data-v="no">No puedo</button></div>`) : ''}
    ${own && p.status === 'open' && ed ? `<section class="am-card"><div class="am-t">Nuevo día y hora</div><div class="am-input-row"><input class="input" type="date" id="amEdDay" value="${esc(p.day || t)}" min="${t}"><input class="input" type="time" id="amEdTime" value="${esc(p.time || '21:00')}" style="max-width:130px"></div><button type="button" class="am-btn pri" data-am="planedit" data-id="${p.id}">Guardar y avisar</button></section>` : ''}
    ${p.day && p.day <= t && p.status === 'open' && (own || r === 'yes') && !p.outing_id ? `<button type="button" class="am-btn pri" data-am="after" data-id="${p.id}">${ic('anadir')} Apuntar la salida</button>` : ''}`,
    own && p.status === 'open' ? `<button type="button" class="btn soft" data-am="planeditopen" data-id="${p.id}">Cambiar día u hora</button><button type="button" class="btn danger" data-am="plancancel" data-id="${p.id}">${A.cancelAsk === p.id ? '¿Seguro? Cancelar' : 'Cancelar plan'}</button>`
      : p.day ? `<button type="button" class="btn soft" data-am="dayopen" data-v="${p.day}">${ic('calendario')} Ver el día</button>` : '');
}

/* ---------- ¿Al final fuisteis? ---------- */
function afterCard(p, i) {
  return `<button type="button" class="am-ban hl" data-am="after" data-id="${p.id}" style="--i:${i};box-shadow:inset 0 0 0 1.5px var(--accent),var(--shadow)"><span class="am-vi">${typeIc(p.type)}</span><span class="am-grow"><span class="am-t" style="display:block">¿Al final fuisteis a ${esc(p.place)}?</span><span class="am-s">${fwhen(p.day, p.time)} · apúntalo en un momento</span></span><span class="am-chev">›</span></button>`;
}
function afterSheet(p) {
  const S = A.after = A.after && A.after.id === p.id ? A.after : { id: p.id, went: true, with: Object.fromEntries(p.members.filter(m => m.id !== userId && m.r === 'yes').map(m => [m.id, true])), amount: '', pay: 'equal', invBy: p.owner !== userId ? p.owner : null };
  const { came, n, mine } = afterCalc(p);
  const budget = +lsGet(ck('budget:' + p.id), 0);
  return sheetWrap('¿Al final fuisteis?', `Habíais quedado en ${esc(p.place)} ${fwhen(p.day, p.time)}`,
    `<div class="am-opts two"><button type="button" class="am-opt am-c" style="height:auto;padding:12px;display:grid;text-align:left;border-radius:16px;white-space:normal" data-am="went" data-v="1" aria-pressed="${S.went}"><b>Sí, fuimos</b><small>La apunto como salida</small></button><button type="button" class="am-opt am-c" style="height:auto;padding:12px;display:grid;text-align:left;border-radius:16px;white-space:normal" data-am="went" data-v="0" aria-pressed="${!S.went}"><b>No, al final no</b><small>Se quita el aviso</small></button></div>
    ${S.went ? `<section class="am-card"><div class="am-t">¿Quién vino?</div><div class="am-s">Vienen marcados los que dijeron que sí.</div><div class="am-chipset">${p.members.filter(m => m.id !== userId).map(m => `<button type="button" class="am-c" data-am="came" data-id="${m.id}" aria-pressed="${!!S.with[m.id]}">${av(m.u, 'sm')}@${esc(m.u)}</button>`).join('')}</div></section>
    <section class="am-card"><div class="am-t">¿Cuánto fue la cuenta?</div><div class="am-input-row"><input class="input am-amt" id="amAfterAmt" inputmode="decimal" placeholder="0" value="${esc(S.amount)}" aria-label="Importe"><span class="am-t" style="align-self:center">€</span></div>
      ${n > 1 ? `<div class="am-t" style="font-size:14px;margin-top:12px">¿Quién pagó?</div><div class="am-chipset">${AFTER_PAY.map(([k, t]) => `<button type="button" class="am-c" data-am="afterpay" data-v="${k}" aria-pressed="${S.pay === k}">${t}</button>`).join('')}</div>
      ${S.pay === 'guest' ? `<div class="am-chipset" style="margin-top:6px">${came.map(m => `<button type="button" class="am-c" data-am="afterinv" data-id="${m.id}" aria-pressed="${S.invBy === m.id}">${av(m.u, 'sm')}@${esc(m.u)}</button>`).join('')}</div>` : ''}` : ''}
      <div class="am-info" id="amAfterInfo">${ic('deben')}<span>${afterInfo(p)}</span></div></section>
    ${budget ? budgetCmp(budget, mine) : ''}` : ''}`,
    S.went ? `<button type="button" class="btn primary" data-am="aftersave" data-id="${p.id}">Apuntar la salida</button>` : `<button type="button" class="btn soft" data-am="afterdrop" data-id="${p.id}">Quitar el aviso</button>`);
}
const AFTER_PAY = [['equal', 'A partes iguales'], ['me', 'Pagué yo, me deben'], ['treat', 'Invito yo'], ['guest', 'Me invitaron'], ['each', 'Cada uno lo suyo']];
function afterCalc(p) {
  const S = A.after, came = p.members.filter(m => m.id !== userId && S.with[m.id]), n = 1 + came.length, amt = parseAmount(S.amount) || 0;
  const pay = n > 1 ? S.pay : 'each';
  if (pay === 'guest' && !came.some(m => m.id === S.invBy)) S.invBy = came[0] ? came[0].id : null;
  const mine = pay === 'treat' || pay === 'each' ? amt : pay === 'guest' ? 0 : round2(amt / n);
  return { came, n, amt, pay, mine };
}
function afterInfo(p) {
  const { came, pay, mine, n } = afterCalc(p), who = came.map(m => '@' + esc(m.u)).join(' y '), by = came.find(m => m.id === A.after.invBy);
  if (n === 1) return `Tu gasto: <b>${eur(mine)}</b>`;
  if (pay === 'treat') return `Tu gasto: <b>${eur(mine)}</b> (la cuenta entera) · a ${who} le llega «Te ha invitado»`;
  if (pay === 'guest') return `Se guarda con 0 € y «Te invitó @${esc(by ? by.u : '')}»`;
  if (pay === 'each') return `Tu parte: <b>${eur(mine)}</b> · ${who} ${came.length > 1 ? 'pondrán' : 'pondrá'} solo lo suyo`;
  return `Tu parte: <b>${eur(mine)}</b> · ${who} ${came.length > 1 ? 'recibirán' : 'recibirá'} la salida con su parte ya puesta${pay === 'me' ? ' y te la deberá' + (came.length > 1 ? 'n' : '') : ''}`;
}
function budgetCmp(b, v) {
  const over = v > b;
  return `<section class="am-card"><div class="am-row between"><span class="am-t">Tu presupuesto</span><span class="am-s">pensabas gastar ${eur(b)}</span></div><div class="am-gbar big"><b style="width:${Math.min(100, v / b * 100)}%;${over ? 'background:var(--red)' : ''}"></b></div><div class="am-s" style="color:${over ? 'var(--red)' : 'var(--green)'};font-weight:800">${v ? (over ? `Te has pasado ${eur(v - b)}` : `Te has quedado ${eur(b - v)} por debajo`) : 'Pon el importe para compararlo'}</div></section>`;
}

/* ---------- Quedar con amigos ---------- */
function newQuedar(pre = {}) {
  const t = todayYmd();
  A.q = { place: pre.place || null, day: addDays(t, 1), time: '21:00', multi: false, opts: [], budget: '', with: pre.with || {}, query: '', results: null, searching: false };
}
function quedarSheet() {
  const Q = A.q, sel = sortFriends(friends()), names = sel.filter(f => Q.with[f.id]).map(f => '@' + f.u);
  const t = todayYmd(), days = Array.from({ length: 7 }, (_, k) => addDays(t, k));
  const dayChip = d => `<button type="button" class="am-c" data-am="qday" data-v="${d}" aria-pressed="${Q.day === d}">${fday(d)}</button>`;
  const timeChip = x => `<button type="button" class="am-c" data-am="qtime" data-v="${x}" aria-pressed="${Q.time === x}">${x}</button>`;
  return sheetWrap('Quedar con amigos', 'Les llega una invitación para decir si van',
    `<section class="am-card"><div class="am-t">¿Dónde?</div>
      <div class="am-search">${ic('buscar')}<input class="input" id="amQSearch" type="text" autocomplete="off" placeholder="Busca un sitio o pega un enlace de Maps" value="${esc(Q.query)}"></div>
      <div class="am-list" id="amQList">${whereList()}</div></section>
    <section class="am-card"><div class="am-t">¿Cuándo?</div>
      <button type="button" class="am-row between" data-am="qmulti" style="width:100%;text-align:left"><span><span class="am-t" style="display:block;font-size:14px">Que voten el día y la hora</span><span class="am-s">Si aún no sabéis cuándo: propón varias opciones y votáis</span></span><span class="am-sw" role="switch" aria-checked="${Q.multi}"></span></button>
      <div class="am-chipset">${days.map(dayChip).join('')}<label class="am-c dash">Otro día<input type="date" id="amQDay" min="${t}" value="${days.includes(Q.day) ? '' : Q.day}" aria-label="Otro día" style="width:128px"></label></div>
      <div class="am-chipset">${['13:00', '14:30', '20:00', '21:00', '22:00'].map(timeChip).join('')}<label class="am-c dash">Otra hora<input type="time" id="amQTime" aria-label="Otra hora" value="${['13:00', '14:30', '20:00', '21:00', '22:00'].includes(Q.time) ? '' : Q.time}" style="width:84px"></label></div>
      <div class="am-s" id="amQChosen" ${!days.includes(Q.day) || !['13:00', '14:30', '20:00', '21:00', '22:00'].includes(Q.time) ? '' : 'hidden'}>Elegido: <b>${fwhen(Q.day, Q.time)}</b></div>
      ${Q.multi ? `<div class="am-lbl" style="margin-top:2px">Opciones para votar</div><div class="am-chipset">${Q.opts.map((o, k) => `<span class="am-c" aria-pressed="true">${fday(o.d)} · ${o.t}<button type="button" class="am-x" data-am="qoptdel" data-i="${k}" aria-label="Quitar opción">✕</button></span>`).join('')}<button type="button" class="am-c dash" data-am="qoptadd">+ Añadir ${fday(Q.day)} · ${Q.time}</button></div><div class="am-s">Elige día y hora arriba y añádelos. Mínimo dos opciones.</div>` : ''}</section>
    <section class="am-card"><div class="am-row between"><span class="am-t">¿Cuánto quieres gastar?</span><span class="am-s">opcional</span></div><div class="am-chipset">${[['', 'Sin límite'], ['20', '20 €'], ['30', '30 €'], ['50', '50 €'], ['80', '80 €']].map(([v, l]) => `<button type="button" class="am-c" data-am="qbudget" data-v="${v}" aria-pressed="${Q.budget === v}">${l}</button>`).join('')}</div><div class="am-s">Al día siguiente te dice si te has pasado. Solo lo ves tú.</div></section>
    <section class="am-card"><div class="am-t">¿Con quién?</div>${sel.length ? `<div class="am-chipset">${sel.map(f => `<button type="button" class="am-c" data-am="qwith" data-id="${f.id}" aria-pressed="${!!Q.with[f.id]}">${av(f.u, 'sm')}@${esc(f.u)}</button>`).join('')}</div>` : `<div class="am-s">Aún no tienes amigos en Barómetro.</div><button type="button" class="am-btn" data-am="add">${ic('usuario')} Añadir amigos</button>`}</section>`,
    `<button type="button" class="btn primary" data-am="qsend" ${names.length && Q.place && (!Q.multi || Q.opts.length >= 2) ? '' : 'disabled'}>${ic('campana')} ${Q.multi ? 'Enviar la votación a ' : 'Invitar a '}${names.length ? esc(names.join(' y ')) : '…'}</button>`);
}
function whereRow(p, sub) {
  const on = A.q.place && norm(A.q.place.name) === norm(p.name);
  return `<button type="button" class="am-li" data-am="qplace" data-p="${esc(JSON.stringify({ name: p.name, type: p.type, lat: p.lat, lon: p.lon, address: p.address || '' }))}" aria-pressed="${!!on}"><span class="am-vi">${typeIc(p.type)}</span><div class="am-grow"><div class="am-t am-ell">${esc(p.name)}</div><div class="am-s am-ell">${esc(sub)}</div></div><span class="am-radio"></span></button>`;
}
function whereList() {
  const Q = A.q;
  if (Q.query.trim()) {
    const mine = state.places.filter(p => norm(p.name).includes(norm(Q.query))).slice(0, 4).map(p => whereRow(p, p.address || 'Tus sitios'));
    const res = (Q.results || []).slice(0, 8).map(r => whereRow(r, [r.address, r.dist != null ? (r.dist < 1000 ? Math.round(r.dist) + ' m' : fmtNum(r.dist / 1000, 1) + ' km') : ''].filter(Boolean).join(' · ') || 'En el mapa'));
    const keep = Q.place && !mine.length && !res.length ? whereRow(Q.place, 'Elegido') : '';
    return keep + mine.join('') + res.join('') + (Q.searching ? `<p class="am-s" style="padding:8px 4px"><span class="spinner sm"></span> Buscando…</p>` : !mine.length && !res.length ? `<p class="am-s" style="padding:8px 4px">No sale. Pega su enlace de Google Maps o <button type="button" class="link-btn" data-am="qraw">usar «${esc(Q.query.trim().slice(0, 40))}» tal cual</button>.</p>` : '');
  }
  let h = '';
  if (Q.place) h += whereRow(Q.place, Q.place.address || 'Elegido');
  const seen = new Set(Q.place ? [norm(Q.place.name)] : []);
  const add = (list, title) => { const rows = list.filter(x => !seen.has(norm(x.name))).slice(0, 3); if (!rows.length) return; h += `<div class="am-grp">${title}</div>`; rows.forEach(x => { seen.add(norm(x.name)); h += whereRow(x, x.sub); }); };
  add(((A.st && A.st.posts) || []).filter(p => p.owner !== userId).map(p => ({ name: p.place, type: p.type, lat: p.lat, lon: p.lon, address: p.address, sub: `Lo recomienda @${p.u}${p.address ? ' · ' + p.address : ''}` })), 'Del tablón');
  add(state.places.filter(p => p.want).map(p => ({ ...p, sub: p.address || 'Quiero ir' })), 'Quiero ir');
  add(placeStats().slice(0, 6).map(s => { const p = state.places.find(x => norm(x.name) === norm(s.name)) || {}; return { name: s.name, type: p.type || topType(s.types), lat: p.lat, lon: p.lon, address: p.address || '', sub: `${s.count} ${s.count === 1 ? 'visita' : 'visitas'}${p.address ? ' · ' + p.address : ''}` }; }), 'Tus sitios');
  return h || '<p class="am-s" style="padding:6px 4px">Escribe para buscar cualquier sitio.</p>';
}
function quedarSearch() {
  const Q = A.q, q = Q.query.trim();
  clearTimeout(A.searchT);
  if (!q) { Q.results = null; Q.searching = false; updQList(); return; }
  if (/https?:\/\//i.test(q)) {
    Q.searching = true; updQList();
    resolveMapsLink(q).then(p => { Q.place = { name: p.name, type: p.type || 'bar', lat: p.lat, lon: p.lon, address: p.address || '' }; Q.query = ''; Q.searching = false; renderSheet(); })
      .catch(e => { Q.searching = false; updQList(); toast('⚠️ ' + (e.message || 'No se pudo leer el enlace')); });
    return;
  }
  Q.searching = true; updQList();
  A.searchT = setTimeout(async () => {
    try { const r = await searchPlaces(q); if (A.q === Q && Q.query.trim() === q) { Q.results = r; Q.searching = false; updQList(); } }
    catch (e) { if (A.q === Q) { Q.searching = false; Q.results = []; updQList(); } }
  }, 420);
}
function updQWhen() {
  const Q = A.q, t = todayYmd(), days = Array.from({ length: 7 }, (_, k) => addDays(t, k)), times = ['13:00', '14:30', '20:00', '21:00', '22:00'];
  $$('.am-sheet [data-am="qday"]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === Q.day)));
  $$('.am-sheet [data-am="qtime"]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === Q.time)));
  const el = $('#amQChosen'); if (el) { el.hidden = days.includes(Q.day) && times.includes(Q.time); el.innerHTML = `Elegido: <b>${fwhen(Q.day, Q.time)}</b>`; }
  const add = $('.am-sheet [data-am="qoptadd"]'); if (add) add.textContent = `+ Añadir ${fday(Q.day)} · ${Q.time}`;
}
function updQList() { const el = $('#amQList'); if (el) el.innerHTML = whereList(); }
async function sendPlan() {
  const Q = A.q, members = Object.keys(Q.with).filter(k => Q.with[k]);
  if (!Q.place || !members.length) return;
  const p = { place: Q.place.name.slice(0, 60), type: Q.place.type || 'bar', address: Q.place.address || '', lat: Q.place.lat, lon: Q.place.lon, members };
  if (Q.multi) { if (Q.opts.length < 2) { toast('Añade al menos dos opciones'); return; } p.options = Q.opts.map(o => ({ d: o.d, t: o.t })); }
  else { p.day = Q.day; p.time = Q.time; }
  const btn = A.sheet && A.sheet.el.querySelector('[data-am="qsend"]'); if (btn) btn.disabled = true;
  try {
    const id = await rpc('plan_create', { p });
    if (Q.budget) lsSet(ck('budget:' + id), +Q.budget);
    flushPush(); closeSheet();
    toast(Q.multi ? `${IC.campana} Votación enviada: cuando voten, eliges el día y la hora` : `${IC.campana} Invitación enviada a ${members.map(id => '@' + uOf(id)).join(' y ')}`);
    refresh(true);
  } catch (e) { if (btn) btn.disabled = false; netErr(e); }
}

/* ---------- Fotos del tablón ---------- */
const PH = {}, PHwait = new Set(), PHfail = {};
const HEART = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5s-7.5-4.6-9.2-9.3C1.6 7.8 3.9 4.5 7.3 4.5c2 0 3.6 1.1 4.7 2.7 1.1-1.6 2.7-2.7 4.7-2.7 3.4 0 5.7 3.3 4.5 6.7C19.5 15.9 12 20.5 12 20.5z"/></svg>';
const BUBBLE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5.5h16v10H9l-4.5 4v-4H4z" stroke-linejoin="round"/></svg>';
const SEND = '<svg viewBox="0 0 24 24" aria-hidden="true" style="width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round"><path d="M5 12h13M13 6l6 6-6 6"/></svg>';
const phImg = path => { const c = PH[path] && PH[path].exp > Date.now() ? PH[path].u : ''; return `<span class="am-ph"><img data-pp="${esc(path)}"${c ? ` src="${esc(c)}"` : ''} alt="Foto de la comida" loading="lazy" decoding="async"></span>`; };
async function fillPhotos(root) {
  const imgs = [...(root || document).querySelectorAll('img[data-pp]')]; if (!imgs.length || !ready()) return;
  // Sin repetir peticiones: ni las que ya están en camino ni, durante un minuto, las que fallaron
  const need = [...new Set(imgs.map(i => i.dataset.pp))].filter(p => !(PH[p] && PH[p].exp > Date.now()) && !PHwait.has(p) && !(PHfail[p] > Date.now()));
  if (need.length) {
    need.forEach(p => PHwait.add(p));
    try { const { data } = await sb.storage.from('post-photos').createSignedUrls(need, 3600); (data || []).forEach(d => { if (d.signedUrl) PH[d.path] = { u: d.signedUrl, exp: Date.now() + 3300e3 }; }); sigSave(); } catch (e) {}
    need.forEach(p => { PHwait.delete(p); if (!(PH[p] && PH[p].exp > Date.now())) PHfail[p] = Date.now() + 60e3; });
  } else if (imgs.some(i => PHwait.has(i.dataset.pp))) await new Promise(r => setTimeout(r, 600));
  imgs.forEach(i => { const e = PH[i.dataset.pp]; if (e && i.src !== e.u) i.src = e.u; });
}
// Fotos del tablón y de los momentos: hasta 2048 px por el lado largo, calidad alta (~0,85) y como mucho ~650 KB.
// El navegador ya gira la foto según su EXIF al pintarla (image-orientation: from-image), así que sale derecha.
const POST_MAX = 2560, POST_CAP = 1600 * 1024;   // casi tamaño original (el almacén admite hasta 2 MB por foto)
function drawScaled(img, w, h) {
  // Se reduce a la mitad en pasos: en Safari (que ignora imageSmoothingQuality) así no salen dientes de sierra
  let src = img, sw = img.naturalWidth || img.width, sh = img.naturalHeight || img.height;
  while (sw / 2 >= w * 1.15 && sh / 2 >= h * 1.15) {
    const t = document.createElement('canvas'); t.width = Math.round(sw / 2); t.height = Math.round(sh / 2);
    const tx = t.getContext('2d'); tx.imageSmoothingQuality = 'high'; tx.drawImage(src, 0, 0, t.width, t.height);
    src = t; sw = t.width; sh = t.height;
  }
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(src, 0, 0, w, h);
  return c;
}
async function toPostBlob(b) {
  try {
    const img = await loadImage(b), W0 = img.naturalWidth, H0 = img.naturalHeight, long = Math.max(W0, H0);
    if (!long) return b;
    const webp = await canWebp(), type = webp ? 'image/webp' : 'image/jpeg';
    // Si ya es ligera, del tamaño justo y en un formato que se ve en todos lados, se sube tal cual
    if (long <= POST_MAX && b.size && b.size <= POST_CAP && /^image\/(jpeg|webp)$/.test(b.type || '')) return b;
    let out = null;
    for (const max of [POST_MAX, 2048]) {
      const s = Math.min(1, max / long), c = drawScaled(img, Math.max(1, Math.round(W0 * s)), Math.max(1, Math.round(H0 * s)));
      let q = webp ? .9 : .9; out = await canvasToBlob(c, type, q);
      while (out.size > POST_CAP && q > .72) { q -= .05; out = await canvasToBlob(c, type, q); }
      c.width = c.height = 0;
      if (out.size <= POST_CAP) break;
    }
    return out;
  } catch (e) { return b; }
}
async function uploadPostPhotos(postId, blobs, pre = '') {
  const out = [];
  for (let i = 0; i < blobs.length && out.length < 6; i++) {
    const b = await toPostBlob(blobs[i]), ext = b.type === 'image/webp' ? 'webp' : b.type === 'image/png' ? 'png' : 'jpg', path = `${userId}/${postId}/${pre}${Date.now().toString(36)}${i}.${ext}`;
    const r = await sb.storage.from('post-photos').upload(path, b, { contentType: b.type || 'image/jpeg', upsert: false });
    if (!r.error) out.push(path); else console.warn('foto', r.error);
  }
  return out;
}
// Fotos subidas antes de comprimirlas: tu app las recomprime una vez, en segundo plano
async function recompressOne(path) {
  const d = await sb.storage.from('post-photos').download(path); if (d.error || !d.data) return null;
  const blob = await toPostBlob(d.data);
  if (!(blob.size < d.data.size * 0.9)) return null;               // ya estaba ligera: no se toca
  const parts = path.split('/'), name = parts.pop().replace(/\.[a-z]+$/i, ''), ext = blob.type === 'image/webp' ? 'webp' : 'jpg';
  const np = parts.concat(name + 'z.' + ext).join('/');
  const up = await sb.storage.from('post-photos').upload(np, blob, { contentType: blob.type, upsert: false });
  return up.error ? null : { np, before: d.data.size, after: blob.size };
}
async function recompressMine() {
  if (!ready() || !ME() || A.recompBusy || lsGet(ck('recomp'), 0) >= 1) return;
  A.recompBusy = true;
  try {
    let saved = 0;
    for (const p of ((A.st && A.st.posts) || []).filter(x => x.owner === userId && (x.photos || []).some(f => !/\.webp$/i.test(f)))) {
      for (const f of p.photos) {
        if (/\.webp$/i.test(f)) continue;
        const r = await recompressOne(f).catch(() => null); if (!r) continue;
        const done = await rpc('post_photo_replace', { pid: p.id, p_old: f, p_new: r.np }).catch(() => false);
        sb.storage.from('post-photos').remove([done ? f : r.np]).catch(() => {}); // si no se cambió, se quita la copia nueva
        if (done) saved += r.before - r.after;
      }
    }
    for (const c of (await rpc('my_comment_photos')) || []) {
      const r = await recompressOne(c.photo).catch(() => null);
      if (r) { await rpc('comment_photo_set', { cid: c.id, p_path: r.np }); sb.storage.from('post-photos').remove([c.photo]).catch(() => {}); saved += r.before - r.after; }
    }
    lsSet(ck('recomp'), 1);
    if (saved > 0) { console.info('Fotos recomprimidas: ' + Math.round(saved / 1024) + ' KB menos'); refresh(true); }
  } catch (e) { console.warn('recomprimir', e); }
  finally { A.recompBusy = false; }
}

// Una foto de la comida de una visita (está en el móvil o, si no, en la nube)
async function visitPhotoBlob(key) {
  let b = await photos.get(key).catch(() => null);
  if (!b) { const u = await photos.url(key).catch(() => null); if (u) b = await fetch(u).then(r => r.blob()).catch(() => null); }
  return b;
}

/* ---------- Tablón ---------- */
function tablon() {
  const posts = (A.st && A.st.posts) || [];
  let h = `<p class="am-s" style="margin:0 2px">Sitios que recomiendan tus amigos. Dale me gusta, comenta o guárdalo en «Quiero ir».</p>`;
  if (!posts.length) return h + `<div class="am-card am-empty">${ic('favorito')}<div class="am-t">Aún no hay recomendaciones</div><div class="am-s">Recomienda un sitio que te guste o márcalo al guardar una visita.</div><button type="button" class="am-btn pri" data-am="recommend">${ic('favorito')} Recomendar un sitio</button></div>`;
  return h + posts.map((p, i) => {
    const mine = p.owner === userId, saved = p.saved || state.places.some(x => x.want && norm(x.name) === norm(p.place));
    return `<article class="am-card" style="--i:${Math.min(i, 8)}"><div class="am-row">${mine ? meAv() : av(p.u)}<div class="am-grow"><div class="am-t">${mine ? 'Tú' : '@' + esc(p.u)} <span class="am-s">${mine ? 'recomiendas' : 'recomienda'}</span></div><div class="am-s">${ago(p.at)}</div></div></div>
      <div class="am-row"><span class="am-vi">${typeIc(p.type)}</span><div class="am-grow"><div class="am-t am-ell">${esc(p.place)}</div><div class="am-s am-ell">${p.stars ? `<span class="am-stars">${stars(p.stars)}</span> · ` : ''}${esc(p.address || TYPES[p.type].label)}</div></div></div>
      ${(p.photos || []).length ? `<div class="am-photos">${p.photos.map(phImg).join('')}</div>` : ''}
      ${p.note ? `<p class="am-quote">«${esc(p.note)}»</p>` : ''}
      ${(p.with || []).length || (p.with_names || []).length ? `<div class="am-with">${ic('grupo')} Fue con ${(p.with || []).map(w => w.id === userId ? 'contigo' : '@' + esc(w.u)).concat((p.with_names || []).map(esc)).join(', ')}</div>` : ''}
      ${p.amount != null ? `<div class="am-row"><span class="am-pill">${ic('dinero')} ${mine ? 'Gastaste' : 'Gastó'} ${eur(+p.amount)}${p.day ? ' · ' + fday(p.day) : ''}</span></div>` : ''}
      <div class="am-acts"><button type="button" class="am-like${p.liked ? ' on' : ''}${A.likePop === p.id ? ' pop' : ''}" data-am="like" data-id="${p.id}" aria-pressed="${!!p.liked}" aria-label="Me gusta">${HEART}${p.likes || ''}</button><button type="button" class="am-like" data-am="postopen" data-id="${p.id}" aria-label="Comentarios">${BUBBLE}${p.comments || ''}</button>
        <span class="am-grow"></span>
        ${mine ? `<button type="button" class="am-btn sm" data-am="postedit" data-id="${p.id}">${ic('lapiz')} Editar</button><button type="button" class="am-btn sm am-del" data-am="postdel" data-id="${p.id}" aria-label="Eliminar publicación">${ic('borrar')}</button>`
          : `<button type="button" class="am-btn sm${saved ? '' : ' pri'}" data-am="want" data-id="${p.id}">${saved ? ic('visto') + ' En tu Quiero ir' : ic('quiero') + ' Quiero ir'}</button>`}
        ${p.lat != null ? `<button type="button" class="am-btn sm" data-am="seemap" data-id="${p.id}" aria-label="Ver en el mapa">${ic('pin')}</button>` : ''}</div>
      ${mine ? `<div class="am-s">Lo ven ${p.audience ? 'los amigos que elegiste' : 'todos tus amigos'}</div>` : p.saves ? `<div class="am-s">${p.saves} lo ${p.saves === 1 ? 'guardó' : 'guardaron'} en «Quiero ir»</div>` : ''}</article>`;
  }).join('');
}
// Con quién fuiste en una salida: amigos de Barómetro y lo escrito en «Con quién» (Familia, Ana…)
const companyNames = v => String((v && v.company) || '').split(/,|\by\b|&|\+/i).map(s => s.trim()).filter(s => s && s.length <= 30 && !/^@/.test(s));
function withCandOf(v) { return v ? (v.friends || []).map(f => ({ k: f.id, id: f.id, u: f.u })).concat(companyNames(v).map(n => ({ k: 'n:' + n, name: n }))) : []; }
function recVisit(R) {
  if (R.visitId) return state.visits.find(v => v.id === R.visitId) || null;
  const vs = visitsAt(R.place && R.place.name);
  return (R.day && vs.find(v => v.date === R.day)) || vs[0] || null;
}
function newRec(pre, extra) { A.rec = { place: pre || null, stars: 5, note: '', aud: 'todos', who: {}, query: '', results: null, spend: false, amount: '', day: '', editId: null, photos: [], showWith: false, withSel: {}, withCand: null, ...(extra || {}) }; loadRecPhotoUrls(); }
// Previsualización de las fotos de la comida de la visita
function loadRecPhotoUrls() { const R = A.rec; (R.photos || []).forEach(async x => { if (x.key && !x.url) { x.url = await photos.url(x.key).catch(() => null); const im = document.querySelector(`.am-sheet img[data-rk="${x.key}"]`); if (im && x.url) im.src = x.url; } }); }
function recSheet() {
  const R = A.rec, mine = placeStats().slice(0, 6).map(s => { const p = state.places.find(x => norm(x.name) === norm(s.name)) || {}; return { name: s.name, type: p.type || topType(s.types), lat: p.lat, lon: p.lon, address: p.address || '' }; });
  const row = p => `<button type="button" class="am-li" data-am="recplace" data-p="${esc(JSON.stringify(p))}" aria-pressed="${!!(R.place && norm(R.place.name) === norm(p.name))}"><span class="am-vi">${typeIc(p.type)}</span><div class="am-grow"><div class="am-t am-ell">${esc(p.name)}</div><div class="am-s am-ell">${esc(p.address || TYPES[p.type || 'bar'].label)}</div></div><span class="am-radio"></span></button>`;
  const list = R.query.trim() ? (R.results || []).slice(0, 6) : mine;
  if (R.place && !list.some(p => norm(p.name) === norm(R.place.name))) list.unshift(R.place);
  const ed = !!R.editId, vis = visitsAt(R.place && R.place.name);
  const rv = recVisit(R), cand = withCandOf(rv);
  const photoCard = `<section class="am-card"><div class="am-row between"><span class="am-t">Fotos de la comida</span><span class="am-s">${R.photos.length ? 'toca para elegir' : 'opcional'}</span></div>
    <div class="am-photos">${R.photos.map((x, i) => `<button type="button" class="am-ph ${x.on ? 'sel' : 'off'}" data-am="recph" data-i="${i}" aria-pressed="${x.on}"><img ${x.path ? `data-pp="${esc(x.path)}"` : x.key ? `data-rk="${x.key}"${x.url ? ` src="${x.url}"` : ''}` : `src="${x.url}"`} alt="Foto de la comida"></button>`).join('')}<label class="am-ph add">${ic('imagen')}<span>Añadir</span><input type="file" accept="image/*" multiple id="amRFile" hidden></label></div></section>`;
  const withCard = cand.length ? `<section class="am-card"><button type="button" class="am-row between" data-am="recwith" style="width:100%;text-align:left"><span><span class="am-t" style="display:block;font-size:14px">Decir con quién fui</span><span class="am-s">Si lo dejas apagado, nadie sabrá que fuisteis juntos</span></span><span class="am-sw" role="switch" aria-checked="${R.showWith}"></span></button>
      ${R.showWith ? `<div class="am-chipset">${cand.map(f => `<button type="button" class="am-c" data-am="recwithwho" data-id="${esc(f.k)}" aria-pressed="${!!R.withSel[f.k]}">${f.u ? av(f.u, 'sm') + '@' + esc(f.u) : esc(f.name)}</button>`).join('')}</div><div class="am-s">Son los que apuntaste en tu salida del ${fday(rv.date)}. Solo se nombra a los que marques.</div>` : ''}</section>` : '';
  const spendCard = `<section class="am-card"><button type="button" class="am-row between" data-am="recspend" style="width:100%;text-align:left"><span><span class="am-t" style="display:block;font-size:14px">Enseñar lo que gastaste</span><span class="am-s">Opcional · enlazado al día que fuiste</span></span><span class="am-sw" role="switch" aria-checked="${R.spend}"></span></button>
      ${R.spend ? `${vis.length ? `<div class="am-chipset">${vis.map(v => `<button type="button" class="am-c" data-am="recvisit" data-v="${v.date}" data-a="${v.amount}" aria-pressed="${R.day === v.date && parseAmount(R.amount) === v.amount}">${fday(v.date)} · ${eur(v.amount)}</button>`).join('')}</div>` : ''}
      <div class="am-input-row"><input class="input am-amt" id="amRAmt" inputmode="decimal" placeholder="0" value="${esc(R.amount)}" aria-label="Lo que gastaste" style="flex:1"><span class="am-t" style="align-self:center">€</span><input class="input" type="date" id="amRDay" value="${esc(R.day)}" max="${todayYmd()}" aria-label="Día" style="width:150px"></div>` : ''}</section>`;
  if (ed) return sheetWrap('Editar recomendación', esc(R.place ? R.place.name : ''),
    `${photoCard}<section class="am-card"><div class="am-t">Tu nota</div><div class="stars">${[1, 2, 3, 4, 5].map(n => `<button type="button" data-am="recstar" data-v="${n}" aria-label="${n} estrellas" class="${n <= R.stars ? 'on' : ''}">★</button>`).join('')}</div><textarea class="input" id="amRNote" maxlength="140" rows="3" placeholder="Qué pedir, cuándo ir…">${esc(R.note)}</textarea></section>
    ${withCard}${spendCard}
    <section class="am-card"><div class="am-t">¿Quién lo ve?</div><div class="am-chipset"><button type="button" class="am-c" data-am="recaud" data-v="todos" aria-pressed="${R.aud === 'todos'}">Todos tus amigos</button><button type="button" class="am-c" data-am="recaud" data-v="elegir" aria-pressed="${R.aud === 'elegir'}">Elegir…</button></div>
      ${R.aud === 'elegir' ? `<div class="am-chipset">${sortFriends(friends()).map(f => `<button type="button" class="am-c" data-am="recwho" data-id="${f.id}" aria-pressed="${!!R.who[f.id]}">${av(f.u, 'sm')}@${esc(f.u)}</button>`).join('')}</div>` : ''}</section>`,
    `<button type="button" class="btn danger" data-am="postdel" data-id="${R.editId}" style="flex:0 0 auto">Eliminar</button><button type="button" class="btn primary" data-am="publish">Guardar cambios</button>`);
  return sheetWrap('Recomendar un sitio', 'Saldrá en el tablón de tus amigos',
    `<section class="am-card"><div class="am-t">¿Qué sitio?</div><div class="am-search">${ic('buscar')}<input class="input" id="amRSearch" type="text" autocomplete="off" placeholder="Busca otro sitio" value="${esc(R.query)}"></div><div class="am-list" id="amRList">${list.map(row).join('') || '<p class="am-s">Escribe para buscar.</p>'}</div></section>
    <section class="am-card"><div class="am-t">Tu nota</div><div class="stars">${[1, 2, 3, 4, 5].map(n => `<button type="button" data-am="recstar" data-v="${n}" aria-label="${n} estrellas" class="${n <= R.stars ? 'on' : ''}">★</button>`).join('')}</div><textarea class="input" id="amRNote" maxlength="140" rows="3" placeholder="Qué pedir, cuándo ir…">${esc(R.note)}</textarea></section>
    ${photoCard}${withCard}${spendCard}
    <section class="am-card"><div class="am-t">¿Quién lo ve?</div><div class="am-chipset"><button type="button" class="am-c" data-am="recaud" data-v="todos" aria-pressed="${R.aud === 'todos'}">Todos tus amigos</button><button type="button" class="am-c" data-am="recaud" data-v="elegir" aria-pressed="${R.aud === 'elegir'}">Elegir…</button></div>
      ${R.aud === 'elegir' ? `<div class="am-chipset">${sortFriends(friends()).map(f => `<button type="button" class="am-c" data-am="recwho" data-id="${f.id}" aria-pressed="${!!R.who[f.id]}">${av(f.u, 'sm')}@${esc(f.u)}</button>`).join('')}</div>` : ''}</section>`,
    `<button type="button" class="btn primary" data-am="publish" ${R.place ? '' : 'disabled'}>Publicar en el tablón</button>`);
}
async function publishPost(p, stars, note, audience, spend, extra = {}) {
  const id = uid();
  const paths = extra.blobs && extra.blobs.length ? await uploadPostPhotos(id, extra.blobs) : [];
  return rpc('post_create', { p: { id, place: p.name.slice(0, 60), type: p.type || 'bar', address: p.address || '', lat: p.lat, lon: p.lon, stars: stars || null, note: (note || '').slice(0, 140), audience: audience || null,
    amount: spend ? spend.amount : null, visit_date: spend ? spend.day : null, photos: paths, with_users: extra.with || [], with_names: extra.names || [] } });
}
// Tus visitas en ese sitio, para enlazar lo que gastaste a un día
function visitsAt(name) { return name ? state.visits.filter(v => !v.pending && norm(v.place) === norm(name)).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6) : []; }

// Eliminar una publicación tuya (y sus fotos)
async function deletePost(id) {
  if (!ready()) throw new Error('auth');
  const post = ((A.st && A.st.posts) || []).find(x => x.id === id);
  const gone = ((post || {}).photos || []).filter(f => f.startsWith(userId + '/'));
  await rpc('post_delete', { pid: id });
  if (gone.length) sb.storage.from('post-photos').remove(gone).catch(() => {});
  if (A.st && A.st.posts) A.st.posts = A.st.posts.filter(x => x.id !== id);
  toast('Publicación eliminada'); renderView(); emit(); refresh(true);
}
function openPost(id) {
  A.post = { id, comments: null, draft: '', photo: null };
  openSheet(postSheet, { live: true });
  rpc('post_comments_list', { pid: id }).then(c => { if (A.post && A.post.id === id) { A.post.comments = c || []; renderSheet(); const sb2 = A.sheet && A.sheet.el.querySelector('.sheet-body'); if (sb2) sb2.scrollTop = sb2.scrollHeight; } }).catch(() => { if (A.post) { A.post.comments = []; renderSheet(); } });
}
function postSheet() {
  const P = A.post, p = ((A.st && A.st.posts) || []).find(x => x.id === P.id); if (!p) return '';
  const mine = p.owner === userId, likers = (p.likers || []).map(u => u === (ME() && ME().u) ? 'ti' : '@' + u);
  return sheetWrap(esc(p.place), `${mine ? 'Tu recomendación' : 'Recomienda @' + esc(p.u)}${p.stars ? ` · <span class="am-stars">${stars(p.stars)}</span>` : ''}`,
    `${(p.photos || []).length ? `<div class="am-photos big">${p.photos.map(phImg).join('')}</div>` : ''}
    ${p.note ? `<p class="am-quote">«${esc(p.note)}»</p>` : ''}
    ${(p.with || []).length || (p.with_names || []).length ? `<div class="am-with">${ic('grupo')} Fue con ${(p.with || []).map(w => w.id === userId ? 'contigo' : '@' + esc(w.u)).concat((p.with_names || []).map(esc)).join(', ')}</div>` : ''}
    <div class="am-acts"><button type="button" class="am-like${p.liked ? ' on' : ''}${A.likePop === p.id ? ' pop' : ''}" data-am="like" data-id="${p.id}" aria-pressed="${!!p.liked}">${HEART}${p.liked ? 'Te gusta' : 'Me gusta'}</button>${mine ? `<span class="am-grow"></span><button type="button" class="am-btn sm" data-am="postedit" data-id="${p.id}">${ic('lapiz')} Editar</button><button type="button" class="am-btn sm am-del" data-am="postdel" data-id="${p.id}">${ic('borrar')} Eliminar</button></div><div class="am-acts">` : ''}<span class="am-s">${p.likes ? 'Le gusta a ' + (likers.length ? likers.join(', ') + (p.likes > likers.length ? ` y ${p.likes - likers.length} más` : '') : p.likes) : 'Aún no le gusta a nadie'}</span></div>
    <div class="am-lbl" style="margin-top:6px">Comentarios</div>
    <div style="display:grid;gap:10px">${P.comments == null ? '<p class="am-s"><span class="spinner sm"></span> Cargando…</p>' : P.comments.length ? P.comments.map(c => `<div class="am-cm">${avId(c.by, 'sm')}<div style="min-width:0"><div class="am-bub"><b>${c.by === userId ? 'Tú' : '@' + esc(c.u || uOf(c.by))}</b>${c.body ? `<span>${esc(c.body)}</span>` : ''}${c.photo ? phImg(c.photo) : ''}</div><small>${ago(c.at)}</small>${c.by === userId || mine ? `<button type="button" class="link-btn" data-am="cmdel" data-id="${c.id}" style="font-size:11.5px;margin-left:6px">Borrar</button>` : ''}</div></div>`).join('') : '<p class="am-s">Sé el primero en comentar.</p>'}</div>
    ${P.photo ? `<div class="am-cprev"><span class="am-ph"><img src="${P.photo.url}" alt=""></span>Foto lista para enviar<button type="button" class="am-x" data-am="cphotodel" aria-label="Quitar la foto">✕</button></div>` : ''}`,
    `<div class="am-composer" style="flex:1"><label class="am-cbtn" aria-label="Añadir una foto">${ic('camara')}<input type="file" accept="image/*" id="amCFile" hidden></label><input class="input" id="amCText" type="text" maxlength="300" placeholder="Escribe un comentario…" value="${esc(P.draft)}" autocomplete="off"><button type="button" class="am-cbtn send" data-am="csend" aria-label="Enviar">${SEND}</button></div>`);
}
async function sendComment() {
  const P = A.post; if (!P || P.sending) return;
  const body = (P.draft || '').trim(); if (!body && !P.photo) { toast('Escribe algo o añade una foto'); return; }
  const btn = A.sheet && A.sheet.el.querySelector('[data-am="csend"]'); if (btn) btn.disabled = true;
  P.sending = true;
  try {
    let path = null;
    if (P.photo) { const r = await uploadPostPhotos(P.id, [P.photo.blob], 'c'); path = r[0] || null; if (!path) throw new Error('foto'); }
    await rpc('post_comment', { pid: P.id, p_body: body, p_photo: path });
    flushPush(); P.draft = ''; P.photo = null;
    P.comments = await rpc('post_comments_list', { pid: P.id });
    const p = A.st.posts.find(x => x.id === P.id); if (p) p.comments = P.comments.length;
    renderSheet(); const sb2 = A.sheet && A.sheet.el.querySelector('.sheet-body'); if (sb2) sb2.scrollTop = sb2.scrollHeight;
  } catch (e) { netErr(e); if (btn) btn.disabled = false; }
  finally { P.sending = false; }
}

/* ---------- Quiero ir compartido ---------- */
function wantAudience(p) {
  if (!ready() || !ME() || !p) return;
  A.wantP = { id: p.id, aud: p.wantAud && p.wantAud !== 'yo' ? p.wantAud : lsGet(ck('wantAud'), 'todos'), who: Object.fromEntries((p.wantWho || []).map(x => [x, true])) };
  setTimeout(() => openSheet(wantSheet, { live: false }), openStack.length ? 300 : 0);
}
function wantSheet() {
  const W = A.wantP, p = placeById(W.id); if (!p) return '';
  return sheetWrap(esc(p.name), 'En tu lista «Quiero ir»',
    `<section class="am-card"><div class="am-t">¿Quién ve que quieres ir?</div><div class="am-opts">${[['yo', 'Solo yo', 'Tu lista privada, como siempre'], ['todos', 'Todos tus amigos', 'Les sale en su mapa y en el tablón'], ['elegir', 'Elegir…', 'Solo los amigos que marques']].map(([k, t, s]) => `<button type="button" class="am-opt" data-am="waud" data-v="${k}" aria-pressed="${W.aud === k}"><b>${t}</b><small>${s}</small></button>`).join('')}</div>
      ${W.aud === 'elegir' ? `<div class="am-chipset">${sortFriends(friends()).map(f => `<button type="button" class="am-c" data-am="wwho" data-id="${f.id}" aria-pressed="${!!W.who[f.id]}">${av(f.u, 'sm')}@${esc(f.u)}</button>`).join('')}</div>` : ''}
      ${W.aud !== 'yo' ? `<div class="am-info">${ic('grupo')}<span>Si a algún amigo también le apetece, te lo dirá con «Yo también» y podréis quedar.</span></div>` : ''}</section>`,
    `<button type="button" class="btn primary" data-am="wsave">Guardar</button>`);
}
function friendWants() {
  const mine = new Set(state.places.filter(p => p.want).map(p => norm(p.name)));
  return ((A.st && A.st.wants) || []).map(w => ({ ...w, me2: mine.has(norm(w.place)) }));
}
const FBK = { metoo: ['Yo también quiero ir', 'también quiere ir'], good: ['Fui y me gustó', 'fue y le gustó'], bad: ['Fui y no me gustó', 'fue y no le gustó'], join: ['Cuenta conmigo, yo voy', 'dice: cuenta conmigo'] };
function wantRow(w) {
  const fb = (w.fb || []).filter(x => x.by !== userId), mineFb = (w.fb || []).find(x => x.by === userId);
  return `<div class="am-li" style="align-items:flex-start">${av(w.u)}<button type="button" class="am-grow" data-am="wopen" data-o="${w.owner}" data-p="${esc(w.place)}" style="text-align:left;min-width:0"><div class="am-t">@${esc(w.u)} <span class="am-s">quiere ir a</span></div><div class="am-t" style="font-size:14px;overflow-wrap:anywhere">${esc(w.place)}</div><div class="am-s" style="overflow-wrap:anywhere">${esc(w.address || TYPES[w.type].label)}${w.me2 ? ' · <b>tú también</b>' : ''}${mineFb ? ` · <b>${FBK[mineFb.kind][0]}</b>` : ''}${fb.length ? ` · ${fb.length} ${fb.length === 1 ? 'opinión' : 'opiniones'}` : ''}</div></button>${w.me2 || (mineFb && mineFb.kind === 'join')
    ? `<button type="button" class="am-btn pri sm" data-am="wquedar" data-o="${w.owner}" data-p="${esc(w.place)}">${ic('calendario')} Quedar</button>`
    : `<button type="button" class="am-btn sm" data-am="wopen" data-o="${w.owner}" data-p="${esc(w.place)}">Opinar</button>`}</div>`;
}
function wantsCard(max) {
  const list = friendWants().slice(0, max || 20); if (!list.length || !ME()) return '';
  return `<section class="am-card"><div class="am-row between"><span class="am-t">Tus amigos quieren ir</span>${max ? `<button type="button" class="am-btn sm" data-am="seewants">${ic('mapa')} Mapa</button>` : ''}</div><div class="am-list">${list.map(wantRow).join('')}</div></section>`;
}
// Ficha del «Quiero ir» de un amigo: qué dicen los demás y qué le dices tú
function openWant(owner, place) {
  A.wd = { owner, place, list: null, kind: null, note: '' };
  openSheet(wantDetailSheet, { live: false });
  rpc('want_feedback', { p_owner: owner, p_place: place }).then(l => { if (A.wd && A.wd.owner === owner) { A.wd.list = l || []; const m = A.wd.list.find(x => x.by === userId); if (m) { A.wd.kind = m.kind; A.wd.note = m.note || ''; } renderSheet(); } }).catch(() => { if (A.wd) { A.wd.list = []; renderSheet(); } });
}
function fbList(list, forOwner) {
  if (list == null) return '<p class="am-s"><span class="spinner sm"></span> Cargando…</p>';
  if (!list.length) return `<p class="am-s">${forOwner ? 'Aún no te ha dicho nada nadie.' : 'Aún nadie ha opinado. Sé el primero.'}</p>`;
  return list.map(x => `<div class="am-li" style="align-items:flex-start">${avId(x.by, 'sm')}<div class="am-grow"><div class="am-t" style="font-size:14px">${x.by === userId ? 'Tú' : '@' + esc(x.u || uOf(x.by))} <span class="am-s">${x.by === userId ? FBK[x.kind][0].toLowerCase() : FBK[x.kind][1]}</span></div>${x.note ? `<div class="am-s" style="overflow-wrap:anywhere">«${esc(x.note)}»</div>` : ''}</div>${forOwner && (x.kind === 'join' || x.kind === 'metoo') ? `<button type="button" class="am-btn pri sm" data-am="wquedar2" data-id="${x.by}">${ic('calendario')} Quedar</button>` : ''}</div>`).join('');
}
function wantDetailSheet() {
  const W = A.wd, w = friendWants().find(x => x.owner === W.owner && x.place === W.place) || { owner: W.owner, u: uOf(W.owner), place: W.place, type: 'bar' };
  const others = (W.list || []).filter(x => x.by !== userId);
  return sheetWrap(esc(w.place), `@${esc(w.u)} quiere ir`,
    `${mapCard({ place: w.place, address: w.address, lat: w.lat, lon: w.lon })}
    <section class="am-card"><div class="am-t">Lo que dicen tus amigos</div><div class="am-list">${fbList(W.list == null ? null : others, false)}</div></section>
    <section class="am-card"><div class="am-t">¿Y tú?</div><div class="am-opts">${Object.keys(FBK).map(k => `<button type="button" class="am-opt" data-am="wkind" data-v="${k}" aria-pressed="${W.kind === k}"><b>${FBK[k][0]}</b><small>${k === 'metoo' ? 'Se añade también a tu «Quiero ir»' : k === 'join' ? `A @${esc(w.u)} le llega que vas con él` : k === 'good' ? 'Le animas a ir' : 'Le avisas antes de que vaya'}</small></button>`).join('')}</div>
      <input class="input" id="amWNote" maxlength="140" placeholder="Añade algo (opcional): qué pedir, por qué no…" value="${esc(W.note)}"></section>`,
    `${W.list && W.list.some(x => x.by === userId) ? '<button type="button" class="btn soft" data-am="wclear" style="flex:0 0 auto">Quitar</button>' : ''}<button type="button" class="btn primary" data-am="wsend" ${W.kind ? '' : 'disabled'}>Enviar a @${esc(w.u)}</button>`);
}
// En la ficha de un sitio tuyo: lo que te dicen tus amigos de tu «Quiero ir»
async function placeFeedback(p) {
  const el = $('#pmFb'); if (!el) return;
  if (!ready() || !ME() || !p.want) { el.innerHTML = ''; return; }
  if (!p.wantAud || p.wantAud === 'yo') { el.innerHTML = `<button type="button" class="btn soft" data-am="wshare" data-id="${p.id}" style="width:100%;margin-top:8px">${ic('grupo')} Compartir con tus amigos que quieres ir</button>`; return; }
  el.innerHTML = `<section class="am-card" style="margin-top:10px"><div class="am-row between"><span class="am-t">Lo que te dicen tus amigos</span><button type="button" class="am-btn sm" data-am="wshare" data-id="${p.id}">${p.wantAud === 'todos' ? 'Lo ven todos' : 'Lo ven algunos'}</button></div><div class="am-list" id="pmFbList">${fbList(null, true)}</div></section>`;
  try { const l = await rpc('want_feedback', { p_owner: userId, p_place: p.name }); const box = $('#pmFbList'); if (box) box.innerHTML = fbList(l || [], true); } catch (e) {}
}
function renderWantsBox() { const el = $('#amWantsBox'); if (!el) return; const h = wantsCard(0); if (el.dataset.sig !== h) { el.dataset.sig = h; el.innerHTML = h ? `<div style="margin-top:12px">${h}</div>` : ''; } }

/* ---------- Retos ---------- */
const SEMC = { verde: ['var(--i-go,#22C55E)', 'Verde', 0], ambar: ['var(--i-wait,#F5A524)', 'Ámbar', 1], rojo: ['var(--i-stop,#EF4444)', 'Rojo', 2] };
const monthKeyNow = (o = 0) => { const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() + o); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`; };
const monthName = k => cap(MONTHS[+k.slice(5) - 1]);
function myColor(k) {
  const [y, m] = k.split('-').map(Number), st = monthStats(y, m - 1);
  if (st.isFuture) return null;
  const v = verdictFor(st); return v.cls === 'green' ? 'verde' : v.cls === 'amber' ? 'ambar' : v.cls === 'red' ? 'rojo' : null;
}
function retos() {
  const list = (A.st && A.st.challenges) || [], cur = monthKeyNow();
  let h = list.length ? '' : `<div class="am-card am-empty">${ic('trofeo')}<div class="am-t">Aún no hay retos</div><div class="am-s">Por ejemplo, «Diciembre tranquilo»: gana quien acabe el mes en verde. Solo se ve el color del semáforo de cada uno.</div><button type="button" class="am-btn pri" data-am="newreto">${ic('trofeo')} Crear un reto</button></div>`;
  list.forEach((c, i) => {
    const inside = c.members.some(m => m.id === userId), ended = c.month < cur, started = c.month <= cur;
    const rows = c.members.map(m => ({ ...m, color: m.id === userId && started ? (myColor(c.month) || m.color) : m.color })).sort((a, b) => (a.color ? SEMC[a.color][2] : 9) - (b.color ? SEMC[b.color][2] : 9));
    const best = rows[0] && rows[0].color ? SEMC[rows[0].color][2] : null;
    h += `<section class="am-card" style="--i:${i}"><div class="am-row between"><div class="am-grow"><div class="am-lbl">${ended ? 'Ha terminado' : started ? 'En marcha' : 'Empieza el día 1'} · ${monthName(c.month)}</div><div class="am-big">${esc(c.title)}</div><div class="am-s">Lo propone ${c.owner === userId ? 'tú' : '@' + esc(c.owner_u)} · gana quien acabe el mes en verde</div></div><span class="am-trophy">${ic('trofeo')}</span></div>
      <div class="am-list am-stag">${rows.map((m, k) => `<div class="am-li" style="--i:${k}">${avId(m.id)}<div class="am-grow"><div class="am-t">${m.id === userId ? 'Tú' : '@' + esc(m.u)}${ended && best != null && m.color && SEMC[m.color][2] === best ? ' <span class="am-pill green">Gana</span>' : ''}</div></div>${started && m.color ? `<span class="am-sem" style="--c:${SEMC[m.color][0]}"><i></i>${SEMC[m.color][1]}</span>` : `<span class="am-s">${started ? 'sin datos' : 'apuntado'}</span>`}</div>`).join('')}</div>
      ${ended ? '' : inside ? `<div class="am-row"><span class="am-pill green">${ic('visto')} Estás dentro</span><span class="am-grow"></span><button type="button" class="am-btn sm" data-am="leave" data-id="${c.id}">Salir</button></div>` : `<button type="button" class="am-btn pri" data-am="join" data-id="${c.id}">Unirme</button>`}</section>`;
  });
  if (list.length) h += `<button type="button" class="am-btn" data-am="newreto" style="height:48px">${ic('trofeo')} Crear un reto</button>`;
  return h + `<div class="am-info">${ic('candado')}<span>En los retos solo se ve el color del semáforo de cada uno, nunca lo que gasta.</span></div>`;
}
function retoSheet() {
  const R = A.reto, next = monthKeyNow(1), cur = monthKeyNow();
  return sheetWrap('Crear un reto', 'Gana quien acabe el mes en verde',
    `<section class="am-card"><div class="am-t">Nombre</div><input class="input" id="amRetoT" maxlength="40" value="${esc(R.title)}" placeholder="${monthName(R.month)} tranquilo"><div class="am-t">¿Qué mes?</div><div class="am-chipset"><button type="button" class="am-c" data-am="retom" data-v="${cur}" aria-pressed="${R.month === cur}">Este mes (${monthName(cur).toLowerCase()})</button><button type="button" class="am-c" data-am="retom" data-v="${next}" aria-pressed="${R.month === next}">${monthName(next)}</button></div></section>
    <div class="am-info">${ic('grupo')}<span>Lo verán todos tus amigos y se podrán unir con un toque. Solo se comparte el color del semáforo.</span></div>`,
    `<button type="button" class="btn primary" data-am="retosave">Crear el reto</button>`);
}
function updateChallengeColor() {
  if (!ME()) return;
  const cur = monthKeyNow(), col = myColor(cur); if (!col) return;
  const need = ((A.st && A.st.challenges) || []).some(c => c.month === cur && c.members.some(m => m.id === userId && m.color !== col));
  if (!need || A.colSent === cur + col) return;
  A.colSent = cur + col; rpc('challenge_color', { p_month: cur, p_color: col }).then(refreshSoon).catch(() => { A.colSent = ''; });
}

/* ---------- Con quién gastas más ---------- */
function friendBase() {
  const from = addDays(todayYmd(), -90), vs = state.visits.filter(v => v.date >= from && !v.pending);
  return { vs, solo: vs.filter(v => (!v.friends || !v.friends.length) && (v.people || 1) === 1 && v.amount > 0) };
}
function friendStats(id, base = friendBase()) {
  const { vs, solo } = base;
  const withF = vs.filter(v => v.friends && v.friends.some(f => f.id === id));
  if (!withF.length) return null;
  const tot = withF.reduce((a, v) => a + v.amount, 0), avg = tot / withF.length, savg = solo.length ? solo.reduce((a, v) => a + v.amount, 0) / solo.length : 0;
  return { n: withF.length, pm: withF.length / 3, avg, m: tot / 3, vs: savg ? (avg - savg) / savg * 100 : null, savg, list: withF.sort((a, b) => b.date.localeCompare(a.date)) };
}
function gastoCard(i) {
  const base = friendBase(), rows = friends().map(f => ({ f, s: friendStats(f.id, base) })).filter(r => r.s).sort((a, b) => b.s.m - a.s.m).slice(0, 5);
  if (!rows.length) return '';
  const max = rows[0].s.m || 1;
  return `<section class="am-card" style="--i:${i}"><div class="am-row between"><span class="am-t">Con quién gastas más</span><span class="am-s">al mes, tu parte</span></div><div class="am-stag" style="display:grid;gap:10px">${rows.map((r, k) => `<button type="button" class="am-gas" data-am="friend" data-id="${r.f.id}" style="--i:${k}"><div class="am-row">${av(r.f.u, 'sm')}<span class="am-t am-grow">@${esc(r.f.u)}</span><b class="am-eur" data-count="${round2(r.s.m)}" data-fmt="eur">${eur(r.s.m)}</b></div><div class="am-gbar"><b style="width:${Math.max(4, r.s.m / max * 100)}%;--i:${k}"></b></div><div class="am-s">${r.s.n} ${r.s.n === 1 ? 'salida' : 'salidas'} en 3 meses · ${eur(r.s.avg)} de media${r.s.vs != null ? ` · <span style="color:${r.s.vs > 0 ? 'var(--red)' : 'var(--green)'};font-weight:800">${r.s.vs > 0 ? '+' : '−'}${Math.abs(Math.round(r.s.vs))} % que solo</span>` : ''}</div></button>`).join('')}</div><div class="am-s">Solo lo ves tú.</div></section>`;
}
function friendSheet(f) {
  const s = friendStats(f.id), owed = owedByFriend(f), owe = iOwe(f);
  const tile = (l, v, fm, i) => `<div class="am-tile" style="--i:${i}"><b class="am-num" data-count="${v}" data-fmt="${fm}">0</b><small>${l}</small></div>`;
  return sheetWrap(`@${esc(f.u)}`, `${s ? `${s.n} ${s.n === 1 ? 'salida' : 'salidas'} juntos en 3 meses` : 'Aún no habéis salido juntos'}`,
    `${s ? `<section class="am-card"><div class="am-lbl">Cuando sales con @${esc(f.u)}</div><div class="am-tiles am-stag">${tile('salidas al mes', round2(s.pm), 'dec', 0)}${tile('gastas de media', round2(s.avg), 'eur', 1)}${s.vs != null ? tile('que cuando vas solo', Math.round(s.vs), 'pct', 2) : tile('en 3 meses', round2(s.m * 3), 'eur', 2)}</div>${s.vs != null ? `<div class="am-s">${s.vs > 0 ? `Con @${esc(f.u)} gastas un ${Math.round(s.vs)} % más que cuando sales solo (${eur(s.savg)} de media).` : `Con @${esc(f.u)} gastas un ${Math.round(-s.vs)} % menos que solo.`}</div>` : ''}</section>` : ''}
    ${owed > 0 ? `<section class="am-card"><div class="am-row">${ic('deben')}<div class="am-grow"><div class="am-t">Te debe ${eur(owed)}</div><div class="am-s">De las cuentas que pagaste tú</div></div><button type="button" class="am-btn sm" data-am="remind" data-u="${esc(f.u)}">${ic('compartir')} Recordárselo</button></div></section>` : ''}
    ${owe.total > 0 ? `<section class="am-card"><div class="am-row">${ic('deben')}<div class="am-grow"><div class="am-t">Le debes ${eur(owe.total)}</div><div class="am-s">${owe.list.map(x => esc(x.o.place || TYPES[x.o.type].label) + ' · ' + fday(x.o.date)).join(', ')}</div></div></div><div class="am-s">Cuando se lo devuelvas, @${esc(f.u)} lo marca como pagado y desaparece.</div></section>` : ''}
    ${s ? `<section class="am-card"><div class="am-t">Salidas juntos</div><div class="am-list">${s.list.slice(0, 8).map(v => `<button type="button" class="am-li" data-am="dayopen" data-v="${v.date}"><span class="am-vi">${typeIc(v.type)}</span><div class="am-grow"><div class="am-t am-ell">${esc(v.place || TYPES[v.type].label)}</div><div class="am-s">${fday(v.date)} · tu parte ${eur(v.amount)}</div></div></button>`).join('')}</div></section>` : ''}`,
    `<button type="button" class="btn soft" data-am="quedarwith" data-id="${f.id}">${ic('calendario')} Quedar</button><button type="button" class="btn danger" data-am="unfriend" data-id="${f.id}">${A.unfAsk === f.id ? '¿Seguro?' : 'Quitar'}</button>`);
}

/* ---------- Cuentas de la noche ---------- */
function nightPeople(o) { return [o.owner, ...(o.members || []).filter(m => m.id !== o.owner && m.status !== 'declined').map(m => m.id), ...(o.items || []).map(x => x.n)]; }
function nightCalc(o) {
  const ppl = o.people || nightPeople(o), pays = o.pays || [], tot = pays.reduce((a, p) => a + (+p.a || 0), 0), each = ppl.length ? tot / ppl.length : 0, bal = {};
  ppl.forEach(p => bal[p] = -each); pays.forEach(p => { if (p.w in bal) bal[p.w] += +p.a || 0; });
  const cr = ppl.filter(p => bal[p] > .005).map(p => ({ p, v: bal[p] })).sort((a, b) => b.v - a.v), db = ppl.filter(p => bal[p] < -.005).map(p => ({ p, v: -bal[p] })).sort((a, b) => b.v - a.v), tr = [];
  let i = 0, j = 0;
  while (i < db.length && j < cr.length) { const v = Math.min(db[i].v, cr[j].v); tr.push({ from: db[i].p, to: cr[j].p, v: round2(v) }); db[i].v -= v; cr[j].v -= v; if (db[i].v < .005) i++; if (cr[j].v < .005) j++; }
  return { tot: round2(tot), each: round2(each), tr };
}
const pName = p => p === userId ? 'Tú' : UUID_RE.test(p) ? '@' + uOf(p) : p;
const pAv = (p, cls) => UUID_RE.test(p) ? avId(p, cls) : av(p, cls);
function newNight() { A.night = { date: todayYmd(), type: 'bar', place: '', people: [userId], extra: '', pays: [], adding: true, nw: userId, nc: '', na: '' }; }
function nightSheet() {
  const N = A.night, c = nightCalc(N), fr = sortFriends(friends());
  return sheetWrap('Cuentas de la noche', `${fday(N.date)} · ${N.people.map(pName).join(', ')}`,
    `<section class="am-card"><div class="am-t">¿Quiénes erais?</div><div class="am-chipset">${fr.map(f => `<button type="button" class="am-c" data-am="nperson" data-id="${f.id}" aria-pressed="${N.people.includes(f.id)}">${av(f.u, 'sm')}@${esc(f.u)}</button>`).join('')}${N.people.filter(p => !UUID_RE.test(p)).map(p => `<span class="am-c" aria-pressed="true">${esc(p)}<button type="button" class="am-x" data-am="nxdel" data-v="${esc(p)}" aria-label="Quitar">✕</button></span>`).join('')}<span class="am-c dash">+ <input id="amNExtra" placeholder="Otra persona" maxlength="20" enterkeyhint="done" aria-label="Otra persona sin la app"></span></div>
      <div class="am-row"><input class="input" id="amNPlace" placeholder="¿Dónde? (opcional)" value="${esc(N.place)}" maxlength="60" style="flex:1"><input class="input" type="date" id="amNDate" value="${esc(N.date)}" max="${todayYmd()}" style="width:150px"></div>
      <div class="am-chipset">${TYPE_KEYS.map(t => `<button type="button" class="am-c" data-am="ntype" data-v="${t}" aria-pressed="${N.type === t}">${typeIc(t)} ${TYPES[t].label}</button>`).join('')}</div></section>
    <section class="am-card"><div class="am-row between"><span class="am-t">Quién pagó qué</span><button type="button" class="am-btn sm" data-am="nadd">${N.adding ? 'Cerrar' : '+ Añadir pago'}</button></div>
      ${N.adding ? `<div style="display:grid;gap:8px" class="am-in"><div class="am-chipset">${N.people.map(p => `<button type="button" class="am-c" data-am="nwho" data-v="${esc(p)}" aria-pressed="${N.nw === p}">${pAv(p, 'sm')}${esc(pName(p))}</button>`).join('')}</div><div class="am-input-row"><input class="input" id="amNc" placeholder="Qué (ronda, cena, taxi…)" value="${esc(N.nc)}" maxlength="30"><input class="input" id="amNa" inputmode="decimal" placeholder="€" value="${esc(N.na)}" style="width:96px;text-align:right;font-weight:800"></div><button type="button" class="am-btn pri" data-am="npadd">Añadir pago</button></div>` : ''}
      <div class="am-list am-stag">${N.pays.map((p, i) => `<div class="am-li" style="--i:${i}">${pAv(p.w)}<div class="am-grow"><div class="am-t">${esc(p.c || 'Pago')}</div><div class="am-s">pagó ${esc(pName(p.w))}</div></div><span class="am-eur">${eur(p.a)}</span><button type="button" class="am-x" data-am="npdel" data-i="${i}" aria-label="Quitar pago" style="color:var(--muted)">✕</button></div>`).join('') || '<p class="am-s">Añade cada pago: quién lo hizo y cuánto.</p>'}</div>
      ${N.pays.length ? `<div class="am-row between am-s"><span>Total <b class="am-num">${eur(c.tot)}</b></span><span>cada uno <b class="am-num">${eur(c.each)}</b></span></div>` : ''}</section>
    ${N.pays.length ? `<section class="am-card"><div class="am-t">Para quedar en paz</div><div class="am-s">Con el menor número de pagos posible</div><div class="am-stag" style="display:grid;gap:8px">${c.tr.length ? c.tr.map((t, i) => `<div class="am-settle" style="--i:${i}">${pAv(t.from, 'sm')}<span class="am-arrow">→</span>${pAv(t.to, 'sm')}<span class="am-grow am-s"><b>${esc(pName(t.from))}</b> ${t.from === userId ? 'pagas' : 'paga'} a <b>${esc(pName(t.to))}</b></span><b class="am-eur" data-count="${t.v}" data-fmt="eur" data-ck="n${t.from}${t.to}">${eur(t.v)}</b></div>`).join('') : '<p class="am-s">Estáis en paz.</p>'}</div></section>
    <div class="am-info">${ic('deben')}<span>Tu parte (<b>${eur(c.each)}</b>) se apunta como tu gasto y lo que te deban va a «Quién me debe». A tus amigos les llega su parte.</span></div>` : ''}`,
    `<button type="button" class="btn primary" data-am="nsave" ${N.pays.length && N.people.length > 1 ? '' : 'disabled'}>Guardar las cuentas</button>`);
}
async function saveNight() {
  const N = A.night, c = nightCalc(N), ids = N.people.filter(p => UUID_RE.test(p) && p !== userId), extra = N.people.filter(p => !UUID_RE.test(p));
  const v = sanitizeVisit({ id: uid(), date: N.date, type: N.type, amount: c.each, place: N.place.trim().slice(0, 60), createdAt: Date.now(), total: c.tot, people: N.people.length, split: 'equal',
    friends: ids.map(id => ({ id, u: uOf(id) })), moment: N.date === todayYmd() ? momentFor() : 'noche',
    debts: c.tr.filter(t => t.to === userId).map(t => ({ who: pName(t.from), amount: t.v, paid: false })) });
  if (v.place) v.placeId = ensurePlace(v.place, { type: v.type });
  state.visits.push(v); persist(); sync.push({ kind: 'upsert', v: { ...v } }); render();
  closeSheet();
  if (ids.length) {
    const payload = { date: N.date, type: N.type, place: v.place, total: c.tot, split: 'night', paid: false, items: extra.map(n => ({ n })), pays: N.pays.map(p => ({ w: p.w, c: p.c, a: p.a })), my_share: c.each, members: ids.map(id => ({ id, share: c.each })) };
    createOuting(v, payload);
  }
  toast(`${IC.deben} Cuentas guardadas · tu parte ${eur(c.each)}`);
}

/* ---------- Crear y reintentar salidas compartidas ---------- */
const outSending = new Set();
async function createOuting(v, payload) {
  if (!payload.id) payload.id = uid();          // mismo id en cada reintento: el servidor no la duplica
  const q = lsGet(ck('outq'), {}); q[v.id] = payload; lsSet(ck('outq'), q);
  if (outSending.has(v.id)) return null;
  outSending.add(v.id);
  try {
    const id = await rpc('outing_create', { p: payload });
    const x = state.visits.find(z => z.id === v.id); if (x) { x.outingId = id; persist(); sync.push({ kind: 'upsert', v: { ...x } }); }
    const q2 = lsGet(ck('outq'), {}); delete q2[v.id]; lsSet(ck('outq'), q2);
    flushPush(); refreshSoon();
    if (payload.planId) rpc('plan_link_outing', { pid: payload.planId, oid: id }).catch(() => {});
    return id;
  } catch (e) {
    console.warn('outing', e);
    // Error del servidor que no se arregla reintentando (ya no sois amigos, demasiados…): se deja de reintentar
    if (e && e.code === 'P0001') { const q3 = lsGet(ck('outq'), {}); delete q3[v.id]; lsSet(ck('outq'), q3); toast('⚠️ No se pudo compartir la salida: ya no sois amigos de quien elegiste'); return false; }
    return null;
  }
  finally { outSending.delete(v.id); }
}
function retryOutings() {
  const q = lsGet(ck('outq'), {});
  Object.keys(q).forEach(vid => { const v = state.visits.find(x => x.id === vid); if (!v || v.outingId) { delete q[vid]; lsSet(ck('outq'), q); return; } createOuting(v, q[vid]); });
}

/* ---------- Quién te compartió una salida ---------- */
function sharer(v) {
  if (!v || !v.friends || !v.friends.length) return null;
  const f = v.friends.find(x => x.o); if (f) return f;
  if (!v.outingId) return null;
  const o = ((A.st && A.st.outings) || []).find(x => x.id === v.outingId);
  if (!o || o.owner === userId) return null;
  return v.friends.find(x => x.id === o.owner) || { id: o.owner, u: uOf(o.owner) };
}
// Salidas recibidas antes de guardar quién las compartió: se completa una vez
function backfillSharer() {
  let n = 0;
  for (const v of state.visits) {
    if (!v.outingId || !v.friends || !v.friends.length || v.friends.some(x => x.o)) continue;
    const o = ((A.st && A.st.outings) || []).find(x => x.id === v.outingId);
    if (!o || o.owner === userId) continue;
    const f = v.friends.find(x => x.id === o.owner);
    if (f) { f.o = 1; n++; sync.push({ kind: 'upsert', v: { ...v } }); }
  }
  if (n) { persist(); render(); }
}

/* ---------- Formulario de Nueva visita ---------- */
function formSync() {
  const box = $('#amBox'), board = $('#amBoard'); if (!box) return;
  const on = ready() && !!ME();
  const existing = form.id ? state.visits.find(v => v.id === form.id) : null, locked = !!(existing && existing.outingId);
  const fr = form.friends || [];
  box.hidden = !on && !fr.length;
  board.hidden = !on;
  if (box.hidden) return;
  $('#amChips').innerHTML = fr.map(f => `<span class="am-chip">${av(f.u, 'sm')}@${esc(f.u)}${locked ? '' : `<button type="button" data-am="unfr" data-id="${f.id}" aria-label="Quitar a @${esc(f.u)}">✕</button>`}</span>`).join('');
  $('#amPick').hidden = locked;
  $('#amPick').innerHTML = `${ic('grupo')} ${fr.length ? 'Cambiar amigos' : 'Elegir amigos'}`;
  const split = fr.length && form.split !== 'guest' && !locked;
  $('#amSplit').hidden = !split;
  const inv = fr.length && form.split === 'guest' && !locked;
  $('#amInv').hidden = !inv;
  if (inv) {
    if (!form.invBy || !fr.some(f => f.id === form.invBy)) form.invBy = fr[0].id;
    const by = fr.find(f => f.id === form.invBy);
    $('#amInvChips').innerHTML = fr.map(f => `<button type="button" class="am-c" data-invby="${f.id}" aria-pressed="${f.id === form.invBy}">${av(f.u, 'sm')}@${esc(f.u)}</button>`).join('');
    $('#amInvNote').textContent = `Se guarda con 0 € y «Te invitó @${by.u}». Si @${by.u} ya la apuntó como «Invito yo», te llega sola y no hace falta apuntarla.`;
  }
  if (locked) { const ow = sharer(existing); $('#amChips').insertAdjacentHTML('beforeend', `<span class="am-s" style="align-self:center">${ow ? `Te la compartió <b>@${esc(ow.u)}</b>` : 'La compartiste tú'}</span>`); }
  if (split) {
    const total = parseAmount(amountEl.value);
    $$('#amSplit [data-amsplit]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.amsplit === form.amSplit)));
    $('#amOptEq').textContent = total > 0 ? `${eur(total)} es el total, entre ${form.people}` : 'El importe es el total y se reparte';
    $('#amOptEach').textContent = total > 0 ? `${eur(total)} es solo lo tuyo` : 'El importe es solo lo tuyo';
    $('#amTicket').hidden = form.amSplit !== 'items';
    const payOn = form.amSplit === 'equal';
    $('#amPay').hidden = !payOn;
    if (payOn) {
      $$('#amPay [data-ampay]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.ampay === (form.payer || 'each'))));
      const each = total > 0 ? total / Math.max(1, form.people) : 0;
      $('#amPayMe').textContent = each ? `Cada uno te debe ${eur(each)}` : 'Lo que te deben va a «Quién me debe»';
    }
    const info = $('#shareInfo'), names = fr.map(f => '@' + esc(f.u)).join(' y ');
    if (form.amSplit === 'each' && total > 0) { info.hidden = false; info.innerHTML = `Tu gasto: <b>${eur(total)}</b>. A ${names} les llega que fuisteis juntos y cada uno pone lo suyo.`; }
    else if (form.amSplit === 'equal' && form.payer === 'treat' && total > 0) { info.hidden = false; info.innerHTML = `🎁 Tu gasto: <b>${eur(total)}</b>, la cuenta entera. A ${names} les llega como «Te invitó @${esc(ME() ? ME().u : '')}», con 0 € y sin deberte nada.`; }
    else if (form.amSplit === 'items') { const mine = (form.items || []).filter(i => i.on).reduce((a, i) => a + i.price, 0); info.hidden = false; info.innerHTML = mine ? `Tu parte sale del ticket: <b>${eur(mine)}</b>. A cada uno le llega lo suyo para marcarlo.` : 'Abre el ticket y marca lo tuyo. A cada uno le llega para marcar lo suyo.'; }
  }
  const B = form.board || (form.board = { on: false, stars: form.rating || 4, note: '' });
  $('#amBoardOn').checked = B.on; $('#amBoardBody').hidden = !B.on;
  $('#amBoardSpend').checked = !!B.spend;
  $('#amBoardWithL').hidden = !(fr.length || companyEl.value.trim()); $('#amBoardWith').checked = !!B.with;
  { const t = parseAmount(amountEl.value), s = t > 0 ? computeShare(t).amount : 0; $('#amBoardSpendT').textContent = s > 0 ? `Enseñar lo que he gastado (${eur(s)})` : 'Enseñar lo que he gastado'; }
  $$('#amBoardStars [data-bstar]').forEach(b => b.classList.toggle('on', +b.dataset.bstar <= B.stars));
  if (document.activeElement !== $('#amBoardNote')) $('#amBoardNote').value = B.note;
}
function bindForm() {
  $('#amPick').addEventListener('click', () => pickFriends({ selected: (form.friends || []).map(f => f.id), onDone: ids => {
    form.friends = ids.map(id => ({ id, u: uOf(id) }));
    if (form.split !== 'guest' && form.amSplit !== 'each') form.people = Math.max(form.people, 1 + ids.length);
    if (!ids.length) form.amSplit = 'equal';
    renderShare();
  } }));
  $('#amSplit').addEventListener('click', e => {
    const b = e.target.closest('[data-amsplit]'); if (!b) return;
    form.amSplit = b.dataset.amsplit;
    if (form.amSplit === 'equal') form.people = Math.max(form.people, 1 + (form.friends || []).length);
    if (form.amSplit !== 'items' && form.split === 'items') form.split = null;
    renderShare();
    if (form.amSplit === 'items') openFormTicket();
  });
  $('#amTicket').addEventListener('click', openFormTicket);
  $('#amPay').addEventListener('click', e => { const b = e.target.closest('[data-ampay]'); if (!b) return; form.payer = b.dataset.ampay; renderShare(); });
  $('#amInv').addEventListener('click', e => { const b = e.target.closest('[data-invby]'); if (!b) return; form.invBy = b.dataset.invby; formSync(); });
  // Tablón desde Nueva visita: «Decir con quién fui»
  $('#amBoardBody').insertAdjacentHTML('beforeend', '<label class="toggle-line" id="amBoardWithL" hidden><input type="checkbox" id="amBoardWith"><span>Decir con quién fui <small style="display:block;font-weight:600;color:var(--muted)">Si no lo marcas, nadie sabrá que fuisteis juntos</small></span></label>');
  $('#amBoardWith').addEventListener('change', e => { form.board.with = e.target.checked; });
  $('#amBoardOn').addEventListener('change', e => { form.board.on = e.target.checked; formSync(); });
  $('#amBoardStars').addEventListener('click', e => { const b = e.target.closest('[data-bstar]'); if (b) { form.board.stars = +b.dataset.bstar; formSync(); } });
  $('#amBoardNote').addEventListener('input', e => { form.board.note = e.target.value; });
  $('#amBoardSpend').addEventListener('change', e => { form.board.spend = e.target.checked; });
  $('#amChips').addEventListener('click', e => { const b = e.target.closest('[data-am="unfr"]'); if (!b) return; form.friends = form.friends.filter(f => f.id !== b.dataset.id); renderShare(); });
}
// Ticket de quien apunta: marca lo suyo y, si no se leyó la foto, añade líneas a mano
function openFormTicket() { A.ftk = { n: '', p: '' }; openSheet(formTicketSheet, { live: false }); }
function formTicketSheet() {
  const items = form.items || [], mine = items.filter(i => i.on).reduce((a, i) => a + i.price, 0), tot = items.reduce((a, i) => a + i.price, 0);
  const n = 1 + (form.friends || []).length, free = items.filter(i => !i.on).reduce((a, i) => a + i.price, 0);
  return sheetWrap('El ticket', items.length ? `${eur(tot)} · ${items.length} líneas` : 'Aún sin líneas',
    `<div class="am-s">${items.length ? 'Toca lo que has tomado tú. Tus amigos marcarán lo suyo en su móvil; lo que nadie marque se reparte entre todos.' : 'Haz la foto del ticket y las líneas se leen solas, o añádelas a mano aquí.'}</div>
    ${items.length ? `<div class="am-paper am-stag">${items.map((it, i) => `<button type="button" class="am-tit${it.on ? ' mine' : ''}${A.pop === i ? ' pop' : ''}" data-am="ftk" data-i="${i}" style="--i:${Math.min(i, 12)}"><span class="am-tick">✓</span><span class="am-grow"><b>${esc(it.name)}</b></span><span class="am-eur">${eur(it.price)}</span></button>`).join('')}<div class="am-total"><span>Total</span><b>${eur(tot)}</b></div></div>` : `<button type="button" class="am-btn pri" data-am="ftkphoto">${ic('camara')} Hacer foto del ticket</button>`}
    <section class="am-card"><div class="am-t">Añadir una línea</div><div class="am-input-row"><input class="input" id="amFtN" placeholder="Croquetas, caña…" maxlength="40"><input class="input" id="amFtP" inputmode="decimal" placeholder="€" style="width:96px;text-align:right;font-weight:800"></div><button type="button" class="am-btn" data-am="ftkadd">+ Añadir</button></section>
    ${items.length ? `<div class="am-tiles"><div class="am-tile"><b class="am-num">${eur(mine)}</b><small>Lo tuyo</small></div><div class="am-tile"><b class="am-num">${eur(free)}</b><small>Sin marcar</small></div><div class="am-tile"><b class="am-num">${n}</b><small>personas</small></div></div>` : ''}`,
    `<button type="button" class="btn primary" data-am="ftkdone">Listo${mine ? ' · lo tuyo ' + eur(mine) : ''}</button>`);
}
// Después de guardar la visita: salida compartida y tablón
function afterSave(v, ctx) {
  if (!ready() || !ME()) return;
  const B = form.board;
  if (B && B.on) {
    const pl = v.placeId && placeById(v.placeId);
    Promise.all((v.foodPhotos || []).map(visitPhotoBlob)).then(bl => publishPost({ name: v.place || TYPES[v.type].label, type: v.type, address: pl ? pl.address : '', lat: pl ? pl.lat : null, lon: pl ? pl.lon : null }, B.stars, B.note, null, B.spend && v.amount > 0 ? { amount: v.amount, day: v.date } : null,
      { blobs: bl.filter(Boolean), with: B.with ? (v.friends || []).map(f => f.id) : [], names: B.with ? companyNames(v) : [] }))
      .then(() => { refreshSoon(); setTimeout(() => toast(`${IC.favorito} Compartido en el tablón de tus amigos`), 2800); }).catch(netErr);
  }
  if (!ctx.isNew || v.outingId || !v.friends || !v.friends.length) return;
  if (v.split === 'guest') { const gp = planFor(v); if (gp) lsSet(ck('after:' + gp), 1); return; }   // te invitaron: la comparte quien pagó (con «Invito yo»)
  const pl = v.placeId && placeById(v.placeId), split = form.amSplit === 'each' ? 'each' : form.amSplit === 'items' ? 'items' : v.split === 'treat' ? 'treat' : 'equal';
  const total = ctx.ticket > 0 ? round2(ctx.ticket) : null;
  const share = split === 'treat' ? 0 : split === 'equal' && total ? round2(total / Math.max(1, v.people || 1 + v.friends.length)) : null;
  const items = split === 'items' ? (form.items || []).map(i => ({ n: String(i.name).slice(0, 40), p: round2(i.price) })) : [];
  const claims = split === 'items' ? (form.items || []).map((i, k) => i.on ? k : -1).filter(k => k >= 0) : [];
  const payload = { date: v.date, type: v.type, place: v.place, address: pl ? pl.address : '', lat: pl ? pl.lat : null, lon: pl ? pl.lon : null,
    total: split === 'each' ? null : total, split, paid: !!form.paidAll && split !== 'each' && split !== 'treat', items, my_share: v.amount, my_claims: claims,
    members: v.friends.map(f => ({ id: f.id, share })), planId: form.amPlan || planFor(v) };
  form.amPlan = null;
  if (payload.planId) lsSet(ck('after:' + payload.planId), 1);
  createOuting(v, payload).then(id => { if (id) setTimeout(() => toast(`${IC.grupo} Enviada a ${v.friends.map(f => '@' + f.u).join(' y ')}`), 2800); else if (id !== false) toast('⚠️ No se pudo enviar a tus amigos: se reintentará'); });
}

// El plan de ese día con alguno de esos amigos (para no volver a preguntar «¿Al final fuisteis?»)
function planFor(v) {
  const ids = new Set((v.friends || []).map(f => f.id));
  const p = ((A.st && A.st.plans) || []).find(p => p.status === 'open' && p.day === v.date && !p.outing_id && myResp(p) === 'yes' && p.members.some(m => m.id !== userId && ids.has(m.id)));
  return p ? p.id : null;
}

/* ---------- Compartir una salida ya guardada ---------- */
function openShare(vid) {
  const v = state.visits.find(x => x.id === vid); if (!v) return;
  A.share = { vid, with: Object.fromEntries((v.friends || []).map(f => [f.id, true])), mode: v.amount > 0 || v.total ? 'repartir' : 'juntos', paid: true };
  openSheet(shareSheet);
}
function shareSheet() {
  const S = A.share, v = state.visits.find(x => x.id === S.vid); if (!v) return '';
  const fr = sortFriends(friends()), sel = fr.filter(f => S.with[f.id]), n = 1 + sel.length, base = v.total || v.amount, part = round2(base / n), rep = S.mode === 'repartir';
  const names = sel.map(f => '@' + f.u);
  return sheetWrap('Compartir la salida', `${esc(v.place || TYPES[v.type].label)} · ${fday(v.date)} · ${eur(base)}`,
    `${v.outingId ? (() => { const ow = sharer(v), others = (v.friends || []).filter(f => !ow || f.id !== ow.id); return `<div class="am-info">${ic('visto')}<span>${ow ? `Te la compartió <b>@${esc(ow.u)}</b>${others.length ? `. También fueron ${others.map(f => '@' + esc(f.u)).join(', ')}` : ''}.` : `Ya la compartiste con ${(v.friends || []).map(f => '@' + esc(f.u)).join(', ')}.`}</span></div>`; })() : `<section class="am-card"><div class="am-t">¿Con quién fuiste?</div>${fr.length ? `<div class="am-chipset">${fr.map(f => `<button type="button" class="am-c" data-am="shwith" data-id="${f.id}" aria-pressed="${!!S.with[f.id]}">${av(f.u, 'sm')}@${esc(f.u)}</button>`).join('')}</div>` : `<div class="am-s">Aún no tienes amigos en Barómetro.</div><button type="button" class="am-btn" data-am="add">${ic('usuario')} Añadir amigos</button>`}</section>
    <section class="am-card"><div class="am-t">¿Qué compartes?</div><div class="am-opts">
      <button type="button" class="am-opt" data-am="shmode" data-v="juntos" aria-pressed="${!rep}"><b>Solo que fuimos juntos</b><small>A cada uno le llega la salida y pone su propio importe.</small></button>
      <button type="button" class="am-opt" data-am="shmode" data-v="repartir" aria-pressed="${rep}"><b>Repartir la cuenta</b><small>${n > 1 ? `${eur(base)} entre ${n}: ${eur(part)} cada uno` : 'Elige al menos a un amigo'}</small></button></div>
      ${rep ? `<button type="button" class="am-row between" data-am="shpaid" style="width:100%;text-align:left"><span class="am-row">${ic('tarjeta')}<span class="am-t" style="font-size:14px">Pagué yo la cuenta entera</span></span><span class="am-sw" role="switch" aria-checked="${S.paid}"></span></button>` : ''}</section>
    <div class="am-info">${ic('campana')}<span>${names.length ? `Le${names.length > 1 ? 's' : ''} llegará: <b>${esc(v.place || TYPES[v.type].label)} · ${fday(v.date)}${rep ? ` · su parte ${eur(part)}` : ''}</b>.${rep ? ` Tu parte pasa a ${eur(part)}.` : ''}${rep && S.paid ? ` En «Quién me debe» se apuntan ${eur(part * (n - 1))}.` : ''}` : 'Elige con quién fuiste.'}</span></div>`}
    <button type="button" class="am-btn" data-am="board" data-id="${v.id}">${ic('favorito')} Compartir en el tablón</button>
    <button type="button" class="link-btn" data-am="wa" style="justify-self:center">¿No tiene Barómetro? Mándasela por WhatsApp</button>`,
    v.outingId ? '' : `<button type="button" class="btn primary" data-am="shsend" ${names.length ? '' : 'disabled'}>Enviar a ${names.length ? esc(names.join(' y ')) : '…'}</button>`);
}
function sendShare() {
  const S = A.share, v = state.visits.find(x => x.id === S.vid); if (!v) return;
  const sel = friends().filter(f => S.with[f.id]); if (!sel.length) return;
  const n = 1 + sel.length, base = v.total || v.amount, rep = S.mode === 'repartir' && base > 0, part = round2(base / n), pl = v.placeId && placeById(v.placeId);
  v.friends = sel.map(f => ({ id: f.id, u: f.u }));
  if (rep) {
    v.total = base; v.people = Math.max(v.people || 1, n); v.amount = part; v.split = 'equal';
    if (S.paid) v.debts = sel.map(f => ({ who: '@' + f.u, amount: part, paid: false }));
  }
  persist(); sync.push({ kind: 'upsert', v: { ...v } }); render();
  createOuting(v, { date: v.date, type: v.type, place: v.place, address: pl ? pl.address : '', lat: pl ? pl.lat : null, lon: pl ? pl.lon : null, total: rep ? base : null, split: rep ? 'equal' : 'each', paid: rep && S.paid, items: [], my_share: v.amount, my_claims: [], members: sel.map(f => ({ id: f.id, share: rep ? part : null })) })
    .then(id => { if (id !== false) toast(id ? `${IC.grupo} Enviada a ${sel.map(f => '@' + f.u).join(' y ')}` : '⚠️ No se pudo enviar: se reintentará'); });
  closeSheet(); if (!dayModal.hidden) { closeModal(dayModal); }
}

/* ---------- Elegir amigos ---------- */
function pickFriends(opts) { A.pick = { sel: new Set(opts.selected || []), onDone: opts.onDone, q: '', res: null }; openSheet(pickSheet, { live: true }); setTimeout(() => { const i = $('#amPickQ'); if (i && !isTouch) i.focus(); }, 300); }
function pickSheet() {
  const P = A.pick, n = P.sel.size;
  return sheetWrap('¿Con quién has ido?', 'Primero, con los que más sales',
    `<div class="am-search"><span class="am-at">@</span><input class="input" id="amPickQ" type="text" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="Buscar por usuario" value="${esc(P.q)}" style="padding-left:34px"></div><div class="am-list" id="amPickList">${pickList()}</div>`,
    `<button type="button" class="btn primary" data-am="pickdone">${n ? `Listo · ${n} ${n === 1 ? 'amigo' : 'amigos'}` : 'Listo'}</button>`);
}
function pickList() {
  const P = A.pick, q = norm(P.q).replace(/^@/, '');
  const mine = sortFriends(friends()).filter(f => !q || f.u.includes(q));
  let h = mine.length ? `<div class="am-grp">Tus amigos</div>` + mine.map(f => { const t = timesWith(f.id); return `<button type="button" class="am-li" data-am="pickt" data-id="${f.id}" aria-pressed="${P.sel.has(f.id)}">${av(f.u)}<div class="am-grow"><div class="am-t">@${esc(f.u)}</div><div class="am-s">${t ? `${t} ${t === 1 ? 'salida' : 'salidas'} juntos` : 'Aún no habéis salido juntos'}</div></div><span class="am-ck">✓</span></button>`; }).join('') : '';
  const others = (P.res || []).filter(r => r.rel !== 'friend');
  if (others.length) h += `<div class="am-grp">Otros usuarios</div>` + others.map(r => userRow(r)).join('');
  if (!friends().length && !q) h += `<p class="am-s" style="padding:10px 4px">Aún no tienes amigos en Barómetro. Busca su usuario aquí arriba.</p>`;
  else if (q && !mine.length && !others.length) h += `<p class="am-s" style="padding:10px 4px">${q.length < 2 ? 'Escribe al menos dos letras.' : 'Nadie con ese usuario.'}</p>`;
  return h;
}
function userRow(r) {
  const st = r.rel === 'friend' ? '<span class="am-pill green">Ya sois amigos</span>' : r.rel === 'sent' ? '<span class="am-pill">Pendiente</span>'
    : r.rel === 'received' ? `<button type="button" class="am-btn pri sm" data-am="reqok" data-id="${r.id}">Aceptar</button>` : `<button type="button" class="am-btn pri sm" data-am="addu" data-u="${esc(r.u)}">Añadir</button>`;
  return `<div class="am-li">${av(r.u)}<div class="am-grow"><div class="am-t">@${esc(r.u)}</div><div class="am-s">${r.rel === 'friend' ? 'Tu amigo' : 'Aún no sois amigos'}</div></div>${st}</div>`;
}
function userSearch(q, cb) {
  clearTimeout(A.searchT);
  q = norm(q).replace(/^@/, '');
  if (q.length < 2) { cb([]); return; }
  A.searchT = setTimeout(async () => { try { cb(await rpc('search_users', { q })); } catch (e) { cb([]); } }, 300);
}

/* ---------- Añadir amigo ---------- */
function addSheet() {
  const S = A.add || (A.add = { q: '', res: null });
  return sheetWrap('Añadir amigo', 'Busca su usuario o mándale tu enlace',
    `<div class="am-search"><span class="am-at">@</span><input class="input" id="amAddQ" type="text" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="usuario de tu amigo" value="${esc(S.q)}" style="padding-left:34px"></div>
    <div class="am-list" id="amAddList">${addList()}</div>
    <section class="am-card"><div class="am-t">O comparte tu enlace</div><div class="am-s">Quien lo abra te enviará una solicitud.</div><div class="am-row"><div class="input am-ell" style="display:flex;align-items:center;font-size:14px;font-weight:700;flex:1">${esc(inviteUrl().replace(/^https?:\/\//, ''))}</div><button type="button" class="am-btn pri" data-am="invite">${ic('compartir')} Enviar</button></div></section>`);
}
function addList() {
  const S = A.add; if (!S.q.trim()) return '<p class="am-s" style="padding:6px 4px">Por usuario, no por email: así nadie ve el correo de nadie.</p>';
  if (S.res == null) return '<p class="am-s" style="padding:6px 4px"><span class="spinner sm"></span> Buscando…</p>';
  return S.res.length ? S.res.map(userRow).join('') : `<p class="am-s" style="padding:6px 4px">${norm(S.q).replace(/^@/, '').length < 2 ? 'Escribe al menos dos letras.' : 'Nadie con ese usuario. Prueba con tu enlace.'}</p>`;
}
const inviteUrl = () => `${location.origin}${location.pathname.replace(/index\.html$/, '')}?amigo=${encodeURIComponent((ME() && ME().u) || '')}`;
async function shareInvite() {
  const url = inviteUrl(), text = `Añádeme en Barómetro para compartir salidas y quedar 🍻 Soy @${ME().u}`;
  try { if (navigator.share) { await navigator.share({ title: 'Barómetro', text, url }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
  try { await navigator.clipboard.writeText(text + ' ' + url); toast('🔗 Enlace copiado: pégalo en WhatsApp'); } catch (e) { window.open('https://wa.me/?text=' + encodeURIComponent(text + ' ' + url), '_blank', 'noopener'); }
}
async function addUser(u) {
  try {
    const r = await rpc('friend_request', { u });
    const M = { sent: `Solicitud enviada a @${u}`, friend: `${IC.visto} Ya sois amigos: @${u}`, notfound: `No existe @${u}`, self: 'Ese eres tú 😉', limit: 'Has enviado muchas solicitudes hoy', noprofile: 'Primero elige tu usuario' };
    toast(M[r] || 'Hecho'); flushPush(); await refresh(true);
    if (A.add && A.add.q) { A.add.res = null; userSearch(A.add.q, res => { if (A.add) { A.add.res = res; const el = $('#amAddList'); if (el) el.innerHTML = addList(); } }); }
    if (A.pick && A.pick.q) userSearch(A.pick.q, res => { if (A.pick) { A.pick.res = res; const el = $('#amPickList'); if (el) el.innerHTML = pickList(); } });
    return r;
  } catch (e) { netErr(e); }
}

/* ---------- Usuario único ---------- */
const U_RE = /^[a-z0-9._]{3,20}$/;
function checkU(v) {
  if (!v) return { k: '', m: '' };
  if (v.length < 3) return { k: 'bad', m: 'Mínimo 3 caracteres' };
  if (v.length > 20) return { k: 'bad', m: 'Máximo 20 caracteres' };
  if (!U_RE.test(v)) return { k: 'bad', m: 'Solo minúsculas, números, punto y guion bajo' };
  if (/^[._]|[._]$|[._][._]/.test(v)) return { k: 'bad', m: 'No puede empezar ni acabar en punto o guion bajo' };
  return { k: 'wait', m: 'Comprobando…' };
}
function userSugg() {
  const base = norm((userEmail || '').split('@')[0]).replace(/[^a-z0-9]/g, '').slice(0, 14) || 'jarra';
  const r = n => Math.floor(Math.random() * n);
  return [base, `${base}_${10 + r(89)}`, `${base}.${100 + r(899)}`].filter(x => U_RE.test(x) && x.length >= 3);
}
function userForm(edit) {
  const cur = ME() ? ME().u : '';
  return `${edit ? '' : `<div class="am-hero"><div class="am-badges"><span>${ic('grupo')}</span><span>${ic('calendario')}</span><span>${ic('favorito')}</span></div><span class="am-pill" style="background:var(--accent);color:var(--on-accent)">Nueva función</span><h4>Ahora, con tus amigos</h4><p class="am-s">Comparte salidas y repartid la cuenta, quedad para otro día y recomendaos sitios. Para empezar, elige tu usuario.</p></div>`}
    <div class="am-search"><span class="am-at">@</span><input class="input" id="amUser" type="text" autocomplete="off" autocapitalize="none" spellcheck="false" maxlength="20" placeholder="tu_usuario" value="${esc(cur)}" style="padding-left:34px;font-weight:800" aria-label="Tu usuario"></div>
    <div class="am-ustate" id="amUState" aria-live="polite"></div>
    <div class="am-chipset" id="amUSugg">${userSugg().map(s => `<button type="button" class="am-c" data-am="usugg" data-v="${s}">@${s}</button>`).join('')}</div>
    <div class="am-s">Es único: nadie más puede tenerlo. Minúsculas, números, punto y guion bajo. Lo puedes cambiar en Ajustes.</div>
    <div class="am-btns"><button type="button" class="btn primary" data-am="usave" id="amUSave" disabled>Guardar</button>${edit ? '' : '<button type="button" class="btn soft" data-am="ulater" style="flex:0 0 auto">Más tarde</button>'}</div>`;
}
function bindUserForm(root) {
  const inp = root.querySelector('#amUser'); if (!inp) return;
  const run = () => {
    const v = inp.value.toLowerCase().replace(/\s+/g, ''); if (v !== inp.value) inp.value = v;
    const s = checkU(v), el = root.querySelector('#amUState'), btn = root.querySelector('#amUSave');
    btn.disabled = true;
    if (ME() && v === ME().u) { el.className = 'am-ustate'; el.textContent = 'Es tu usuario actual'; return; }
    el.className = 'am-ustate ' + (s.k === 'bad' ? 'bad' : ''); el.textContent = s.m;
    if (s.k !== 'wait') return;
    clearTimeout(A.uT);
    A.uT = setTimeout(async () => {
      try { const free = await rpc('username_free', { u: v }); if (inp.value !== v) return; el.className = 'am-ustate ' + (free ? 'ok' : 'bad'); el.textContent = free ? `@${v} está libre` : `@${v} ya está cogido`; btn.disabled = !free; }
      catch (e) { el.className = 'am-ustate bad'; el.textContent = 'Sin conexión'; }
    }, 320);
  };
  inp.addEventListener('input', run);
  if (inp.value) run();
}
async function saveUser(root) {
  const v = root.querySelector('#amUser').value.trim().toLowerCase(), btn = root.querySelector('#amUSave');
  btn.disabled = true;
  try {
    const r = await rpc('profile_set', { u: v });
    if (r === 'ok') { toast(`${IC.visto} Ya eres @${v}`); lsSet(ck('later'), 0); await refresh(true); if (A.sheet && A.sheet.fn === userSheet) closeSheet(); renderView(); return true; }
    const el = root.querySelector('#amUState'); el.className = 'am-ustate bad'; el.textContent = r === 'taken' ? `@${v} ya está cogido` : 'Ese usuario no vale';
  } catch (e) { netErr(e); btn.disabled = false; }
  return false;
}
function userSheet() { return sheetWrap(ME() ? 'Cambiar usuario' : 'Elige tu usuario', ME() ? `Ahora eres @${esc(ME().u)}` : 'Para usar Amigos', userForm(!!ME()), ''); }
function maybeAskUsername() {
  if (!ready() || !A.st || ME() || A.asked || A.tourPending || A.touring) return;
  A.asked = true;
  sb.auth.getSession().then(async ({ data }) => {
    // Si eligió usuario al crear la cuenta y no se llegó a guardar, se guarda ahora
    const meta = data && data.session && data.session.user && data.session.user.user_metadata, u = meta && meta.username;
    if (u) { try { if (await rpc('profile_set', { u }) === 'ok') { refresh(true); return; } } catch (e) {} }
    if (Date.now() - +lsGet(ck('later'), 0) < 3 * 864e5) return;
    setTimeout(() => { if (!openStack.length && !ME() && $('#lock').hidden) { openSheet(userSheet, { live: false }); bindUserForm(A.sheet.el); } }, 1200);
  }).catch(() => {});
}

/* ---------- Ajustes ---------- */
function renderSettings() {
  const body = $('#settingsModal .sheet-body'); if (!body) return;
  let g = $('#amSettings');
  if (!ready()) { if (g) g.hidden = true; return; }
  if (!g) { g = document.createElement('div'); g.className = 'set-group'; g.id = 'amSettings'; const first = body.querySelector('.set-group'); first.after(g); }
  g.hidden = false;
  const me = ME(), push = lsGet(ck('push'), true);
  g.innerHTML = `<h4>${ic('grupo')} Amigos y privacidad</h4>
    ${me ? `<div class="am-me-av">${meAv()}<div class="am-grow"><div class="am-t">Tu foto</div><div class="am-s">La ven tus amigos</div></div><label class="btn soft sm" style="cursor:pointer">${me.avatar ? 'Cambiar' : 'Poner foto'}<input type="file" accept="image/*" id="amAvatarFile" hidden></label>${me.avatar ? '<button type="button" class="btn soft sm" data-am="avdel">Quitar</button>' : ''}</div>` : ''}
    <div class="set-row"><span>${me ? `Tu usuario: <b>@${esc(me.u)}</b>` : 'Aún no tienes usuario'}</span><button type="button" class="btn soft sm" data-am="uedit">${me ? 'Cambiar' : 'Elegir'}</button></div>
    ${me ? `<label class="toggle-line"><input type="checkbox" data-am-pref="searchable" ${me.searchable ? 'checked' : ''}><span>Que me encuentren por mi usuario <small style="display:block;font-weight:600;color:var(--muted)">Si lo quitas, solo te añaden con tu enlace</small></span></label>
    <label class="toggle-line"><input type="checkbox" data-am-pref="auto" ${me.auto ? 'checked' : ''}><span>Guardar solas las salidas que me compartan <small style="display:block;font-weight:600;color:var(--muted)">Si no, te pregunta antes de meterlas en tu calendario</small></span></label>
    <label class="toggle-line"><input type="checkbox" data-am-pref="push" ${push ? 'checked' : ''}><span>Avisos de amigos <small style="display:block;font-weight:600;color:var(--muted)">Invitaciones, salidas compartidas y solicitudes</small></span></label>` : ''}`;
}
document.addEventListener('change', async e => {
  if ((e.target.id === 'amAvatarFile' || (e.target.dataset && 'amAvatar' in e.target.dataset)) && e.target.files && e.target.files[0]) { setAvatar(e.target.files[0]); e.target.value = ''; return; }
  const k = e.target.dataset && e.target.dataset.amPref; if (!k) return;
  const on = e.target.checked;
  try {
    if (k === 'push') { lsSet(ck('push'), on); await chk(sb.from('user_prefs').upsert({ user_id: userId, friend_push: on, updated_at: new Date().toISOString() })); }
    else { await rpc('profile_prefs', { p_searchable: k === 'searchable' ? on : null, p_auto_accept: k === 'auto' ? on : null }); A.st.me[k === 'auto' ? 'auto' : 'searchable'] = on; lsSet(ck('st'), A.st); }
    toast('✓ Guardado');
  } catch (err) { e.target.checked = !on; netErr(err); }
});

// Foto de perfil: recortada en cuadrado de 320 px y muy comprimida (unos 10-20 KB)
async function setAvatar(file) {
  try {
    toast('Subiendo tu foto…');
    const img = await loadImage(file), s = Math.min(img.naturalWidth, img.naturalHeight), c = document.createElement('canvas');
    c.width = c.height = 320;
    c.getContext('2d').drawImage(img, (img.naturalWidth - s) / 2, (img.naturalHeight - s) / 2, s, s, 0, 0, 320, 320);
    const webp = await canWebp(), blob = await canvasToBlob(c, webp ? 'image/webp' : 'image/jpeg', webp ? .72 : .76);
    const path = `${userId}/${Date.now().toString(36)}.${webp ? 'webp' : 'jpg'}`;
    const r = await sb.storage.from('avatars').upload(path, blob, { contentType: blob.type, upsert: false }); if (r.error) throw r.error;
    const old = ME() && ME().avatar;
    await rpc('profile_avatar', { p_path: path });
    if (old) sb.storage.from('avatars').remove([old]).catch(() => {});
    A.st.me.avatar = path; lsSet(ck('st'), A.st); afterState(); toast('✓ Foto de perfil puesta');
  } catch (e) { netErr(e); }
}

/* ---------- Visor de fotos: a pantalla completa y se pasan de lado ---------- */
function openLightbox(srcs, start) {
  const el = document.createElement('div'); el.className = 'am-lb'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Fotos');
  el.innerHTML = `<div class="am-lb-top"><span class="am-lb-n" aria-live="polite"></span><button type="button" class="am-lb-x" aria-label="Cerrar"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>
    <div class="am-lb-track">${srcs.map(s => `<div class="am-lb-slide"><img src="${esc(s)}" alt="Foto"></div>`).join('')}</div>
    <button type="button" class="am-lb-nav prev" aria-label="Anterior"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button><button type="button" class="am-lb-nav next" aria-label="Siguiente"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>
    <div class="am-lb-dots">${srcs.length > 1 ? srcs.map(() => '<i></i>').join('') : ''}</div>`;
  document.body.appendChild(el); document.body.classList.add('locked');
  const track = el.querySelector('.am-lb-track'), n = srcs.length;
  const cur = () => Math.round(track.scrollLeft / Math.max(1, track.clientWidth));
  const upd = () => { const i = cur(); el.querySelector('.am-lb-n').textContent = n > 1 ? `${i + 1} de ${n}` : ''; el.querySelector('.prev').hidden = i <= 0; el.querySelector('.next').hidden = i >= n - 1; el.querySelectorAll('.am-lb-dots i').forEach((d, k) => d.classList.toggle('on', k === i)); };
  const goTo = i => track.scrollTo({ left: Math.max(0, Math.min(n - 1, i)) * track.clientWidth, behavior: 'smooth' });
  const close = () => { el.classList.remove('open'); document.removeEventListener('keydown', key, true); setTimeout(() => { el.remove(); if (!openStack.length) document.body.classList.remove('locked'); }, 220); };
  const key = e => { if (e.key === 'Escape') { e.stopPropagation(); close(); } else if (e.key === 'ArrowRight') goTo(cur() + 1); else if (e.key === 'ArrowLeft') goTo(cur() - 1); };
  el.querySelector('.am-lb-x').onclick = close;
  el.querySelector('.prev').onclick = () => goTo(cur() - 1);
  el.querySelector('.next').onclick = () => goTo(cur() + 1);
  el.addEventListener('click', e => { if (e.target.classList.contains('am-lb-slide')) close(); });
  track.addEventListener('scroll', () => requestAnimationFrame(upd), { passive: true });
  document.addEventListener('keydown', key, true);
  requestAnimationFrame(() => { track.scrollLeft = start * track.clientWidth; upd(); el.classList.add('open'); });
}
document.addEventListener('click', e => {
  const img = e.target.closest('img[data-pp]'); if (!img || !img.src) return;
  if (!img.closest('#amigosView,.am-sheet') || img.closest('[data-am="recph"]')) return;
  e.preventDefault(); e.stopPropagation();
  const box = img.closest('.am-photos'), list = box ? [...box.querySelectorAll('img[data-pp]')].filter(i => i.src) : [img];
  openLightbox(list.map(i => i.src), Math.max(0, list.indexOf(img)));
}, true);

/* ---------- Inicio: plan, ¿al final fuisteis? y avisos con datos ---------- */
function renderInicio() {
  const el = $('#amInicio'); if (!el) return;
  let h = '';
  const b = inbox(), next = upcoming().filter(p => p.day <= addDays(todayYmd(), 7))[0];
  if (b.after[0]) h += afterCard(b.after[0], 0);
  if (next) { const yes = next.members.filter(m => m.id !== userId && m.r === 'yes').map(m => '@' + m.u); h += `<button type="button" class="am-ban" data-am="plan" data-id="${next.id}"><span class="am-vi">${ic('calendario')}</span><span class="am-grow"><span class="am-t am-ell" style="display:block">Plan: ${esc(next.place)}</span><span class="am-s am-ell" style="display:block">${fwhen(next.day, next.time)}${yes.length ? ' · con ' + esc(yes.join(' y ')) : ''}</span></span><span class="am-chev">›</span></button>`; }
  const pend = b.invs.length + b.outs.length + b.reqs.length;
  if (pend && !next) h += `<button type="button" class="am-ban" data-am="gotab"><span class="am-vi">${ic('campana')}</span><span class="am-grow"><span class="am-t" style="display:block">Tienes ${pend} ${pend === 1 ? 'cosa' : 'cosas'} en Amigos</span><span class="am-s">${[b.invs.length ? `${b.invs.length} ${b.invs.length === 1 ? 'invitación' : 'invitaciones'}` : '', b.outs.length ? `${b.outs.length} ${b.outs.length === 1 ? 'salida compartida' : 'salidas compartidas'}` : '', b.reqs.length ? `${b.reqs.length} ${b.reqs.length === 1 ? 'solicitud' : 'solicitudes'}` : ''].filter(Boolean).join(' · ')}</span></span><span class="am-chev">›</span></button>`;
  A.insList = insights();
  if (A.insList.length) { A.ins %= A.insList.length; h += insCard(); }
  if (el.dataset.sig === h) return;
  el.dataset.sig = h; el.innerHTML = h;
  startIns();
}
const insCard = () => `<button type="button" class="am-ins" data-am="insnext" aria-label="Siguiente aviso">${ic('destello')}<span class="am-ins-t" aria-live="polite">${esc(A.insList[A.ins])}</span>${A.insList.length > 1 ? `<span class="am-dots">${A.insList.map((_, k) => `<i class="${k === A.ins ? 'on' : ''}"></i>`).join('')}</span>` : ''}</button>`;
function nextIns() {
  if (A.insList.length < 2) return;
  A.ins = (A.ins + 1) % A.insList.length;
  const t = $('#amInicio .am-ins-t'); if (!t) return;
  t.textContent = A.insList[A.ins]; t.style.animation = 'none'; void t.offsetWidth; t.style.animation = '';
  $$('#amInicio .am-dots i').forEach((d, k) => d.classList.toggle('on', k === A.ins));
}
function startIns() {
  clearInterval(A.insT);
  if (A.insList.length < 2) return;
  A.insT = setInterval(() => { if (document.hidden || document.body.dataset.tab !== 'inicio' || openStack.length || $('#fabs').classList.contains('open')) return; nextIns(); }, 6000);
}
function insights() {
  const out = [], t = todayYmd(), vs = state.visits.filter(v => !v.pending), mk = t.slice(0, 7);
  const month = vs.filter(v => v.date.startsWith(mk));
  // Mismo sitio, mismo día de la semana, varias semanas seguidas
  const byPlace = new Map(); vs.filter(v => v.place && v.date >= addDays(t, -42)).forEach(v => { const k = norm(v.place); (byPlace.get(k) || byPlace.set(k, []).get(k)).push(v); });
  for (const list of byPlace.values()) {
    const dow = parseYmd(list[0].date).getDay(), weeks = new Set(list.filter(v => parseYmd(v.date).getDay() === dow).map(v => weekStartYmd(parseYmd(v.date))));
    let run = 0, w = weekStartYmd(parseYmd(t)); if (!weeks.has(w)) w = addDays(w, -7);
    while (weeks.has(w)) { run++; w = addDays(w, -7); }
    if (run >= 3) { const DOWL = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado']; out.push(`Es el ${['', '', '', 'tercer', 'cuarto', 'quinto', 'sexto'][Math.min(run, 6)]} ${DOWL[dow]} seguido en ${list[0].place}.`); break; }
  }
  const inv = month.filter(v => (v.debts || []).length);
  if (inv.length >= 2) out.push(`Este mes has pagado tú la cuenta ${inv.length} veces: te debían ${eur(inv.reduce((a, v) => a + v.debts.reduce((x, d) => x + d.amount, 0), 0))}.`);
  const fb = friendBase(), fs = friends().map(f => ({ f, s: friendStats(f.id, fb) })).filter(r => r.s && r.s.n >= 2 && r.s.vs != null && Math.abs(r.s.vs) >= 15).sort((a, b) => Math.abs(b.s.vs) - Math.abs(a.s.vs))[0];
  if (fs) out.push(`Cuando sales con @${fs.f.u} gastas un ${Math.abs(Math.round(fs.s.vs))} % ${fs.s.vs > 0 ? 'más' : 'menos'} que solo.`);
  const clubs = vs.filter(v => v.type === 'club').sort((a, b) => b.date.localeCompare(a.date));
  if (clubs.length >= 2) { const d = daysBetween(clubs[0].date, t); if (d >= 14) out.push(`Llevas ${d >= 21 ? Math.floor(d / 7) + ' semanas' : d + ' días'} sin pisar una discoteca.`); }
  const cheap = [...byPlace.values()].filter(l => l.length >= 3).map(l => ({ n: l[0].place, a: l.reduce((x, v) => x + v.amount, 0) / l.length })).sort((a, b) => a.a - b.a)[0];
  if (cheap && cheap.a > 0) out.push(`Tu sitio más barato: ${cheap.n}, ${eur(cheap.a)} de media.`);
  if (vs.length >= 8) { const c = [0, 0, 0, 0, 0, 0, 0]; vs.slice(-40).forEach(v => c[parseYmd(v.date).getDay()]++); const k = c.indexOf(Math.max(...c)); out.push(`Sales sobre todo los ${['domingos', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábados'][k]}.`); }
  const now = new Date(), pv = monthVisits(now.getMonth() ? now.getFullYear() : now.getFullYear() - 1, (now.getMonth() + 11) % 12, now.getDate());
  const a = sum(month), b2 = sum(pv);
  if (b2 > 0 && Math.abs(a - b2) >= 10 && now.getDate() >= 5) out.push(a < b2 ? `Llevas ${eur(b2 - a)} menos que el mes pasado a estas alturas.` : `Llevas ${eur(a - b2)} más que el mes pasado a estas alturas.`);
  return out.slice(0, 5);
}

/* ---------- Calendario ---------- */
function calMarksRaw() {
  const m = {};
  for (const p of (A.st && A.st.plans) || []) {
    if (p.status !== 'open' || !p.day) continue;
    const r = myResp(p); if (r === 'no') continue;
    const kind = p.owner !== userId && r === 'pending' ? 'inv' : 'plan';
    if (m[p.day] && m[p.day].kind === 'plan') continue;
    m[p.day] = { kind, id: p.id, faces: p.members.filter(x => x.id !== userId && (kind === 'inv' ? x.id === p.owner : x.r === 'yes')).slice(0, 2).map(x => x.u) };
  }
  return m;
}
function calMarks() {
  const m = calMarksRaw();
  for (const k in m) m[k].html = `<span class="am-faces" aria-hidden="true">${m[k].faces.map(u => `<i style="--avc:${avc(u)}">${esc(u[0])}</i>`).join('')}</span>${m[k].kind === 'inv' ? '<span class="am-q" aria-hidden="true">?</span>' : ''}`;
  return m;
}
function onDay() { return false; } // el día normal se abre siempre; el plan sale dentro (dayPlan)
function dayPlan(key) {
  const ps = ((A.st && A.st.plans) || []).filter(p => p.status === 'open' && p.day === key && myResp(p) !== 'no');
  return ps.map(p => {
    const yes = p.members.filter(m => m.id !== userId && m.r === 'yes').map(m => '@' + m.u), past = key <= todayYmd() && myResp(p) === 'yes' && !p.outing_id && !lsGet(ck('after:' + p.id), false);
    const inv = p.owner !== userId && myResp(p) === 'pending';
    return `<button type="button" class="am-ban" data-am="${past ? 'dayafter' : 'plan'}" data-id="${p.id}"><span class="am-vi">${ic('calendario')}</span><span class="am-grow"><span class="am-t am-ell" style="display:block">${inv ? 'Te invitan: ' : 'Plan: '}${esc(p.place)}${p.time ? ' · ' + esc(p.time) : ''}</span><span class="am-s am-ell" style="display:block">${past ? '¿Al final fuisteis? Apunta lo que costó' : yes.length ? 'Con ' + esc(yes.join(' y ')) : 'Ver el plan'}</span></span><span class="am-chev">›</span></button>`;
  }).join('');
}

/* ---------- Mapa: lo que recomiendan tus amigos ---------- */
A.mapOn = () => lsGet('barometro:amigos:mapfr', true);
// Lo que recomiendan o quieren probar tus amigos, agrupado por sitio (un círculo con la cara de quien lo recomienda)
function friendSpots() {
  const by = new Map(), add = (x, kind) => {
    if (x.lat == null || x.lon == null) return;
    const k = norm(x.place) + '|' + (+x.lat).toFixed(4) + '|' + (+x.lon).toFixed(4);
    let g = by.get(k); if (!g) by.set(k, g = { place: x.place, lat: x.lat, lon: x.lon, address: x.address, items: [] });
    g.items.push({ kind, u: x.u, stars: x.stars, note: x.note, me2: x.me2 });
  };
  for (const p of (A.st && A.st.posts) || []) if (p.owner !== userId) add(p, 'rec');
  for (const w of friendWants()) add(w, 'want');
  return [...by.values()];
}
function mapPins(layer) {
  const spots = ME() ? friendSpots() : [];
  ensureMapToggle(spots);
  if (!A.mapOn() || !window.L) return;
  for (const g of spots) {
    const rec = g.items.find(x => x.kind === 'rec'), who = (rec || g.items[0]).u, n = new Set(g.items.map(x => x.u)).size;
    const face = AVU[who] ? `<img src="${esc(AVU[who])}" alt="">` : esc(String(who || '?')[0].toUpperCase());
    const lines = g.items.map(x => x.kind === 'rec' ? `Lo recomienda @${esc(x.u)}${x.stars ? ' · ' + '★'.repeat(x.stars) : ''}${x.note ? `<br>«${esc(x.note)}»` : ''}` : `@${esc(x.u)} quiere ir${x.me2 ? ' · tú también' : ''}`).join('<br>');
    L.marker([g.lat, g.lon], { icon: L.divIcon({ className: 'mpf', html: `<span class="mpf-a" style="--avc:${avc(who)}">${face}</span>${n > 1 ? `<b>${n}</b>` : ''}${rec ? '' : '<i>🔖</i>'}`, iconSize: [38, 38], iconAnchor: [19, 46], popupAnchor: [0, -44] }), title: g.place, zIndexOffset: -50 })
      .addTo(layer).bindPopup(`<b>${esc(g.place)}</b><br>${lines}<br><a href="${esc(mapsLink(g))}" target="_blank" rel="noopener">📍 Abrir en Google Maps</a>`);
  }
}
// La burbuja de amigos (abajo a la izquierda del mapa): un toque los enseña, otro los esconde
function ensureMapToggle(spots) {
  const wrap = $('#placeMapWrap'); if (!wrap) return;
  let b = $('#amMapFr');
  if (!ME() || !spots || !spots.length) { if (b) b.hidden = true; return; }
  if (!b) {
    wrap.insertAdjacentHTML('beforeend', '<button type="button" class="am-mapbub" id="amMapFr"></button>'); b = $('#amMapFr');
    b.addEventListener('click', () => { const on = !A.mapOn(); lsSet('barometro:amigos:mapfr', on); scheduleMap(); });
  }
  const on = A.mapOn(), us = [...new Set(spots.flatMap(g => g.items.map(x => x.u)))];
  b.hidden = false; b.setAttribute('aria-pressed', String(on));
  b.setAttribute('aria-label', on ? 'Ocultar los sitios de tus amigos' : 'Ver los sitios de tus amigos');
  b.innerHTML = `<span class="am-avs">${us.slice(0, 3).map(u => av(u)).join('')}</span><span class="t">${on ? 'Amigos visibles' : 'Ver amigos'}<small>${on ? 'Toca para ocultarlos' : spots.length + (spots.length === 1 ? ' sitio recomendado' : ' sitios recomendados')}</small></span>`;
}

/* ---------- Hojas (modales) ---------- */
function sheetWrap(title, sub, body, foot) {
  return `<div class="sheet-head"><div><h3>${title}</h3>${sub ? `<p>${sub}</p>` : ''}</div><button class="close-btn" data-am="close" aria-label="Cerrar">✕</button></div><div class="sheet-body">${body}</div>${foot ? `<div class="sheet-foot">${foot}</div>` : ''}`;
}
let sheetEl = null;
function openSheet(fn, opts = {}) {
  if (!sheetEl) {
    sheetEl = document.createElement('div');
    sheetEl.className = 'backdrop am-sheet'; sheetEl.hidden = true; sheetEl.setAttribute('role', 'dialog'); sheetEl.setAttribute('aria-modal', 'true');
    sheetEl.innerHTML = '<div class="sheet"><div class="grabber"></div><div class="am-sh" style="display:contents"></div></div>';
    document.body.appendChild(sheetEl);
    sheetEl.addEventListener('mousedown', e => { if (e.target === sheetEl) closeSheet(); });
    sheetEl.addEventListener('input', onInput);
    // Fecha y hora: solo al cerrar el selector; redibujar con él abierto lo cerraba
    sheetEl.addEventListener('change', e => {
      if (e.target.id === 'amQDay' || e.target.id === 'amQTime') { onInput(e); return; }
      const fl = e.target.files; if (!fl || !fl.length) return;
      if (e.target.id === 'amRFile' && A.rec) { [...fl].slice(0, 6).forEach(f => A.rec.photos.push({ blob: f, url: URL.createObjectURL(f), on: true })); renderSheet(); }
      if (e.target.id === 'amCFile' && A.post) { const f = fl[0]; A.post.photo = { blob: f, url: URL.createObjectURL(f) }; renderSheet(); setTimeout(() => { const i = $('#amCText'); if (i) i.focus(); }, 50); }
    });
  }
  A.sheet = { fn, el: sheetEl, live: opts.live !== false };
  renderSheet(true);
  openModal(sheetEl);
}
function renderSheet(first) {
  if (!A.sheet) return;
  const box = A.sheet.el.querySelector('.am-sh'), body = box.querySelector('.sheet-body'), y = body ? body.scrollTop : 0;
  const html = A.sheet.fn(); if (!html) { closeSheet(); return; }
  box.classList.toggle('am-still', !first);
  box.innerHTML = html;
  const nb = box.querySelector('.sheet-body'); if (nb && !first) nb.scrollTop = y;
  countUp(box, !first);
  fillPhotos(box);
  if (A.sheet.fn === userSheet) bindUserForm(A.sheet.el);
}
function closeSheet() { if (sheetEl) closeModal(sheetEl); A.sheet = null; A.cancelAsk = A.unfAsk = A.planEdit = null; }
function openPlan(id) { const p = planById(id); if (!p) { toast('Ese plan ya no está'); return; } A.planId = id; openSheet(() => { const x = planById(A.planId); return x ? planSheet(x) : ''; }); }
function openAfter(id) { const p = planById(id); if (!p) return; A.after = null; openSheet(() => { const x = planById(id); return x ? afterSheet(x) : ''; }, { live: false }); }

/* ---------- Escribir en campos ---------- */
function onInput(e) {
  const t = e.target, id = t.id;
  if (id === 'amQSearch') { A.q.query = t.value; quedarSearch(); }
  // Fecha y hora: nunca se vuelve a dibujar el campo (en iPhone eso cierra el calendario); solo los textos de alrededor
  else if (id === 'amQDay' && t.value) { A.q.day = t.value; updQWhen(); }
  else if (id === 'amQTime' && t.value) { A.q.time = t.value; updQWhen(); }
  else if (id === 'amPickQ') { A.pick.q = t.value; A.pick.res = null; $('#amPickList').innerHTML = pickList(); userSearch(t.value, res => { if (A.pick && A.pick.q === t.value) { A.pick.res = res; $('#amPickList').innerHTML = pickList(); } }); }
  else if (id === 'amAddQ') { A.add.q = t.value; A.add.res = null; $('#amAddList').innerHTML = addList(); userSearch(t.value, res => { if (A.add && A.add.q === t.value) { A.add.res = res; $('#amAddList').innerHTML = addList(); } }); }
  else if (id === 'amAfterAmt') { A.after.amount = t.value; const p = planById(A.after.id); if (!p) return; const info = $('#amAfterInfo span'); if (info) info.innerHTML = afterInfo(p); }
  else if (id === 'amRSearch') { A.rec.query = t.value; clearTimeout(A.searchT); const q = t.value.trim(); if (!q) { renderRecList(); return; } A.searchT = setTimeout(async () => { try { const r = await searchPlaces(q); if (A.rec && A.rec.query.trim() === q) { A.rec.results = r.map(x => ({ name: x.name, type: x.type, lat: x.lat, lon: x.lon, address: x.address })); renderRecList(); } } catch (err) {} }, 420); }
  else if (id === 'amRNote') A.rec.note = t.value;
  else if (id === 'amCText' && A.post) A.post.draft = t.value;
  else if (id === 'amWNote' && A.wd) A.wd.note = t.value;
  else if (id === 'amRAmt') A.rec.amount = t.value;
  else if (id === 'amRDay') A.rec.day = t.value;
  else if (id === 'amRetoT') A.reto.title = t.value;
  else if (id === 'amNPlace') A.night.place = t.value;
  else if (id === 'amNDate' && t.value) A.night.date = t.value;
  else if (id === 'amNc') A.night.nc = t.value;
  else if (id === 'amNa') A.night.na = t.value;
}
function renderRecList() { const keep = A.sheet; if (keep) { const y = document.activeElement && document.activeElement.id; renderSheet(); if (y) { const el = document.getElementById(y); if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); } } } }
document.addEventListener('keydown', e => {
  if (e.key === 'Enter' && e.target.id === 'amCText') { e.preventDefault(); sendComment(); return; }
  if (e.key === 'Enter' && e.target.id === 'amNExtra' && e.target.value.trim()) { e.preventDefault(); const n = e.target.value.trim().slice(0, 20); if (!A.night.people.includes(n)) A.night.people.push(n); renderSheet(); setTimeout(() => { const i = $('#amNExtra'); if (i) i.focus(); }, 30); }
});
document.addEventListener('focusout', e => { if (e.target.id === 'amNExtra' && e.target.value.trim() && A.night) { const n = e.target.value.trim().slice(0, 20); if (!A.night.people.includes(n)) { A.night.people.push(n); setTimeout(renderSheet, 0); } } });

// Me gusta: se ve al momento y se envía al servidor medio segundo después (si cambias de idea, no se envía nada)
function likePost(id, on) {
  const post = ((A.st && A.st.posts) || []).find(x => x.id === id); if (!post || !ME()) return null;
  if (on === undefined) on = !post.liked;
  if (!!post.liked === !!on) return post;
  if (post.sentLike === undefined) post.sentLike = !!post.liked;
  post.liked = !!on; post.likes = Math.max(0, (post.likes || 0) + (post.liked ? 1 : -1));
  const meU = ME().u; post.likers = (post.likers || []).filter(u => u !== meU).concat(post.liked ? [meU] : []);
  A.likePop = post.liked ? id : null; if (A.sheet && A.sheet.fn === postSheet) renderSheet(); renderView(); A.likePop = null;
  A.likeT = A.likeT || {}; clearTimeout(A.likeT[id]);
  A.likeT[id] = setTimeout(() => { const v = post.liked; if (v === post.sentLike) return; rpc('post_like', { pid: id, p_on: v }).then(() => { post.sentLike = v; if (v) flushPush(); }).catch(netErr); }, 450);
  emit();
  return post;
}

/* ---------- Toques ---------- */
const PLAN_ACTS = new Set(['rsvp', 'vote', 'pollclose']);
const ONCE_ACTS = new Set(['reqok', 'reqno', 'outno', 'pollclose', 'retosave', 'postdel', 'cmdel', 'rsvp', 'plancancel', 'planedit', 'unfriend', 'join', 'leave']);
const BUSY = new Set();
document.addEventListener('click', async e => {
  const b = e.target.closest('[data-am]'); if (!b) return;
  if (!b.closest('#amigosView,.am-sheet,#amInicio,#amSettings,#amBox,#amWantsBox,#pmFb,#amDayPlan,#reelsView,.rl-layer')) return;
  const act = b.dataset.am, id = b.dataset.id, v = b.dataset.v;
  const p = id ? planById(id) : null, o = id ? ((A.st && A.st.outings) || []).find(x => x.id === id) : null;
  if (PLAN_ACTS.has(act) && !p) { toast('Ese plan ya no está'); refresh(true); return; }
  const busyKey = ONCE_ACTS.has(act) ? act + ':' + (id || '') : null;
  if (busyKey) { if (BUSY.has(busyKey)) return; BUSY.add(busyKey); setTimeout(() => BUSY.delete(busyKey), 10000); }
  try {
  switch (act) {
    case 'close': closeSheet(); break;
    case 'sub': A.sub = v; A.anim = true; renderView(); break;
    case 'gotab': setTab('amigos'); break;
    case 'add': A.add = { q: '', res: null }; openSheet(addSheet, { live: false }); break;
    case 'addu': await addUser(b.dataset.u); break;
    case 'invite': shareInvite(); break;
    case 'reqok': try { await rpc('friend_respond', { other: id, accept: true }); flushPush(); toast(`${IC.visto} Ya sois amigos`); await refresh(true); if (A.add && A.add.res) { A.add.res = A.add.res.map(r => r.id === id ? { ...r, rel: 'friend' } : r); const el = $('#amAddList'); if (el) el.innerHTML = addList(); } } catch (err) { netErr(err); } break;
    case 'reqno': try { await rpc('friend_respond', { other: id, accept: false }); await refresh(true); } catch (err) { netErr(err); } break;
    case 'friend': { const f = friends().find(x => x.id === id); if (f) { A.fid = id; openSheet(() => { const x = friends().find(z => z.id === A.fid); return x ? friendSheet(x) : ''; }); } break; }
    case 'unfriend': if (A.unfAsk !== id) { A.unfAsk = id; renderSheet(); break; } try { await rpc('friend_remove', { other: id }); closeSheet(); toast('Amigo quitado'); refresh(true); } catch (err) { netErr(err); } break;
    case 'quedarwith': closeSheet(); setTimeout(() => openQuedar({ with: { [id]: true } }), 280); break;
    case 'remind': { const f = friends().find(x => x.u === b.dataset.u); if (!f) break; const items = allDebts().filter(d => !d.paid && norm(d.who) === norm('@' + f.u)); const total = items.reduce((a, d) => a + d.amount, 0); const text = `Hola @${f.u} 👋 Te recuerdo los ${eur(total)} de ${items.map(d => `${d.v.place || TYPES[d.v.type].label} (${fday(d.v.date)})`).join(', ')} 🍻`; try { if (navigator.share) { await navigator.share({ text }); break; } } catch (err) { if (err && err.name === 'AbortError') break; } window.open('https://wa.me/?text=' + encodeURIComponent(text), '_blank', 'noopener'); break; }
    case 'dayopen': closeSheet(); setTimeout(() => openDay(v, { focus: false }), 250); break;
    // Salidas compartidas
    case 'outok': {
      let share = outShare(o);
      if (share == null) { const inp = $('#amOutAmt-' + id); share = parseAmount(inp && inp.value); if (!(share >= 0) || !inp.value.trim()) { if (inp) { inp.classList.remove('shake'); void inp.offsetWidth; inp.classList.add('shake'); inp.focus(); } toast('Pon tu importe'); break; } }
      const x = saveOuting(o, share); if (x) toast(o.split === 'treat' ? `🎁 Guardada: te invitó @${uOf(o.owner)}` : `${IC.calendario} Guardada: ${o.place || TYPES[o.type].label} · ${eur(share)}`); renderView(); break;
    }
    case 'outno': try { await rpc('outing_respond', { oid: id, accept: false }); flushPush(); toast('Hecho: no se apunta'); refresh(true); } catch (err) { netErr(err); } break;
    case 'tkopen': A.tk = null; A.tkId = id; openSheet(() => { const x = ((A.st && A.st.outings) || []).find(z => z.id === A.tkId); return x ? ticketSheet(x) : ''; }, { live: false }); break;
    case 'tk': { const i = +b.dataset.i, m = A.tk.mine, k = m.indexOf(i); if (k >= 0) m.splice(k, 1); else m.push(i); A.pop = i; renderSheet(); A.pop = null; break; }
    case 'tkdone': { const x = ((A.st && A.st.outings) || []).find(z => z.id === id); if (!x) { closeSheet(); break; } const share = ticketCalc(x, A.tk.mine)[userId] || 0; const claims = A.tk.mine.slice().sort((a, c) => a - c); if (x.owner === userId || state.visits.some(z => z.outingId === x.id)) { rpc('outing_mine', { oid: x.id, p_claims: claims, p_share: share }).then(refreshSoon).catch(netErr); const mv = state.visits.find(z => z.outingId === x.id); if (mv && mv.amount !== share) { mv.amount = share; persist(); sync.push({ kind: 'upsert', v: { ...mv } }); render(); } } else saveOuting(x, share, claims); closeSheet(); toast(`${IC.ticket} Tu parte: ${eur(share)}`); break; }
    // Planes
    case 'quedar': openQuedar(); break;
    case 'plan': openPlan(id); break;
    case 'dayafter': openAfter(id); break;
    case 'rsvp': { const m = p.members.find(x => x.id === userId), prev = m && m.r; try { if (m) m.r = v; afterState(); await rpc('plan_rsvp', { pid: id, resp: v }); flushPush(); toast(v === 'yes' ? `${IC.visto} ¡Vas! Le llega a @${uOf(p.owner)}` : prev === 'yes' ? `Te has rajado 😅 Le llega a @${uOf(p.owner)}` : `Le llega a @${uOf(p.owner)} que no puedes`); refresh(true); } catch (err) { if (m) m.r = prev; afterState(); netErr(err); } break; }
    case 'vote': { const m = p.members.find(x => x.id === userId); if (!m) break; const i = +b.dataset.i; const vs = (m.votes || []).map(Number); const k = vs.indexOf(i); if (k >= 0) vs.splice(k, 1); else vs.push(i); m.votes = vs; if (A.sheet) renderSheet(); renderView(); updateBadge();
      A.voteT = A.voteT || {}; clearTimeout(A.voteT[id]); A.voteT[id] = setTimeout(() => rpc('plan_vote', { pid: id, p_votes: m.votes }).catch(netErr), 450); break; }
    case 'pollclose': { const c = p.options.map((x, k) => ({ k, n: p.members.filter(m => (m.votes || []).map(Number).includes(k)).length, d: x.d + x.t })).sort((a, c2) => c2.n - a.n || a.d.localeCompare(c2.d))[0]; try { await rpc('plan_close', { pid: id, idx: c.k }); flushPush(); const op = p.options[c.k]; toast(`${IC.calendario} Plan cerrado: ${fwhen(op.d, op.t)}. A todos les llega la invitación.`); refresh(true); } catch (err) { netErr(err); } break; }
    case 'planeditopen': A.planEdit = A.planEdit === id ? null : id; renderSheet(); break;
    case 'planedit': { const d = $('#amEdDay').value, t = $('#amEdTime').value; if (!d || !t) break; try { await rpc('plan_edit', { pid: id, p_day: d, p_time: t }); flushPush(); A.planEdit = null; toast('A todos les llega el cambio'); await refresh(true); renderSheet(); } catch (err) { netErr(err); } break; }
    case 'plancancel': if (A.cancelAsk !== id) { A.cancelAsk = id; renderSheet(); break; } try { await rpc('plan_cancel', { pid: id }); flushPush(); closeSheet(); toast('Plan cancelado: a todos les llega'); refresh(true); } catch (err) { netErr(err); } break;
    case 'after': openAfter(id); break;
    case 'went': A.after.went = v === '1'; renderSheet(); break;
    case 'came': A.after.with[id] = !A.after.with[id]; renderSheet(); break;
    case 'afterpay': A.after.pay = v; renderSheet(); break;
    case 'afterinv': A.after.invBy = id; renderSheet(); break;
    case 'afterdrop': lsSet(ck('after:' + id), 1); closeSheet(); afterState(); break;
    case 'aftersave': saveAfter(planById(id)); break;
    // Quedar
    case 'qplace': try { A.q.place = JSON.parse(b.dataset.p); } catch (err) {} A.q.query = ''; A.q.results = null; renderSheet(); break;
    case 'qraw': A.q.place = { name: A.q.query.trim().slice(0, 60), type: 'bar', lat: null, lon: null, address: '' }; A.q.query = ''; renderSheet(); break;
    case 'qday': A.q.day = v; renderSheet(); break;
    case 'qtime': A.q.time = v; renderSheet(); break;
    case 'qmulti': A.q.multi = !A.q.multi; if (A.q.multi && !A.q.opts.length) A.q.opts.push({ d: A.q.day, t: A.q.time }); renderSheet(); break;
    case 'qoptadd': if (!A.q.opts.some(x => x.d === A.q.day && x.t === A.q.time)) { if (A.q.opts.length >= 8) { toast('Máximo 8 opciones'); break; } A.q.opts.push({ d: A.q.day, t: A.q.time }); A.q.opts.sort((a, c) => (a.d + a.t).localeCompare(c.d + c.t)); } renderSheet(); break;
    case 'qoptdel': A.q.opts.splice(+b.dataset.i, 1); renderSheet(); break;
    case 'qbudget': A.q.budget = v; renderSheet(); break;
    case 'qwith': A.q.with[id] = !A.q.with[id]; renderSheet(); break;
    case 'qsend': sendPlan(); break;
    // Tablón
    case 'recommend': newRec(); openSheet(recSheet, { live: false }); break;
    case 'board': { const x = state.visits.find(z => z.id === id), pl = x && x.placeId && placeById(x.placeId); newRec(x ? { name: x.place || TYPES[x.type].label, type: x.type, lat: pl ? pl.lat : null, lon: pl ? pl.lon : null, address: pl ? pl.address : '' } : null, x ? { amount: amountToInput(x.amount), day: x.date, photos: (x.foodPhotos || []).map(key => ({ key, on: true })),
        visitId: x.id, withSel: Object.fromEntries(withCandOf(x).map(c => [c.k, true])) } : null); if (x && x.rating) A.rec.stars = x.rating; closeSheet(); setTimeout(() => openSheet(recSheet, { live: false }), 260); break; }
    case 'recplace': try { A.rec.place = JSON.parse(b.dataset.p); } catch (err) {} if (A.rec.spend) { const vv = visitsAt(A.rec.place.name)[0]; A.rec.amount = vv ? amountToInput(vv.amount) : ''; A.rec.day = vv ? vv.date : ''; } renderSheet(); break;
    case 'recstar': A.rec.stars = +v; renderSheet(); break;
    case 'recaud': A.rec.aud = v; renderSheet(); break;
    case 'recwho': A.rec.who[id] = !A.rec.who[id]; renderSheet(); break;
    case 'publish': {
      const R = A.rec; const aud = R.aud === 'elegir' ? Object.keys(R.who).filter(k => R.who[k]) : null; if (aud && !aud.length) { toast('Elige al menos a un amigo'); break; }
      let spend = null;
      if (R.spend) { const a = parseAmount(R.amount); if (!(a >= 0) || !String(R.amount).trim()) { toast('Pon lo que gastaste o quita esa opción'); break; } spend = { amount: round2(a), day: R.day || null }; }
      b.disabled = true;
      try {
        const wsel = R.showWith ? Object.keys(R.withSel).filter(k => R.withSel[k]) : [], withIds = wsel.filter(k => UUID_RE.test(k)), withNames = wsel.filter(k => k.startsWith('n:')).map(k => k.slice(2));
        const sel = R.photos.filter(x => x.on);
        b.textContent = sel.some(x => !x.path) ? 'Subiendo fotos…' : 'Guardando…';
        const blobs = (await Promise.all(sel.filter(x => !x.path).map(x => x.blob ? x.blob : visitPhotoBlob(x.key)))).filter(Boolean);
        if (R.editId) {
          const newPaths = blobs.length ? await uploadPostPhotos(R.editId, blobs) : [];
          await rpc('post_update', { pid: R.editId, p: { stars: R.stars || null, note: (R.note || '').slice(0, 140), audience: aud, amount: spend ? spend.amount : null, visit_date: spend ? spend.day : null,
            photos: sel.filter(x => x.path).map(x => x.path).concat(newPaths), with_users: withIds, with_names: withNames } });
          closeSheet(); toast('✓ Recomendación actualizada');
        }
        else { await publishPost(R.place, R.stars, R.note, aud, spend, { blobs, with: withIds, names: withNames }); closeSheet(); toast(`${IC.favorito} Publicado en el tablón`); }
        A.sub = 'tablon'; await refresh(true);
      } catch (err) { b.disabled = false; netErr(err); }
      break;
    }
    case 'postedit': { const post = A.st.posts.find(x => x.id === id); if (!post) break;
      newRec({ name: post.place, type: post.type, lat: post.lat, lon: post.lon, address: post.address || '' }, { editId: id, stars: post.stars || 0, note: post.note || '', aud: post.audience ? 'elegir' : 'todos', who: Object.fromEntries((post.audience || []).map(x => [x, true])),
        photos: (post.photos || []).map(path => ({ path, on: true })), showWith: !!((post.with && post.with.length) || (post.with_names && post.with_names.length)), withSel: Object.fromEntries((post.with || []).map(w => [w.id, true]).concat((post.with_names || []).map(n => ['n:' + n, true]))),
        spend: post.amount != null, amount: post.amount != null ? amountToInput(+post.amount) : '', day: post.day || '' });
      openSheet(recSheet, { live: false }); break; }
    case 'recspend': { const R = A.rec; R.spend = !R.spend; if (R.spend && !String(R.amount).trim()) { const v = visitsAt(R.place && R.place.name)[0]; if (v) { R.amount = amountToInput(v.amount); R.day = v.date; } } renderSheet(); break; }
    case 'recvisit': A.rec.day = v; A.rec.amount = amountToInput(+b.dataset.a); renderSheet(); break;
    case 'recph': { const x = A.rec.photos[+b.dataset.i]; x.on = !x.on; renderSheet(); break; }
    case 'recwith': { const R = A.rec; R.showWith = !R.showWith; if (R.showWith && !Object.keys(R.withSel).some(k => R.withSel[k])) withCandOf(recVisit(R)).forEach(c => R.withSel[c.k] = true); renderSheet(); break; }
    case 'recwithwho': A.rec.withSel[id] = !A.rec.withSel[id]; renderSheet(); break;
    case 'postdel': if (A.delAsk !== id) { A.delAsk = id; b.classList.add('am-ask'); b.textContent = '¿Eliminar?'; clearTimeout(A.delT); A.delT = setTimeout(() => { if (A.delAsk === id) { A.delAsk = null; renderView(); if (A.sheet) renderSheet(); } }, 3500); break; } A.delAsk = null; b.disabled = true;
      try { await deletePost(id); if (A.sheet) closeSheet(); } catch (err) { b.disabled = false; netErr(err); } break;
    case 'want': { const post = A.st.posts.find(x => x.id === id); if (!post) break; let pl = state.places.find(x => norm(x.name) === norm(post.place)); if (!pl) { const pid = ensurePlace(post.place, { type: post.type, lat: post.lat, lon: post.lon, address: post.address || '' }); pl = placeById(pid); } if (pl && !pl.want) { pl.want = true; savePlace(pl); renderPlaces(); scheduleMap(); } post.saved = true; renderView(); toast(`${IC.quiero} Guardado en «Quiero ir»`); rpc('post_save', { pid: id, p_on: true }).catch(() => {}); break; }
    case 'seemap': { const post = A.st.posts.find(x => x.id === id); lsSet('barometro:amigos:mapfr', true); setTab('mapa'); setTimeout(() => { if (typeof lmap !== 'undefined' && lmap && post) lmap.setView([post.lat, post.lon], 16); }, 700); break; }
    // Retos
    case 'newreto': A.reto = { title: '', month: monthKeyNow(new Date().getDate() > 20 ? 1 : 0) }; openSheet(retoSheet, { live: false }); break;
    case 'retom': A.reto.month = v; renderSheet(); break;
    case 'retosave': { const title = (A.reto.title || '').trim() || `${monthName(A.reto.month)} tranquilo`; try { await rpc('challenge_create', { p_title: title, p_month: A.reto.month }); closeSheet(); toast(`${IC.trofeo} Reto creado: tus amigos ya pueden unirse`); A.sub = 'retos'; A.colSent = ''; await refresh(true); } catch (err) { netErr(err); } break; }
    case 'join': case 'leave': try { await rpc('challenge_join', { cid: id, p_on: act === 'join' }); toast(act === 'join' ? `${IC.trofeo} ¡Estás dentro!` : 'Has salido del reto'); A.colSent = ''; await refresh(true); } catch (err) { netErr(err); } break;
    // Cuentas de la noche
    case 'night': newNight(); openSheet(nightSheet, { live: false }); break;
    case 'nperson': { const N = A.night, k = N.people.indexOf(id); if (k >= 0) { N.people.splice(k, 1); N.pays = N.pays.filter(x => x.w !== id); if (N.nw === id) N.nw = userId; } else N.people.push(id); renderSheet(); break; }
    case 'nxdel': { const N = A.night; N.people = N.people.filter(x => x !== v); N.pays = N.pays.filter(x => x.w !== v); if (N.nw === v) N.nw = userId; renderSheet(); break; }
    case 'ntype': A.night.type = v; renderSheet(); break;
    case 'nadd': A.night.adding = !A.night.adding; renderSheet(); break;
    case 'nwho': A.night.nw = v; renderSheet(); break;
    case 'npadd': { const N = A.night, a = parseAmount(N.na); if (!(a > 0)) { toast('Pon cuánto pagó'); break; } N.pays.push({ w: N.nw, c: N.nc.trim().slice(0, 30) || 'Pago', a: round2(a) }); N.nc = ''; N.na = ''; renderSheet(); break; }
    case 'npdel': A.night.pays.splice(+b.dataset.i, 1); renderSheet(); break;
    case 'nsave': saveNight(); break;
    // Compartir salida
    case 'shwith': A.share.with[id] = !A.share.with[id]; renderSheet(); break;
    case 'shmode': A.share.mode = v; renderSheet(); break;
    case 'shpaid': A.share.paid = !A.share.paid; renderSheet(); break;
    case 'shsend': sendShare(); break;
    case 'wa': closeSheet(); shareVisit(); break;
    // Elegir amigos
    case 'pickt': { const s = A.pick.sel; s.has(id) ? s.delete(id) : s.add(id); b.setAttribute('aria-pressed', String(s.has(id))); const n = s.size; const f = A.sheet.el.querySelector('[data-am="pickdone"]'); if (f) f.textContent = n ? `Listo · ${n} ${n === 1 ? 'amigo' : 'amigos'}` : 'Listo'; break; }
    case 'pickdone': { const P = A.pick; closeSheet(); P.onDone([...P.sel].filter(x => friends().some(f => f.id === x))); break; }
    // Ticket de quien apunta
    case 'ftk': { const it = form.items[+b.dataset.i]; it.on = !it.on; form.split = form.items.some(x => x.on) ? 'items' : null; A.pop = +b.dataset.i; renderSheet(); A.pop = null; renderShare(); break; }
    case 'ftkadd': { const n = ($('#amFtN').value || '').trim(), pr = parseAmount($('#amFtP').value); if (!n || !(pr > 0)) { toast('Pon el nombre y el precio'); break; } form.items.push({ name: n.slice(0, 40), price: round2(pr), on: false }); renderSheet(); renderShare(); setTimeout(() => { const i = $('#amFtN'); if (i) i.focus(); }, 30); break; }
    case 'ftkphoto': closeSheet(); setTimeout(() => $('#takePhoto').click(), 280); break;
    case 'ftkdone': closeSheet(); renderShare(); break;
    // Usuario
    case 'usugg': { const root = b.closest('.am-sheet,#amigosView'); const inp = root.querySelector('#amUser'); inp.value = v; inp.dispatchEvent(new Event('input')); break; }
    case 'usave': saveUser(b.closest('.am-sheet,#amigosView')); break;
    case 'ulater': lsSet(ck('later'), Date.now()); closeSheet(); toast('Vale. Lo tienes en Amigos cuando quieras'); break;
    case 'uedit': closeModal(settingsModal); setTimeout(() => openSheet(userSheet, { live: false }), 260); break;
    case 'uedit2': closeSheet(); setTimeout(() => openSheet(userSheet, { live: false }), 260); break;
    case 'insnext': nextIns(); startIns(); break;
    case 'avdel': try { const old = A.st.me.avatar; await rpc('profile_avatar', { p_path: null }); if (old) sb.storage.from('avatars').remove([old]).catch(() => {}); A.st.me.avatar = null; lsSet(ck('st'), A.st); afterState(); toast('Foto quitada'); } catch (err) { netErr(err); } break;
    // Me gusta y comentarios
    case 'like': likePost(id); break;
    case 'postopen': openPost(id); break;
    case 'csend': sendComment(); break;
    case 'cphotodel': A.post.photo = null; renderSheet(); break;
    case 'cmdel': try { const cph = ((A.post && A.post.comments) || []).find(c => c.id === id); await rpc('post_comment_delete', { cid: id }); if (cph && cph.photo && cph.photo.startsWith(userId + '/')) sb.storage.from('post-photos').remove([cph.photo]).catch(() => {}); A.post.comments = await rpc('post_comments_list', { pid: A.post.id }); const post = A.st.posts.find(x => x.id === A.post.id); if (post) post.comments = A.post.comments.length; renderSheet(); renderView(); } catch (err) { netErr(err); } break;
    // Quiero ir
    case 'waud': A.wantP.aud = v; if (v !== 'yo') lsSet(ck('wantAud'), v); renderSheet(); break;
    case 'wwho': A.wantP.who[id] = !A.wantP.who[id]; renderSheet(); break;
    case 'wsave': { const W = A.wantP, p = placeById(W.id); if (p) { p.wantAud = W.aud; p.wantWho = W.aud === 'elegir' ? Object.keys(W.who).filter(k => W.who[k]) : []; savePlace(p); }
      closeSheet(); toast(W.aud === 'yo' ? 'Solo lo ves tú' : W.aud === 'todos' ? `${IC.grupo} Tus amigos ya ven que quieres ir` : `${IC.grupo} Lo ven los amigos que elegiste`); break; }
    case 'wopen': openWant(b.dataset.o, b.dataset.p); break;
    case 'wkind': A.wd.kind = v; renderSheet(); break;
    case 'wsend': case 'wclear': {
      const W = A.wd, kind = act === 'wclear' ? '' : W.kind, w = friendWants().find(x => x.owner === W.owner && x.place === W.place);
      b.disabled = true;
      try {
        await rpc('want_react', { p_owner: W.owner, p_place: W.place, p_kind: kind, p_note: W.note || '' });
        if (kind === 'metoo' && w) { const pid = ensurePlace(w.place, { type: w.type, lat: w.lat, lon: w.lon, address: w.address || '' }), pl = placeById(pid); if (!pl.want) { pl.want = true; pl.wantAud = lsGet(ck('wantAud'), 'todos'); pl.wantWho = []; savePlace(pl); renderPlaces(); scheduleMap(); } }
        flushPush(); closeSheet(); toast(kind ? `Le llega a @${uOf(W.owner)}` : 'Opinión quitada'); refresh(true);
      } catch (err) { b.disabled = false; netErr(err); }
      break;
    }
    case 'wquedar2': { const p = placeById(pmId); closeModal(placeModal); openQuedar({ place: p ? { name: p.name, type: p.type, lat: p.lat, lon: p.lon, address: p.address || '' } : null, with: { [id]: true } }); break; }
    case 'wshare': { const p = placeById(id); if (p) { closeModal(placeModal); wantAudience(p); } break; }
    case 'wme2': { const w = friendWants().find(x => x.owner === b.dataset.o && x.place === b.dataset.p); if (!w) break;
      const pid = ensurePlace(w.place, { type: w.type, lat: w.lat, lon: w.lon, address: w.address || '' }), p = placeById(pid);
      p.want = true; p.wantAud = lsGet(ck('wantAud'), 'todos'); p.wantWho = []; savePlace(p); renderPlaces(); scheduleMap();
      rpc('want_metoo', { p_owner: w.owner, p_place: w.place }).then(flushPush).catch(() => {});
      toast(`${IC.quiero} Le llega a @${w.u} que tú también quieres ir`); renderWantsBox(); renderView(); break; }
    case 'wquedar': { const w = friendWants().find(x => x.owner === b.dataset.o && x.place === b.dataset.p); if (!w) break; closeSheet(); openQuedar({ place: { name: w.place, type: w.type, lat: w.lat, lon: w.lon, address: w.address || '' }, with: { [w.owner]: true } }); break; }
    case 'seewants': setTab('mapa'); setTimeout(() => { const el = $('#amWantsBox'); if (el) el.scrollIntoView({ block: 'start', behavior: 'smooth' }); }, 350); break;
  }
  } finally { if (busyKey) BUSY.delete(busyKey); }
});
async function saveAfter(p) {
  if (!p || !A.after) { closeSheet(); return; }
  const S = A.after, { came, n, pay, mine } = afterCalc(p), amt = pay === 'guest' ? 0 : parseAmount(S.amount);
  if (pay !== 'guest' && (!(amt >= 0) || !String(S.amount).trim())) { const i = $('#amAfterAmt'); if (i) { i.classList.remove('shake'); void i.offsetWidth; i.classList.add('shake'); i.focus(); } toast('Pon cuánto fue la cuenta'); return; }
  const vsplit = n === 1 ? null : pay === 'me' ? 'equal' : pay;
  const v = sanitizeVisit({ id: uid(), date: p.day, type: p.type, amount: mine, place: p.place, createdAt: Date.now(), total: n > 1 && pay !== 'each' && pay !== 'guest' && amt > 0 ? amt : null, people: n, split: vsplit,
    friends: came.map(m => ({ id: m.id, u: m.u, ...(pay === 'guest' && m.id === S.invBy ? { inv: 1 } : {}) })), moment: momentFor(new Date(`${p.day}T${p.time || '21:00'}`)),
    debts: pay === 'me' && amt > 0 ? came.map(m => ({ who: '@' + m.u, amount: round2(amt / n), paid: false })) : [] });
  v.placeId = ensurePlace(p.place, { type: p.type, lat: p.lat, lon: p.lon, address: p.address || '' });
  state.visits.push(v); persist(); sync.push({ kind: 'upsert', v: { ...v } }); render();
  lsSet(ck('after:' + p.id), 1); closeSheet();
  // Me invitaron: la salida la comparte quien pagó; aquí solo se guarda la mía
  if (came.length && pay !== 'guest') {
    const split = pay === 'me' ? 'equal' : pay, share = pay === 'treat' ? 0 : pay === 'each' ? null : round2(amt / n);
    createOuting(v, { date: p.day, type: p.type, place: p.place, address: p.address || '', lat: p.lat, lon: p.lon, total: pay === 'each' ? null : amt, split, paid: pay === 'me', items: [], my_share: mine, my_claims: [], members: came.map(m => ({ id: m.id, share })), planId: p.id });
  }
  const budget = +lsGet(ck('budget:' + p.id), 0);
  toast(budget ? (mine > budget ? `Apuntada · te has pasado ${eur(mine - budget)} del presupuesto` : `Apuntada · ${eur(budget - mine)} por debajo de tu presupuesto ${IC.aplauso}`) : `${TYPES[p.type].icon} Salida apuntada · ${eur(mine)}`);
  afterState();
}

/* ---------- Abrir desde avisos y enlaces ---------- */
function openUrl(url) {
  try { const u = new URL(url, location.href); A.url = u.search; handleUrl(); } catch (e) {}
}
function handleUrl() {
  const q = new URLSearchParams(A.url != null ? A.url : location.search);
  const amigo = q.get('amigo'), plan = q.get('plan'), list = q.has('amigos'), post = q.get('post');
  if (!amigo && !plan && !list && !post) return;
  if (!ready() || !A.st) return;              // se hace cuando haya datos
  A.url = '';
  try { if (location.search) history.replaceState(null, '', location.pathname + location.hash); } catch (e) {}
  if (list || plan || post) setTab('amigos');
  if (post && UUID_RE.test(post)) { A.sub = 'tablon'; renderView(); if ((A.st.posts || []).some(x => x.id === post)) openPost(post); }
  if (plan && UUID_RE.test(plan)) { if (q.get('despues') && planById(plan)) openAfter(plan); else if (planById(plan)) openPlan(plan); }
  if (amigo) {
    const u = norm(amigo).replace(/^@/, '');
    if (!ME()) { lsSet(ck('pendingFriend'), u); openSheet(userSheet, { live: false }); return; }
    if (u === ME().u) return;
    if (friends().some(f => f.u === u)) { toast(`Ya sois amigos: @${u}`); return; }
    A.add = { q: u, res: null }; openSheet(addSheet, { live: false });
    userSearch(u, res => { if (A.add) { A.add.res = res; const el = $('#amAddList'); if (el) el.innerHTML = addList(); } });
  }
}
function openQuedar(pre) {
  if (!ready()) { toast('Quedar con amigos necesita tu cuenta'); return; }
  if (!ME()) { openSheet(userSheet, { live: false }); return; }
  newQuedar(pre); openSheet(quedarSheet, { live: false });
}

/* ---------- Tutoriales: primera vez y novedades ---------- */
const TOUR_CSS = `
.tour{position:fixed;inset:0;z-index:90;pointer-events:auto}
.tour-spot{position:fixed;border-radius:22px;box-shadow:0 0 0 200vmax rgba(10,6,2,.66);transition:all .5s cubic-bezier(.22,1,.36,1);pointer-events:none}
.tour-spot.none{left:50%!important;top:46%!important;width:0!important;height:0!important}
.tour-spot::after{content:"";position:absolute;inset:-5px;border-radius:inherit;border:2px solid var(--accent);opacity:.9;animation:tourPulse 1.6s ease-in-out infinite}
.tour-spot.none::after{display:none}
@keyframes tourPulse{0%,100%{transform:scale(1);opacity:.9}50%{transform:scale(1.04);opacity:.35}}
.tour-card{position:fixed;left:16px;right:16px;margin:0 auto;max-width:400px;background:var(--surface);border-radius:22px;padding:18px 18px 14px;box-shadow:0 20px 50px -12px rgba(0,0,0,.5);display:grid;gap:8px;transition:top .5s cubic-bezier(.22,1,.36,1),bottom .5s cubic-bezier(.22,1,.36,1)}
.tour-card.in{animation:tourIn .42s cubic-bezier(.22,1,.36,1)}
@keyframes tourIn{from{opacity:0;transform:translateY(10px) scale(.97)}to{opacity:1;transform:none}}
.tour-card .tour-ic{width:44px;height:44px;border-radius:14px;display:grid;place-items:center;font-size:24px;background:var(--accent-soft);color:var(--accent-ink,var(--accent-2))}
.tour-card h4{font-size:19px;font-weight:800;letter-spacing:-.02em}
.tour-card p{font-size:14.5px;line-height:1.45;color:var(--muted);font-weight:600}
.tour-card p b{color:var(--text)}
.tour-foot{display:flex;align-items:center;gap:10px;margin-top:6px}
.tour-dots{display:flex;gap:5px;flex:1}
.tour-dots i{width:6px;height:6px;border-radius:3px;background:var(--surface-3);transition:all .3s}
.tour-dots i.on{width:18px;background:var(--accent)}
.tour-skip{font-weight:700;font-size:14px;color:var(--muted);padding:10px 6px}
.tour-next{height:44px;padding:0 18px;border-radius:14px;font-weight:800;background:var(--grad);color:var(--on-accent)}
.tour-tag{justify-self:start;font-size:10.5px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;background:var(--accent);color:var(--on-accent);border-radius:99px;padding:3px 9px}
`;
const TOURS = {
  inicio: [
    { ic: 'bar', t: 'Bienvenido a Barómetro', p: 'Apunta tus salidas y controla lo que gastas en bares, restaurantes, discotecas y eventos. Te lo enseño en un momento.' },
    { el: '.cal', tab: 'inicio', ic: 'calendario', t: 'Tu calendario', p: 'Cada día se colorea según lo que gastaste. <b>Toca un día</b> para ver sus visitas o apuntar una.' },
    { el: '#fabAdd .fab', ic: 'anadir', t: 'El +', p: 'Toca el <b>+</b> y salen los atajos: lo de siempre, quedar con amigos, apuntar una bebida o la foto de la cuenta. <b>Tócalo otra vez</b> para una visita nueva.' },
    { el: '.total-card', tab: 'inicio', ic: 'semaforo', t: 'Lo que llevas gastado', p: 'El gasto del mes, la comparación con el anterior, la previsión y tus límites. Debajo, el <b>semáforo</b>: verde, ámbar o rojo según cuánto sales.' },
    { el: '#tabs .tab[data-tab="mapa"]', ic: 'mapa', t: 'Mapa', p: 'Tus sitios en el mapa, con favoritos y la lista de <b>Quiero ir</b>. Con <b>De amigos</b> ves también los que te recomiendan.' },
    { el: '#tabs .tab[data-tab="amigos"]', ic: 'grupo', t: 'Amigos', p: 'Añade a tus amigos por su <b>@usuario</b> o mándales tu enlace. Aquí ves lo que te comparten, las invitaciones, el <b>tablón</b> de sitios recomendados y los <b>retos</b>.' },
    { ic: 'dividir', t: 'Repartir la cuenta', p: 'Al apuntar una visita elige <b>con qué amigos fuiste</b>: a cada uno le llega su parte para guardarla. Si pagaste tú, sale en «Quién me debe». Cada uno puede marcar lo suyo en el <b>ticket</b>.' },
    { el: '#fabAdd .fab', ic: 'calendario', t: 'Quedar con amigos', p: 'En el <b>+</b> tienes «Quedar con amigos»: una invitación con día y hora, o una <b>votación</b> si aún no sabéis cuándo. Al día siguiente te pregunta si al final fuisteis.' },
    { ic: 'deben', t: 'Cuentas de la noche', p: 'Si pagáis varios (uno la cena, otro las copas), apúntalo en Amigos y la app os dice <b>quién paga a quién</b> para quedar en paz.' },
    { el: '#settingsBtn', ic: 'ajustes', t: 'Ajustes', p: 'Tema y color, un <b>icono discreto</b>, código de bloqueo, avisos y copia de seguridad.' },
    { ic: 'destello', t: '¡Listo!', p: 'Empieza apuntando tu última salida. Cuanto más apuntes, mejor te conocerá la app.', end: true }
  ],
  'novedades-amigos': [
    { ic: 'grupo', tag: 'Novedad', t: 'Barómetro, ahora con amigos', p: 'Te enseño lo nuevo en un momento.' },
    { el: '#tabs .tabbar', ic: 'casa', t: 'Nueva barra abajo', p: '<b>Inicio</b>, <b>Mapa</b> y <b>Amigos</b>. Tus sitios y el mapa tienen ahora su propia pestaña.' },
    { el: '#tabs .tab[data-tab="amigos"]', ic: 'grupo', t: 'Amigos', p: 'Añade amigos por su <b>@usuario</b>. Aquí verás lo que te comparten, las invitaciones, el <b>tablón</b> de sitios recomendados y los <b>retos</b>.' },
    { el: '#fabAdd .fab', ic: 'calendario', t: 'Quedar con amigos', p: 'En el <b>+</b> tienes «Quedar con amigos»: mandas una invitación con día y hora, o una votación si aún no sabéis cuándo.' },
    { ic: 'dividir', t: 'Repartir la cuenta', p: 'Al apuntar una visita elige <b>con qué amigos fuiste</b>: a cada uno le llega su parte para guardarla, y si pagaste tú, sale en «Quién me debe».' },
    { ic: 'ticket', t: 'Ticket y cuentas de la noche', p: 'Cada uno puede <b>marcar lo que tomó</b> en el ticket, y si pagáis varios, la app os dice <b>quién paga a quién</b>.' },
    { ic: 'usuario', t: 'Entra con tu usuario', p: 'Ahora puedes entrar con tu <b>email o tu @usuario</b>. Lo cambias cuando quieras en Ajustes.', end: true }
  ]
};
let tourEl = null;
function tourKey() { return userId ? 'barometro:tours:' + userId : 'barometro:tours:local'; }
async function toursSeen() {
  let seen = lsGet(tourKey(), null);
  if (ready()) {
    let ok = false;
    for (let k = 0; k < 3 && !ok; k++) {
      try { const d = await chk(sb.from('user_prefs').select('tours,friend_push').maybeSingle()); seen = d && Array.isArray(d.tours) ? d.tours : (seen || []); ok = true;
        if (d && typeof d.friend_push === 'boolean' && d.friend_push !== lsGet(ck('push'), true)) { lsSet(ck('push'), d.friend_push); renderSettings(); } }
      catch (e) { console.warn('tours', e); await new Promise(r => setTimeout(r, 1500)); }
    }
    if (!ok) return null; // sin conexión: mejor no enseñar nada que enseñar el que no toca
  }
  return seen || [];
}
async function saveSeen(list) {
  lsSet(tourKey(), list);
  if (ready()) try { await chk(sb.from('user_prefs').upsert({ user_id: userId, tours: list, updated_at: new Date().toISOString() })); } catch (e) {}
}
async function maybeTour() {
  if (A.tourChecked === (userId || 'local')) return;
  if (CLOUD && !ready()) return;                 // se decide cuando la cuenta está lista
  if (navigator.webdriver && !localStorage.getItem('barometro:tourtest')) return; // pruebas automáticas
  if (document.body.classList.contains('ui-reels')) return; // en Reels la intro de reels.js sustituye a este tour
  A.tourChecked = userId || 'local';
  A.tourPending = true;
  const seen = await toursSeen(); A.tourPending = false;
  if (!seen) { maybeAskUsername(); return; }
  let queue = [];
  // Solo hay un tutorial, el de bienvenida (ya incluye Amigos). El de novedades ya no sale a nadie.
  if (seen.includes('forzar-todo') || !seen.includes('inicio')) queue = ['inicio'];
  if (!queue.length) { maybeAskUsername(); return; }
  A.touring = true;
  const wait = () => new Promise(r => { const t = setInterval(() => { if (!openStack.length && $('#lock').hidden && $('#auth').hidden && !$('#fabs').classList.contains('open')) { clearInterval(t); r(); } }, 400); });
  await wait();
  for (const k of queue) { const done = await runTour(k); if (done === 'skip') break; }
  await saveSeen(['inicio', 'novedades-amigos']);
  A.touring = false; A.asked = false;
  setTab('inicio'); maybeAskUsername();
}
function runTour(name) {
  return new Promise(resolve => {
    const steps = TOURS[name];
    if (!tourEl) { const s = document.createElement('style'); s.textContent = TOUR_CSS; document.head.appendChild(s); }
    tourEl = document.createElement('div'); tourEl.className = 'tour'; tourEl.setAttribute('role', 'dialog'); tourEl.setAttribute('aria-modal', 'true');
    tourEl.innerHTML = '<div class="tour-spot none"></div><div class="tour-card" aria-live="polite"></div>';
    document.body.appendChild(tourEl); document.body.classList.add('locked');
    const spot = tourEl.querySelector('.tour-spot'), card = tourEl.querySelector('.tour-card');
    let i = 0;
    const end = how => { window.removeEventListener('resize', place); tourEl.remove(); tourEl = null; if (!openStack.length) document.body.classList.remove('locked'); resolve(how); };
    const place = () => {
      const st = steps[i], el = st.el && document.querySelector(st.el);
      const r = el && el.getBoundingClientRect();
      if (!r || !r.width) { spot.classList.add('none'); card.style.top = 'auto'; card.style.bottom = 'max(40px, calc(50% - 130px))'; return; }
      spot.classList.remove('none');
      const pad = 8, top = Math.max(8, r.top - pad), bot = Math.min(innerHeight - 8, r.bottom + pad);
      Object.assign(spot.style, { left: r.left - pad + 'px', top: top + 'px', width: r.width + pad * 2 + 'px', height: bot - top + 'px', borderRadius: getComputedStyle(el).borderRadius === '50%' || r.width < 90 ? '999px' : '22px' });
      const below = innerHeight - bot, ch = card.offsetHeight || 220;
      // La tarjeta siempre entera en pantalla: debajo, encima o, si no cabe, abajo del todo
      if (below > ch + 24) card.style.top = Math.min(bot + 14, innerHeight - ch - 12) + 'px';
      else if (top > ch + 24) card.style.top = Math.max(12, top - 14 - ch) + 'px';
      else card.style.top = Math.max(12, innerHeight - ch - 24) + 'px';
      card.style.bottom = 'auto';
    };
    const show = () => {
      const st = steps[i];
      if (st.tab && document.body.dataset.tab !== st.tab) setTab(st.tab);
      const el = st.el && document.querySelector(st.el);
      // Lo que señala tiene que verse: si está fuera (arriba o abajo), se desplaza la página hasta él
      if (el && !el.closest('.tabs,.fabs')) { const r = el.getBoundingClientRect(); if (r.top < 8 || r.top < 70 && r.height < innerHeight - 300 || r.bottom > innerHeight - 260) window.scrollTo({ top: Math.max(0, window.scrollY + r.top - 90), behavior: 'auto' }); }
      card.classList.remove('in'); void card.offsetWidth; card.classList.add('in');
      card.innerHTML = `${st.tag ? `<span class="tour-tag">${st.tag}</span>` : ''}<span class="tour-ic">${ic(st.ic)}</span><h4>${st.t}</h4><p>${st.p}</p>
        <div class="tour-foot"><div class="tour-dots">${steps.map((_, k) => `<i class="${k === i ? 'on' : ''}"></i>`).join('')}</div>${st.end ? '' : '<button type="button" class="tour-skip" data-t="skip">Saltar</button>'}<button type="button" class="tour-next" data-t="next">${st.end ? (name === 'inicio' ? 'Empezar' : 'Entendido') : i === 0 ? 'Vamos' : 'Siguiente'}</button></div>`;
      requestAnimationFrame(place);
      setTimeout(() => { const b = card.querySelector('.tour-next'); if (b && !isTouch) b.focus(); }, 60);
    };
    tourEl.addEventListener('click', e => {
      const b = e.target.closest('[data-t]');
      if (!b) { if (e.target === tourEl || e.target.classList.contains('tour-spot')) return; return; }
      if (b.dataset.t === 'skip') { end('skip'); return; }
      if (i >= steps.length - 1) { end('done'); return; }
      i++; show();
    });
    tourEl.addEventListener('keydown', e => { if (e.key === 'Escape') end('skip'); });
    window.addEventListener('resize', place);
    show();
  });
}

/* ---------- Arranque ---------- */
bindForm();
document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(); });
setInterval(() => { if (!document.hidden && document.body.dataset.tab === 'amigos') refresh(); }, 60000);
let lastUid = userId;
setInterval(() => {
  if (userId !== lastUid) { lastUid = userId; resetIfUserChanged(); afterState(); refresh(true); }
  else if (ready() && !A.t && !A.p && Date.now() - (A.fail || 0) > 15000) refresh(true);   // la cuenta acaba de estar lista (arranque rápido)
}, 700);

/* ---------- Versión Reels (reels.js): avisos, tu perfil, fotos, compartir y momentos ---------- */
const LIS = new Set();
function emit() { LIS.forEach(f => { try { f(A.st); } catch (e) { console.warn('reels', e); } }); }
function notifCount() {
  if (!A.st || !ME()) return 0;
  const b = inbox(), polls = b.polls.filter(p => p.owner !== userId && !((p.members.find(m => m.id === userId) || {}).votes || []).length);
  return b.outs.length + b.invs.length + polls.length + b.reqs.length + b.after.length;
}
function notifSheet() {
  if (!ME()) return userSheet();
  const b = inbox(); let h = '', i = 0;
  b.after.forEach(p => { h += afterCard(p, i++); });
  b.outs.forEach(o => { h += outCard(o, i++); });
  b.invs.forEach(p => { h += inviteCard(p, i++); });
  b.polls.forEach(p => { h += pollCard(p, i++); });
  if (b.reqs.length) h += `<section class="am-card" style="--i:${i++}"><div class="am-lbl">Solicitudes</div>${b.reqs.map(r => `<div class="am-row">${av(r.u)}<div class="am-grow"><div class="am-t">@${esc(r.u)}</div><div class="am-s">quiere ser tu amigo</div></div><button type="button" class="am-btn pri sm" data-am="reqok" data-id="${r.id}">Aceptar</button><button type="button" class="am-btn sm" data-am="reqno" data-id="${r.id}" aria-label="Rechazar">✕</button></div>`).join('')}</section>`;
  if (!h) h = `<div class="am-card am-empty">${ic('campana')}<div class="am-t">Estás al día</div><div class="am-s">Aquí te llegan las solicitudes de amistad, las invitaciones a planes y las salidas que te comparten.</div></div>`;
  return sheetWrap('Avisos', 'De tus amigos', `<div class="am-stag" style="display:grid;gap:12px">${h}</div>`);
}
function meSheet() {
  const me = ME(); if (!me) return userSheet();
  const fr = friends().length, posts = ((A.st && A.st.posts) || []).filter(p => p.owner === userId);
  return sheetWrap('Tu perfil', 'Lo que ven tus amigos de ti',
    `<section class="am-card"><div class="am-me-av">${meAv('lg')}<div class="am-grow"><div class="am-t am-ell">@${esc(me.u)}</div><div class="am-s">${fr} ${fr === 1 ? 'amigo' : 'amigos'} · ${posts.length} ${posts.length === 1 ? 'recomendación' : 'recomendaciones'}</div></div></div>
      <div class="am-btns"><button type="button" class="am-btn pri" data-am="add">${ic('usuario')} Añadir amigos</button><button type="button" class="am-btn" data-am="invite">${ic('compartir')} Invitar</button></div></section>
    ${posts.length ? `<section class="am-card"><div class="am-lbl">Lo que has recomendado</div><div class="am-list">${posts.slice(0, 15).map(p => `<button type="button" class="am-li" data-am="postopen" data-id="${p.id}"><span class="am-vi">${typeIc(p.type)}</span><div class="am-grow"><div class="am-t am-ell">${esc(p.place)}</div><div class="am-s">${ago(p.at)} · ${p.likes || 0} me gusta · ${p.comments || 0} comentarios</div></div><span class="am-chev">›</span></button>`).join('')}</div></section>` : ''}
    <div class="am-btns"><button type="button" class="am-btn" data-am="recommend">${ic('favorito')} Recomendar un sitio</button></div>
    <div class="am-info">${ic('candado')}<span>Tus amigos no ven tus salidas ni lo que gastas. Solo lo que compartes tú con ellos.</span></div>`);
}
// Editar perfil (desde «Tu perfil» de la versión Reels): foto y usuario
function editSheet() {
  const me = ME(); if (!me) return userSheet();
  return sheetWrap('Editar perfil', 'Lo que ven tus amigos de ti',
    `<section class="am-card"><div class="am-me-av">${meAv('lg')}<div class="am-grow"><div class="am-t">Tu foto</div><div class="am-s">La ven tus amigos</div></div></div>
      <div class="am-btns"><label class="am-btn pri" style="cursor:pointer">${ic('camara')} ${me.avatar ? 'Cambiar foto' : 'Poner foto'}<input type="file" accept="image/*" data-am-avatar hidden></label>${me.avatar ? '<button type="button" class="am-btn" data-am="avdel">Quitar</button>' : ''}</div></section>
    <section class="am-card"><div class="am-row"><div class="am-grow"><div class="am-t am-ell">@${esc(me.u)}</div><div class="am-s">Tu usuario: así te encuentran</div></div><button type="button" class="am-btn sm" data-am="uedit2">Cambiar</button></div></section>
    <div class="am-info">${ic('candado')}<span>Tus amigos no ven tus salidas ni lo que gastas. Solo lo que compartes tú con ellos.</span></div>`);
}
// Enlaces firmados de fotos privadas (post-photos y moments), con caché de una hora
const MPH = {}, SFAIL = {};
async function signed(bucket, paths) {
  const out = {}, cache = bucket === 'post-photos' ? PH : MPH, list = [...new Set((paths || []).filter(Boolean))];
  if (!ready() || !list.length) return out;
  const need = list.filter(p => !(cache[p] && cache[p].exp > Date.now()) && !(SFAIL[p] > Date.now()));
  if (need.length) {
    try { const { data } = await sb.storage.from(bucket).createSignedUrls(need, 3600); (data || []).forEach(d => { if (d.signedUrl) cache[d.path] = { u: d.signedUrl, exp: Date.now() + 3300e3 }; }); sigSave(); } catch (e) {}
    need.forEach(p => { if (!(cache[p] && cache[p].exp > Date.now())) SFAIL[p] = Date.now() + 60e3; });
  }
  list.forEach(p => { if (cache[p] && cache[p].exp > Date.now()) out[p] = cache[p].u; });
  return out;
}
// Momentos: la foto se comprime como las del tablón y va a moments/<yo>/<momento>/…
async function uploadMoment(blob) {
  if (!ready()) throw new Error('sin cuenta');
  const id = crypto.randomUUID ? crypto.randomUUID() : uid(), b = await toPostBlob(blob);
  const ext = b.type === 'image/webp' ? 'webp' : b.type === 'image/png' ? 'png' : 'jpg', path = `${userId}/${id}/${Date.now().toString(36)}.${ext}`;
  const r = await sb.storage.from('moments').upload(path, b, { contentType: b.type || 'image/jpeg', upsert: false });
  if (r.error) throw r.error;
  return { id, path };
}
// Los tuyos que ya caducaron: se quita la foto del almacenamiento y luego la fila (una vez por sesión)
async function purgeMoments() {
  if (!ready() || A.mPurged) return; A.mPurged = true;
  try {
    const list = (await rpc('moments_expired_mine')) || []; if (!list.length) return;
    await sb.storage.from('moments').remove(list.map(x => x.photo)).catch(() => {});
    await rpc('moments_purge', { ids: list.map(x => x.id) });
  } catch (e) { console.warn('momentos', e); }
}
const Moments = {
  list: () => rpc('moments_list'),
  upload: uploadMoment,
  create: p => rpc('moment_create', { p }),
  seen: id => rpc('moment_seen', { mid: id }),
  like: (id, on) => rpc('moment_like', { mid: id, p_on: !!on }).then(() => { if (on) flushPush(); }),
  reply: (id, body) => rpc('moment_reply', { mid: id, p_body: body }).then(() => flushPush()),
  replies: id => rpc('moment_replies_list', { mid: id }),
  async remove(id) { const ph = await rpc('moment_delete', { mid: id }); if (ph) sb.storage.from('moments').remove([ph]).catch(() => {}); return ph; },
  purge: purgeMoments
};
const Reels = {
  ready: () => ready() && !!ME(), st: () => A.st, me: ME, uid: () => userId, friends,
  refresh: force => refresh(!!force), onChange(fn) { LIS.add(fn); return () => LIS.delete(fn); },
  avatar: u => AVU[u] || '', color: avc, signed, likePost, openPost, deletePost, notifCount, compressPhoto: toPostBlob,
  openNotifs() { if (!ready()) { toast('Los avisos de amigos necesitan tu cuenta'); return; } openSheet(notifSheet); },
  openMe() { if (!ready()) { toast('Tu perfil de amigos necesita tu cuenta'); return; } openSheet(ME() ? meSheet : userSheet, { live: !!ME() }); },
  openEdit() { if (!ready()) { toast('Tu perfil de amigos necesita tu cuenta'); return; } openSheet(ME() ? editSheet : userSheet, { live: !!ME() }); },
  openAdd() { if (!ready()) { toast('Añadir amigos necesita tu cuenta'); return; } if (!ME()) { openSheet(userSheet, { live: false }); return; } A.add = { q: '', res: null }; openSheet(addSheet, { live: false }); },
  sharePost: (pid, to, msg) => rpc('post_share', { pid, p_to: to, p_msg: msg || '' }).then(n => { flushPush(); return n; }),
  moments: Moments
};

window.Amigos = {
  show() { A.anim = true; renderView(); return refresh(false, 2500); },
  openQuedar, openUrl,
  recommend() { if (!ready()) { toast('Para publicar necesitas tu cuenta'); return; } newRec(); openSheet(recSheet, { live: false }); },
  canShare: () => ready() && !!ME(),
  openShare, formSync, afterSave, calMarks, onDay, dayPlan, mapPins, sharer, wantAudience, placeFeedback,
  ...Reels,
  onDebtPaid(v, d) { if (!v.outingId || !String(d.who).startsWith('@')) return; const f = (v.friends || []).find(x => '@' + x.u === d.who); if (f) rpc('outing_paid', { oid: v.outingId, member: f.id, p_paid: !!d.paid }).catch(() => {}); }
};
resetIfUserChanged();
if (A.st) afterState();
if (!CLOUD) maybeTour();
refresh(true);
// Tras elegir usuario desde un enlace de invitación, se envía la solicitud
setInterval(() => { const u = ME() && lsGet(ck('pendingFriend'), ''); if (u) { lsSet(ck('pendingFriend'), ''); addUser(u); } }, 3000);
})();
