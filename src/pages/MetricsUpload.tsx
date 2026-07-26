import { useState } from 'react';
import { AppShell } from '../components/AppShell';
import { Button } from '../components/Button';
import { supabase } from '../lib/supabase';

interface ParsedRow {
  service: string;
  recorded_at: string;
  p50: number;
  p95: number;
  p99: number;
}

interface RowResult {
  raw: string;
  row?: ParsedRow;
  error?: string;
}

const EXPECTED_HEADER = ['service', 'timestamp', 'p50', 'p95', 'p99'];

// ponytail: naive comma split, no quoted/escaped-comma support. Swap for papaparse if real CSVs need that.
function parseCsv(text: string): { rows: RowResult[]; headerError?: string } {
  const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (lines.length === 0) return { rows: [] };

  const header = lines[0].split(',').map((h) => h.trim().toLowerCase());
  if (header.join(',') !== EXPECTED_HEADER.join(',')) {
    return { rows: [], headerError: `Expected header "${EXPECTED_HEADER.join(',')}", got "${lines[0]}"` };
  }

  const rows = lines.slice(1).map((raw): RowResult => {
    const cols = raw.split(',').map((c) => c.trim());
    if (cols.length !== 5) return { raw, error: `Expected 5 columns, got ${cols.length}` };
    const [service, timestamp, p50s, p95s, p99s] = cols;
    if (!service) return { raw, error: 'Missing service' };
    const recorded_at = new Date(timestamp);
    if (Number.isNaN(recorded_at.getTime())) return { raw, error: `Invalid timestamp "${timestamp}"` };
    const [p50, p95, p99] = [p50s, p95s, p99s].map(Number);
    if ([p50, p95, p99].some(Number.isNaN)) return { raw, error: `Invalid numeric value in "${raw}"` };
    return { raw, row: { service, recorded_at: recorded_at.toISOString(), p50, p95, p99 } };
  });

  return { rows };
}

export function MetricsUpload() {
  const [fileName, setFileName] = useState('');
  const [rows, setRows] = useState<RowResult[]>([]);
  const [headerError, setHeaderError] = useState<string | null>(null);
  const [status, setStatus] = useState<{ kind: 'success' | 'error'; message: string } | null>(null);
  const [uploading, setUploading] = useState(false);

  const onFile = async (file: File) => {
    setFileName(file.name);
    setStatus(null);
    const text = await file.text();
    const { rows: parsed, headerError: hErr } = parseCsv(text);
    setRows(parsed);
    setHeaderError(hErr ?? null);
  };

  const validRows = rows.filter((r) => r.row).map((r) => r.row!);
  const errorCount = rows.length - validRows.length;

  const upload = async () => {
    if (validRows.length === 0) return;
    setUploading(true);
    const { data } = await supabase.auth.getSession();
    const uploaded_by = data.session?.user.id ?? null;
    const { error } = await supabase.from('metrics').insert(validRows.map((r) => ({ ...r, uploaded_by })));
    setUploading(false);
    if (error) {
      setStatus({ kind: 'error', message: error.message });
    } else {
      setStatus({ kind: 'success', message: `Uploaded ${validRows.length} row(s).${errorCount ? ` Skipped ${errorCount} invalid row(s).` : ''}` });
      setRows([]);
      setFileName('');
    }
  };

  return (
    <AppShell pageTitle="Upload Metrics">
      <div style={{ flex: 1, background: '#F7F8FA', padding: '28px 32px', overflow: 'auto' }}>
        <div style={{ background: '#fff', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-md)', padding: 24, marginBottom: 24 }}>
          <div style={{ font: '600 15px var(--font-primary)', color: 'var(--text-primary)', marginBottom: 8 }}>Upload CSV</div>
          <div style={{ font: '400 13px var(--font-primary)', color: 'var(--text-secondary)', marginBottom: 16 }}>
            Columns: <code>service,timestamp,p50,p95,p99</code> — one row per data point.
          </div>
          <input
            type="file"
            accept=".csv,text/csv"
            onChange={(e) => e.target.files?.[0] && onFile(e.target.files[0])}
            style={{ font: '400 13px var(--font-primary)' }}
          />
        </div>

        {headerError && (
          <div style={{ color: 'var(--tab-red)', font: '500 13px var(--font-primary)', marginBottom: 16 }}>{headerError}</div>
        )}

        {rows.length > 0 && (
          <>
            <div style={{ font: '600 14px var(--font-primary)', color: 'var(--text-primary)', marginBottom: 12 }}>
              Preview — {fileName} ({validRows.length} valid, {errorCount} with errors)
            </div>
            <div style={{ background: '#fff', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-md)', overflow: 'hidden', marginBottom: 20, maxHeight: 360, overflowY: 'auto' }}>
              {rows.map((r, i) => (
                <div
                  key={i}
                  style={{
                    padding: '10px 20px',
                    borderBottom: '1px solid var(--border-subtle)',
                    font: '400 13px var(--font-primary)',
                    color: r.error ? 'var(--tab-red)' : 'var(--text-primary)',
                  }}
                >
                  {r.raw} {r.error && <span style={{ font: '500 12px var(--font-primary)' }}>— {r.error}</span>}
                </div>
              ))}
            </div>
            <Button variant="primary" size="md" onClick={upload} disabled={uploading || validRows.length === 0}>
              {uploading ? 'Uploading…' : `Upload ${validRows.length} row(s)`}
            </Button>
          </>
        )}

        {status && (
          <div style={{ marginTop: 16, font: '500 13px var(--font-primary)', color: status.kind === 'success' ? 'var(--accent-innovation)' : 'var(--tab-red)' }}>
            {status.message}
          </div>
        )}
      </div>
    </AppShell>
  );
}
