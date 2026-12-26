/**
 * Keeps a built-in mode loading after dsh-modes is uninstalled.
 *
 * The manager adds rows of its own modules (`dsh-modes/...`) to the profile override of a built-in mode. Uninstalling
 * the package leaves that override behind, and a row whose module cannot be imported makes DSH reject the whole mode.
 * Each such row is therefore saved with a `disabled` condition that is true once `dsh-modes` no longer exists at the
 * row's resolution base. A live persona replaces the mode's persona row, so it is followed by an official persona
 * row with the same prompt whose condition is the complement: exactly one of the two runs, and the mode keeps its
 * prompt either way. When the check cannot tell (any failure other than a missing package), the manager's rows stay
 * on, as they did before these conditions existed.
 */

export const PERSONA_MODULE = '@deepseek-ai/dsh-persona'
/** Imported as a file URL so a preset row resolves on every host, whatever its resolution base. */
export const LIVE_MODULE = new URL('./live-persona.js', import.meta.url).href/** The official persona row that stands in for a live persona once dsh-modes is gone. */
export const FALLBACK_ROW_ID = 'dsh-modes-persona-fallback'

/** Every condition this module writes starts with this comment, which is how a saved condition is recognized. */
const MARK = '/* dsh-modes: '
/** Whether the package directory sits at the row's resolution base; a missing base keeps the rows on, as before. */
const INSTALLED = "(() => { try { const fs = process.getBuiltinModule('node:fs'); const url = process.getBuiltinModule('node:url'); const path = process.getBuiltinModule('node:path'); const base = url.fileURLToPath(new URL('.', baseUrl)); return fs.existsSync(path.join(base, 'dsh-modes', 'package.json')) || fs.existsSync(path.join(base, 'node_modules', 'dsh-modes', 'package.json')) } catch (error) { return true } })()"
/** `disabled` of a row the manager added: true once dsh-modes is uninstalled. */
export const WHEN_GONE = `${MARK}off once dsh-modes is uninstalled */ !${INSTALLED}`
/** `disabled` of the stand-in persona row: true while dsh-modes is installed. */
export const WHEN_INSTALLED = `${MARK}on only once dsh-modes is uninstalled */ ${INSTALLED}`

function isExpr(value) {
  return value !== null && typeof value === 'object' && typeof value.__jsExpr === 'string'
}

/** Whether a `disabled` value is a condition this module wrote. */
export function isGuard(value) {
  return isExpr(value) && value.__jsExpr.startsWith(MARK)
}

/**
 * The first segment of a module name: the package for a bare name, the directory
 * for a file URL, so both spellings of one of the manager's modules match.
 * @param {unknown} name - a module name as a preset row spells it.
 * @returns {string | undefined} the first segment, or undefined when it is not a string.
 */
export function ownSegment(name) {
  if (typeof name !== 'string') return undefined
  if (name.startsWith('file://')) return new URL(name).pathname.includes('/dsh-modes/') ? 'dsh-modes' : undefined
  return name.split('/')[0]
}

export function isOwnModule(name) {
  return ownSegment(name) === 'dsh-modes'
}

function withoutSwitch(row) {
  const { disabled: _disabled, ...rest } = row
  return rest
}

/**
 * The rows of a built-in mode as the manager saves them. Each enabled row of a manager module gets {@link WHEN_GONE};
 * a row switched off with `disabled: true`, or carrying a condition of its own, keeps it. Every enabled live persona
 * is followed by a fresh {@link FALLBACK_ROW_ID} row with its prompt settings, so the stand-in always matches. Any
 * other row loses a condition this module wrote, as when a live persona becomes the official one again.
 * @param {object[]} rows - the mode's row list; group rows are visited.
 * @returns {object[]} a new list; the input is not changed.
 */
export function guardRows(rows) {
  const out = []
  for (const row of rows) {
    if (row?.id === FALLBACK_ROW_ID) continue
    if (row?.group === true && Array.isArray(row.config)) {
      out.push({ ...row, config: guardRows(row.config) })
      continue
    }
    if (!isOwnModule(row?.name)) {
      out.push(isGuard(row?.disabled) ? withoutSwitch(row) : row)
      continue
    }
    if (row.disabled === true || (isExpr(row.disabled) && !isGuard(row.disabled))) {
      out.push(row)
      continue
    }
    out.push({ ...row, disabled: { __jsExpr: WHEN_GONE } })
    if (row.name === LIVE_MODULE) {
      const { preset: _preset, ...config } = row.config ?? {}
      out.push({ id: FALLBACK_ROW_ID, name: PERSONA_MODULE, config, disabled: { __jsExpr: WHEN_INSTALLED } })
    }
  }
  return out
}

/**
 * The rows without anything {@link guardRows} added: for a custom mode, which lives in the manager's own container
 * row and goes away with the package, so it needs no conditions.
 * @param {object[]} rows - the mode's row list; group rows are visited.
 * @returns {object[]} a new list; the input is not changed.
 */
export function unguardRows(rows) {
  const out = []
  for (const row of rows) {
    if (row?.id === FALLBACK_ROW_ID) continue
    if (row?.group === true && Array.isArray(row.config)) out.push({ ...row, config: unguardRows(row.config) })
    else out.push(isGuard(row?.disabled) ? withoutSwitch(row) : row)
  }
  return out
}
