export type Role = 'ADMIN' | 'USER' | 'VIEWER'
export type TransferStatus = 'ACTIVE' | 'DONE'

export interface SessionUser {
  id: string
  username: string
  fullName: string
  role: Role
}

export interface TransferWithRelations {
  id: string
  customerName: string
  description: string | null
  feePaid: number
  feeReceived: number
  startDate: string
  endDate: string | null
  completedAt: string | null
  status: TransferStatus
  documentsReceived: boolean
  finalSheetSent: boolean
  customerConfirmed: boolean
  isCompleted: boolean
  assignedUser: { id: string; fullName: string }
  agent: { id: string; name: string }
  createdAt: string
  updatedAt: string
}

export interface UserWithoutPassword {
  id: string
  username: string
  fullName: string
  role: Role
  isActive: boolean
  createdAt: string
}

export interface Agent {
  id: string
  name: string
  phone: string | null
  email: string | null
  isActive: boolean
}

export interface AuditLogEntry {
  id: string
  action: string
  details: string | null
  entityType: string
  entityId: string
  user: { fullName: string; username: string }
  createdAt: string
}
