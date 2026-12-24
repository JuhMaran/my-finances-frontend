import { Reconciliation } from '../models/reconciliation.model';

export function parseReconciliationCsv(csvText: string): Omit<Reconciliation, 'id'>[] {
  const cleanText = csvText.replace(/^\uFEFF/, '');
  const lines = cleanText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);

  const items: Omit<Reconciliation, 'id'>[] = [];

  for (const line of lines) {
    const delimiter = detectDelimiter(line);
    const columns = splitCsvLine(line, delimiter);

    if (columns.length < 3) {
      continue;
    }

    const rawDate = columns[0].trim();
    const rawDescription = columns[1].trim();
    const parsedAmount = findAmount(columns.slice(2));
    const formattedDate = formatCsvDate(rawDate);

    if (!rawDescription || parsedAmount === null || parsedAmount === 0 || !formattedDate) {
      continue;
    }

    items.push({
      date: formattedDate,
      description: rawDescription,
      amount: Math.abs(parsedAmount),
      categoryHint: parsedAmount < 0 ? 'CSV · Sugestão: Saída' : 'CSV · Sugestão: Entrada',
    });
  }

  return items;
}

function detectDelimiter(line: string): ';' | ',' {
  let semicolons = 0;
  let commas = 0;
  let inQuotes = false;

  for (const char of line) {
    if (char === '"') {
      inQuotes = !inQuotes;
    } else if (!inQuotes) {
      if (char === ';') semicolons++;
      if (char === ',') commas++;
    }
  }

  return semicolons >= commas && semicolons > 0 ? ';' : ',';
}

function splitCsvLine(line: string, delimiter: ';' | ','): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];

    if (char === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === delimiter && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += char;
    }
  }

  result.push(current.trim());
  return result;
}

function findAmount(columns: string[]): number | null {
  for (let i = columns.length - 1; i >= 0; i--) {
    const parsed = parseCurrencyAmount(columns[i]);
    if (parsed !== null) {
      return parsed;
    }
  }

  return null;
}

function parseCurrencyAmount(raw: string): number | null {
  const cleaned = raw.replace(/[R$\s]/g, '').trim();
  if (!cleaned || !/\d/.test(cleaned)) {
    return null;
  }

  const normalized = cleaned.includes(',') ? cleaned.replace(/\./g, '').replace(',', '.') : cleaned;

  if (!/^[+-]?\d+(\.\d+)?$/.test(normalized)) {
    return null;
  }

  const value = Number(normalized);
  return Number.isFinite(value) ? value : null;
}

function formatCsvDate(raw: string): string | null {
  const isoMatch = raw.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (isoMatch) {
    return `${isoMatch[3]}/${isoMatch[2]}`;
  }

  const brMatch = raw.match(/^(\d{1,2})\/(\d{1,2})(?:\/\d{2,4})?$/);
  if (brMatch) {
    const day = brMatch[1].padStart(2, '0');
    const month = brMatch[2].padStart(2, '0');
    return `${day}/${month}`;
  }

  return null;
}
