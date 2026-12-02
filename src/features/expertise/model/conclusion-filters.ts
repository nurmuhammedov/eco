import type { ISearchParams, UrlParams } from '@/shared/types'

/**
 * What the conclusions list is filtered by, read off the address bar: the type
 * tab, the declaration period and the column filters, but not the page. The
 * Excel export takes the same set and puts every page of it in the file, so the
 * list and the export both read it from here and cannot drift apart.
 */
export const conclusionFilters = ({
  page: _page,
  size: _size,
  tab = 'ALL',
  periodType = 'CURRENT',
  ...rest
}: UrlParams): ISearchParams => ({
  type: tab === 'ALL' ? null : tab,
  // Only the declarations keep their old ones apart
  periodType: tab === 'XD' ? periodType : 'CURRENT',
  ...rest,
})
