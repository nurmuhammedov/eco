import {
  type ApplicationCardItem,
  ApplicationCategory,
  APPLICATIONS_DATA,
  MAIN_APPLICATION_BY_CATEGORY,
  MainApplicationCategory,
} from '@/entities/create-application'
import { filterParsers, useFilters } from '@/shared/hooks/use-filters'
import { useCallback, useMemo } from 'react'
import { useAuth } from '@/shared/hooks/use-auth'
import { UserRoles } from '@/shared/types/user'

/** Which cards a grid shows; the default shows them all */
export type CardFilter = (card: ApplicationCardItem) => boolean

const SHOW_ALL: CardFilter = () => true

/** Whether a tab would show any card at all, so an empty one can be left out */
export const hasShownCards = (category: ApplicationCategory, isCardShown: CardFilter = SHOW_ALL): boolean =>
  APPLICATIONS_DATA.some((card) => card.category === category && isCardShown(card))

/**
 * `openTabs`, when given, are the only tabs that can be active; a closed one asked for falls back to the first.
 * `isCardShown` leaves cards out, and with them a main card none of whose applications is left.
 */
export function useApplicationGrid(openTabs?: ApplicationCategory[], isCardShown: CardFilter = SHOW_ALL) {
  const { user } = useAuth()

  const { filters, setFilters } = useFilters({
    'selected-main-card': filterParsers.string(MainApplicationCategory.REGISTER),
    'active-application-tab': filterParsers.string(
      user?.role == UserRoles.INDIVIDUAL
        ? ApplicationCategory.EQUIPMENTS
        : user?.role == UserRoles.INSPECTOR
          ? ApplicationCategory.ILLEGAL_HF
          : user?.role == UserRoles.MANAGER
            ? ApplicationCategory.ILLEGAL_IRS
            : ApplicationCategory.HF
    ),
  })

  const activeTab = useMemo<ApplicationCategory | null>(() => {
    const requested = filters['active-application-tab'] as ApplicationCategory
    if (!openTabs || openTabs.includes(requested)) return requested
    return openTabs[0] ?? null
  }, [filters, openTabs])

  const selectedMainCard = useMemo<MainApplicationCategory | null>(
    () => filters['selected-main-card'] as MainApplicationCategory | null,
    [filters]
  )

  const handleChangeTab = useCallback(
    (tab: ApplicationCategory) =>
      setFilters((prev) => ({
        ...prev,
        'active-application-tab': tab,
        'selected-main-card': null,
      })),
    [setFilters]
  )

  const handleMainCardSelect = useCallback(
    (cardId: string) =>
      setFilters({
        'selected-main-card': filters['selected-main-card'] === cardId ? null : cardId,
      }),
    [filters, setFilters]
  )

  const mainCards = useMemo(() => {
    if (!activeTab) return []
    return (MAIN_APPLICATION_BY_CATEGORY[activeTab] ?? []).filter((main) =>
      APPLICATIONS_DATA.some((card) => card.category === activeTab && card.parentId === main.id && isCardShown(card))
    )
  }, [activeTab, isCardShown])

  const displayedSubCards = useMemo(() => {
    if (!activeTab) return []

    // If there are main cards for this category
    if (mainCards.length > 0) {
      // If a main card is selected, show its sub applications
      if (selectedMainCard) {
        return APPLICATIONS_DATA.filter(
          (card) => card.category === activeTab && card.parentId === selectedMainCard && isCardShown(card)
        )
      }
      return [] // No main card selected, show no applications
    }

    // If no main cards for this category, show all applications for the category with no parent
    return APPLICATIONS_DATA.filter((card) => card.category === activeTab && !card.parentId && isCardShown(card))
  }, [activeTab, selectedMainCard, mainCards, isCardShown])

  return {
    mainCards,
    activeTab,
    handleChangeTab,
    selectedMainCard,
    displayedSubCards,
    handleMainCardSelect,
  }
}
