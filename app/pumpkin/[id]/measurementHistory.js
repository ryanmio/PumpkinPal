import { differenceInCalendarDays, format, isValid, parseISO } from 'date-fns';

export function daysAfterPollination(measured, pollinated) {
  const start = pollinated && parseISO(pollinated);
  if (!isValid(start) || !isValid(measured)) return null;
  return differenceInCalendarDays(measured, start);
}

// Only generated dates, numbers and fixed headers go to the clipboard.
// Never include names, document IDs, free text or spreadsheet formulas.
function number(value) {
  return value != null && value !== '' && Number.isFinite(Number(value)) ? Number(value) : '';
}

export function sheetRows(rows, unit, pollinated) {
  const weightUnit = unit === 'in' ? 'lb' : 'kg';
  const headers = [
    'Date', 'DAP', `End to end (${unit})`, `Side to side (${unit})`,
    `Circumference (${unit})`, `Estimated weight (${weightUnit})`,
  ];
  const values = rows.map(row => {
    const weight = number(row.estimatedWeight);
    return [
      isValid(row.timestamp) ? format(row.timestamp, 'yyyy-MM-dd') : '',
      daysAfterPollination(row.timestamp, pollinated) ?? '',
      number(row.endToEnd), number(row.sideToSide), number(row.circumference),
      weight === '' ? '' : (weightUnit === 'kg' ? weight * 0.453592 : weight).toFixed(2),
    ];
  });
  return [headers, ...values].map(row => row.join('\t')).join('\n');
}
