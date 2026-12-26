/**
 * Read a preset scope's tools across the two tool-registry APIs DSH has shipped.
 *
 * DSH up to 0.2.2-rc.5 exposes `ctx.tools.schemas(scope)`. From 0.2.3-alpha.2 on,
 * tool executors are root registries: `schemas()` and `definitions()` are removed and
 * `ctx.tools.getAll(scope)` lists the entries of the root selected in that scope.
 * Only name and description are needed here, so both answers are reduced to that shape.
 * Under a PTC root `getAll()` lists only `run_code`; the page already treats PTC modes
 * as unsupported for tool descriptions, and skills use the composition rows instead.
 */

/**
 * The tools a scope exposes, with which API answered.
 * @param {object|undefined} tools - the host's `tools` service, when it is loaded.
 * @param {object} scope - the scope key from `agentPresets.acquireScope()`.
 * @returns {{ schemas: Array<{ name: string, description?: string }>, api: 'schemas'|'getAll'|'none' }}
 */
export function readScopeTools(tools, scope) {
  if (typeof tools?.schemas === 'function') return { schemas: tools.schemas(scope), api: 'schemas' }
  if (typeof tools?.getAll === 'function') {
    return {
      schemas: tools.getAll(scope).map(tool => ({ name: tool.name, description: tool.description })),
      api: 'getAll',
    }
  }
  return { schemas: [], api: 'none' }
}

const SKILL_TOOL_ROW = 'tool-skill'
const SKILL_TOOL_MODULE = '@deepseek-ai/dsh-tool-skill'

/**
 * Whether a preset mounts the host's skill tool row. Needed where a newer PTC root
 * lists only `run_code`, hiding the registered `skill` tool from `getAll()`.
 * @param {object} presets - the host's `agentPresets` service.
 * @param {string} id - preset id.
 * @returns {Promise<boolean>} false when the inventory cannot be read.
 */
export async function hasSkillToolRow(presets, id) {
  try {
    const rows = (await presets.compositionInventory()).find(item => item.id === id)?.rows ?? []
    return rows.some(row => row.enabled !== false
      && (row.entryId === SKILL_TOOL_ROW || row.moduleName === SKILL_TOOL_MODULE))
  } catch {
    return false
  }
}
