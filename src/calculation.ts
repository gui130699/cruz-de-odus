export type CivilDate = { day: number; month: number; year: number };
export type Position = 'testa' | 'nuca' | 'direita' | 'esquerda' | 'centro';
export const order: Position[] = ['testa', 'nuca', 'direita', 'esquerda', 'centro'];
export const positions: Record<Position, { name: string; role: string }> = {
  testa: { name: 'Testa', role: 'No alto da cruz. A referência relaciona este ponto à vida prática e aos projetos. Soma o segundo algarismo de cada par.' },
  nuca: { name: 'Nuca', role: 'Na base da cruz. Soma o primeiro algarismo de cada par. A referência agrupa nuca e frontes como pontos de equilíbrio, sem distinguir funções individuais.' },
  direita: { name: 'Fronte direita', role: 'À direita de quem olha a tela. Soma os resultados reduzidos da testa e da nuca. É um dos pontos complementares; não atribuímos um significado religioso próprio a este lado.' },
  esquerda: { name: 'Fronte esquerda', role: 'À esquerda de quem olha a tela. Soma testa, nuca e fronte direita, já reduzidas. É um dos pontos complementares; não atribuímos um significado religioso próprio a este lado.' },
  centro: { name: 'Centro', role: 'No encontro dos braços da cruz. Soma os oito algarismos originais. Chamado Abi Odu na referência, inicia a leitura simbólica e espiritual.' },
};
export function todayLocal(now = new Date()): CivilDate {
  return { day: now.getDate(), month: now.getMonth() + 1, year: now.getFullYear() };
}
export function formatDate(date: CivilDate): string {
  return [date.day.toString().padStart(2, '0'), date.month.toString().padStart(2, '0'), date.year.toString().padStart(4, '0')].join('/');
}
export function isoDate(date: CivilDate): string {
  return [date.year.toString().padStart(4, '0'), date.month.toString().padStart(2, '0'), date.day.toString().padStart(2, '0')].join('-');
}
export function validateDate(input: string, today = todayLocal()): { date: CivilDate; error?: never } | { error: string; date?: never } {
  if (!input.trim()) return { error: 'Informe sua data de nascimento.' };
  if (!/^\d{2}\/\d{2}\/\d{4}$/.test(input.trim())) return { error: 'Use o formato DD/MM/AAAA, com os zeros à esquerda.' };
  const [day, month, year] = input.trim().split('/').map(Number);
  const leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  const days = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  if (year < 1 || month < 1 || month > 12 || day < 1 || day > days[month - 1]) return { error: 'Essa data não existe. Confira o dia, o mês e o ano.' };
  const date = { day, month, year };
  if (isoDate(date) > isoDate(today)) return { error: 'A data de nascimento não pode estar no futuro.' };
  return { date };
}
export type Step = { operands: number[]; total: number };
export type Point = { value: number | null; steps: Step[]; reason?: string };
export type Cross = { date: CivilDate; pairs: string[]; points: Record<Position, Point> };
export function reduzirOdu(n: number): number | null {
  if (!Number.isSafeInteger(n) || n < 0) throw new Error('A soma deve ser um inteiro não negativo.');
  if (n === 0) return null;
  while (n > 16) n = [...String(n)].reduce((sum, digit) => sum + Number(digit), 0);
  return n;
}
function point(operands: number[]): Point {
  let total = operands.reduce((sum, n) => sum + n, 0);
  const steps: Step[] = [{ operands, total }];
  if (total === 0) return { value: null, steps, reason: 'A soma é zero. Esta convenção não define um odu para esta posição.' };
  while (total > 16) {
    const digits = [...String(total)].map(Number);
    total = digits.reduce((sum, n) => sum + n, 0);
    steps.push({ operands: digits, total });
  }
  return { value: total, steps };
}
export function calculateCross(date: CivilDate): Cross {
  if (validateDate(formatDate(date), { day: 31, month: 12, year: 9999 }).error) throw new Error('Data civil inválida.');
  const digits = formatDate(date).replaceAll('/', '');
  const pairs = digits.match(/.{2}/g)!;
  const testa = point(pairs.map(pair => Number(pair[1])));
  const nuca = point(pairs.map(pair => Number(pair[0])));
  const undefinedPoint = (): Point => ({ value: null, steps: [], reason: 'Não definida: depende de uma posição cuja soma é zero.' });
  const direita = testa.value !== null && nuca.value !== null ? point([testa.value, nuca.value]) : undefinedPoint();
  const esquerda = testa.value !== null && nuca.value !== null && direita.value !== null ? point([testa.value, nuca.value, direita.value]) : undefinedPoint();
  const centro = point([...digits].map(Number));
  return { date: { ...date }, pairs, points: { testa, nuca, direita, esquerda, centro } };
}
export function explainPoint(point: Point): string[] {
  return [...point.steps.map(step => step.operands.join(' + ') + ' = ' + step.total), ...(point.reason ? [point.reason] : [point.steps.length === 1 ? 'O resultado está entre 1 e 16 e permanece.' : 'Somamos apenas enquanto o resultado era maior que 16.'])];
}
