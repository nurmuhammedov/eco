import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useForm, type UseFormReturn } from 'react-hook-form'
import { Form } from '@/shared/components/ui/form'
import { hfFilesSetToForm, type HfAppealFiles } from '@/entities/create-application/schemas/hf-appeal-files'
import { HF_CATEGORY_MODE, HfCategoryFilesSection } from './hf-category-files-section'

vi.mock('@/shared/api/dictionaries', () => ({
  useHazardousFacilityCategoryDictionarySelect: () => ({ data: [{ id: 7, name: 'Kimyo' }] }),
}))

const PHOTO = 'files/mygov/hf/2026/october/27/1793101731394.zip'
const PHOTO_LABEL = 'Xavfli ishlab chiqarish obyektining umumiy ko‘rinishidagi fotosuratlar'

interface Values {
  categoryMode?: (typeof HF_CATEGORY_MODE)[keyof typeof HF_CATEGORY_MODE]
  categoryId?: string
  multiCategoryIds?: string[]
  hfAppealFilesDto?: Record<string, HfAppealFiles>
}

interface HarnessProps {
  isUpdate: boolean
  unassignedFiles?: HfAppealFiles
  onForm?: (form: UseFormReturn<Values>) => void
}

/** The section as the facility form holds it, with its single sector already chosen */
const Harness = ({ isUpdate, unassignedFiles, onForm }: HarnessProps) => {
  const form = useForm<Values>({
    defaultValues: {
      categoryMode: HF_CATEGORY_MODE.SINGLE,
      categoryId: '7',
      multiCategoryIds: [],
      hfAppealFilesDto: {},
    },
  })
  onForm?.(form)

  return (
    <Form {...form}>
      <HfCategoryFilesSection
        form={form}
        requireMandatory={!isUpdate}
        isUpdate={isUpdate}
        unassignedFiles={unassignedFiles}
      />
    </Form>
  )
}

const renderSection = (props: HarnessProps) =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <Harness {...props} />
    </QueryClientProvider>
  )

describe('the facility photographs in the HF files section', () => {
  it('show on an edit with the file a MyGov facility came with, and stay in the values sent back', async () => {
    let form: UseFormReturn<Values> | undefined
    // A MyGov facility has no category: its loose files go to the sector the edit picks
    renderSection({
      isUpdate: true,
      unassignedFiles: hfFilesSetToForm({
        photoPath: { path: PHOTO, number: null, expiryDate: null, uploadDate: null },
      }),
      onForm: (value) => (form = value),
    })

    expect(screen.getByText(PHOTO_LABEL)).toBeInTheDocument()
    expect(await screen.findByText('1793101731394.zip')).toBeInTheDocument()
    expect(form?.getValues('hfAppealFilesDto')?.['7']?.photoPath).toBe(PHOTO)
  })

  it('take pictures as well as PDFs, while the other files stay PDF only', () => {
    const { container } = renderSection({ isUpdate: true })
    const accepts = Array.from(container.querySelectorAll('input[type="file"]'), (input) =>
      input.getAttribute('accept')
    )

    expect(accepts.filter((accept) => accept === 'image/*,application/pdf')).toHaveLength(1)
    expect(accepts.filter((accept) => accept === 'application/pdf')).toHaveLength(accepts.length - 1)
  })

  it('are not asked for at registration', () => {
    renderSection({ isUpdate: false })

    expect(screen.getByText('Loyiha ekspertiza xulosasi (LH)')).toBeInTheDocument()
    expect(screen.queryByText(PHOTO_LABEL)).not.toBeInTheDocument()
  })
})
