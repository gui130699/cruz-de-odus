import { artUrl } from './art';
import { getOdu } from './catalog';
import { formatDate, positions, type Cross, type Position } from './calculation';
const loadImage = (src: string): Promise<HTMLImageElement> => new Promise((resolve, reject) => {
  const image = new Image(); image.onload = () => resolve(image); image.onerror = () => reject(new Error('Não foi possível preparar a ilustração.')); image.src = src;
});
export async function createPng(cross: Cross): Promise<Blob> {
  const canvas = document.createElement('canvas');
  canvas.width = 1800; canvas.height = 2100;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Este navegador não conseguiu preparar a imagem.');
  ctx.fillStyle = '#f5f1e8'; ctx.fillRect(0, 0, 1800, 2100);
  ctx.strokeStyle = '#b79963'; ctx.lineWidth = 2; ctx.strokeRect(55, 55, 1690, 1990);
  ctx.textAlign = 'center'; ctx.fillStyle = '#232946'; ctx.font = '78px Georgia, serif'; ctx.fillText('Cruz de Odus', 900, 185);
  ctx.font = '30px Arial, sans-serif'; ctx.fillText('UMA LEITURA SIMBÓLICA DOS SEUS CAMINHOS', 900, 249);
  ctx.font = '35px Arial, sans-serif'; ctx.fillText(formatDate(cross.date), 900, 329);
  ctx.fillStyle = '#232946'; ctx.beginPath(); ctx.roundRect(115, 395, 1570, 1430, 32); ctx.fill();
  ctx.save(); ctx.clip(); ctx.strokeStyle = '#766a50'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(900, 660); ctx.lineTo(900, 1600); ctx.moveTo(405, 1100); ctx.lineTo(1395, 1100); ctx.stroke();
  const points: [Position, number, number][] = [['testa',900,640],['esquerda',405,1090],['centro',900,1090],['direita',1395,1090],['nuca',900,1600]];
  for (const [position,x,y] of points) {
    const value = cross.points[position].value; const radius = position === 'centro' ? 160 : 128;
    ctx.fillStyle = '#232946'; ctx.beginPath(); ctx.arc(x,y,radius + 10,0,Math.PI*2); ctx.fill();
    if (value !== null) ctx.drawImage(await loadImage(artUrl(value)),x-radius,y-radius,radius*2,radius*2);
    else { ctx.strokeStyle = '#c7af7f'; ctx.beginPath(); ctx.arc(x,y,radius,0,Math.PI*2); ctx.stroke(); ctx.fillStyle='#f5f1e8'; ctx.font='70px Georgia'; ctx.fillText('—',x,y+22); }
    ctx.fillStyle = '#232946'; ctx.fillRect(x-230,y-radius-70,460,55); ctx.fillRect(x-230,y+radius+15,460,100); ctx.fillStyle = '#e6ce9e'; ctx.font = '28px Arial, sans-serif'; ctx.fillText(positions[position].name.toLocaleUpperCase('pt-BR'),x,y-radius-32);
    ctx.fillStyle = '#fff7e7'; ctx.font = '37px Georgia, serif'; ctx.fillText(value === null ? 'Não definido' : value + ' · ' + getOdu(value).name,x,y+radius+55);
    if (position === 'centro') { ctx.fillStyle='#d7ba7e'; ctx.font='24px Arial, sans-serif'; ctx.fillText('SEU ODU CENTRAL',x,y+radius+94); }
  }
  ctx.restore(); ctx.fillStyle = '#464b60'; ctx.font = '29px Georgia, serif'; ctx.fillText('Um convite à reflexão. Seu caminho é construído por você.',900,1915);
  ctx.font = '23px Arial, sans-serif'; ctx.fillText('Convenção: cruz de cinco posições pela data · Filha da Umbanda',900,1970);
  ctx.font = '21px Arial, sans-serif'; ctx.fillText('Ilustrações artísticas autorais · Não determina seu orixá de cabeça',900,2015);
  return new Promise((resolve,reject) => canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('Não foi possível gerar o PNG.')), 'image/png'));
}
export function downloadPng(blob: Blob): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href=url; a.download='cruz-de-odus.png'; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}
