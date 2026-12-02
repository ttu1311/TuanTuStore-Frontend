// Xuất CSV cho Excel: UTF-8 có BOM (để Excel đọc đúng tiếng Việt), dấu phẩy, xuống dòng CRLF, trường có dấu phẩy / ngoặc kép / xuống dòng được bọc trong ngoặc kép.
function csvField(value: string | number) {
  const text = String(value);
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

export function buildCsv(header: string[], rows: (string | number)[][]) {
  return "﻿" + [header, ...rows].map((row) => row.map(csvField).join(",")).join("\r\n") + "\r\n";
}
