const inFile = row => row.dongTrungNumbers || [];

const inDeck = row => !!row.theTrungIds?.length;

export function defaultRows(rows) {
  return rows
    .filter(row => row.valid && !inDeck(row) && !inFile(row).some(number => number < row.rowNumber))
    .map(row => row.rowNumber);
}

export function duplicateNote(row) {
  const parts = [];
  if (inDeck(row)) parts.push(`thẻ “${row.data?.tu}” đã có trong bộ`);
  if (inFile(row).length) parts.push(`dòng ${inFile(row).join(', ')} trong tệp`);
  if (!parts.length) return 'Có thể trùng';
  const kept = !inDeck(row) && !inFile(row).some(number => number < row.rowNumber);
  return `Trùng với ${parts.join(' và ')}. ${kept ? 'Dòng đầu tiên được chọn sẵn.' : 'Chưa chọn, tích vào nếu vẫn muốn nhập.'}`;
}
