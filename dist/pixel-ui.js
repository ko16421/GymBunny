// Original 8×8 UI glyphs, kept local alongside the bunny artwork.
const patterns={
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
export function pixelIcon(name,size=19){const rows=patterns[name];if(!rows)return null;let rects='';rows.forEach((row,y)=>[...row].forEach((c,x)=>{if(c==='1')rects+=`<rect x="${x}" y="${y}" width="1" height="1"/>`;}));return `<svg class="pixel-icon" width="${size}" height="${size}" viewBox="0 0 8 8" fill="currentColor" shape-rendering="crispEdges" aria-hidden="true">${rects}</svg>`;}
export function heartMeter(done,total,label='Energy'){return `<span class="heart-meter" role="img" aria-label="${label}: ${done} of ${total}">${Array.from({length:total},(_,i)=>`<span class="${i<done?'filled':'empty'}">${pixelIcon('heart',17)}</span>`).join('')}</span>`;}
export function buddyScene(energy){const captions=['Rest counts, too.','Easy does it.','A little counts!','You’ve got this!','One rep at a time!'];return `<div class="pixel-scene" id="pixel-scene"><div class="scene-title">YOUR GYM BUDDY <span aria-hidden="true"></span></div><span class="pixel-cloud one" aria-hidden="true"></span><span class="pixel-cloud two" aria-hidden="true"></span><span class="scene-star" aria-hidden="true">${pixelIcon('spark',17)}</span><span class="scene-heart" aria-hidden="true">${pixelIcon('heart',14)}</span><div class="buddy-bubble">${captions[energy-1]}</div><img class="bunny-sprite" src="bunny-pixel-${energy}.svg?v=compact" width="112" height="140" alt="Your pixel bunny gym buddy"><div class="scene-ground" aria-hidden="true"></div><div class="buddy-power">BUNNY POWER ${heartMeter(energy,5)}</div></div>`;}
export function celebrationScene({staticPreview=false}={}){const particles=Array.from({length:12},(_,i)=>{const heart=i%3===0;return `<span class="confetti ${heart?'heart':''}" style="--x:${10+i*7}%;--y:${38+(i%4)*10}%;--c:${['#d895b6','#ac8fc8','#a9c28f','#dab76d'][i%4]};--delay:${(i%3)*.12}s">${heart?pixelIcon('heart',18):''}</span>`;}).join('');return `<div class="celebration-stage ${staticPreview?'static':''}" role="img" aria-label="A happy pixel bunny jumps for joy with hearts and stars"><span class="celebration-label">ROUTINE COMPLETE!</span><div class="celebration-shadow" aria-hidden="true"></div><img class="celebrating-bunny" src="bunny-celebrate.svg?v=compact" alt="" width="112" height="140"><span class="victory-star left" aria-hidden="true">${pixelIcon('spark',21)}</span><span class="victory-star right" aria-hidden="true">${pixelIcon('spark',21)}</span>${particles}<div class="scene-ground" aria-hidden="true"></div></div>`;}
