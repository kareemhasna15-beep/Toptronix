/* Reads the maker and standard codes out of the specification texts, so visitors can pick
   "Mercedes-Benz → 229.51". It only repeats codes that are written in the product data.
   Every hit keeps the original text, and the site shows that text beside the product. */
const all = (s, re, f) => [...s.matchAll(re)].map(m => f(m));
const pad = s => s.replace(/\s+/g, ' ').trim();
export const FAMILIES = [
  // id, name, group, does the text belong to it, which codes does it hold
  ['mercedes-benz', 'Mercedes-Benz', 'Cars', s => /\bMB\b|Mercedes|DTFR|\bbvt\b/i.test(s) || /^(Daimler)/.test(s), s => [...all(s, /\b(22[6-9][.,]\d{1,2}|23[56][.,]\d{1,2}|325[.,]\d|345[.,]\d)\b/g, m => m[1].replace(',', '.')), ...all(s, /228\.D1/g, () => '228.D1'), ...all(s, /DBL ?(\d{4})/g, m => 'DBL ' + m[1])]],
  ['bmw', 'BMW / Mini', 'Cars', s => /\bBMW|\bMini\b/i.test(s), s => [...all(s, /(?:Longlife|LL)-(01|04|98)\b/g, m => 'Longlife-' + m[1]), ...all(s, /BMW (M Series|GS 94000)/g, m => m[1])]],
  ['volkswagen-audi', 'Volkswagen / Audi', 'Cars', s => /\bVW\b|\bAudi\b|^G 05\d/.test(s), s => [...all(s, /\b(50[0-9]) (00|01)\b/g, m => 'VW ' + m[1] + ' ' + m[2]), ...all(s, /TL 774[- ]([A-Z])\b/g, m => 'TL 774-' + m[1]), ...all(s, /TL 766-Z/g, () => 'TL 766-Z'), ...all(s, /\b(G 0(?:52|55|60|65) \d{3})\b/g, m => m[1])]],
  ['porsche', 'Porsche', 'Cars', s => /porsche/i.test(s), s => all(s, /\b(A) ?(40)\b|\b(C)(20|30)\b/g, m => (m[1] || m[3]) + (m[2] || m[4]))],
  ['ford', 'Ford', 'Cars', s => /\bFord\b|Mercon/i.test(s), s => [...all(s, /M2C ?-?(\d{3,4})-? ?([A-Z]{1,2}\d?)?(?:\/-([A-Z]\d))?/g, m => [m[2], m[3]].filter(Boolean).map(x => `M2C${m[1]}-${x}`)).flat(), ...all(s, /\bMercon ?(V|LV|SP)\b/gi, m => 'Mercon ' + m[1].toUpperCase()), ...all(s, /M97B44-D/g, () => 'M97B44-D')]],
  ['gm-opel', 'GM / Opel', 'Cars', s => /\bGM\b|Opel|dexos|dexron|saturn/i.test(s), s => [...all(s, /dexos ?®? ?1 ?(?:Gen ?3)/gi, () => 'dexos1 Gen 3'), ...all(s, /dexos ?®? ?2/gi, () => 'dexos2'), ...all(s, /LL-([AB])-025/g, m => `GM-LL-${m[1]}-025`), ...all(s, /DEXRON ?®? ?-?VI\b/gi, () => 'DEXRON VI'), ...all(s, /DEXRON (?:III ?® ?H|® III H|III H)/gi, () => 'DEXRON III H'), ...all(s, /6094-?M/g, () => 'GM 6094M')]],
  ['renault', 'Renault', 'Cars', s => /renault/i.test(s), s => [...all(s, /\bRN ?(07[012]0)(?:(?: ?\/ ?)(?:RN)?(07[012]0))?/g, m => [m[1], m[2]].filter(Boolean).map(x => 'RN' + x)).flat(), ...all(s, /\bRLD-?([123])\b/g, m => 'RLD-' + m[1]), ...all(s, /\b(RXD|RGD)\b/g, m => m[1])]],
  ['psa', 'Peugeot / Citroën (PSA)', 'Cars', s => /\bPSA\b|peugeot|citro/i.test(s), s => [...all(s, /B ?71 (\d{4})/g, m => 'B71 ' + m[1]), ...all(s, /S71 ?(\d{4})/g, m => 'S71 ' + m[1])]],
  ['fiat-chrysler', 'Fiat / Chrysler', 'Cars', s => /fiat|chrysler|mopar|jeep|dodge/i.test(s) && !/Daimler/.test(s), s => [...all(s, /9\.555(?:35|50)-([A-Z]{1,3}\d)/g, m => m[0]), ...all(s, /\bMS[- ](\d{4,5}B?)\b/g, m => 'MS-' + m[1])]],
  ...[['honda', 'Honda', /honda|acura/i], ['toyota-lexus', 'Toyota / Lexus', /toyota|lexus/i], ['hyundai-kia', 'Hyundai / Kia', /hyundai|\bkia\b/i], ['nissan', 'Nissan', /nissan|infiniti/i], ['mazda', 'Mazda', /mazda/i], ['mitsubishi', 'Mitsubishi', /mitsubishi/i], ['subaru', 'Subaru', /subaru/i], ['suzuki', 'Suzuki', /suzuki/i], ['land-rover-jaguar', 'Jaguar / Land Rover', /jaguar|land rover/i], ['volvo', 'Volvo cars and trucks', /volvo/i]].map(([a, b, re]) => [a, b, 'Cars', s => re.test(s), a === 'volvo' ? s => [...all(s, /VDS[- ]?(\d(?:\.5)?)?/g, m => 'VDS' + (m[1] ? '-' + m[1] : '')), ...all(s, /\b(973\d\d)\b/g, m => m[1])] : () => []]),
  ['man', 'MAN', 'Trucks and machines', s => /\bMAN\b/.test(s), s => all(s, /\bM? ?(27[01]|324|339|341|342|3275|3277|3289|3377|3477|3575|3677|3775|3271-1)\b/g, m => 'MAN ' + m[1])],
  ['scania', 'Scania', 'Trucks and machines', s => /scania/i.test(s), s => [...all(s, /LDF-?([24])/g, m => 'LDF-' + m[1]), ...all(s, /(?:STO )?1:0/gi, () => 'STO 1:0')]],
  ['daf', 'DAF', 'Trucks and machines', s => /\bDAF\b/.test(s), s => all(s, /HP-?2/g, () => 'HP-2')],
  ['iveco', 'Iveco', 'Trucks and machines', s => /iveco/i.test(s), () => []],
  ['cummins', 'Cummins', 'Trucks and machines', s => /cummins/i.test(s), s => all(s, /\b(14603|200\d\d)\b/g, m => 'CES ' + m[1])],
  ['caterpillar', 'Caterpillar', 'Trucks and machines', s => /caterpillar|\bcat\b ECF/i.test(s), s => [...all(s, /ECF[- ]?(1-?a|1|2|3)\b/gi, m => 'ECF-' + m[1].replace('-', '')), ...all(s, /TO-(2|4M|4)\b/g, m => 'TO-' + m[1])]],
  ['mtu', 'MTU', 'Trucks and machines', s => /\bMTU\b/.test(s), s => all(s, /(?:Typ|Type|Oil Type) (\d(?:\.1)?)/g, m => 'Type ' + m[1])],
  ['deutz', 'Deutz', 'Trucks and machines', s => /deutz/i.test(s), s => all(s, /DQC[- ](III|II|IV|CA|CC)-(\d\d)/g, m => `DQC ${m[1]}-${m[2]}`)],
  ['mack', 'Mack', 'Trucks and machines', s => /\bmack\b/i.test(s), s => all(s, /\b(EO-?[MNS]|GO-G)\b/g, m => m[1].replace('EOS', 'EO-S'))],
  ['zf', 'ZF', 'Trucks and machines', s => /\bZF\b/.test(s), s => [...(s.match(/TE-ML([^(*]*)/) ? all(s.match(/TE-ML([^(*]*)/)[1], /(\d\d)([A-Z]?)((?:\/[A-Z]\b)*)/g, m => [m[2], ...m[3].split('/').filter(Boolean)].map(x => 'TE-ML ' + m[1] + x)).flat() : []), ...all(s, /Life ?guard ?(?:Fluid)? ?(\d)/gi, m => 'Lifeguard Fluid ' + m[1])]],
  ['allison', 'Allison', 'Trucks and machines', s => /allison/i.test(s), s => [...all(s, /C-?([234])\b/g, m => 'C-' + m[1]), ...all(s, /TES-? ?(\d{3})/g, m => 'TES-' + m[1])]],
  ['john-deere', 'John Deere', 'Trucks and machines', s => /john deere/i.test(s), s => all(s, /J ?(?:DM )?(27)/g, () => 'J27')],
  ['massey-ferguson', 'Massey Ferguson', 'Trucks and machines', s => /massey/i.test(s), () => []],
  ['ducati', 'Ducati', 'Motorcycles and boats', s => /ducati/i.test(s), () => []],
  ['yamaha', 'Yamaha', 'Motorcycles and boats', s => /yamaha/i.test(s), () => []],
  ['kawasaki', 'Kawasaki', 'Motorcycles and boats', s => /kawasaki/i.test(s), () => []],
  ['nmma', 'NMMA', 'Motorcycles and boats', s => /NMMA/.test(s), s => all(s, /FC-W/g, () => 'FC-W')],
  ['api', 'API', 'Standards', s => /^API/.test(s), s => all(s.replace(/^API-/, 'API '), /\b(GL-[45]|MT-1|C[DFGHIJK](?:-4)?|S[FJLMNP](?: PLUS)?|T[BC])\b/gi, m => 'API ' + m[1].toUpperCase())],
  ['acea', 'ACEA', 'Standards', s => /^ACEA/.test(s), s => all(s, /\b([ABCE]\d{1,2})\b/g, m => 'ACEA ' + m[1])],
  ['ilsac', 'ILSAC', 'Standards', s => /ILSAC/.test(s), s => all(s, /GF-6[AB]/g, m => m[0])],
  ['jaso', 'JASO', 'Standards', s => /JASO/i.test(s), s => all(s, /\b(MA2|F[BD]|DH-[12]|GLV-1|M315|M358|1-?A-LV|1A-02)\b/g, m => 'JASO ' + m[1])],
  ['din', 'DIN', 'Standards', s => /\bDIN\b/.test(s), s => all(s, /51 ?(506|524)(?:-| |, )*(?:Part |T)?([23])?/g, m => 'DIN 51' + m[1] + (m[2] ? '-' + m[2] : ''))],
  ['iso', 'ISO', 'Standards', s => /^ISO/.test(s), s => all(s, /ISO ?-?(4925(?: Class 6)?|7308|11158 H[MV]|6743-4 H[MV]|L-EG[BD])/g, m => 'ISO ' + m[1])],
  ['fmvss-sae', 'FMVSS / SAE brake and coolant', 'Standards', s => /FMVSS|SAE (J|MS)/.test(s), s => [...all(s, /DOT ([34])/g, m => 'DOT ' + m[1]), ...all(s, /SAE J ?(\d{4})/g, m => 'SAE J ' + m[1]), ...all(s, /MS1004/g, () => 'SAE MS1004')]],
  ['astm-bs-afnor', 'ASTM / BS / AFNOR', 'Standards', s => /ASTM|\bBS ?6580|AFNOR/.test(s), s => [...all(s, /ASTM D ?(\d{4})/g, m => 'ASTM D' + m[1]), ...all(s, /BS ?6580/g, () => 'BS 6580'), ...all(s, /NF [ER] ?(15-601|48-603 H[MV]|48-690\/1)/g, m => 'AFNOR NF ' + m[1])]],
  ['mil', 'MIL', 'Standards', s => /MIL[- ](L|PRF)/.test(s), s => all(s, /MIL[- ](L|PRF)-(\d{4,5}) ?([BDE])/g, m => `MIL-${m[1]}-${m[2]} ${m[3]}`)],
].map(([id, name, group, test, codes]) => ({ id, name, group, test, codes: s => [...new Set(codes(pad(s)))] }));

/** [{maker:'mercedes-benz', codes:['229.5'], text:'MB 229.5'}] for one product */
export function hits(p) {
  const out = [];
  for (const text of [...p.specifications, ...p.recommended_use]) for (const f of FAMILIES) if (f.test(text)) out.push({ maker: f.id, codes: f.codes(text), text });
  return out;
}
