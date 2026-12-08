export const CATEGORIES = ['Session', 'Security', 'Memory', 'Plugin', 'System'] as const;
export type Category = (typeof CATEGORIES)[number];

export type CommandItem = {
  command: string;
  category: Category;
  description: string;
};

export const COMMANDS: CommandItem[] = [
  { command: '/help', category: 'System', description: 'Show all available commands and active loaded skills.' },
  { command: '/new <title>', category: 'Session', description: 'Start a new chat session with an optional custom title.' },
  { command: '/rename [id] <title>', category: 'Session', description: 'Rename the active or specified chat session.' },
  { command: '/sessions', category: 'Session', description: 'List all saved chat sessions with IDs and timestamps.' },
  { command: '/switch <id>', category: 'Session', description: 'Switch to a different chat session by ID.' },
  { command: '/delete_session <id>', category: 'Session', description: 'Permanently remove a chat session and its history.' },
  { command: '/history [id]', category: 'Session', description: 'View full conversation logs and tool execution events.' },
  { command: '/model [model_id]', category: 'System', description: 'View the current OpenRouter model or switch models on the fly.' },
  { command: '/key [openrouter|tavily]', category: 'System', description: 'View a masked API key or change it without editing config files.' },
  { command: '/readonly', category: 'Security', description: 'Toggle Read-Only Mode (locks file modifications and shell commands).' },
  { command: '/diff [file|session]', category: 'Security', description: 'View a colored git diff for modified files or the memory state.' },
  { command: '/enter2confirm', category: 'System', description: 'Toggle the double-Enter requirement before prompts are sent to the AI.' },
  { command: '/pin <text>', category: 'Memory', description: 'Pin a rule or fact to core memory (remembered across all sessions).' },
  { command: '/pins', category: 'Memory', description: 'List all pinned core memory rules with their database IDs.' },
  { command: '/unpin <id>', category: 'Memory', description: 'Remove a pinned core memory rule by database ID.' },
  { command: '/export [path]', category: 'Session', description: 'Export the active conversation into a structured Markdown file.' },
  { command: '/clear', category: 'System', description: 'Clear the terminal screen and redraw the header banner.' },
  { command: '/ls [path]', category: 'System', description: 'List directory files and folders in a clean view.' },
  { command: '/cd <path>', category: 'System', description: 'Change the working directory (supports "..", "~" and "-").' },
  { command: '/init-ai', category: 'System', description: 'Generate a starter "ai.txt" blueprint file for project auto-detection.' },
  { command: '/max_tool_calls [n]', category: 'System', description: 'View or set the maximum tool-call iterations per turn.' },
  { command: '/plugin add <url>', category: 'Plugin', description: 'Download and install all skills from a GitHub repository.' },
  { command: '/plugin add <url> --skill <name>', category: 'Plugin', description: 'Download and install one specific skill from a GitHub repository.' },
  { command: '/plugin remove <name>', category: 'Plugin', description: 'Uninstall a custom skill plugin.' },
  { command: '/plugin list', category: 'Plugin', description: 'List installed skill plugins and their activation status.' },
  { command: '/plugin enable <name>', category: 'Plugin', description: 'Enable a previously disabled skill plugin globally.' },
  { command: '/plugin disable <name>', category: 'Plugin', description: 'Disable an active skill plugin globally.' },
  { command: '/logs [errors|tail|path|clear]', category: 'System', description: 'Inspect or manage the rotating logs in ~/.losna/logs/losna.log.' },
  { command: '/timeout [seconds]', category: 'System', description: 'View or set the API streaming inactivity timeout (saved in ~/.losnarc).' },
  { command: '/search <query>', category: 'System', description: 'Search the web through Tavily and synthesize the relevant documentation.' },
  { command: '/usage', category: 'Session', description: 'Show session token usage and an estimated OpenRouter cost breakdown.' },
  { command: '@<filepath>', category: 'Security', description: 'Smart file mention: injects file content into context with path-traversal protection.' },
  { command: '/<skill> on|off|status', category: 'Plugin', description: 'Quickly toggle or inspect the status of any loaded skill.' },
];
