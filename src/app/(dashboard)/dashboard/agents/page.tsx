import { prisma } from '@/lib/prisma'
import { getSession } from '@/lib/auth'
import AgentsClient from './AgentsClient'

export default async function AgentsPage() {
  const session = await getSession()
  const agents = await prisma.agent.findMany({ orderBy: { createdAt: 'asc' } })
  return <AgentsClient initialAgents={JSON.parse(JSON.stringify(agents))} canEdit={session?.role !== 'VIEWER'} />
}
