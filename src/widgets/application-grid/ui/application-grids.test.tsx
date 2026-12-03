import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { NuqsTestingAdapter } from 'nuqs/adapters/testing'
import { ApplicationsGridIns, type RegistrationSection } from './application-grid-ins'
import { ApplicationsGrid } from './application-grid'

const auth = vi.hoisted(() => ({ role: 'INSPECTOR' }))

vi.mock('@/shared/hooks/use-auth', () => ({ useAuth: () => ({ user: { role: auth.role } }) }))

const renderWith = (ui: React.ReactNode, searchParams = '') =>
  render(
    <NuqsTestingAdapter searchParams={searchParams}>
      <MemoryRouter>{ui}</MemoryRouter>
    </NuqsTestingAdapter>
  )

const renderInspectorGrid = (section: RegistrationSection) => {
  auth.role = 'INSPECTOR'
  renderWith(<ApplicationsGridIns section={section} />)
}

const cardTitles = () => screen.queryAllByRole('heading', { level: 3 }).map((heading) => heading.textContent)

describe('ApplicationsGridIns', () => {
  it('lets the inspector register cranes and attractions from "Arizalar", and the closed HF card stays out of sight', () => {
    renderInspectorGrid('appeals')

    expect(screen.queryByRole('tab', { name: 'XICHO' })).toBeNull()
    expect(cardTitles()).toEqual(['Kranni ro‘yxatga olish', 'Attraksion ro‘yxatga olish'])
    expect(screen.queryByText('Vaqtincha mavjud emas')).toBeNull()
  })

  it('leaves HF, cranes and attractions out of "Ro\'yxatga olish"', () => {
    renderInspectorGrid('registrations')

    expect(screen.queryByRole('tab', { name: 'XICHO' })).toBeNull()
    expect(cardTitles()).toContain('Bosim ostida ishlovchi idishni ro‘yxatga olish')
    expect(cardTitles()).not.toContain('Kranni ro‘yxatga olish')
    expect(cardTitles()).not.toContain('Attraksion ro‘yxatga olish')
    expect(cardTitles()).not.toContain('XICHOni ro‘yxatga olish')
  })

  it("leaves the manager's IRS and X-ray registrations where they were", () => {
    auth.role = 'MANAGER'
    renderWith(<ApplicationsGridIns />)

    expect(screen.getByRole('tab', { name: 'INM' })).toBeDefined()
    expect(screen.getByRole('tab', { name: 'Rentgen' })).toBeDefined()
  })
})

describe('ApplicationsGrid', () => {
  it('shows an organisation only the device applications it can send', () => {
    auth.role = 'LEGAL'
    renderWith(<ApplicationsGrid />, '?active-application-tab=EQUIPMENTS')

    // De- and re-registration of devices cannot be sent for now, so their main cards are gone with them
    expect(screen.getByText('Xavfli obyekt va qurilmalarni ro‘yxatga olish')).toBeDefined()
    expect(screen.queryByText('Xavfli obyekt va qurilmalarni ro‘yxatdan chiqarish')).toBeNull()
    expect(screen.queryByText('Xavfli obyekt va qurilmalarni qayta ro‘yxatdan o‘tkazish')).toBeNull()
    expect(cardTitles()).toEqual([
      'Xavfli obyekt va qurilmalarni ro‘yxatga olish',
      'Kranni ro‘yxatga olish',
      'Attraksionni ro‘yxatga olish',
    ])
    expect(screen.queryByText('Vaqtincha mavjud emas')).toBeNull()
  })

  it('keeps the HF and accreditation tabs an organisation can use', () => {
    auth.role = 'LEGAL'
    renderWith(<ApplicationsGrid />)

    expect(screen.getByRole('tab', { name: /XICHO/ })).toBeDefined()
    expect(screen.getByRole('tab', { name: 'Akkreditatsiya' })).toBeDefined()
    expect(screen.queryByRole('tab', { name: 'INM' })).toBeNull()
    expect(screen.queryByRole('tab', { name: 'Rentgen' })).toBeNull()
  })
})
