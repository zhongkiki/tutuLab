export const MANAGEMENT_TOOLS = {
  profileList: 'tutulab_agent_profile_list',
  profileCreate: 'tutulab_agent_profile_create',
  profileUpdate: 'tutulab_agent_profile_update',
  squadList: 'tutulab_squad_list',
  squadCreate: 'tutulab_squad_create',
  squadUpdate: 'tutulab_squad_update',
  scheduleList: 'tutulab_schedule_list',
  scheduleCreate: 'tutulab_schedule_create',
  scheduleUpdate: 'tutulab_schedule_update',
  routineList: 'tutulab_routine_list',
  routineCreate: 'tutulab_routine_create',
  routineUpdate: 'tutulab_routine_update',
  skillList: 'tutulab_skill_list',
  skillSearch: 'tutulab_skill_search',
  skillInstall: 'tutulab_skill_install',
  skillSetActivation: 'tutulab_skill_set_activation',
  commandList: 'tutulab_chat_command_list',
  commandCreate: 'tutulab_chat_command_create',
  commandUpdate: 'tutulab_chat_command_update'
} as const

export const MANAGEMENT_READ_TOOLS: readonly string[] = [
  MANAGEMENT_TOOLS.profileList, MANAGEMENT_TOOLS.squadList,
  MANAGEMENT_TOOLS.scheduleList, MANAGEMENT_TOOLS.routineList,
  MANAGEMENT_TOOLS.skillList, MANAGEMENT_TOOLS.skillSearch, MANAGEMENT_TOOLS.commandList
]

// Edits of what is already saved: they change it in place, and the same call twice leaves it as once.
export const MANAGEMENT_EDIT_TOOLS: readonly string[] = [
  MANAGEMENT_TOOLS.profileUpdate, MANAGEMENT_TOOLS.squadUpdate, MANAGEMENT_TOOLS.scheduleUpdate,
  MANAGEMENT_TOOLS.routineUpdate, MANAGEMENT_TOOLS.commandUpdate
]
