import { DataTable, DataTableRowActions } from '@/shared/components/common/data-table'
import { useCustomSearchParams, usePaginatedData } from '@/shared/hooks'
import { formatDate } from 'date-fns'
import { ExtendedColumnDef } from '@/shared/components/common/data-table/data-table'
import { useNavigate } from 'react-router-dom'
import { Badge } from '@/shared/components/ui/badge'
import { Button } from '@/shared/components/ui/button'
import { useState } from 'react'
import ExpertiseFileUploadModal from '@/features/expertise/ui/parts/expertise-file-upload-modal'
import FileLink from '@/shared/components/common/file-link'
import { UserRoles } from '@/shared/types/user'
import { useAuth } from '@/shared/hooks/use-auth'
import { UploadCloud } from 'lucide-react'
import type { ConclusionRow } from '@/entities/expertise/model/conclusion.types'
import { conclusionFilters } from '@/features/expertise/model/conclusion-filters'

export const ConclusionsTable = () => {
  const { paramsObject } = useCustomSearchParams()
  const { page = 1, size = 10, tab = 'ALL', periodType = 'CURRENT' } = paramsObject
  const { user } = useAuth()
  const [uploadId, setUploadId] = useState<string | null>(null)
  const navigate = useNavigate()
  const { data = [], isLoading } = usePaginatedData<ConclusionRow>('/conclusions', {
    page: page,
    size: size,
    ...conclusionFilters(paramsObject),
  })

  const isOld = tab === 'XD' && periodType === 'OLD'

  const columns: ExtendedColumnDef<ConclusionRow, unknown>[] = [
    {
      accessorKey: 'legalName',
      header: 'Ekspert tashkiloti nomi',
      filterKey: 'legalName',
      filterType: 'search',
    },
    {
      accessorKey: 'legalTin',
      header: () => (
        <div className="whitespace-nowrap">
          Ekspert <br /> tashkilot STIR
        </div>
      ),
      className: '!w-[1%]',
      filterKey: 'legalTin',
      filterType: 'search',
    },
    {
      accessorKey: 'customerName',
      header: 'Tashkilot nomi',
      filterKey: 'customerName',
      filterType: 'search',
    },
    {
      accessorKey: 'customerTin',
      header: () => <div className="whitespace-nowrap">Tashkilot STIR</div>,
      className: '!w-[1%]',
      filterKey: 'customerTin',
      filterType: 'search',
    },
    {
      accessorKey: 'objectName',
      header: 'Reysterdagi obyektning nomi',
      filterKey: 'objectName',
      filterType: 'search',
    },
    {
      accessorKey: 'registryNumber',
      header: 'Reyestr raqami',
      className: '!w-[1%] whitespace-nowrap',
      filterKey: 'registryNumber',
      filterType: 'search',
    },
    {
      accessorKey: 'createdAt',
      id: 'createdAt',
      header: () => (
        <div className="whitespace-nowrap">
          Rasmiylashtirish <br /> sanasi
        </div>
      ),
      className: '!w-[1%]',
      cell: (cell) => (cell.row.original.createdDate ? formatDate(cell.row.original.createdDate, 'dd.MM.yyyy') : null),
    },
    {
      accessorKey: 'status',
      header: 'Holati',
      className: '!w-[1%]',
      cell: ({ row }) =>
        row.original.processStatus === 'COMPLETED' ? (
          <Badge variant="success">Yakunlangan</Badge>
        ) : row.original.processStatus === 'NEW' ? (
          <Badge variant="info">Yangi</Badge>
        ) : null,
    },
    {
      accessorKey: 'registrationDate',
      id: 'registrationDate',
      header: () => (
        <div className="whitespace-nowrap">
          Reyestrga <br /> qo‘yilgan sana
        </div>
      ),
      className: '!w-[1%]',
      cell: (cell) =>
        cell.row.original.registrationDate ? formatDate(cell.row.original.registrationDate, 'dd.MM.yyyy') : null,
    },

    {
      header: 'Xulosa fayli',
      minSize: 200,
      cell: ({ row }) => (
        <div>
          {row.original.processStatus === 'COMPLETED' && row.original.filePath ? (
            <FileLink url={row.original.filePath} />
          ) : user?.role == UserRoles.LEGAL ? (
            <Button
              onClick={() => setUploadId(row.original.id)}
              variant="outline"
              size="sm"
              className="border-blue-500 text-blue-500 transition-colors hover:bg-blue-50 hover:text-blue-600"
            >
              <UploadCloud className="mr-2 h-4 w-4" />
              Fayl yuklash
            </Button>
          ) : null}
        </div>
      ),
    },
    {
      id: 'actions',
      size: 50,
      cell: ({ row }) => (
        <div className="flex gap-2">
          <DataTableRowActions
            showEdit={row.original.processStatus !== 'COMPLETED' && user?.role === UserRoles.LEGAL && !isOld}
            row={row}
            showView
            onEdit={(row) => !isOld && navigate(`edit/${row.original.id}`)}
            onView={(row) => navigate(isOld ? `old/detail/${row.original.id}` : `detail/${row.original.id}`)}
          />
        </div>
      ),
    },
  ]

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col gap-2 overflow-hidden">
      <DataTable
        showNumeration={true}
        isPaginated={true}
        columns={columns}
        data={data}
        showFilters={true}
        isLoading={isLoading}
        className="flex-1"
      />
      {user?.role == UserRoles.LEGAL && <ExpertiseFileUploadModal id={uploadId} closeModal={() => setUploadId(null)} />}
    </div>
  )
}
