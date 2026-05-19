import { prisma } from './prisma'

interface LogParams {
  action: string
  details?: string
  entityType: string
  entityId: string
  userId: string
  transferId?: string
}

export async function createAuditLog(params: LogParams) {
  try {
    await prisma.auditLog.create({ data: params })
  } catch (e) {
    console.error('Audit log error:', e)
  }
}

export const Actions = {
  LOGIN:                'ورود به سیستم',
  LOGOUT:               'خروج از سیستم',
  TRANSFER_CREATE:      'ثبت حواله جدید',
  TRANSFER_UPDATE:      'ویرایش حواله',
  TRANSFER_COMPLETE:    'تکمیل حواله',
  TRANSFER_DELETE:      'حذف حواله',
  DOCS_RECEIVED:        'دریافت مدارک',
  FINAL_SHEET_SENT:     'ارسال برگه نهایی',
  CUSTOMER_CONFIRMED:   'تایید مشتری',
  USER_CREATE:          'ایجاد کاربر',
  USER_UPDATE:          'ویرایش کاربر',
  USER_DEACTIVATE:      'غیرفعال کردن کاربر',
  AGENT_CREATE:         'ثبت کارگزار',
  AGENT_UPDATE:         'ویرایش کارگزار',
}
