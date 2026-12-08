import { AGENT_CALL_TOOLS, MANAGEMENT_TOOLS, PULL_REQUEST_TOOLS, SQUAD_TOOL_NAMES, TASK_CALL_TOOLS, WORK_LIST_TOOL, tutulabToolName, savedAgentName, type AgentProfile, type ChatItem } from '@tutulab/protocol'
import { t, type MessageKey } from './i18n'

type ToolName = typeof MANAGEMENT_TOOLS[keyof typeof MANAGEMENT_TOOLS]
  | typeof AGENT_CALL_TOOLS[keyof typeof AGENT_CALL_TOOLS] | typeof SQUAD_TOOL_NAMES[keyof typeof SQUAD_TOOL_NAMES]
  | typeof PULL_REQUEST_TOOLS[keyof typeof PULL_REQUEST_TOOLS] | typeof TASK_CALL_TOOLS[keyof typeof TASK_CALL_TOOLS] | typeof WORK_LIST_TOOL
type Definition = { label: MessageKey; icon: 'agent' | 'list' | 'edit' | 'search'; subject: 'name' | 'title' | 'id' | 'query' | 'url' | 'text' | 'delegation' | 'member' | 'schedule' | 'summary' | null }

const definitions = {
  [MANAGEMENT_TOOLS.profileList]: { label: 'tutulabTools.profileList', icon: 'agent', subject: null },
  [MANAGEMENT_TOOLS.profileCreate]: { label: 'tutulabTools.profileCreate', icon: 'agent', subject: 'name' },
  [MANAGEMENT_TOOLS.profileUpdate]: { label: 'tutulabTools.profileUpdate', icon: 'agent', subject: 'name' },
  [MANAGEMENT_TOOLS.squadList]: { label: 'tutulabTools.squadList', icon: 'agent', subject: null },
  [MANAGEMENT_TOOLS.squadCreate]: { label: 'tutulabTools.squadCreate', icon: 'agent', subject: 'name' },
  [MANAGEMENT_TOOLS.squadUpdate]: { label: 'tutulabTools.squadUpdate', icon: 'agent', subject: 'name' },
  [MANAGEMENT_TOOLS.scheduleList]: { label: 'tutulabTools.scheduleList', icon: 'list', subject: null },
  [MANAGEMENT_TOOLS.scheduleCreate]: { label: 'tutulabTools.scheduleCreate', icon: 'list', subject: 'schedule' },
  [MANAGEMENT_TOOLS.scheduleUpdate]: { label: 'tutulabTools.scheduleUpdate', icon: 'edit', subject: 'schedule' },
  [MANAGEMENT_TOOLS.routineList]: { label: 'tutulabTools.routineList', icon: 'list', subject: null },
  [MANAGEMENT_TOOLS.routineCreate]: { label: 'tutulabTools.routineCreate', icon: 'list', subject: 'title' },
  [MANAGEMENT_TOOLS.routineUpdate]: { label: 'tutulabTools.routineUpdate', icon: 'edit', subject: 'title' },
  [MANAGEMENT_TOOLS.skillList]: { label: 'tutulabTools.skillList', icon: 'list', subject: null },
  [MANAGEMENT_TOOLS.skillSearch]: { label: 'tutulabTools.skillSearch', icon: 'search', subject: 'query' },
  [MANAGEMENT_TOOLS.skillInstall]: { label: 'tutulabTools.skillInstall', icon: 'edit', subject: 'url' },
  [MANAGEMENT_TOOLS.skillSetActivation]: { label: 'tutulabTools.skillSetActivation', icon: 'edit', subject: 'id' },
  [MANAGEMENT_TOOLS.commandList]: { label: 'tutulabTools.commandList', icon: 'list', subject: null },
  [MANAGEMENT_TOOLS.commandCreate]: { label: 'tutulabTools.commandCreate', icon: 'edit', subject: 'name' },
  [MANAGEMENT_TOOLS.commandUpdate]: { label: 'tutulabTools.commandUpdate', icon: 'edit', subject: 'name' },
  [AGENT_CALL_TOOLS.list]: { label: 'tutulabTools.agentList', icon: 'agent', subject: null },
  [AGENT_CALL_TOOLS.dispatch]: { label: 'tutulabTools.agentDispatch', icon: 'agent', subject: 'delegation' },
  [AGENT_CALL_TOOLS.status]: { label: 'tutulabTools.agentStatus', icon: 'agent', subject: null },
  [AGENT_CALL_TOOLS.cancel]: { label: 'tutulabTools.agentCancel', icon: 'agent', subject: 'delegation' },
  [AGENT_CALL_TOOLS.resume]: { label: 'tutulabTools.agentResume', icon: 'agent', subject: 'delegation' },
  [AGENT_CALL_TOOLS.steer]: { label: 'tutulabTools.agentSteer', icon: 'agent', subject: 'text' },
  [AGENT_CALL_TOOLS.reply]: { label: 'tutulabTools.agentReply', icon: 'agent', subject: 'delegation' },
  [AGENT_CALL_TOOLS.askCaller]: { label: 'tutulabTools.agentAskCaller', icon: 'agent', subject: 'text' },
  [TASK_CALL_TOOLS.dispatch]: { label: 'tutulabTools.taskDispatch', icon: 'edit', subject: 'title' },
  [TASK_CALL_TOOLS.status]: { label: 'tutulabTools.taskStatus', icon: 'list', subject: null },
  [TASK_CALL_TOOLS.message]: { label: 'tutulabTools.taskMessage', icon: 'edit', subject: 'text' },
  [TASK_CALL_TOOLS.cancel]: { label: 'tutulabTools.taskCancel', icon: 'edit', subject: 'delegation' },
  [WORK_LIST_TOOL]: { label: 'tutulabTools.workList', icon: 'list', subject: null },
  [SQUAD_TOOL_NAMES.roster]: { label: 'tutulabTools.squadRoster', icon: 'agent', subject: null },
  [SQUAD_TOOL_NAMES.dispatch]: { label: 'tutulabTools.squadDispatch', icon: 'agent', subject: 'member' },
  [SQUAD_TOOL_NAMES.finish]: { label: 'tutulabTools.squadFinish', icon: 'agent', subject: 'summary' },
  [PULL_REQUEST_TOOLS.status]: { label: 'tutulabTools.pullRequestStatus', icon: 'list', subject: null },
  [PULL_REQUEST_TOOLS.create]: { label: 'tutulabTools.pullRequestCreate', icon: 'edit', subject: 'title' }
} as const satisfies Record<ToolName, Definition>

const tools = new Map(Object.entries(definitions))

// Exact ownership keeps a third-party tool with the same name on its normal MCP path.
export function tutulabToolPresentation(name: string) {
  return tools.get(tutulabToolName(name) ?? '') ?? null
}

function record(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function parsed(text: string | null): unknown {
  try { return JSON.parse(text ?? 'null') } catch { return null }
}

function text(value: unknown, field: string): string {
  const result = record(value) ? value[field] : null
  return typeof result === 'string' ? result.trim().split(/\r?\n/)[0] ?? '' : ''
}

function field(value: unknown, key: string): unknown {
  return record(value) ? value[key] : null
}

// Drivers usually unwrap MCP content; tolerate the envelope when replaying older transcripts.
function resultOf(output: string | null): unknown {
  const result = parsed(output)
  if (!record(result) || !Array.isArray(result.content)) return result
  if (result.isError === true) return null
  const blocks = result.content.filter(record)
  return parsed(blocks.filter((block) => block.type === 'text' && typeof block.text === 'string').map((block) => block.text).join('\n'))
}

export type SavedAgents = Iterable<Pick<AgentProfile, 'id' | 'name'>>
const NO_AGENTS: SavedAgents = []

// agents: the saved ones, so a delegation names its agent as the user does rather than by its id.
export function tutulabToolTitle(tool: Pick<Extract<ChatItem, { kind: 'tool' }>, 'name' | 'title' | 'input' | 'output' | 'status'>, agents: SavedAgents = NO_AGENTS): string | null {
  const definition = tutulabToolPresentation(tool.name)
  if (!definition) return null
  const input = parsed(tool.input)
  const result = tool.status === 'done' ? resultOf(tool.output) : null
  if (definition.subject === null) return Array.isArray(result) ? t('tutulabTools.resultCount', { count: result.length }) : ''
  let subject = ''
  switch (definition.subject) {
    case 'delegation': {
      const profileId = text(input, 'profileId')
      const saved = savedAgentName(profileId, agents)
      subject = text(input, 'ref') || (saved === profileId ? '' : saved) || text(field(result, 'profile'), 'name') || profileId || text(input, 'callId')
      break
    }
    case 'member':
      subject = text(input, 'memberId')
      break
    case 'schedule': {
      const target = field(input, 'target') ?? field(result, 'target')
      subject = text(input, 'text') || text(target, 'text') || text(target, 'taskId') || text(target, 'conversationId')
      break
    }
    default:
      subject = text(input, definition.subject) || text(result, definition.subject)
  }
  if (!subject) subject = text(input, 'id') || text(result, 'id')
  if (subject && (tutulabToolName(tool.name) === MANAGEMENT_TOOLS.commandCreate || tutulabToolName(tool.name) === MANAGEMENT_TOOLS.commandUpdate)
    && (text(input, 'name') || text(result, 'name'))) return `/${subject.replace(/^\//, '')}`
  // A cut-off argument still has the driver's original title; raw parameters stay in the disclosure.
  return subject || tool.title
}
