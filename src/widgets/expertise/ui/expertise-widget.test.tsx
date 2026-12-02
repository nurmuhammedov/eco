import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import ExpertiseWidget from './expertise-widget'

const { downloadFile, saveBlob } = vi.hoisted(() => ({ downloadFile: vi.fn(), saveBlob: vi.fn() }))

vi.mock('@/shared/api/api-client', () => ({ apiClient: { downloadFile } }))
vi.mock('@/shared/lib/save-blob', () => ({ saveBlob }))
vi.mock('@/shared/hooks/use-auth', () => ({ useAuth: () => ({ user: { role: 'CHAIRMAN' } }) }))
// The tab counts and the list fetch on their own; only the export is under test
vi.mock('@/shared/hooks', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/shared/hooks')>()),
  useData: () => ({ data: undefined }),
}))
vi.mock('@/features/expertise/ui/conclusion-table', () => ({ ConclusionsTable: () => null }))

const exportFrom = async (url: string) => {
  render(
    <MemoryRouter initialEntries={[url]}>
      <ExpertiseWidget />
    </MemoryRouter>
  )

  await userEvent.click(screen.getByRole('button', { name: 'Excelga yuklash' }))
  await waitFor(() => expect(saveBlob).toHaveBeenCalled())
}

beforeEach(() => {
  downloadFile.mockReset().mockResolvedValue({ data: new Blob() })
  saveBlob.mockReset()
})

describe('ExpertiseWidget export', () => {
  it('exports the open type with its period and column filters, every page of it', async () => {
    await exportFrom('/expertise?tab=XD&periodType=OLD&legalName=Ekspert&page=3&size=20')

    expect(downloadFile).toHaveBeenCalledExactlyOnceWith('/conclusions/export/excel', {
      type: 'XD',
      periodType: 'OLD',
      legalName: 'Ekspert',
    })
    expect(saveBlob).toHaveBeenCalledWith(
      expect.any(Blob),
      expect.stringMatching(/^Xulosalar \(\d\d\.\d\d\.\d{4}\)\.xlsx$/)
    )
  })

  it('exports every type from the "Barchasi" tab', async () => {
    await exportFrom('/expertise?customerTin=301234567')

    expect(downloadFile).toHaveBeenCalledExactlyOnceWith('/conclusions/export/excel', {
      type: null,
      periodType: 'CURRENT',
      customerTin: 301234567,
    })
  })
})
