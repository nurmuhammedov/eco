import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MemoryRouter } from 'react-router-dom'
import { ApplicationTable } from './application-table'
import { RegistrationMode } from '../model/registration-mode'

const { get, getWithPagination, auth, table } = vi.hoisted(() => ({
  get: vi.fn(),
  getWithPagination: vi.fn(),
  auth: { role: 'INSPECTOR' },
  table: { columns: [] as { accessorKey?: string; filterOptions?: { id: string; name: string }[] }[] },
}))

vi.mock('@/shared/api/api-client', () => ({ apiClient: { get, getWithPagination } }))
vi.mock('@/shared/hooks/use-auth', () => ({ useAuth: () => ({ user: { role: auth.role } }) }))
// Only what the table asks the backend for is under test, not how it draws it
vi.mock('@/shared/components/common/data-table', () => ({
  DataTable: ({ columns }: { columns: typeof table.columns }) => {
    table.columns = columns
    return null
  },
  DataTableRowActions: () => null,
}))

const TYPES = {
  PRIMARY: [
    { name: 'REGISTER_HF', label: 'XICHOni ro‘yxatga olish' },
    { name: 'DEREGISTER_CRANE', label: 'Kranni ro‘yxatdan chiqarish' },
  ],
  OTHER: [
    { name: 'REGISTER_BOILER', label: 'Bug‘ qozonni ro‘yxatga olish' },
    { name: 'CHECK_DECLARATION', label: 'Deklaratsiyani ko‘rib chiqish' },
  ],
}

const listRequest = () => getWithPagination.mock.calls.find(([url]) => url === '/appeals')?.[1]
const typeRequest = () => get.mock.calls.find(([url]) => url === '/appeals/types')?.[1]
const typeOptions = () => table.columns.find((column) => column.accessorKey === 'appealType')?.filterOptions

const renderTable = (mode: RegistrationMode, url = '/') =>
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <MemoryRouter initialEntries={[url]}>
        <ApplicationTable mode={mode} />
      </MemoryRouter>
    </QueryClientProvider>
  )

beforeEach(() => {
  auth.role = 'INSPECTOR'
  table.columns = []
  getWithPagination.mockReset().mockResolvedValue({ data: [] })
  get
    .mockReset()
    .mockImplementation((url: string, params?: { group?: keyof typeof TYPES }) =>
      Promise.resolve({ data: { data: url === '/appeals/types' && params?.group ? TYPES[params.group] : [] } })
    )
})

describe('ApplicationTable', () => {
  it('lists every HF, crane and attraction appeal in "Arizalar" for staff, whoever registered it', async () => {
    renderTable(RegistrationMode.OFFICIAL, '/applications?status=NEW&page=2')

    await waitFor(() => expect(listRequest()).toBeDefined())
    expect(listRequest()).toMatchObject({ group: 'PRIMARY', status: 'NEW', page: 2 })
    expect(listRequest()).not.toHaveProperty('mode')
  })

  it('keeps an applicant to the appeals they filed', async () => {
    auth.role = 'LEGAL'
    renderTable(RegistrationMode.OFFICIAL, '/applications')

    await waitFor(() => expect(listRequest()).toBeDefined())
    expect(listRequest()).toMatchObject({ group: 'PRIMARY', mode: 'OFFICIAL' })
  })

  it('lists every other type in "Ro\'yxatga olish"', async () => {
    renderTable(RegistrationMode.UNOFFICIAL, '/registrations')

    await waitFor(() => expect(listRequest()).toBeDefined())
    expect(listRequest()).toMatchObject({ group: 'OTHER' })
    expect(listRequest()).not.toHaveProperty('mode')
  })

  it('does not let a group or mode left in an old link cross the two lists', async () => {
    renderTable(RegistrationMode.OFFICIAL, '/applications?group=OTHER&mode=UNOFFICIAL')

    await waitFor(() => expect(listRequest()).toBeDefined())
    expect(listRequest()).toMatchObject({ group: 'PRIMARY' })
    expect(listRequest()).not.toHaveProperty('mode')
  })

  it("filters by type only among the list's own group", async () => {
    renderTable(RegistrationMode.OFFICIAL, '/applications')

    await waitFor(() => expect(typeOptions()).toHaveLength(2))
    expect(typeRequest()).toEqual({ group: 'PRIMARY' })
    expect(typeOptions()?.map((option) => option.id)).toEqual(['REGISTER_HF', 'DEREGISTER_CRANE'])
  })

  it('offers the other types in "Ro\'yxatga olish", without those the table never shows', async () => {
    renderTable(RegistrationMode.UNOFFICIAL, '/registrations')

    await waitFor(() => expect(typeOptions()).toHaveLength(1))
    expect(typeRequest()).toEqual({ group: 'OTHER' })
    expect(typeOptions()?.map((option) => option.id)).toEqual(['REGISTER_BOILER'])
  })
})
