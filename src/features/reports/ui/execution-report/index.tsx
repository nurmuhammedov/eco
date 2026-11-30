import React, { useMemo } from 'react'
import { DataTable } from '@/shared/components/common/data-table'
import { useData } from '@/shared/hooks'
import { GoBack } from '@/shared/components/common'
import { cn } from '@/shared/lib/utils'
import type { ExtendedColumnDef } from '@/shared/components/common/data-table/model/column-def'

/** What is still open in a region, by how long ago it was filed */
export interface ExecutionReportRow {
  regionName: string
  upTo15Days: number
  from16To30Days: number
  over30Days: number
  total: number
}

type Row = ExecutionReportRow & { isSummary: boolean }

interface ExecutionReportProps {
  /** A `/reports/*-execution` endpoint answering with the rows above */
  endpoint: string
  title: string
}

/**
 * Laid out like the applications' execution report. The backend sends the country
 * total first and flags none of its rows, so the first one is the total.
 */
export const ExecutionReport: React.FC<ExecutionReportProps> = ({ endpoint, title }) => {
  const { data: reportData, isLoading } = useData<ExecutionReportRow[]>(endpoint, true)

  const tableData = useMemo(
    () => (reportData ?? []).map((item, index): Row => ({ ...item, isSummary: index === 0 })),
    [reportData]
  )

  const columns = useMemo<ExtendedColumnDef<Row, number>[]>(
    () => [
      {
        header: 'Hududiy boshqarma/bo‘limlar',
        accessorKey: 'regionName',
        id: 'regionName',
        minSize: 250,
        className: 'sticky left-0 z-20 border-r shadow-[1px_0_0_0_rgba(0,0,0,0.1)]',
        cell: ({ row }) => (
          <span className={cn(row.original.isSummary ? 'font-bold text-gray-900' : 'text-gray-700')}>
            {row.original.regionName}
          </span>
        ),
      },
      {
        header: '15 kungacha',
        accessorKey: 'upTo15Days',
        className: 'text-center',
        cell: ({ row, getValue }) => (
          <span className={cn(row.original.isSummary ? 'font-bold' : '')}>{getValue() || 0}</span>
        ),
      },
      {
        header: '16-30 kun',
        accessorKey: 'from16To30Days',
        className: 'text-center',
        cell: ({ row, getValue }) => (
          <span className={cn(row.original.isSummary ? 'font-bold' : '')}>{getValue() || 0}</span>
        ),
      },
      {
        header: '30 kundan ortiq',
        accessorKey: 'over30Days',
        className: 'text-center',
        cell: ({ row, getValue }) => (
          <span className={cn(row.original.isSummary ? 'font-bold text-red-600' : 'text-red-500')}>
            {getValue() || 0}
          </span>
        ),
      },
      {
        header: 'Jami',
        accessorKey: 'total',
        className: 'text-center font-bold text-slate-900 bg-slate-50/50',
        cell: ({ row, getValue }) => (
          <span className={cn(row.original.isSummary ? 'font-bold' : '')}>{getValue() || 0}</span>
        ),
      },
    ],
    []
  )

  return (
    <div className="flex h-full flex-col gap-1 overflow-hidden">
      <div className="mb-2 flex flex-col justify-between gap-2 xl:flex-row xl:items-center">
        <GoBack title={title} />
      </div>

      <div className="flex-1 overflow-hidden rounded-md border bg-white shadow-sm">
        <DataTable
          columns={columns}
          data={tableData}
          isLoading={isLoading}
          isPaginated={false}
          showNumeration={false}
          headerCenter={true}
          isHeaderSticky={true}
          initialState={{
            columnPinning: {
              left: ['regionName'],
            },
          }}
          className="h-full"
        />
      </div>
    </div>
  )
}
