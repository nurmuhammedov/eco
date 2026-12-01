import { useMemo, type ElementType } from 'react'
import {
  AlertTriangle,
  BarChart,
  Box,
  CalendarClock,
  ClipboardCheck,
  Clock,
  Construction,
  FileSearch,
  Factory,
  FileText,
  Flame,
  LineChart,
  Map,
  PieChart,
  PlusSquare,
  Radiation,
  ShieldCheck,
  Siren,
  Target,
  TrendingUp,
  Users,
  Zap,
} from 'lucide-react'
import { useAuth } from '@/shared/hooks/use-auth'
import { useCurrentRole } from '@/shared/hooks/use-current-role'
import { UserRoles } from '@/shared/types/user'

/** Who the staff reports are for */
const STAFF_REPORT_ROLES: UserRoles[] = [UserRoles.CHAIRMAN, UserRoles.ADMIN]

export interface ReportItem {
  id: string
  title: string
  icon?: ElementType
  url: string
  badge?: string
  reportType?: 'MONTHLY' | 'QUARTERLY' | 'OTHERS'
  /** Narrows a single report to these roles within an otherwise visible group */
  roles?: UserRoles[]
}

export interface ReportGroup {
  id: string
  title: string
  items: ReportItem[]
}

export const REPORTS_GROUPS: ReportGroup[] = [
  {
    id: 'applications',
    title: 'Arizalar',
    items: [
      {
        id: 'rep-1',
        title: 'Arizalarning hududlar kesimida taqsimlanishi',
        icon: Map,
        url: '/reports/applications-by-region',
        reportType: 'MONTHLY',
      },
      {
        id: 'rep-2',
        title: 'Arizalar turlari bo‘yicha taqsimlanishi',
        icon: PieChart,
        url: '/reports/applications-by-type',
        reportType: 'MONTHLY',
      },
    ],
  },
  {
    id: 'registers',
    title: 'Reyestrlar',
    items: [
      {
        id: 'rep-3',
        title: 'Davlat ro‘yxatiga olingan/chiqarilgan obyektlar',
        icon: Box,
        url: '/reports/registry-objects',
        reportType: 'MONTHLY',
      },
      {
        id: 'rep-4',
        title: 'Davlat ro‘yxatidagi yangi qo‘shilgan va amaldagi obyektlar',
        icon: PlusSquare,
        url: '/reports/registry-new-objects',
        reportType: 'MONTHLY',
      },
      {
        id: 'rep-8',
        title: 'Reyestr ma’lumotlarini o‘zgartirish so‘rovlari bo‘yicha hisobot',
        icon: Zap,
        url: '/reports/registry-changes',
        reportType: 'MONTHLY',
      },
      {
        id: 'rep-9',
        title: 'Inspektorlar tomonidan reyestrdan chiqarish so‘rovlari bo‘yicha hisobot',
        icon: ClipboardCheck,
        url: '/reports/registry-deregistrations',
        reportType: 'MONTHLY',
      },
      {
        id: 'rep-hf-employee-stats',
        title: 'XICHOlarda ishchi xodimlari bo‘yicha statistika',
        icon: Users,
        url: '/reports/hf-employee-stats',
        reportType: 'OTHERS',
      },
      {
        id: 'rep-crane',
        title: 'Kran qurilmalari',
        icon: Construction,
        url: '/reports/crane',
        reportType: 'OTHERS',
        // The backend opens it to the chairman, regional heads (supervisors sign in as REGIONAL) and department heads
        roles: [UserRoles.CHAIRMAN, UserRoles.REGIONAL, UserRoles.HEAD],
      },
    ],
  },
  {
    id: 'terms',
    title: 'Muddati bo‘yicha',
    items: [
      {
        id: 'rep-irs-xray-status',
        title: 'INM va Rentgen muddati o‘tganlar',
        icon: Radiation,
        url: '/reports/irs-xray-status',
        badge: 'Yangi',
        reportType: 'OTHERS',
      },
      {
        id: 'rep-5',
        title: 'Qurilmalarning muddatlari bo‘yicha hisobot',
        icon: CalendarClock,
        url: '/reports/registry-equipment-terms',
        reportType: 'OTHERS',
      },
      {
        id: 'rep-appeal-execution',
        title: 'Arizalarning ijro muddati bo‘yicha umumiy hisobot',
        icon: Clock,
        url: '/reports/appeal-execution',
        reportType: 'MONTHLY',
      },
      {
        id: 'rep-change-execution',
        title: 'So‘rovlarning ijro muddati bo‘yicha umumiy hisobot',
        icon: Clock,
        url: '/reports/change-execution',
        reportType: 'MONTHLY',
        // The backend opens it and the next one to the chairman, regional heads (supervisors sign in as REGIONAL) and department heads
        roles: [UserRoles.CHAIRMAN, UserRoles.REGIONAL, UserRoles.HEAD],
      },
      {
        id: 'rep-inquiry-execution',
        title: 'Murojaatlarning ijro muddati bo‘yicha umumiy hisobot',
        icon: Clock,
        url: '/reports/inquiry-execution',
        reportType: 'MONTHLY',
        roles: [UserRoles.CHAIRMAN, UserRoles.REGIONAL, UserRoles.HEAD],
      },
      {
        id: 'rep-appeal-status-duration',
        title: 'Arizalar holati va muddati bo‘yicha hisobot',
        icon: Clock,
        url: '/reports/appeal-status-duration',
        reportType: 'MONTHLY',
      },
    ],
  },
  {
    id: 'cadastre-passports',
    title: 'Kadastr pasportlari',
    items: [
      {
        id: 'cadastre-passport-status',
        title: 'Kadastr pasportlari holati hududlar kesimida',
        icon: ClipboardCheck,
        url: '/reports/cadastre-passport',
        reportType: 'OTHERS',
      },
    ],
  },
  {
    id: 'accidents-and-incidents',
    title: 'Baxtsiz hodisalar va avariyalar',
    items: [
      {
        id: 'rep-6',
        title: 'Baxtsiz hodisalar bo‘yicha umumiy hisobot',
        icon: Siren,
        url: '#',
        badge: 'Jarayonda',
        reportType: 'OTHERS',
      },
      {
        id: 'rep-7',
        title: 'Avariyalar bo‘yicha umumiy hisobot',
        icon: Flame,
        url: '#',
        badge: 'Jarayonda',
        reportType: 'OTHERS',
      },
    ],
  },
  {
    id: 'prevention',
    title: 'Profilaktika',
    items: [
      {
        id: 'prev-stats',
        title: 'Profilaktika ishlari statistikasi',
        icon: ShieldCheck,
        url: '/reports/prevention-stats',
        reportType: 'MONTHLY',
      },
      {
        id: 'prev-inspector-load',
        title: 'Profilaktika hududlar kesimida',
        icon: Map,
        url: '#',
        badge: 'Jarayonda',
        reportType: 'OTHERS',
      },
    ],
  },
  {
    id: 'risk-analysis',
    title: 'Xavfni tahlil qilish',
    items: [
      {
        id: 'risk-date-comparison',
        title: 'Xavf tahlili natijasi bo‘yicha muddatlar o‘rtasida solishtirish hisoboti',
        icon: LineChart,
        url: '/reports/risk-date-comparison',
        // The risk analysis is by quarter since 2026-11-12
        reportType: 'QUARTERLY',
      },
      {
        id: 'risk-objects',
        title: 'Xavf darajasi bo‘yicha obyektlar',
        icon: AlertTriangle,
        url: '#',
        badge: 'Jarayonda',
        reportType: 'OTHERS',
      },
      {
        id: 'risk-trends',
        title: 'Xavf ko‘rsatkichlari dinamikasi',
        icon: Target,
        url: '#',
        badge: 'Jarayonda',
        reportType: 'OTHERS',
      },
    ],
  },
  {
    id: 'inspections',
    title: 'Tekshiruvlar',
    items: [
      {
        id: 'insp-stats',
        title: 'Tekshiruv holati bo‘yicha',
        icon: FileSearch,
        url: '/reports/inspection-stats',
        reportType: 'MONTHLY',
      },
      {
        id: 'insp-execution',
        title: 'Tekshiruvlarning chora tadbirlari bo‘yicha hisobot',
        icon: ClipboardCheck,
        url: '/reports/inspection-execution',
        reportType: 'MONTHLY',
      },
      {
        id: 'insp-hf-category',
        title: 'XICHO toifalari bo‘yicha o‘tkazilgan tekshiruvlar',
        icon: Factory,
        url: '/reports/inspection-hf-category',
        reportType: 'OTHERS',
      },
      {
        id: 'insp-types',
        title: 'Rejali va rejadan tashqari',
        icon: FileSearch,
        url: '#',
        badge: 'Jarayonda',
        reportType: 'OTHERS',
      },
      {
        id: 'insp-rejected',
        title: '1 kunlik va 10 kunlik tekshiruvlar',
        icon: Clock,
        url: '#',
        badge: 'Jarayonda',
        reportType: 'OTHERS',
      },
    ],
  },
  {
    id: 'inquiries',
    title: 'Murojaatlar',
    items: [
      {
        id: 'inq-status',
        title: 'Murojaatlar holati bo‘yicha hisobot',
        icon: Map,
        url: '/reports/inquiries-status',
        reportType: 'OTHERS',
      },
      {
        id: 'inq-content',
        title: 'Murojaatlar dinamikasi',
        icon: TrendingUp,
        url: '#',
        badge: 'Jarayonda',
        reportType: 'OTHERS',
      },
      {
        id: 'inq-execution',
        title: 'Murojaatlar oylar kesimida',
        icon: BarChart,
        url: '#',
        badge: 'Jarayonda',
        reportType: 'MONTHLY',
      },
    ],
  },
  {
    id: 'kpi',
    title: 'KPI',
    items: [
      {
        id: 'kpi-departments',
        title: 'Bo‘limlarning KPI ko‘rsatkichi',
        icon: Target,
        url: '/reports/kpi-departments',
        reportType: 'OTHERS',
      },
      {
        id: 'emp-kpi-regional',
        title: 'Hududlarning KPI ko‘rsatkichi',
        icon: Users,
        url: '/reports/kpi-regional',
        reportType: 'MONTHLY',
        // Moved here from "Xodimlar"; the backend answers it for the chairman and the regions, supervisors included
        roles: [UserRoles.CHAIRMAN, UserRoles.ADMIN, UserRoles.REGIONAL],
      },
    ],
  },
  {
    id: 'employees',
    title: 'Xodimlar',
    items: [
      {
        id: 'emp-top-100-orgs',
        title: 'Eng ko‘p 3 toifa xodimga ega Top-100 tashkilotlar',
        icon: Users,
        url: '/reports/top-100-organizations',
        reportType: 'OTHERS',
        roles: STAFF_REPORT_ROLES,
      },
      {
        id: 'emp-turniket',
        title: 'Xodimlarning ishga vaqtida kelishi bo‘yicha hisobot',
        icon: Users,
        url: '/reports/turniket-logs',
        reportType: 'MONTHLY',
        roles: STAFF_REPORT_ROLES,
      },
      {
        // The FaceID attendance of the services, beside the old turnstile report: a regional head gets their own division only
        id: 'emp-attendance',
        title: 'Davomat: tabel va yig‘ma hisobot (FaceID)',
        icon: Users,
        url: '/attendance',
        reportType: 'MONTHLY',
        roles: [...STAFF_REPORT_ROLES, UserRoles.REGIONAL],
      },
      {
        id: 'emp-device-login',
        title: 'Xodimlar qaysi qurilmadan kirayotgani bo‘yicha hisobot',
        icon: FileText,
        url: '/reports/employee-device-login',
        reportType: 'OTHERS',
        roles: STAFF_REPORT_ROLES,
      },
      {
        id: 'emp-activity-dashboard',
        title: 'Xodimlar faolligi doir umumiy boshqaruv paneli',
        icon: BarChart,
        url: '/reports/employees-dashboard',
        badge: 'Jarayonda',
        reportType: 'OTHERS',
        roles: STAFF_REPORT_ROLES,
      },
    ],
  },
]

/** Address of a reports section; the sidebar lists one per group */
export const reportGroupUrl = (groupId: string) => `/reports/groups/${groupId}`

/** A report still being built has no page yet */
export const isReportReady = (item: ReportItem) => item.url !== '#'

/**
 * The groups a role is shown. Both the overview grid and the reports menu read
 * this, so a report cannot appear in one and be missing from the other.
 */
export const filterReportGroups = (role: UserRoles, isSupervisor: boolean): ReportGroup[] => {
  let groups = REPORTS_GROUPS

  // The staff reports are the chairman's; a regional head also finds the attendance of their division there
  const seesStaffReports = STAFF_REPORT_ROLES.includes(role) || (role === UserRoles.REGIONAL && !isSupervisor)

  if (!seesStaffReports) {
    groups = groups.filter((group) => group.id !== 'employees')
  }

  // The departments' KPI is answered by the KPI service for the chairman and the roles that may
  // execute a department's KPI; the regions' KPI by the backend, which also answers regional heads
  if (![UserRoles.CHAIRMAN, UserRoles.HEAD, UserRoles.MANAGER, UserRoles.REGIONAL].includes(role)) {
    groups = groups.filter((group) => group.id !== 'kpi')
  }

  // A regional head gets the regions' KPI only: the KPI service refuses them the departments' one,
  // which a supervisor still gets for the department they may execute
  const hidesDepartmentsKpi = role === UserRoles.REGIONAL && !isSupervisor

  // Kadastr pasportlari hisobotini backend rais, hudud boshlig‘i va bo‘lim boshlig‘iga ochadi.
  if (role !== UserRoles.CHAIRMAN && role !== UserRoles.REGIONAL && role !== UserRoles.HEAD) {
    groups = groups.filter((group) => group.id !== 'cadastre-passports')
  }

  return groups
    .map((group) => ({
      ...group,
      items: group.items.filter(
        (item) => (!item.roles || item.roles.includes(role)) && !(hidesDepartmentsKpi && item.id === 'kpi-departments')
      ),
    }))
    .filter((group) => group.items.length > 0)
}

export const useReportGroups = () => {
  const role = useCurrentRole()
  const { user } = useAuth()
  // Supervisors sign in as REGIONAL with this flag; they may be a KPI department's executor.
  const isSupervisor = !!user?.isSupervisor

  return useMemo(() => filterReportGroups(role, isSupervisor), [role, isSupervisor])
}
