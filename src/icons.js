// icons.js — 图标词表（内联 SVG 片段）与图标/货币/鱼饵标签助手。所有图标的唯一定义处。
const icons={
 terminal:'<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m6 9 3 3-3 3m6 0h5"/>',
 search:'<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>',
 pin:'<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1116 0z"/><circle cx="12" cy="10" r="2.8"/>',
 down:'<path d="m6 9 6 6 6-6"/>',x:'<path d="m6 6 12 12M6 18 18 6"/>',
 sound:'<path d="M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8M19 5q7 7 0 14"/>',
 mute:'<path d="M3 9h4l5-5v16l-5-5H3zM16 9l6 6m0-6-6 6"/>',
 sun:'<circle cx="12" cy="12" r="4" fill="currentColor"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1"/>',
 wind:'<path d="M3 8h10a3 3 0 1 0-3-3M2 12h17a2.5 2.5 0 1 0-2.5-2.5M4 16h10a3 3 0 1 1-3 3"/>',
 storm:'<path d="M6 13a4 4 0 010-8 6 6 0 0111.8 0A4 4 0 0118 13zM6 16l-2 4m7-4-3 6m8-6-2 4m7-4-3 6"/>',
 cloud:'<path d="M6 17a4 4 0 110-8 6 6 0 0111.8-1A4.5 4.5 0 0118 17z"/>',
 rain:'<path d="M6 15a4 4 0 010-8 6 6 0 0111.8 0A4 4 0 0118 15zM7 18l-1 2m6-2-1 3m6-3-1 2"/>',
 snow:'<path d="M12 2v20M3 7l18 10M3 17 21 7M8 4l4 3 4-3m-8 16 4-3 4 3M3 11l4-2-1-4m12 14-1-4 4-2M6 19l1-4-4-2M18 5l-1 4 4 2"/>',
 cog:'<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>',
 help:'<path d="M7.7 8a4.3 4.3 0 118 2.2c-1 1.95-3.7 1.85-3.7 4.8"/><circle cx="12" cy="19" r=".6" fill="currentColor"/>',
 coin:'<circle cx="12" cy="12" r="11" fill="#ec9f31" stroke="#ffea99" stroke-width="1.4"/><circle cx="12" cy="12" r="9" fill="#ffcd55" stroke="#c77b21" stroke-width=".9"/><path fill="#ab561b" stroke="none" d="M8 10Q13 3 19.7 12Q15 20 8 14L4.7 16 5.6 12 4.7 8Z"/><circle cx="15.6" cy="11" r="1.3" fill="#fff6bb" stroke="none"/><path d="M12 10q-2 2 0 4M6 6l3-1" stroke="#fff2a0" stroke-width="1.2"/>',
 bait:'<path d="M5 19C2 16 3 9 7 9s3 6 6 6 1-8 4-10 6 2 3 5M6 4l3 1m-5 0-2 2"/><circle cx="5" cy="18" r="1"/>',
 cast:'<path d="M15 4v11a6 6 0 11-12 0v-4l4 4"/><circle cx="15" cy="4" r="2.1"/><path d="m19 9 2 2m-2 3 2 2"/>',
 basket:'<ellipse cx="12" cy="6.5" rx="10" ry="3.5"/><path d="M2 7l3 11q7 5 14 0l3-11M4 10l10 10m-3-10 8 8m1-8L10 20m3-10-8 8"/>',
 store:'<path d="M4 12v9h16v-9M2 10l3-7h14l3 7q-2.5 4-5 0-2.5 4-5 0-2.5 4-5 0-2.5 4-5 0zM9 21v-6h6v6"/>',
 book:'<path d="M12 6q-5-4-10-2v15q5-2 10 2 5-4 10-2V4q-5-2-10 2v15"/>',
 bowl:'<path d="M2 11h20q-2 9-10 9T2 11zM13 10l7-8M5 7h4M7 5v4"/>',
 gear:'<path d="M4 19L17 6l4-1-1 4L7 22zM5 4l3 3m-6 4h4M12 2v4"/>',
 shoal:'<g stroke="none"><path fill="currentColor" fill-rule="evenodd" d="M1 6.8 6.7 10Q9 7.5 12 7l-1.6-2.8 5.7 2.5Q20.4 7.1 23 11.7 19.1 17.3 13.7 17l-4 2.3.6-3.1-3.8-2.3L1 17.4l1.4-5.3zM19.2 10.6a1.3 1.3 0 1 0-2.6 0 1.3 1.3 0 1 0 2.6 0"/><path fill="#fff6d9" d="M6.5 13.9 14 12l2 3.5L22 13q-6.1 7.4-15.5.9"/></g>',
 fish:'<path d="M6 12Q14 1 22 12 14 23 6 12zM6 12 2 8v8z"/><circle cx="17" cy="11" r=".7"/>'
};
const icon=(n)=>`<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${icons[n]}</svg>`;
const cash=n=>`<span class="cash">${icon('coin')}${n}</span>`;
Object.assign(icons,{
 turn:'<path d="M4 11a8 8 0 0 1 14-5l2 3m0-6v6h-6"/><rect x="5" y="14" width="14" height="7" rx="2"/>',
 cast:'<path d="M2 21 9 9Q14 1 20 6M20 6v6" stroke-width="1.75"/><path d="m2 21 3.8-6.5" stroke-width="3.2"/><circle cx="8.5" cy="16.5" r="2.5" fill="#fff4bc" stroke-width="1.55"/><path d="M20 13v7" stroke-width="1.55"/><ellipse cx="20" cy="16" rx="2" ry="3.1" fill="#fff8da" stroke-width="1.2"/><path d="M18 16a2 3 0 1 1 4 0" fill="#ef5c31" stroke="none"/>',
 tap:'<path d="M4 9a6.2 6.2 0 1 1 12-2M7 8a3.1 3.1 0 1 1 6-1" stroke-width="1.45"/><path d="M9.3 14.4V7.6a1.55 1.55 0 0 1 3.1 0v4.5-1a1.48 1.48 0 0 1 3 0v1a1.4 1.4 0 0 1 2.8 0v1a1.35 1.35 0 0 1 2.7 0V16c0 2.6-1.2 3.7-2.3 5.5h-8.2l-5.2-6.3c-1.3-1.8.7-3.5 2-2.3z" fill="#fff7df" stroke-width="1.65"/>',
 weight:'<circle cx="12" cy="5.5" r="3"/><path d="M6 9h12l3 12H3zM12 13v3"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
 star:'<path fill="currentColor" d="m12 2 3 6.4 7 1-5 5 1.2 7-6.2-3.3-6.2 3.3 1.2-7-5-5 7-1z" stroke-width="1"/>',
 spark:'<path d="M9 3C8 11 8 11 1 13c7 1 7 1 8 9 2-8 2-8 9-9C11 11 11 11 9 3Z" fill="currentColor" stroke-width="1"/><path d="M19 2v6m3-3h-6"/>',
 rod:'<path d="M3 21 14 6q5-6 7-2v9a2 2 0 0 1-4 0M4 20l4-5"/><circle cx="10" cy="17" r="2.6"/>',
 bamboo:'<path d="M4 21 18.6 4.2M6.2 18.6l2.8 2.2M10.4 13.4l2.8 2.2M14.6 8.2l2.8 2.2"/><path d="M19.3 3.6q4.5.9 3.6 5.4-4.5-.9-3.6-5.4Zm-2 2.3q-4.2-.5-4.8-4.5 4.3.2 4.8 4.5Z" fill="currentColor" stroke-width="1.1"/>',
 reel:'<path d="M20.8 10a9 9 0 1 0-.6 6M16 9l5 2 1-5"/><circle cx="12" cy="12" r="3"/><path d="m14 14 4 4"/>',
 rewind:'<path d="M3.2 10a9 9 0 1 1 .6 6M8 9l-5 2-1-5"/><circle cx="12" cy="12" r="3"/><path d="m10 14-4 4"/>',
 shield:'<path d="M3 5q5 0 9-3 4 3 9 3v6q0 7-9 11-9-4-9-11zM12 8v4m0 4h.1"/>',
 warn:'<path d="M2 19 11 3a1 1 0 0 1 2 0l9 16q.5 1.5-1.5 1.5h-17Q1.5 20.5 2 19Z"/><path d="M12 9v4m0 3h.1"/>',
 trophy:'<path d="M6.5 3h11v5c0 10-11 10-11 0zM6 5H2c0 6 3 6 5 6m11-6h4c0 6-3 6-5 6m-5 5v5m-5 0h10"/>',
 plus:'<path d="M12 4v16M4 12h16"/>',
 check:'<path d="m4 13 5 5L21 6" stroke-width="2.8"/>',
 sell:'<path d="M3 4h10l9 9-9 9-10-10z"/><circle cx="8" cy="9" r="1.4"/><path d="m11 15 4-4"/>',
 split:'<circle cx="5.5" cy="18" r="3"/><circle cx="18.5" cy="18" r="3"/><path d="m8 16 12-13M16 16 4 3"/>',
 drop:'<path d="M12 2Q5 11 5 14a7 7 0 0 0 14 0q0-3-7-12ZM8.5 14q0 3 3 3.5"/>',
 arrow:'<path d="M4 12h16m-6-6 6 6-6 6"/>',back:'<path d="m15 5-7 7 7 7"/>',
 pause:'<path d="M8 6v12m8-12v12" stroke-width="4.7"/>',
 waves:'<path d="M2 7q2-3 5 0t5 0 5 0 5 0M2 12q2-3 5 0t5 0 5 0 5 0M2 17q2-3 5 0t5 0 5 0 5 0"/>',
 leaf:'<path d="M6 18Q-3 6 20 3q3 21-14 15Zm-3 3 12-11"/>',
 pack:'<path d="M9 5V2h6v3M4 19V9q0-4 5-4h6q5 0 5 4v10q0 2-2 2H6q-2 0-2-2ZM4 10h16M9 9v3m6-3v3M8 21v-5h8v5"/>',
 flour:'<path d="M8 7q-1-3-2-4 6 1 12 0l-2 4M7 7h10M8 8C-1 19 3 21 12 21s13-2 4-13M9 15h6m-4-3h2"/>',
 oil:'<path d="M3 8h11v12H3zM6 8V4h6v4m2 3 7-5m0 4q-3 5 0 5t0-5Z"/>',
 line:'<path d="M5 3h14M5 21h14M7 3v18M17 3v18M7 10l10-4M7 14l10-4M7 18l10-4M17 17l5 3"/>',
 spice:'<path d="m8 7-1-4h10l-1 4m-8 0-3 4v10h14V11l-3-4zM5 13h14M5 17h14"/>',
 mix:'<path d="M3 13c-2-6 16-7 18-2s-13 7-14 2c0-2 6-3 7-1m0 0 7-9M3 13q2 8 9 8t9-10"/>',
 shopBag:'<path d="M5 8h14l2 13H3zM8 10V6a4 4 0 0 1 8 0v4"/>',
 leftRight:'<path d="m6 8-4 4 4 4m12-8 4 4-4 4M3 12h18"/>',
 broken:'<path d="m8 2 3 6-5 2 4 3m4 1 4 2-3 6M4 17l2-2m10-6 3-2M4 12H2m18-1h2"/>',
 recall:'<path d="M16 14V3m-4 4 4-4 4 4M16 13v2a6 6 0 0 1-12 0v-5l4 4"/>',
 hook:'<path d="M16 6v9a6 6 0 0 1-12 0v-5l4 4"/><circle cx="16" cy="4" r="2.2"/>',
 stash:'<path d="M3 11h18l-2 10H5zM2 11h20M9 14v4m6-4v4M12 2v6M9 5l3 3 3-3" stroke-width="1.9"/>',
 bobber:'<path d="M12 2v18M3 18q2-1 4 0t5 0 5 0 4 0"/><ellipse cx="12" cy="11" rx="4" ry="6" fill="#fff9d9"/><path d="M8 11a4 6 0 0 1 8 0z" fill="#f86232" stroke="none"/>',
 wheat:'<g stroke="#8b5927" stroke-width=".7" fill="#ffcc56"><path d="M13 19Q5 20 3 13q7-1 10 6Zm.5-5Q6 13 6 7q6 0 7.5 7Zm1-5C12 4 16 2 19 1q1 5-4.5 8Z" fill="#ffdd7b"/><path d="M13 19q1-7 9-6-1 7-9 6Zm1-5q1-7 8-7 0 6-8 7Z"/></g><path d="m12 18-3 4" stroke="#ebac41"/>',
 corn:'<g transform="rotate(30 12 12)"><rect x="6.5" y="1.5" width="11" height="18" rx="5.5" fill="#ffcf4a" stroke="#b1711c" stroke-width="1"/><path d="M7 6h10M7 10h10M7 14h10M10 3v15m4-15v15" stroke="#db8b19" stroke-width="1"/><path d="M12 22Q2 19 3 10q8 2 9 10 2-7 9-10 0 9-9 12Z" stroke="#397851" fill="#94c867" stroke-width="1"/></g>',
 shrimp:'<path d="M21 7Q16 1 9 3C-1 6 1 18 12 19L18 22l-1-4 3-3-6 1C7 17 8 11 11 10q6 2 10-3Z" fill="#ff9979" stroke="#ad4637" stroke-width="1.25"/><path d="m10 4 1 6m-5-4 3 5m-6 0 5 2m-3 3 4-1" stroke="#ffe1b4" stroke-width="1.2"/><circle cx="16" cy="6.5" r="1.3" fill="#3d3021" stroke="none"/>',
   worm:'<path d="M3 19C10 24 14 12 8 11S5 19 12 16 14 3 20 5" stroke="#943d30" stroke-width="5"/><path d="M3 18C10 23 14 11 8 10S5 18 12 15 14 2 20 4" stroke="#ff946b" stroke-width="3"/><path d="m15 8 3 1M6 12l3 1" stroke-width="1" stroke="#af543a"/>',
   bone:'<path d="M3 12h11M14 12l6-4v8l-6-4M6 12l2-3m-2 3 2 3m3-3 2-3m-2 3 2 3"/>',
   feather:'<path d="M20 4C11 4 5 10 4 19l5-2C18 16 20 11 20 4ZM4 19 14 9M9 15l1 3m3-6 3 1"/>',
   cork:'<rect x="4" y="7" width="16" height="10" rx="3"/><path d="M4 12h16M8 7v10m8-10v10M7 4q2-2 5 0t5 0"/>'
});
Object.assign(icons,{
 cutfish:'<path fill="#b94135" stroke="#ffe2ad" stroke-width="1" d="M2 12l11-9 9 5v7l-11 7-9-4z"/><path fill="#ff8761" stroke="#ffdeb1" stroke-width="1" d="M2 12l11-9 9 5-11 8zM6 9l9 5M10 6l9 5"/><path stroke="#325458" d="M3 17l8 4 10-6"/>',
 prawn:'<path d="M20 15C23 1 5 0 4 11Q3 21 16 19L11 16Q6 10 14 10Z" fill="#ffb490" stroke="#ffe4bf" stroke-width="1.4"/><path stroke="#c95a3c" stroke-width="1.5" d="M6 6l4 4m3-6-1 5m-8 4 5-1m7-1 4-2"/><path fill="#f47952" stroke="none" d="M15 18l6-4-1 4 2 3-6-1z"/>'
});
function baitIcon(i){if(i===7||i===8)return icon(i===7?'cutfish':'prawn');
 if(i===4)return sampleIcon(5);
 if(i===5||i===6)return sampleIcon(5).replaceAll('#ecdfbc',i===5?'#b8c878':'#d17e65').replaceAll('#b34d32',i===5?'#62723d':'#661c30').replaceAll('#dba857',i===5?'#ffa533':'#b53433').replaceAll('#fde4a2',i===5?'#ffe097':'#ed805a');
 return icon(['wheat','corn','shrimp','worm'][i])}
function badge(symbol,label){return `<span role="img" aria-label="${label}">${icon(symbol)}</span>`}
