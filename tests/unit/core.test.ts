import { describe, expect, it } from 'vitest';
import { calculateCross, explainPoint, formatDate, isoDate, order, reduzirOdu, todayLocal, validateDate } from '../../src/calculation';
import { catalog, getOdu, reference } from '../../src/catalog';
import { groupThemes, makeReading } from '../../src/reading';
import { artSvg } from '../../src/art';

describe('redução sem módulo ou redução prematura', () => {
  it.each(Array.from({length:16},(_,i)=>i+1))('preserva %i', n => expect(reduzirOdu(n)).toBe(n));
  it.each([[17,8],[29,11],[99,9],[199,10],[100000,1]])('%i resulta em %i',(n,result)=>expect(reduzirOdu(n)).toBe(result));
  it('zero não é um odu',()=>expect(reduzirOdu(0)).toBeNull());
  it.each([-1,1.5,NaN,Infinity])('recusa entrada não inteira não negativa %s', n=>expect(()=>reduzirOdu(n)).toThrow());
});
describe('datas civis',()=>{
  const today={day:2,month:12,year:2026};
  it.each(['29/02/2000','29/02/2024','01/01/0001','02/12/2026','01/01/2001'])('aceita %s',input=>expect(validateDate(input,today).date).toBeDefined());
  it.each(['29/02/1900','29/02/2023','31/04/2020','00/01/2001','01/00/2001','01/13/2001','01/01/0000'])('recusa calendário impossível %s',input=>expect(validateDate(input,today).error).toContain('não existe'));
  it.each(['3/5/1999','1999-05-13','13/05/99','13a05a1999','abc'])('recusa formato %s',input=>expect(validateDate(input,today).error).toContain('formato'));
  it('recusa campo vazio',()=>expect(validateDate(' ',today).error).toContain('Informe'));
  it('recusa futuro',()=>expect(validateDate('03/12/2026',today).error).toContain('futuro'));
  it('usa getters civis locais',()=>expect(todayLocal(new Date(2026,11,2,0,5))).toEqual(today));
  it('preserva o ano e zeros à esquerda',()=>{const d={day:1,month:2,year:9};expect(formatDate(d)).toBe('01/02/0009');expect(isoDate(d)).toBe('0009-02-01');});
});
describe('cruz auditável',()=>{
  it.each([
    ['13/05/1999',[8,11,10,11,10],'Ofun'],
    ['11/01/1997',[9,11,2,4,11],'Owarin'],
    ['13/12/1978',[4,10,14,10,5],'Oxé'],
  ])('confere %s',(date,expected,central)=>{
    const result=calculateCross(validateDate(date).date!);
    expect(order.map(p=>result.points[p].value)).toEqual(expected);
    expect(getOdu(result.points.centro.value!).name).toBe(central);
  });
  it('explica cada parcela e redução do primeiro exemplo',()=>{
    const {points,pairs}=calculateCross({day:13,month:5,year:1999});
    expect(pairs).toEqual(['13','05','19','99']);
    expect(points.testa.steps).toEqual([{operands:[3,5,9,9],total:26},{operands:[2,6],total:8}]);
    expect(points.nuca.steps).toEqual([{operands:[1,0,1,9],total:11}]);
    expect(points.direita.steps).toEqual([{operands:[8,11],total:19},{operands:[1,9],total:10}]);
    expect(points.esquerda.steps).toEqual([{operands:[8,11,10],total:29},{operands:[2,9],total:11}]);
    expect(points.centro.steps).toEqual([{operands:[1,3,0,5,1,9,9,9],total:37},{operands:[3,7],total:10}]);
    expect(explainPoint(points.testa)).toEqual(['3 + 5 + 9 + 9 = 26','2 + 6 = 8','Somamos apenas enquanto o resultado era maior que 16.']);
  });
  it('preserva zero e os pontos independentes',()=>{
    const result=calculateCross({day:10,month:10,year:2000});
    expect(order.map(p=>result.points[p].value)).toEqual([null,4,null,null,4]);
    expect(result.points.testa.steps).toEqual([{operands:[0,0,0,0],total:0}]);
    expect(explainPoint(result.points.testa).join(' ')).toContain('não define');
    expect(result.points.direita.steps).toEqual([]);
    expect(result.points.direita.reason).toContain('depende');
  });
  it('também trata nuca zero sem bloquear centro e testa',()=>{
    expect(order.map(p=>calculateCross({day:1,month:1,year:101}).points[p].value)).toEqual([4,null,null,null,4]);
  });
  it('não confunde o centro com a soma das colunas já reduzidas',()=>{
    const cross=calculateCross({day:11,month:1,year:1997});
    expect(cross.points.centro.value).toBe(11);
    expect(cross.points.direita.value).toBe(2);
  });
  it('não altera a data do chamador',()=>{
    const date={day:13,month:5,year:1999};const cross=calculateCross(date);cross.date.day=1;expect(date.day).toBe(13);
  });
});
describe('catálogo e regras editoriais',()=>{
  it('tem os 16 números, nomes e associações conferidos',()=>{
    expect(catalog.map(o=>o.number)).toEqual(Array.from({length:16},(_,i)=>i+1));
    expect(catalog.map(o=>o.name)).toEqual(['Okanran','Ejiokô','Etaogundá','Irossun','Oxé','Obará','Odi','Ejionilê','Ossá','Ofun','Owarin','Ejilaxeborá','Ejiologbon','Iká','Obeogundá','Alafiá']);
    expect(catalog.map(o=>o.orixa)).toEqual(['Exu','Ibeji','Ogum','Iemanjá','Oxum','Oxóssi','Omulu e Obaluaiê','Oxaguiã','Iansã','Oxalufã','Oxumaré','Xangô','Nanã','Ossaim','Obá','Orunmilá']);
  });
  it.each(catalog)('odu $number tem conteúdo e arte distintos',odu=>{
    for(const value of Object.values(odu)) expect(String(value).trim().length).toBeGreaterThan(0);
    expect(odu.reference).toBe(reference);expect(odu.question).toMatch(/\?$/);
    expect(artSvg(odu.number)).toContain('<svg');expect(artSvg(odu.number)).not.toMatch(/(?:href|src)=/);
  });
  it('tem 16 identidades visuais',()=>expect(new Set(catalog.map(o=>artSvg(o.number))).size).toBe(16));
  it('agrupa repetições e documenta as posições',()=>{
    const groups=groupThemes(calculateCross({day:13,month:5,year:1999}));
    expect(groups).toHaveLength(3);
    expect(groups.find(g=>g.odu.number===10)?.positions).toEqual(['centro','direita']);
    expect(groups.find(g=>g.odu.number===11)?.positions).toEqual(['nuca','esquerda']);
  });
  it('a leitura depende da cruz e não cria odus indefinidos',()=>{
    const a=makeReading(calculateCross({day:13,month:5,year:1999}));
    const b=makeReading(calculateCross({day:11,month:1,year:1997}));
    expect(a.question).not.toBe(b.question);
    expect(a.sections[0].source).toContain('Ofun');
    expect(b.sections[0].source).toContain('Owarin');
    expect(makeReading(calculateCross({day:10,month:10,year:2000})).sections[1].source).toContain('não definida');
  });
});
