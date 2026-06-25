/**
 * Cloudflare D1 REST API client.
 *
 * D1 is a serverless SQLite database. We talk to it via Cloudflare's REST API
 * (not a direct connection) using the account ID, database ID, and API token.
 *
 * All queries use parameterized SQL (?1, ?2, ... placeholders) to prevent injection.
 */

const ACCOUNT_ID = process.env.CLOUDFLARE_ACCOUNT_ID
const DATABASE_ID = process.env.CLOUDFLARE_D1_DATABASE_ID
const TOKEN = process.env.CLOUDFLARE_D1_TOKEN

const D1_BASE = `https://api.cloudflare.com/client/v4/accounts/${ACCOUNT_ID}/d1/database/${DATABASE_ID}/query`

export interface D1Result {
  results: Record<string, unknown>[]
  success: boolean
  meta: {
    changes: number
    last_row_id: number
    duration: number
    rows_read: number
    rows_written: number
  }
}

export interface D1Response {
  result: D1Result[]
  success: boolean
  errors: { code: number; message: string }[]
  messages: string[]
}

/**
 * Execute a SQL query against D1.
 *
 * @param sql - SQL string with ?1, ?2, ... or ? placeholders
 * @param params - array of values to bind (strings, numbers, booleans, null)
 * @returns array of result rows (empty for INSERT/UPDATE/DELETE)
 */
export async function query<T = Record<string, unknown>>(
  sql: string,
  params: (string | number | boolean | null)[] = []
): Promise<T[]> {
  if (!ACCOUNT_ID || !DATABASE_ID || !TOKEN) {
    throw new Error('D1 not configured. Set CLOUDFLARE_ACCOUNT_ID, CLOUDFLARE_D1_DATABASE_ID, CLOUDFLARE_D1_TOKEN in .env')
  }

  const response = await fetch(D1_BASE, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${TOKEN}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ sql, params }),
  })

  const data: D1Response = await response.json()

  if (!data.success || data.errors.length > 0) {
    const msg = data.errors.map((e) => `${e.code}: ${e.message}`).join('; ')
    throw new Error(`D1 query failed: ${msg || 'unknown error'} | SQL: ${sql.slice(0, 200)}`)
  }

  const result = data.result?.[0]
  return (result?.results ?? []) as T[]
}

/**
 * Execute a SQL statement (INSERT/UPDATE/DELETE) and return metadata.
 */
export async function execute(
  sql: string,
  params: (string | number | boolean | null)[] = []
): Promise<{ changes: number; lastInsertRowid: number | null }> {
  if (!ACCOUNT_ID || !DATABASE_ID || !TOKEN) {
    throw new Error('D1 not configured')
  }

  const response = await fetch(D1_BASE, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${TOKEN}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ sql, params }),
  })

  const data: D1Response = await response.json()

  if (!data.success || data.errors.length > 0) {
    const msg = data.errors.map((e) => `${e.code}: ${e.message}`).join('; ')
    throw new Error(`D1 execute failed: ${msg || 'unknown error'} | SQL: ${sql.slice(0, 200)}`)
  }

  const meta = data.result?.[0]?.meta
  return {
    changes: meta?.changes ?? 0,
    lastInsertRowid: meta?.last_row_id ? Number(meta.last_row_id) : null,
  }
}

/**
 * Generate a CUID-like ID (for primary keys).
 */
export function generateId(): string {
  const timestamp = Date.now().toString(36)
  const random = Math.random().toString(36).slice(2, 10)
  return `c${timestamp}${random}`
}
