import { describe, expect, it, vi } from 'vitest'
import { UserRoles } from '@/shared/types/user'
import { filterReportGroups } from './reports-catalog'

vi.mock('@/shared/hooks/use-current-role', () => ({ useCurrentRole: () => 'CHAIRMAN' }))
vi.mock('@/shared/hooks/use-auth', () => ({ useAuth: () => ({ user: null }) }))

const staffReports = (role: UserRoles, isSupervisor = false) =>
  filterReportGroups(role, isSupervisor)
    .find((group) => group.id === 'employees')
    ?.items.map((item) => item.url)

describe('the staff reports', () => {
  it('keep all of them for the chairman: the old turnstile report and the FaceID timesheet side by side', () => {
    expect(staffReports(UserRoles.CHAIRMAN)).toEqual([
      '/reports/top-100-organizations',
      '/reports/turniket-logs',
      '/attendance',
      '/reports/employee-device-login',
      '/reports/employees-dashboard',
    ])
  })

  it('give a regional head the attendance of their division only', () => {
    expect(staffReports(UserRoles.REGIONAL)).toEqual(['/attendance'])
  })

  it('stay closed to a supervisor and to the other roles', () => {
    expect(staffReports(UserRoles.REGIONAL, true)).toBeUndefined()
    expect(staffReports(UserRoles.HEAD)).toBeUndefined()
    expect(staffReports(UserRoles.INSPECTOR)).toBeUndefined()
  })
})

const termReports = (role: UserRoles, isSupervisor = false) =>
  filterReportGroups(role, isSupervisor)
    .find((group) => group.id === 'terms')
    ?.items.map((item) => item.url) ?? []

describe('the execution reports of requests and inquiries', () => {
  const EXECUTION_REPORTS = ['/reports/change-execution', '/reports/inquiry-execution']

  it('follow the applications’ one for the roles the backend answers them for', () => {
    const allowed: [UserRoles, boolean][] = [
      [UserRoles.CHAIRMAN, false],
      [UserRoles.HEAD, false],
      [UserRoles.REGIONAL, false],
      [UserRoles.REGIONAL, true],
    ]

    allowed.forEach(([role, isSupervisor]) => {
      const urls = termReports(role, isSupervisor)
      const at = urls.indexOf('/reports/appeal-execution')

      expect(urls.slice(at + 1, at + 3)).toEqual(EXECUTION_REPORTS)
    })
  })

  it('stay hidden from the roles it refuses', () => {
    const refused = [UserRoles.MANAGER, UserRoles.INSPECTOR, UserRoles.PROCURATOR]

    refused.forEach((role) => {
      expect(termReports(role).filter((url) => EXECUTION_REPORTS.includes(url))).toEqual([])
    })
  })
})

const kpiReports = (role: UserRoles, isSupervisor = false) =>
  filterReportGroups(role, isSupervisor)
    .find((group) => group.id === 'kpi')
    ?.items.map((item) => item.url)

describe('the KPI reports', () => {
  const DEPARTMENTS = '/reports/kpi-departments'
  const REGIONS = '/reports/kpi-regional'

  it('give the chairman both the departments’ and the regions’ KPI', () => {
    expect(kpiReports(UserRoles.CHAIRMAN)).toEqual([DEPARTMENTS, REGIONS])
  })

  it('give a regional head the regions’ KPI only, the one the backend answers for them', () => {
    expect(kpiReports(UserRoles.REGIONAL)).toEqual([REGIONS])
  })

  it('keep a supervisor’s department KPI, which they may execute, next to the regions’', () => {
    expect(kpiReports(UserRoles.REGIONAL, true)).toEqual([DEPARTMENTS, REGIONS])
  })

  it('leave the heads their department’s KPI and stay closed to the other roles', () => {
    expect(kpiReports(UserRoles.HEAD)).toEqual([DEPARTMENTS])
    expect(kpiReports(UserRoles.MANAGER)).toEqual([DEPARTMENTS])
    expect(kpiReports(UserRoles.INSPECTOR)).toBeUndefined()
    expect(kpiReports(UserRoles.PROCURATOR)).toBeUndefined()
  })
})
