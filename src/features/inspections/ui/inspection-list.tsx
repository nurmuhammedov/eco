import usePaginatedData from '@/shared/hooks/api/use-paginated-data'
import { Inspection } from '@/entities/inspection/model/inspection.types'
import { DataTable } from '@/shared/components/common/data-table'
import { Button } from '@/shared/components/ui/button'
import useCustomSearchParams from '@/shared/hooks/api/use-search-params'
import { useAuth } from '@/shared/hooks/use-auth'
import { InspectionStatus, InspectionSubMenuStatus } from '@/entities/inspection/model/inspection-status'
import { Eye } from 'lucide-react'
import React from 'react'
import { useNavigate } from 'react-router-dom'
import { UserRoles } from '@/shared/types/user'
import { useDistrictSelectQuery } from '@/shared/api/dictionaries'
import { getDate } from '@/shared/utils/date'
import { getDefaultYearAndMonthForInspections } from '@/shared/utils/date'
import { ExtendedColumnDef } from '@/shared/components/common/data-table/data-table'
import { paramText } from '@/shared/lib/url-params'
import { closeRequestPath, closeRequestStatusOfTab } from '@/features/inspections/model/close-request'

export const InspectionList: React.FC = () => {
  const navigate = useNavigate()
  const { user } = useAuth()
  const isInspector = user?.role === UserRoles.INSPECTOR
  const isRegional = user?.role === UserRoles.REGIONAL

  const {
    paramsObject: {
      status = InspectionStatus.ALL,
      subStatus = InspectionSubMenuStatus.ASSIGNED,
      year = getDefaultYearAndMonthForInspections().year,
      regionId: regionIdParam,
      month = getDefaultYearAndMonthForInspections().month,
      belongType = 'HF',
      type = 'RISK_BASED',
      // The requests tab had sub-tabs once: an old link's pick is not the backend's to read
      closeStatus: _closeStatus,
      ...rest
    },
  } = useCustomSearchParams()
  const regionId = paramText(regionIdParam, 'ALL')

  const { data: districts } = useDistrictSelectQuery(
    isInspector || isRegional ? undefined : regionId == 'ALL' ? '' : regionId
  )

  // The close-request tab filters by the request's status, whatever the inspection's own
  const closeRequestStatus =
    user?.role === UserRoles.LEGAL || user?.role === UserRoles.INSPECTOR
      ? undefined
      : closeRequestStatusOfTab(paramText(status))

  const {
    data: inspections,
    isLoading,
    totalPages,
  } = usePaginatedData<Inspection>(
    '/inspections',
    {
      ...rest,
      type,
      belongType,
      month,
      regionId: regionId == 'ALL' ? '' : regionId,
      year,
      status: closeRequestStatus
        ? undefined
        : user?.role === UserRoles.LEGAL || user?.role === UserRoles.INSPECTOR
          ? subStatus
          : status === InspectionStatus.ALL
            ? undefined
            : status == InspectionStatus.ASSIGNED
              ? subStatus
              : status,
      closeRequestStatus,
    },
    status !== InspectionStatus.TEN_DAYS
  )

  const handleView = (row: Inspection) => {
    // A request to close opens like the registry's change requests; its page links back to the inspection
    if (closeRequestStatus) {
      navigate(closeRequestPath(String(row.id)))
      return
    }

    const params = new URLSearchParams({
      inspectionId: String(row.id ?? ''),
      tin: String(row.tin ?? ''),
      name: String(row.legalName ?? ''),
      year: String(year || new Date().getFullYear()),
    })
    navigate(`/inspections/info?${params.toString()}`)
  }

  const columns: ExtendedColumnDef<Inspection>[] = [
    {
      header: 'Tashkilot nomi',
      accessorKey: 'legalName',
      filterKey: 'legalName',
      filterType: 'search',
    },
    {
      header: 'STIR',
      accessorKey: 'tin',
      filterKey: 'legalTin',
      filterType: 'search',
    },
    {
      header: 'Tashkilot joylashgan Viloyat',
      accessorKey: 'regionName',
    },
    {
      header: 'Tashkilot joylashgan Tuman',
      accessorKey: 'districtName',
      filterKey: isRegional || isInspector ? '' : 'legalDistrictId',
      filterType: 'select',
      filterOptions:
        districts?.map((i) => ({
          ...i,
          id: String(i.id),
        })) || [],
    },
    {
      header: 'Tashkilotning yuridik manzili',
      accessorKey: 'legalAddress',
      filterKey: 'legalAddress',
      filterType: 'search',
    },
    {
      header: 'Yakunlangan sana',
      accessorKey: 'actDate',
      filterKey: 'actDate',
      filterType: 'date',
      cell: ({ row }) => getDate(row.original.actDate) || '-',
    },
    {
      id: 'actions',
      header: 'Amallar',
      cell: ({ row }) => (
        <Button variant="ghost" size="icon" onClick={() => handleView(row.original)}>
          <Eye className="h-4 w-4" />
        </Button>
      ),
    },
  ]

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col overflow-hidden">
      <DataTable
        isPaginated
        showFilters={true}
        data={inspections || []}
        columns={columns}
        isLoading={isLoading}
        pageCount={totalPages}
        className="flex-1"
      />
    </div>
  )
}
