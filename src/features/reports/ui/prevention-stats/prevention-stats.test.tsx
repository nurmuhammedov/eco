import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import PreventionStatsReport from './index'

const useDataMock = vi.fn()

// The table reads its paging from the same hooks module, so only the request is replaced
vi.mock('@/shared/hooks', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/shared/hooks')>()),
  useData: (...args: unknown[]) => useDataMock(...args),
}))
vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string) => key }) }))

const counts = (allCount: number, unassignedCount: number, processCount: number, conductedCount: number) => ({
  allCount,
  unassignedCount,
  processCount,
  conductedCount,
})

const region = (regionName: string, scale: number) => ({
  regionName,
  hf: counts(10 * scale, 8 * scale, scale, scale),
  irs: counts(0, 0, 0, 0),
  elevator: counts(5, 5, 0, 0),
  attraction: counts(3, 3, 0, 0),
  xray: counts(2, 2, 0, 0),
  lpgPowered: counts(0, 0, 0, 0),
  crane: counts(356 * scale, 350 * scale, 4 * scale, 2 * scale),
  escalator: counts(94 * scale, 94 * scale, 0, 0),
  cableway: counts(12 * scale, 11 * scale, scale, 0),
  hoist: counts(152 * scale, 150 * scale, 0, 2 * scale),
})

describe('PreventionStatsReport', () => {
  it('adds a column group of four figures for each new device type', () => {
    useDataMock.mockReturnValue({
      data: [region("Respublika bo'yicha", 2), region('Samarqand viloyati', 1)],
      isLoading: false,
    })
    const { container } = render(
      <MemoryRouter>
        <PreventionStatsReport />
      </MemoryRouter>
    )

    for (const header of ['Kran', 'Eskalator', 'Osma arqonli yuruvchi yo‘l', 'Yuk ko‘targich']) {
      expect(screen.getByRole('columnheader', { name: header })).toBeInTheDocument()
    }

    // Region, then XICHO, INM, Attraksion and Rentgen, then the new groups in the order of their headers
    const cells = Array.from(container.querySelectorAll('tbody tr'), (row) =>
      Array.from(row.querySelectorAll('td'), (cell) => cell.textContent)
    )
    expect(cells[0][0]).toBe('Respublika bo‘yicha')
    expect(cells[0].slice(17)).toEqual([
      '712',
      '700',
      '8',
      '4',
      '188',
      '188',
      '0',
      '0',
      '24',
      '22',
      '2',
      '0',
      '304',
      '300',
      '0',
      '4',
    ])
    expect(cells[1][0]).toBe('Samarqand viloyati')
    expect(cells[1].slice(17)).toEqual([
      '356',
      '350',
      '4',
      '2',
      '94',
      '94',
      '0',
      '0',
      '12',
      '11',
      '1',
      '0',
      '152',
      '150',
      '0',
      '2',
    ])
  })
})
