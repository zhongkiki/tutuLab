import { MANAGEMENT_TOOLS, PULL_REQUEST_TOOLS, tutulabToolName, isTutuLabRequest, isPlanApproval, terminalToolName, type ChatItem } from '@tutulab/protocol'
import type { ChatAnswer } from './chat-driver'

// tutuLab's tools that reach past it, left to the agent's mode as its own shell and network tools
// are: a shell command, a pull request on the code host, a skill fetched from outside.
const PAST_TUTULAB = new Set<string>([terminalToolName('run'), PULL_REQUEST_TOOLS.create, MANAGEMENT_TOOLS.skillInstall])

// An agent asking to call one of tutuLab's own tools is allowed for the user: the tool acts inside
// tutuLab, which asks the user itself where that is theirs to settle (the site a page opens, through
// a request of its own). Null for anything else: another tool, a plan, a request of tutuLab's, one
// already answered, and the tools in PAST_TUTULAB.
export function tutulabToolAnswer(item: ChatItem): ChatAnswer | null {
  if (item.kind !== 'approval' || item.resolution !== null || isPlanApproval(item) || isTutuLabRequest(item.requestId)) return null
  const name = tutulabToolName(item.tool)
  if (!name || PAST_TUTULAB.has(name)) return null
  const choice = item.choices?.find((each) => each.decision === 'allow')
  return { decision: 'allow', ...(choice ? { choice: choice.id } : {}) }
}
