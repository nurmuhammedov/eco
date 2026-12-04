import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import PreventionWidget from './prevention-widget'

type Params = Record<string, unknown>

const mocks = vi.hoisted(() => ({
  useData: vi.fn((endpoint: string, _enabled?: boolean, _params?: Record<string, unknown>) => ({
    data:
      endpoint === '/preventions/count'
        ? {
            hfCount: 738,
            irsCount: 58,
            elevatorCount: 693,
            attractionCount: 106,
            xrayCount: 122,
            lpgPoweredCount: 0,
            craneCount: 356,
            escalatorCount: 94,
            cablewayCount: 12,
            hoistCount: 152,
          }
        : endpoint === '/preventions/count/by-region'
          ? []
          : undefined,
  })),
}))

// The URL helpers stay real: the tabs write the picked type to the address
vi.mock('@/shared/hooks', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/shared/hooks')>()),
  useData: mocks.useData,
}))
vi.mock('@/shared/hooks/use-auth', () => ({ useAuth: () => ({ user: { role: 'MANAGER' } }) }))
vi.mock('@/shared/api/dictionaries', () => ({ useRegionSelectQuery: () => ({ data: [] }) }))
vi.mock('@/features/prevention', () => ({ PreventionTable: () => null }))
vi.mock('@/widgets/prevention/ui/parts/prevention-cards', () => ({ default: () => null }))

const renderWidget = (search = '?year=2026&month=DECEMBER') =>
  render(
    <MemoryRouter initialEntries={[`/preventions${search}`]}>
      <PreventionWidget />
    </MemoryRouter>
  )

/** The params of the latest request to an endpoint */
const lastParams = (endpoint: string) =>
  mocks.useData.mock.calls.filter(([url]) => url === endpoint).at(-1)?.[2] as Params | undefined

beforeEach(() => mocks.useData.mockClear())

describe('PreventionWidget', () => {
  it('lists the four new device types beside the others, each with its count', () => {
    renderWidget()

    for (const name of [
      /XICHO\s*738/,
      /INM\s*58/,
      /Rentgen\s*122/,
      /Attraksion\s*106/,
      /Kran\s*356/,
      /Eskalator\s*94/,
      /Osma arqonli yuruvchi yo‘l\s*12/,
      /Yuk ko‘targich\s*152/,
    ]) {
      expect(screen.getByRole('tab', { name })).toBeInTheDocument()
    }
  })

  it('asks the lists and counts for the device type picked', async () => {
    const user = userEvent.setup()
    renderWidget()

    await user.click(screen.getByRole('tab', { name: /Yuk ko‘targich/ }))

    expect(screen.getByRole('tab', { name: /Yuk ko‘targich/ })).toHaveAttribute('aria-selected', 'true')
    expect(lastParams('/preventions/count/by-region')).toMatchObject({
      belongType: 'HOIST',
      year: '2026',
      month: 'DECEMBER',
    })
  })
})
