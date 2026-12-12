const enxertar = (() => {
  const repeat = (n, draw) => Array.from({ length: n }, (_, i) => draw(i)).join('');
  const use = (name, transform = '') => `<use href="#${name}" transform="${transform}"/>`;
  const ring = (n, draw, angle = 0) => repeat(n, i => `<g transform="rotate(${angle + 360 * i / n})">${draw(i)}</g>`);
  const petals = (id, n, angle, w = 1, h = 1) => ring(n, i => use(id, `rotate(${[0,-3,5,-1,2][i%5]}) scale(${w * [1,.92,1.06,.98][i%4]} ${h * [.95,1,.94,1.03,.9][i%5]})`), angle);
  const ink = (id, ...colors) => `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" x2="5" y1="-148" y2="-4">${colors.map((color, i) => `<stop offset="${i/(colors.length-1)}" stop-color="${color}"/>`).join('')}</linearGradient>`;
  const veins = (n, width, length, color) => `<g fill="${color}">${repeat(n, i => {
    const x = width * (2*i/(n-1)-1);
    const y = -length + x*x/width*.29 + [0,13,5,19][i%4];
    return `<path d="M${x*.14} -22 Q${x*.8-12} -73 ${x} ${y} Q${x*.82-8} -75 ${x*.14} -22"/>`;
  })}</g>`;
  const dots = (n, color) => `<g fill="${color}">${repeat(n, i => {
    const a = 2.4*i;
    const r = Math.sqrt(i)*2.6;
    return `<circle cx="${Math.cos(a)*r}" cy="${Math.sin(a)*r}" r="${1.2+(i%4)*.26}"/>`;
  })}</g>`;

  const flowers = `
    ${ink('carmim','#ffb1ab','#ff6580','#f22a4a','#be0d43','#520d3d')}
    ${ink('seda','#b3afff','#7c99ff','#5451dd','#37197d','#260e4d')}
    ${ink('limao','#ffeca0','#fff6c5','#fff1a6','#ffba59','#cd4c49')}
    ${ink('fogo','#ffdd82','#ff943c','#f04b2c','#b71e46','#680d44')}
    <g id="hibisco">
      <path fill="url(#carmim)" d="M5 3C-9-2-22-14-47-28C-78-44-95-64-86-83Q-100-106-79-113Q-79-128-58-129Q-56-141-39-138Q-28-151-12-144C-3-154 11-154 16-140C35-150 46-134 47-124C69-130 73-111 73-103C96-100 87-79 84-77C105-45 43-42 35-29Q25-12 5 3"/>
      <path fill="#ffaba1" d="M-86-83Q-97-106-79-113Q-79-128-58-129Q-55-139-39-138Q-24-151-12-144Q3-161 16-140Q33-151 47-124Q28-141 14-132Q2-150-12-138Q-31-143-37-130Q-53-135-56-121Q-68-121-77-108Q-89-104-86-83"/>
      <path fill="#d51655" d="M-6-3C-35-22-96-47-85-81Q-75-63-39-62Q-46-88-74-104Q-36-90-24-60L-14-65Q5-48-6-3"/>
      <path fill="#ff7a87" d="M-65-111Q-48-123-28-113Q-42-136-25-140Q-36-127-6-102L-11-77Q-30-108-65-111M65-103Q72-90 48-79L29-59C32-88 56-84 65-103"/>
      ${veins(24,62,123,'#9e124855')}
      ${veins(8,53,113,'#ffbb9877')}
      <path fill="#721037" d="M-1 1L-43-51L-22-36L-27-64L-11-39L-9-82L-1-37L11-58L9-32L30-54L20-34L51-46L11 0Z"/>
    </g>
    <g id="maracuja">
      <path fill="url(#seda)" d="M2 4C-33-36-57-86-24-125C-11-141 12-161 24-135Q55-76 2 4"/>
      <path fill="#c9c3ff" d="M-25-124C-7-148 14-158 24-135C9-149-5-132-8-85Q-8-128-25-124"/>
      <path fill="#5465e7" d="M18-136C10-107-3-91 0-25C-18-49-14-121 18-136"/>
      ${veins(11,20,135,'#e2cfff77')}
      <path fill="#ebc5fa" d="M5-35C6-67 14-80 20-118Q21-85 5-35"/>
    </g>
    <g id="lirio">
      <path fill="url(#limao)" d="M1 3C-5-13-50-43-43-83C-38-101-19-109-7-125C8-146 21-155 47-145C17-145 46-119 39-88Q57-41 1 3"/>
      <path fill="#ffb35d" d="M-43-83Q-40-106-10-122Q-32-95-24-60Q-23-41-10-22Q-46-57-43-83M47-145C24-141 56-109 36-78C35-103-1-145 47-145"/>
      <path fill="#fffaca" d="M-11-97C-3-138 36-152 48-145C24-155 2-145-5-129Q-25-107-36-96Q-21-106-9-112Z"/>
      ${veins(13,26,110,'#d0734677')}
      <path fill="#fffce0" d="M1 3Q-14-69 14-118Q-6-55 1 3"/>
      <g fill="#ab294c">${repeat(26,i => `<ellipse cx="${Math.sin(i*7.3)*(9+i*.96)}" cy="${-23-i*2.5}" rx="${.9+i%3*.45}" ry="${2+i%4*.55}" transform="rotate(${(i%3-1)*4})"/>`)}</g>
    </g>
    <g id="dalia">
      <path fill="url(#fogo)" d="M-2 1C-26-34-46-100-14-132L4-153C14-121 47-123 27-62Q21-31-2 1"/>
      <path fill="#ffab38" d="M4-153Q27-121 3-31Q53-110 4-153"/>
      <path fill="#f4502b" d="M-16-116Q1-96-5-47C-3-64 17-112-6-127Z"/>
      <path fill="#ffef98" d="M4-153Q-17-139-27-112Q-35-69-11-34C-24-62-24-89-17-106Q-10-129 4-153M4-153Q16-125 6-91Q25-120 4-153"/>
      ${veins(9,16,114,'#931c393d')}
    </g>
    <g id="franja">
      <path d="M-4-32C4-54-9-85 4-100S2-91 10-96" stroke="#2a114a" stroke-width="5" fill="none"/>
      <path d="M-4-32C4-54-9-85 4-100S2-91 10-96" stroke="#f8dff2" stroke-width="4" stroke-dasharray="20 13 7 11 24" fill="none"/>
      <circle cx="9" cy="-97" r="3" fill="#dbadff"/>
    </g>
    <g id="polemh">
      <path d="M0 4Q53 2 90-65L85-67Q48-10 0-6" fill="#ffb99b"/>
      <path d="M67-39Q94-65 87-80M69-42L105-63M61-36L73-83M65-40L99-49M70-45L99-76" fill="none" stroke="#ff9873" stroke-width="2.4"/>
      ${repeat(28,i => `<ellipse cx="${50+i*1.18+i%2*9}" cy="${-16-i*1.4-i%3*8}" rx="2.8" ry="4.2" fill="${i%2?'#fff69a':'#ffbc2d'}"/>`)}
      ${[[86,-80],[104,-65],[71,-82],[100,-48],[98,-76]].map(([x,y])=>`<ellipse cx="${x}" cy="${y}" rx="5" ry="4" fill="#fff0ad"/>`).join('')}
    </g>
    <g id="polemL">
      <path d="M0 0Q-17-54 2-77" fill="none" stroke="#f1ac51" stroke-width="3"/>
      <path d="M-6-68Q-5-83 13-85Q24-78 1-72Q-2-63-6-68" fill="#722043"/>
    </g>
    <g id="corona">${ring(46,i => use('franja',`scale(${i%2?-1:1} ${.92+i%3*.066})`))}</g>
    <g id="flor-hibisco">${petals('hibisco',5,7)}<circle r="26" fill="#510d34"/>${dots(48,'#fb5251')}${use('polemh')}</g>
    <g id="flor-maracuja">
      ${petals('maracuja',6,-12,1,1.02)}${petals('maracuja',6,16,1.1,.91)}${use('corona')}
      <circle r="46" fill="#fbe5b8"/>${ring(50,i => `<path stroke="#9e54b4" stroke-width="2.3" d="M0-20L3-${i%2?52:43}"/>`)}
      <circle r="31" fill="#42143c"/>${ring(5,()=>'<path d="M-8-7L-5-29Q-34-43-2-44Q23-39 4-32L7-9Z" fill="#ffd260"/>')}
      <circle r="17" fill="#cb4a5d"/>${ring(3,()=>'<path d="M-2 0L1-30H4L3 0" fill="#fff4af"/><ellipse rx="10" ry="6" cy="-29" fill="#e5f4a3"/>')}
    </g>
    <g id="flor-lirio">${petals('lirio',3,22,.91,1.05)}${petals('lirio',3,-38,1.24,.96)}<circle r="12" fill="#8b2233"/>${ring(6,i => use('polemL',`scale(${i%2?-1:1} ${.84+i%3*.1})`),-15)}</g>
    <g id="flor-dalia">${petals('dalia',14,10)}${petals('dalia',13,22,.96,.8)}${petals('dalia',11,6,.88,.62)}${petals('dalia',9,-6,.73,.46)}${petals('dalia',8,12,.55,.32)}<circle r="21" fill="#cd1f4d"/>${dots(55,'#ffdc4a')}</g>`;

  const foliage = `
    ${ink('azul','#809afa','#4764cb','#29357e','#1e1950')}
    ${ink('verde','#8ee7bb','#2eac9c','#186674','#172343')}
    ${ink('vinho','#db5999','#9b3576','#561c58','#2c123f')}
    ${ink('musgo','#b5d585','#579774','#236056','#172e38')}
    ${['verde','azul','vinho','musgo'].map((id,i) => `<g id="folha-${id}">
      <path d="M0 0C-61-20-70-98-7-151Q51-120 45-58C43-32 20-17 0 0" fill="url(#${id})"/>
      <path d="M0 0C-61-20-70-98-7-151Q-33-102 0 0" fill="#191035" opacity=".36"/>
      <g fill="${['#74dcc1','#89baff','#fa7690','#d1dc7b'][i]}">
        ${repeat(10,k=>`<path opacity=".53" d="M${-6-k} ${-17-k*10}Q${-31-k} ${-17-k*10} ${-32-15*Math.sin(k*.34)} ${-38-k*10}Q-33 ${-26-k*10} ${-6-k} ${-17-k*10}M${-6-k} ${-20-k*10}Q20 ${-40-k*10} ${34+10*Math.sin(k*.5)} ${-49-k*9}Q9 ${-33-k*10} ${-6-k} ${-24-k*10}"/>`)}
        <path d="M2 5Q-26-97-7-151Q-30-110-4-8Z"/>
      </g>
    </g>`).join('')}
    <g id="samambaia">
      <path d="M-2 0Q-10-84 25-152Q-5-82 2 0Z" fill="#59ada3"/>
      ${repeat(14, i => `<g transform="translate(${(i*.36)**2-i*.4} ${-10*i-5}) scale(${1-i*.035})"><path fill="${i%2?'#217b7c':'#338879'}" d="M0 0Q-34-2-38-32Q-29-17-17-17Q-9-18 0 0M0-6Q5-24 39-21Q30-24 22-15Q13-2 0-6"/></g>`)}
    </g>
    <g id="espiga">
      <path d="M0 0Q-6-99 52-159" fill="none" stroke="#b87f77" stroke-width="1.7"/>
      ${repeat(9,i => `<g transform="translate(${i*i*.65} ${-32-i*15}) rotate(${i*3}) scale(${i%2?-1:1} 1)"><path d="M0 0Q12-23 25-19" fill="none" stroke="#d18e78" stroke-width="1.2"/><path d="M15-18Q21-32 36-31Q34-12 15-18" fill="${i%3?'#ff8a76':'#ffcb72'}"/><path d="M15-18Q24-15 36-31Q28-9 15-18" fill="#cb355c"/></g>`)}
    </g>
    <g id="lanca">
      <path fill="url(#vinho)" d="M0 1C18-46-58-87 33-159C-12-115 55-52 0 1"/>
      <path fill="#f6989e" d="M0 1C16-38-34-85 33-159C-27-89 19-46 0 1"/>
    </g>`;

  document.querySelector('#gravuras').insertAdjacentHTML('beforeend', flowers + foliage);
  const place = ([type, x, y, a, s, w = s]) => use(['folha-verde','folha-azul','folha-vinho','folha-musgo','samambaia','espiga','lanca'][type],`translate(${x} ${y}) rotate(${a}) scale(${w} ${s})`);
  document.querySelector('.oeste').innerHTML = `
    <path fill="#263962" d="M-45 0Q246 12 248 125Q162 141-12 307M-43 230Q201 499 137 735T336 1150H-43"/>
    <path fill="none" stroke="#437578" stroke-width="8" d="M-20 895C194 647 21 390 223 233M-35 771Q285 555 338 861M-15 39Q295 87 292-54"/>
    <path d="M300-30C270 153 124 65 194 23C242-1 254 51 229 61Q210 70 204 51M147 394Q355 241 386 397T479 486Q507 457 477 440Q445 423 439 451" fill="none" stroke="#db987e" stroke-width="2"/>
    ${[
      [1,-20,156,58,2.35],[3,94,38,110,1.68],[0,36,130,151,1.98],[4,75,15,72,2.48],[6,9,10,119,2.2],[0,187,-43,123,1.7],[5,178,-15,66,1.45],[2,188,336,58,1.56],[3,21,388,124,2.55],[1,122,571,69,1.65],[4,88,596,54,2.3],[6,33,696,27,2.26],[5,258,721,40,1.49],[0,-35,857,16,2.46],[1,-47,580,104,1.74],[5,13,789,-6,1.64],[3,66,1058,19,2.5],[2,-17,955,75,2.1],[0,256,1133,-22,2.6],[4,38,1140,28,2.7],[6,356,1130,-11,2.18],[1,563,1198,-23,2.28],[0,499,1114,65,1.73],[5,376,1108,47,1.45],[0,119,1170,-25,2.32],[1,-12,1135,68,2.5],[2,321,1190,-38,1.8]
    ].map(place).join('')}`;
  document.querySelector('.leste').innerHTML = `
    <path fill="#1b4054" d="M-29 0L224 0Q49 159 119 321T99 669Q282 820 106 1128H-29"/>
    <path fill="none" stroke="#437578" stroke-width="7" d="M-12 983C253 701 17 501 276 286M-6 1066Q226 1018 238 829"/>
    <path d="M-29 723C271 653 430 495 365 449C300 403 273 513 343 491Q366 476 341 462M-15 1065C350 1286 602 852 441 928C383 944 434 1002 461 958" fill="none" stroke="#e6aa76" stroke-width="2"/>
    ${[
      [1,168,303,36,2.1],[3,-30,186,32,2.8],[2,38,-28,106,2.38],[4,205,104,49,2.22],[0,207,-37,78,1.87],[6,40,12,122,2.05],[5,126,96,24,1.84],[0,13,406,138,2.7],[2,92,647,32,2.02],[1,65,627,80,2.23],[0,30,540,81,1.67],[4,297,719,22,2.3],[5,264,607,64,1.35],[6,320,880,22,2.19],[3,-27,887,15,2.77],[2,328,1080,39,1.73],[1,122,1195,63,2.68],[4,481,1190,-20,2.07],[5,480,1172,30,1.32],[0,142,1167,12,2.36],[6,108,1134,9,2.03],[1,-68,1066,32,2.31],[4,22,1177,13,2.04],[0,245,1194,54,2.34],[3,565,1210,13,1.73],[2,-13,1146,37,1.66]
    ].map(place).join('')}`;

  document.querySelector('.halo').innerHTML = `
    <g fill="none" stroke="currentColor">
      <circle r="121" stroke-dasharray="1 6" stroke-width="1.6"/>
      <path d="M-128-19A130 130 0 0 1-20-128M20-128A130 130 0 0 1 128-19M128 19A130 130 0 0 1 20 128M-20 128A130 130 0 0 1-128 19" opacity=".56"/>
    </g>
    ${ring(4,()=>use('brilho','translate(0 -131) scale(1.3)'))}
    ${ring(4,()=>'<circle cy="-145" r="2.8" fill="currentColor"/>',45)}
    ${ring(8,i=>`<path d="M0-140L1-155L2-140" fill="currentColor" transform="rotate(${i%2?3:-2})"/>`,22.5)}`;
  document.querySelectorAll('[data-oraculo-input]').forEach(button => {
    button.innerHTML = `<svg aria-hidden="true" viewBox="-165 -165 330 330">${use('flor-'+button.dataset.oraculoInput)}</svg>`;
  });

  const kinds = {
    hibisco: [5,1.04], maracuja: [12,1.06], lirio: [7,1.13], dalia: [14,1.06]
  };
  return (base, miolo) => {
    const [n, width] = kinds[base];
    const outer = petals(base,n,18,width);
    const disc = '<circle r="60" fill="#301038" stroke="#ffdc97" stroke-width="3"/>';
    if (!miolo) return outer + disc;
    const [m, w] = kinds[miolo];
    const inner = petals(miolo,m,-9,w*.79,.74);
    const fringe = base === 'maracuja' || miolo === 'maracuja' ? use('corona','scale(.78)') : '';
    const crown = ring(12,i => `<path d="M0-45Q-9-66 2-91" fill="none" stroke="#ffe5aa" stroke-width="1.45"/><ellipse cy="-92" rx="2.8" ry="5" fill="${i%2?'#ffb649':'#ffefb0'}"/>`,11);
    return `${outer}<g class="brotos">${inner}${fringe}${crown}${disc}</g>`;
  };
})();
