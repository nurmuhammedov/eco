import React from 'react'
import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import ChangeExecutionReport from '../change-execution'
import InquiryExecutionReport from '../inquiry-execution'
import { ExecutionReport, type ExecutionReportRow } from './index'

const useDataMock = vi.fn()

// The table reads its paging from the same hooks module, so only the request is replaced
vi.mock('@/shared/hooks', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/shared/hooks')>()),
  useData: (...args: unknown[]) => useDataMock(...args),
}))

vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string) => key }) }))

// As /reports/change-execution answers: the country total, the Committee, then the regions
const DATA: ExecutionReportRow[] = [
  { regionName: "Respublika bo'yicha", upTo15Days: 2, from16To30Days: 1, over30Days: 211, total: 214 },
  { regionName: "Qo'mita", upTo15Days: 0, from16To30Days: 0, over30Days: 38, total: 38 },
  { regionName: 'Toshkent shahri', upTo15Days: 0, from16To30Days: 0, over30Days: 81, total: 81 },
]

const renderPage = (page: React.ReactElement) => render(<MemoryRouter>{page}</MemoryRouter>)

const bodyRows = (container: HTMLElement) => Array.from(container.querySelectorAll('tbody tr'))

describe('ExecutionReport', () => {
  it('lists the rows in the backend’s order with the counts under their columns', () => {
    useDataMock.mockReturnValue({ data: DATA, isLoading: false })
    const { container } = renderPage(<ExecutionReport endpoint="/reports/change-execution" title="Sarlavha" />)

    expect(screen.getByText('Sarlavha')).toBeInTheDocument()
    expect(
      bodyRows(container).map((row) => Array.from(row.querySelectorAll('td'), (cell) => cell.textContent))
    ).toEqual([
      ["Respublika bo'yicha", '2', '1', '211', '214'],
      ["Qo'mita", '0', '0', '38', '38'],
      ['Toshkent shahri', '0', '0', '81', '81'],
    ])
  })

  it('sets the first row apart as the total, not the Committee row after it', () => {
    useDataMock.mockReturnValue({ data: DATA, isLoading: false })
    renderPage(<ExecutionReport endpoint="/reports/change-execution" title="Sarlavha" />)

    expect(screen.getByText("Respublika bo'yicha")).toHaveClass('font-bold')
    expect(screen.getByText("Qo'mita")).not.toHaveClass('font-bold')
    expect(screen.getByText('Toshkent shahri')).not.toHaveClass('font-bold')
  })

  it.each([
    [
      <ChangeExecutionReport key="change" />,
      '/reports/change-execution',
      'So‘rovlarning ijro muddati bo‘yicha umumiy hisobot',
    ],
    [
      <InquiryExecutionReport key="inquiry" />,
      '/reports/inquiry-execution',
      'Murojaatlarning ijro muddati bo‘yicha umumiy hisobot',
    ],
  ])('backs each page with its own endpoint (%#)', (page, endpoint, title) => {
    useDataMock.mockReturnValue({ data: [], isLoading: false })
    renderPage(page)

    expect(useDataMock).toHaveBeenLastCalledWith(endpoint, true)
    expect(screen.getByText(title)).toBeInTheDocument()
  })
})
