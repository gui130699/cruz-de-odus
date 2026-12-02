// Ilustrações autorais de natureza. Nenhuma forma representa um grafismo ritual.
const drawings = [
  '<path d="M38 94Q43 69 62 63T85 25M47 96Q53 77 74 71T95 31"/><circle cx="33" cy="34" r="9" fill="#e4b96d"/>',
  '<path d="M58 92C19 81 23 43 42 31C63 44 67 66 58 92Z" fill="#cf9878"/><path d="M62 92C101 81 97 43 78 31C57 44 53 66 62 92Z" fill="#d3bf83"/><path d="M42 45L60 98L78 45"/>',
  '<path d="M15 92L49 31L68 63L81 43L107 92Z" fill="#8b9a9c"/><path d="M38 51L49 31L60 51M69 63L81 43L91 63"/>',
  '<path d="M15 49Q30 30 46 49T78 49T109 49M15 67Q30 48 46 67T78 67T109 67M15 85Q30 66 46 85T78 85T109 85"/><circle cx="61" cy="26" r="8" fill="#dfba77"/>',
  '<path d="M60 20C47 42 30 59 30 76A30 30 0 0060 106A30 30 0 0090 76C90 59 73 42 60 20Z" fill="#d0a45f"/><path d="M43 74Q40 88 56 92"/>',
  '<path d="M39 101Q59 66 76 23M57 67Q30 64 33 43Q57 41 57 67M66 49Q92 57 99 34Q81 25 66 49M48 84Q76 91 86 70Q65 59 48 84" fill="#839985"/>',
  '<path d="M23 96Q19 70 45 65Q65 66 72 96Z" fill="#a79589"/><path d="M56 96Q53 73 81 71Q102 72 102 96Z" fill="#d0bd98"/><path d="M40 62Q36 38 61 31Q85 36 82 62Z" fill="#9aa4a4"/>',
  '<path d="M17 85H103M21 97H99M31 84A29 29 0 0189 84" fill="#d4ad68"/><path d="M60 23V36M29 37L38 47M91 37L82 47M14 64L28 68M106 64L92 68"/>',
  '<path d="M16 44H78Q102 44 94 28Q88 18 77 25M27 60H98M14 77H76Q101 77 91 95Q83 105 73 94M30 95H51"/>',
  '<path d="M78 23A41 41 0 1078 97A38 38 0 0178 23Z" fill="#e2d4a8"/><circle cx="91" cy="44" r="3" fill="#e3b96f"/><circle cx="96" cy="72" r="2" fill="#e3b96f"/>',
  '<path d="M20 88V66A40 40 0 01100 66V88" stroke="#c78e7a"/><path d="M32 88V66A28 28 0 0188 66V88" stroke="#d4b56e"/><path d="M44 88V66A16 16 0 0176 66V88" stroke="#8eaa9c"/>',
  '<path d="M60 27V98M37 99H83M24 42H96M31 43L17 73H45ZM89 43L75 73H103Z"/><circle cx="60" cy="27" r="7" fill="#d9ad63"/>',
  '<path d="M62 97C13 96 14 25 60 23C104 21 107 83 67 84C34 86 32 42 61 40C89 38 89 68 68 68C56 68 51 57 61 54" stroke="#b5a0c0"/>',
  '<path d="M28 99C16 42 49 17 101 23C102 73 75 105 28 99Z" fill="#809a87"/><path d="M24 105L83 41M43 84L39 60M59 68L81 70"/>',
  '<path d="M60 58C20 60 20 22 48 29L60 52C58 15 95 15 91 42L67 60C106 56 110 91 82 91L63 68C70 110 33 114 30 85L53 63Z" fill="#ba847c"/><circle cx="60" cy="61" r="10" fill="#dfbb79"/>',
  '<path d="M60 18L70 46L100 48L77 68L84 98L60 81L36 98L43 68L20 48L50 46Z" fill="#d2b478"/><circle cx="60" cy="60" r="12" fill="#ece0bd"/>',
];
const colors = ['#363349','#34494b','#3e454a','#2e4659','#484333','#33493e','#42454b','#414b51','#493d49','#384254','#3b4454','#494239','#423d50','#304640','#503e47','#424b48'];
export function artSvg(number: number): string {
  return '<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 120 120"><circle cx="60" cy="60" r="58" fill="' + colors[number - 1] + '"/><circle cx="60" cy="60" r="54" fill="none" stroke="#b89a63" stroke-opacity=".65"/><g fill="none" stroke="#ead5a5" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">' + drawings[number - 1] + '</g></svg>';
}
export const artUrls = Array.from({ length: 16 }, (_, i) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(artSvg(i + 1)));
export function artUrl(number: number): string { return artUrls[number - 1]; }
