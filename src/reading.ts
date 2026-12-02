import { getOdu, type Odu } from './catalog';
import { order, positions, type Cross, type Position } from './calculation';
export type Theme = { odu: Odu; positions: Position[]; source: string };
export function groupThemes(cross: Cross): Theme[] {
  const map = new Map<number, Position[]>();
  for (const position of ['centro', ...order.filter(p => p !== 'centro')] as Position[]) {
    const value = cross.points[position].value;
    if (value !== null) map.set(value, [...(map.get(value) ?? []), position]);
  }
  return [...map].map(([number, slots]) => ({ odu: getOdu(number), positions: slots, source: getOdu(number).name + ' · ' + slots.map(p => positions[p].name).join(', ') }));
}
export function makeReading(cross: Cross) {
  const groups = groupThemes(cross);
  const central = groups.find(g => g.positions.includes('centro'))!;
  const work = groups.find(g => g.positions.includes('testa'));
  const companions = groups.filter(g => g !== central && g !== work);
  const relationship = companions.length ? companions : [central];
  return {
    groups,
    sections: [
      { title: 'Personalidade e jeito de agir', text: 'A leitura começa pelo centro: ' + central.odu.symbol + '. Como possibilidade de autoconhecimento, observe em quais situações o tema de ' + central.odu.traits + ' encontra espaço no seu jeito de agir. Você pode reconhecer esse convite, questioná-lo ou deixá-lo passar.', source: central.source },
      { title: 'Caminhos no trabalho e nos projetos', text: work ? work.odu.project : 'A testa não foi definida por esta convenção. Por isso, não atribuímos a ela orientações de trabalho. Você ainda pode explorar os pontos independentes.', source: work?.source ?? 'Testa · posição não definida' },
      { title: 'Relações e convivência', text: relationship.map(g => g.odu.relationship).join(' '), source: relationship.map(g => g.source).join(' / ') },
      { title: 'Caminho espiritual', text: central.odu.spiritual + ' A prática e a orientação de uma comunidade de confiança têm lugar próprio; este cálculo não determina seu orixá de cabeça.', source: central.source },
    ],
    question: central.odu.question,
    questionSource: central.source,
  };
}
