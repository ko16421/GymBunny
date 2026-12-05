import './bunny-animation.js';
// Original 8×8 UI glyphs, kept local alongside the bunny artwork.
const patterns={
 flame:['00010000','00011000','00111100','01111010','01111110','11111111','11111111','01111110'],
 clipboard:['00111100','01100110','11111111','10000001','10111101','10100101','10111101','11111111'],
 chevron:['00000000','11000011','01100110','00111100','00011000','00000000','00000000','00000000'],
 trophy:['01111110','11011011','11011011','01111110','00111100','00011000','00111100','01111110'],
 kettlebell:['00111100','01100110','01100110','00111100','01111110','11111111','11111111','01111110'],
 sneaker:['00001100','00011100','00111100','01110110','11101011','11111111','10000001','11111111'],
 carrot:['00000101','00000110','00111100','01111000','01111000','01110000','01100000','01000000'],
 heart:['01100110','11111111','11111111','11111111','01111110','00111100','00011000','00000000'],
 star:['00011000','00011000','11111111','01111110','00111100','01111110','01100110','01000010'],
 spark:['00010000','00010000','00111000','11111110','00111000','00010000','00010000','00000000'],
 home:['00011000','00111100','01111110','11111111','01111110','01100110','01100110','01100110'],
 dumbbell:['01000010','11000011','11000011','11111111','11111111','11000011','11000011','01000010'],
 cardio:['00110000','00100000','00011100','00101000','00110000','01001000','10000100','11111111'],
 chart:['00000110','00110110','00110110','00110110','11110110','11110110','11110110','11111111'],
 clock:['00111100','01100110','11010011','10010001','10011101','11000011','01100110','00111100'],
 check:['00000001','00000011','00000110','10001100','11011000','01110000','00100000','00000000'],
 arrow:['00010000','00011000','00001100','11111110','11111110','00001100','00011000','00010000'],
 back:['00001000','00011000','00110000','01111111','01111111','00110000','00011000','00001000'],
 plus:['00011000','00011000','00011000','11111111','11111111','00011000','00011000','00011000'],
 close:['11000011','11100111','01111110','00111100','00111100','01111110','11100111','11000011'],
 camera:['00111100','01111110','11111111','11011011','10100101','10100101','11011011','11111111'],
 lock:['00111100','01100110','01100110','11111111','11100111','11100111','11111111','11111111'],
 pin:['00111100','01111110','11011011','11011011','01111110','00111100','00011000','00011000'],
 info:['00011000','00011000','00000000','00011000','00011000','00011000','00011000','00011000'],
 upload:['00011000','00111100','01111110','11011011','00011000','00011000','11000011','11111111'],
 edit:['00000110','00001111','00011110','00111100','01111000','11110000','11100000','11000000'],
 trash:['00111100','11111111','00000000','01111110','01011010','01011010','01011010','00111100'],
 leaf:['00000111','00011111','00111111','01111110','01111100','01111000','11100000','10000000']
};
export function pixelIcon(name,size=19){if(name==='carrot')return `<svg class="pixel-icon carrot-icon" width="${size}" height="${size}" viewBox="0 0 8 8" shape-rendering="crispEdges" aria-hidden="true"><path fill="#75a05b" d="M5 0h1v1h1V0h1v2H6v1H5z"/><path fill="#e8a04c" d="M3 2h3v2H5v1H4v1H3v1H2v1H1V5h1V3h1z"/><path fill="#f6c579" d="M3 3h1v1H3zm-1 2h1v1H2z"/></svg>`;const rows=patterns[name];if(!rows)return null;let rects='';rows.forEach((row,y)=>[...row].forEach((c,x)=>{if(c==='1')rects+=`<rect x="${x}" y="${y}" width="1" height="1"/>`;}));return `<svg class="pixel-icon" width="${size}" height="${size}" viewBox="0 0 8 8" fill="currentColor" shape-rendering="crispEdges" aria-hidden="true">${rects}</svg>`;}
export function heartMeter(done,total,label='Energy'){return `<span class="heart-meter" role="img" aria-label="${label}: ${done} of ${total}">${Array.from({length:total},(_,i)=>`<span class="${i<done?'filled':'empty'}">${pixelIcon('heart',17)}</span>`).join('')}</span>`;}
export function buddyScene(energy){return `<div class="bunny-habitat" id="pixel-scene" data-energy="${energy}"><div class="room-floor" aria-hidden="true"></div><div class="bunny-wander"><span class="bunny-shadow" aria-hidden="true"></span><animated-bunny class="room-bunny" kind="home"></animated-bunny></div></div>`;}
export function celebrationScene({staticPreview=false}={}){
 const decorations=Array.from({length:12},(_,i)=>{const column=i%4,row=Math.floor(i/4),heart=(row+column)%2===0;return `<span class="celebration-decoration" aria-hidden="true" style="left:${[7,20,76,89][column]}%;top:${[29,48,67][row]}%;color:${['#d895b6','#c5a35e','#ac8fc8','#a3be8d'][(row+column)%4]};animation-delay:${i*.07}s">${pixelIcon(heart?'heart':'spark',heart?15:13)}</span>`;}).join('');
 return `<div class="celebration-stage ${staticPreview?'static':''}"><p class="workout-recorded">${pixelIcon('check',11)} Workout recorded</p><div class="celebration-shadow" aria-hidden="true"></div><animated-bunny class="celebrating-bunny" kind="hearts"></animated-bunny>${decorations}<div class="scene-ground" aria-hidden="true"></div></div>`;
}
