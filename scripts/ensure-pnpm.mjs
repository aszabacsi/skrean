const agent = process.env.npm_config_user_agent ?? ''

if (!agent.startsWith('pnpm/')) {
  console.error('Install packages with pnpm.')
  process.exit(1)
}
