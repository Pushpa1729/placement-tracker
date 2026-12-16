// Spreadsheet apps run text starting with = + - @ as a formula, so we prefix those with '
const esc = (v) => {
  let s = String(v ?? '');
  if (/^[=+\-@]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
};
const day = (d) => (d ? String(d).slice(0, 10) : '');

export function downloadCsv(apps) {
  const head = ['Company', 'Role', 'Status', 'Apply by', 'Reminder', 'Package (LPA)', 'Link', 'Notes'];
  const rows = apps.map((a) => [a.company, a.role, a.status, day(a.deadline), day(a.remindOn), a.packageLpa, a.link, a.notes]);
  const csv = [head, ...rows].map((r) => r.map(esc).join(',')).join('\r\n');
  const url = URL.createObjectURL(new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'applications.csv';
  link.click();
  URL.revokeObjectURL(url);
}
