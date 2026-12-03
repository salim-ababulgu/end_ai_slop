/**
 * Root bundle entry: keeps the installable package root independent from the
 * implementation folder, so GitHub installs resolve `.` to this file instead
 * of a nested package directory. Generated from plugin/index.js.
 */
/**
 * Host half of the end-ai-slop bundle.
 *
 * Registers:
 *  - one SkillProvider publishing this package's `skills/` directory, so the
 *    modules are discoverable in every DSH session without copying them into
 *    a user or project skill root;
 *  - four model-facing tools backed by a real browser, a versioned knowledge
 *    store, pixel comparison and an integrity check.
 *
 * The bundle deliberately has no runtime imports outside Node built-ins:
 * the optional browser and image libraries are resolved lazily so that a
 * partial install still yields a usable, honest system.
 */
import { createSkillProvider } from './plugin/host/skill-provider.js'
import { createRuntime } from './plugin/host/runtime.js'
import { losslessJson } from './plugin/host/json.js'
import { createStudyTool } from './plugin/host/tools/study.js'
import { createKnowledgeTool } from './plugin/host/tools/knowledge.js'
import { createVisualDiffTool } from './plugin/host/tools/visual-diff.js'
import { createGateTool } from './plugin/host/tools/gate.js'
import { createDoctorTool } from './plugin/host/tools/doctor.js'

export const name = 'end-ai-slop'
export const inject = ['skills', 'tools']

/**
 * Apply the bundle to one Host context.
 * @param {import('@deepseek-ai/cordis').Context} ctx - Host plugin context.
 * @param {Record<string, unknown>} [config] - Row configuration from cordis.patch.yml.
 */
export function apply(ctx, config = {}) {
  const runtime = createRuntime(ctx, config)
  const skillProvider = createSkillProvider({
    skillsDir: runtime.skillsDir,
    logger: ctx.logger,
  })
  ctx.skills.registerProvider((control) => {
    runtime.skillsControl = control
    return skillProvider.provider
  })

  const tools = [
    createStudyTool(runtime),
    createKnowledgeTool(runtime),
    createVisualDiffTool(runtime),
    createGateTool(runtime),
    createDoctorTool(runtime, skillProvider),
  ]
  for (const definition of tools) {
    ctx.tools.register({
      ...definition,
      async execute(args, exec) {
        return losslessJson(await definition.execute(args, exec))
      },
    })
  }

  runtime.log('info', `registered ${skillProvider.count()} skills and ${tools.length} tools`)
}
