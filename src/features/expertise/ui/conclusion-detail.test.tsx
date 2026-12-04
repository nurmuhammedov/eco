import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { ConclusionDetail } from './conclusion-detail'

const mocks = vi.hoisted(() => ({ detail: {} as Record<string, unknown> }))

vi.mock('@/shared/hooks/api/use-detail', () => ({ default: () => ({ detail: mocks.detail, isFetching: false }) }))
vi.mock('@/shared/api/dictionaries', () => ({
  useLegalOrganizationQuery: () => ({ detail: undefined, isFetching: false }),
}))

const conclusion = (fields: Record<string, unknown>) => ({
  id: 'k1',
  registryNumber: '011-LH-014991',
  type: 'LH',
  processStatus: 'COMPLETED',
  result: true,
  registrationDate: '2026-12-02',
  filePath: 'accreditations/conclusions/1796212438400.pdf',
  projectDocPath: null,
  ...fields,
})

const renderDetail = () =>
  render(
    <MemoryRouter initialEntries={['/expertise/conclusions/k1']}>
      <Routes>
        <Route path="/expertise/conclusions/:id" element={<ConclusionDetail />} />
      </Routes>
    </MemoryRouter>
  )

/** The value shown beside a row's title */
const valueOf = (title: string) => screen.getByText(title).nextElementSibling?.textContent

beforeEach(() => {
  mocks.detail = conclusion({})
})

describe('ConclusionDetail', () => {
  it('shows the project documentation an LH conclusion was given on, beside the conclusion itself', () => {
    mocks.detail = conclusion({ projectDocPath: 'accreditations/conclusions/loyiha-hujjati.pdf' })
    renderDetail()

    expect(valueOf('Ekspertiza xulosasi:')).toBe('1796212438400.pdf')
    expect(valueOf('Loyiha hujjati:')).toBe('loyiha-hujjati.pdf')
  })

  it('says an LH conclusion filed before the documentation was asked has none', () => {
    renderDetail()

    expect(valueOf('Loyiha hujjati:')).toBe('Mavjud emas')
  })

  it('has no such row for the other types', () => {
    mocks.detail = conclusion({ type: 'TQ', registryNumber: '011-TQ-000001' })
    renderDetail()

    expect(screen.getByText('011-TQ-000001')).toBeInTheDocument()
    expect(screen.queryByText('Loyiha hujjati:')).not.toBeInTheDocument()
  })
})
