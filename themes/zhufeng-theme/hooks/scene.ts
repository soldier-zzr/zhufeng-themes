// 珠峰背景 v2
//
// 白天「日照金山」：天色从冷蓝过渡到地平线的暖橘，第一缕阳光只点亮峰顶东壁，
//   金色从峰尖向下渐隐，山体其余部分仍在蓝色的晨影里。
// 夜里「星夜珠峰」：银河斜跨天空，月光把西壁的雪照成冷银。
// 珠峰标志性的「旗云」从峰顶向东拖出，缓慢伸缩。
// 层次：远山 → 主峰 → 雾带 → 近山，越近越暗、越往下越融进页面底色，
//   让输入框所在的底部保持安静。

export const SCENE_ALT = '珠穆朗玛峰：黎明时峰顶被第一缕阳光染成金色，旗云从峰顶向东飘出；夜里银河与星光悬在雪山之上'

// 固定种子的伪随机，让星空每次都一样
function rng(seed: number) {
  let s = seed
  return () => {
    s = (s * 16807) % 2147483647
    return (s - 1) / 2147483646
  }
}

function stars(): string {
  const r = rng(8848)
  const out: string[] = []
  for (let i = 0; i < 90; i++) {
    const x = Math.round(r() * 1600)
    const y = Math.round(Math.pow(r(), 1.4) * 560)
    const big = r() > 0.9
    const rad = big ? 1.5 + r() * 0.8 : 0.5 + r() * 0.8
    out.push(`<circle class="st t${i % 4}" cx="${x}" cy="${y}" r="${rad.toFixed(2)}"/>`)
  }
  return out.join('')
}

export function sceneSvg(): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">
<style>
.k0{stop-color:#8fb0d3}.k1{stop-color:#c9d5e2}.k2{stop-color:#ead9c6}.k3{stop-color:#f4cfa0}
.sunA{stop-color:#ffe2b0;stop-opacity:.85}.sunB{stop-color:#ffd59a;stop-opacity:0}
.moonA{stop-color:#dfe8fb;stop-opacity:.0}.moonB{stop-color:#dfe8fb;stop-opacity:0}
.mwA{stop-color:#a9bbe6;stop-opacity:0}.mwB{stop-color:#a9bbe6;stop-opacity:0}
.f1{fill:#b9c6d6}.f2{fill:#a3b2c6}
.base{fill:#7f90a9}
.snA{stop-color:#fbfaf7}.snB{stop-color:#c4cfdd;stop-opacity:0}
.auA{stop-color:#ffcf7a}.auB{stop-color:#f2a65a;stop-opacity:.75}.auC{stop-color:#e8a36a;stop-opacity:0}
.ridge{stroke:#fff1d2;stroke-opacity:.85}
.gully{stroke:#5d6e88;stroke-opacity:.16}
.bnA{stop-color:#ffffff;stop-opacity:.9}.bnB{stop-color:#fff4e4;stop-opacity:0}
.msA{stop-color:#ffffff;stop-opacity:0}.msB{stop-color:#f6efe6;stop-opacity:.42}
.n1A{stop-color:#5f6f88}.n1B{stop-color:#ece8e1}
.n2A{stop-color:#46546c}.n2B{stop-color:#ece8e1}
.moon{opacity:0}.mw{opacity:0}.sky-stars{opacity:0}
.st{fill:#f3f1ea;animation:tw 7s ease-in-out infinite}
.t1{animation-delay:-1.8s;animation-duration:9s}.t2{animation-delay:-3.6s}.t3{animation-delay:-5.1s;animation-duration:11s}
.aurum{animation:breathe 10s ease-in-out infinite}
.banner{transform-origin:1128px 296px;animation:banner 22s ease-in-out infinite}
.mist1{animation:mist 60s ease-in-out infinite alternate}
.mist2{animation:mist 85s ease-in-out infinite alternate-reverse}
.meteor{opacity:0}
@keyframes tw{0%,100%{opacity:.45}50%{opacity:1}}
@keyframes breathe{0%,100%{opacity:.82}50%{opacity:1}}
@keyframes banner{0%,100%{transform:scaleX(.9);opacity:.75}50%{transform:scaleX(1.06);opacity:1}}
@keyframes mist{from{transform:translateX(-70px)}to{transform:translateX(70px)}}
@keyframes meteor{0%,88%{opacity:0;transform:translate(0,0)}90%{opacity:.9}96%{opacity:0;transform:translate(-260px,130px)}100%{opacity:0;transform:translate(-260px,130px)}}
@media (prefers-color-scheme: dark){
.k0{stop-color:#02050c}.k1{stop-color:#071025}.k2{stop-color:#0f1c3a}.k3{stop-color:#1d2c4f}
.sunA{stop-opacity:0}
.moonA{stop-opacity:.35}
.mwA{stop-opacity:.16}
.f1{fill:#142039}.f2{fill:#18264a}
.base{fill:#16223d}
.snA{stop-color:#c9d6ee}.snB{stop-color:#5b6f96;stop-opacity:0}
.auA{stop-color:#d6e2f7;stop-opacity:.75}.auB{stop-color:#8fa6cf;stop-opacity:.35}.auC{stop-color:#5b6f96;stop-opacity:0}
.ridge{stroke:#e4ecfa;stroke-opacity:.55}
.gully{stroke:#04070f;stroke-opacity:.45}
.bnA{stop-color:#c7d3ec;stop-opacity:.45}.bnB{stop-color:#c7d3ec;stop-opacity:0}
.msB{stop-color:#8ea2c8;stop-opacity:.16}
.n1A{stop-color:#0f192e}.n1B{stop-color:#0a1120}
.n2A{stop-color:#0b1426}.n2B{stop-color:#0a1120}
.moon{opacity:1}.mw{opacity:1}.sky-stars{opacity:1}
.meteor{animation:meteor 19s linear infinite}
}
</style>
<defs>
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" class="k0"/><stop offset=".42" class="k1"/><stop offset=".62" class="k2"/><stop offset=".78" class="k3"/>
</linearGradient>
<radialGradient id="sun" cx="1360" cy="560" r="620" gradientUnits="userSpaceOnUse">
<stop offset="0" class="sunA"/><stop offset="1" class="sunB"/>
</radialGradient>
<radialGradient id="halo" cx="300" cy="170" r="150" gradientUnits="userSpaceOnUse">
<stop offset="0" class="moonA"/><stop offset="1" class="moonB"/>
</radialGradient>
<radialGradient id="milky" cx="0" cy="0" r="1" gradientTransform="translate(820 260) rotate(-24) scale(900 120)" gradientUnits="userSpaceOnUse">
<stop offset="0" class="mwA"/><stop offset="1" class="mwB"/>
</radialGradient>
<linearGradient id="snow" x1="0" y1="296" x2="0" y2="560" gradientUnits="userSpaceOnUse">
<stop offset="0" class="snA"/><stop offset="1" class="snB"/>
</linearGradient>
<linearGradient id="aurum" x1="0" y1="296" x2="0" y2="560" gradientUnits="userSpaceOnUse">
<stop offset="0" class="auA"/><stop offset=".45" class="auB"/><stop offset="1" class="auC"/>
</linearGradient>
<linearGradient id="bannerG" x1="1128" y1="0" x2="1600" y2="0" gradientUnits="userSpaceOnUse">
<stop offset="0" class="bnA"/><stop offset="1" class="bnB"/>
</linearGradient>
<linearGradient id="mistG" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" class="msA"/><stop offset=".5" class="msB"/><stop offset="1" class="msA"/>
</linearGradient>
<linearGradient id="near1" x1="0" y1="640" x2="0" y2="980" gradientUnits="userSpaceOnUse">
<stop offset="0" class="n1A"/><stop offset="1" class="n1B"/>
</linearGradient>
<linearGradient id="near2" x1="0" y1="840" x2="0" y2="1000" gradientUnits="userSpaceOnUse">
<stop offset="0" class="n2A"/><stop offset=".85" class="n2B"/>
</linearGradient>
<linearGradient id="trail" x1="0" y1="0" x2="1" y2="0">
<stop offset="0" stop-color="#ffffff" stop-opacity=".95"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/>
</linearGradient>
</defs>

<!-- sky -->
<rect width="1600" height="1000" fill="url(#sky)"/>
<rect width="1600" height="1000" fill="url(#sun)"/>
<g class="mw"><rect width="1600" height="700" fill="url(#milky)"/></g>
<g class="sky-stars">${stars()}</g>
<g class="moon">
<rect width="1600" height="600" fill="url(#halo)"/>
<circle cx="300" cy="170" r="18" fill="#eef3fc"/>
</g>
<g class="meteor"><path d="M1210 120 L1330 60" stroke="url(#trail)" stroke-width="1.6" stroke-linecap="round"/></g>

<!-- far ranges -->
<path class="f1" d="M0 640 L90 612 L170 626 L260 586 L330 600 L420 556 L500 578 L590 540 L650 552 L720 512 L790 546 L860 534 L940 560 L1020 548 L1600 556 L1600 1000 L0 1000Z"/>
<path class="f2" d="M0 690 L120 650 L210 668 L320 622 L420 646 L520 604 L610 628 L700 590 L780 612 L860 600 L960 640 L1600 640 L1600 1000 L0 1000Z"/>

<!-- Qomolangma massif, with Lhotse to the east -->
<path class="base" d="M600 1000 L600 720 L720 660 L820 612 L890 586 L950 552 L992 516 L1022 474 L1050 456 L1075 420 L1095 372 L1112 332 L1128 296 L1150 306 L1172 314 L1196 326 L1212 340 L1236 346 L1262 362 L1300 382 L1330 430 L1373 398 L1420 362 L1470 400 L1520 438 L1560 466 L1600 478 L1600 1000Z"/>
<!-- west face snow -->
<path d="M1128 296 L1112 332 L1095 372 L1075 420 L1050 456 L1022 474 L1046 488 L1066 472 L1084 496 L1104 470 L1120 484 L1126 420Z" fill="url(#snow)"/>
<!-- east faces catching first light -->
<path class="aurum" d="M1128 296 L1150 306 L1172 314 L1196 326 L1212 340 L1236 346 L1262 362 L1300 382 L1330 430 L1300 452 L1270 432 L1240 464 L1210 446 L1180 478 L1152 454 L1132 488 L1126 420Z" fill="url(#aurum)"/>
<path class="aurum" d="M1420 362 L1470 400 L1446 404 L1426 418 L1408 396 L1392 408 L1373 398Z" fill="url(#aurum)"/>
<!-- couloirs -->
<path class="gully" d="M1140 324 C1148 368 1152 410 1144 470 M1182 330 C1194 380 1198 420 1190 466 M1232 356 C1244 390 1248 420 1242 450" fill="none" stroke-width="1.1" stroke-linecap="round"/>
<!-- sunlit ridge line -->
<path class="ridge" d="M1095 372 L1112 332 L1128 296 L1150 306 L1172 314 L1196 326 L1212 340 L1236 346" fill="none" stroke-width="1.2" stroke-linejoin="round" stroke-linecap="round"/>

<!-- banner cloud -->
<path class="banner" d="M1128 300 C1180 286 1240 290 1300 282 C1380 272 1460 284 1600 268 L1600 290 C1500 306 1420 300 1340 312 C1270 322 1200 320 1150 318 C1138 314 1130 308 1128 300Z" fill="url(#bannerG)"/>

<!-- mist -->
<g class="mist1"><rect x="-200" y="540" width="2000" height="240" fill="url(#mistG)"/></g>

<!-- near ridges -->
<path d="M0 820 L110 778 L210 790 L330 730 L430 752 L540 700 L640 716 L740 672 L820 650 L880 664 L960 700 L1060 742 L1160 730 L1270 766 L1380 742 L1480 772 L1600 756 L1600 1000 L0 1000Z" fill="url(#near1)"/>
<g class="mist2"><rect x="-200" y="700" width="2000" height="200" fill="url(#mistG)"/></g>
<path d="M0 900 L160 868 L320 884 L480 846 L640 872 L820 850 L1000 880 L1180 856 L1360 882 L1520 864 L1600 872 L1600 1000 L0 1000Z" fill="url(#near2)"/>
</svg>`
}
