import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outputPath = path.join(rootDir, 'data', 'tooi-organisaties.json');

const CATEGORIES = [
  'Adviescolleges',
  'Agentschappen',
  'Aruba_Curacao_en_Sint_Maarten',
  'Caribische_openbare_lichamen',
  'Externe_commissies',
  'Gemeenschappelijke_regelingen',
  'Gemeenten',
  'Grensoverschrijdende_gemeenschappelijke_regelingen',
  'Grensoverschrijdende_regionale_samenwerkingsorganen',
  'Hoge_Colleges_van_Staat',
  'Inspecties',
  'Interdepartementale_commissies',
  'Kabinet_van_de_Koning',
  'Koepelorganisaties',
  'Ministeries',
  'Openbare_lichamen_voor_beroep_en_bedrijf',
  'Overheidsstichtingen_of_-verenigingen',
  'Politie',
  'Provinciale_Rekenkamers',
  'Provincies',
  'Rechtspraak',
  'Regionale_samenwerkingsorganen',
  'Waterschappen',
  'Zelfstandige_bestuursorganen'
];

function parseCsv(text, delimiter = ';') {
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') { field += '"'; i++; }
        else inQuotes = false;
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === delimiter) {
      row.push(field);
      field = '';
    } else if (ch === '\n') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else if (ch !== '\r') {
      field += ch;
    }
  }
  if (field.length || row.length) {
    row.push(field);
    rows.push(row);
  }
  return rows;
}

function findColumn(headers, wanted) {
  const target = wanted.trim().toLowerCase();
  return headers.findIndex(h => h.trim().toLowerCase() === target);
}

async function fetchCategory(category) {
  const url = `https://organisaties.overheid.nl/export/${encodeURIComponent(category)}.csv`;
  const res = await fetch(url, { headers: { 'User-Agent': 'ODRL-Editor/1.0' } });
  if (!res.ok) throw new Error(`${category}: HTTP ${res.status}`);
  return parseCsv((await res.text()).replace(/^\uFEFF/, ''));
}

const byUri = new Map();
const counts = [];

for (const category of CATEGORIES) {
  const rows = await fetchCategory(category);
  if (!rows.length) continue;
  const headers = rows[0];
  const uriIdx = findColumn(headers, 'TOOi URI');
  const nameIdx = findColumn(headers, 'Officiële naam');
  const kvkIdx = findColumn(headers, 'KVK-nummer');
  const typeIdx = findColumn(headers, 'Type');
  if (uriIdx < 0 || nameIdx < 0) {
    throw new Error(`${category}: vereiste kolommen niet gevonden`);
  }
  let added = 0;
  for (let i = 1; i < rows.length; i++) {
    const row = rows[i];
    const uri = (row[uriIdx] || '').trim();
    const naam = (row[nameIdx] || '').trim();
    if (!uri || !naam) continue;
    const kvkNummer = kvkIdx >= 0 ? (row[kvkIdx] || '').trim() : '';
    const type = typeIdx >= 0 ? (row[typeIdx] || '').trim() : '';
    const existing = byUri.get(uri);
    if (existing) {
      if (!existing.kvkNummer && kvkNummer) existing.kvkNummer = kvkNummer;
      if (!existing.type && type) existing.type = type;
      if (!existing.naam && naam) existing.naam = naam;
      continue;
    }
    byUri.set(uri, { uri, naam, kvkNummer, type });
    added++;
  }
  counts.push({ category, rows: rows.length - 1, added });
}

const organisaties = [...byUri.values()].sort((a, b) =>
  (a.type || '').localeCompare(b.type || '', 'nl') || a.naam.localeCompare(b.naam, 'nl')
);

const dump = {
  generatedAt: new Date().toISOString(),
  source: 'https://organisaties.overheid.nl/',
  fields: ['uri', 'naam', 'kvkNummer', 'type'],
  organisaties
};

fs.mkdirSync(path.dirname(outputPath), { recursive: true });
fs.writeFileSync(outputPath, JSON.stringify(dump, null, 2) + '\n', 'utf8');
console.log(`Organisaties: ${organisaties.length}`);
for (const c of counts) console.log(`${c.category}: ${c.added}/${c.rows}`);
console.log(`Geschreven: ${outputPath}`);
