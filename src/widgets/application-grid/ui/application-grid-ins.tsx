import React, { useMemo } from 'react'
import { MainCardsList } from './main-card-application'
import TabsLayout from '@/shared/layouts/ui/tabs-layout'
import { type CardFilter, hasShownCards, useApplicationGrid } from '../model/use-application-grid'
import ApplicationCard from '@/entities/create-application/ui/application-card'
import {
  APPLICATION_CATEGORIES,
  ApplicationCategory,
  isCardDisabled,
  isRegisteredInAppeals,
} from '@/entities/create-application'
import { useAuth } from '@/shared/hooks/use-auth'
import { UserRoles } from '@/shared/types/user'

/** The section the registration is made from: "Arizalar" or "Ro'yxatga olish" */
export type RegistrationSection = 'appeals' | 'registrations'

/**
 * What the law now lets be registered by application is registered from
 * "Arizalar", and everything else stays under "Ro'yxatga olish". In "Arizalar"
 * a card that cannot be used for now is left out rather than shown disabled.
 */
const CARD_FILTERS: Record<RegistrationSection, CardFilter> = {
  appeals: (card) => isRegisteredInAppeals(card.type) && !isCardDisabled(card),
  registrations: (card) => !isRegisteredInAppeals(card.type),
}

const roleTabs = (role?: UserRoles) =>
  role == UserRoles.INDIVIDUAL
    ? [
        {
          id: ApplicationCategory.EQUIPMENTS,
          name: 'Xavfli obyektlar va qurilmalar',
        },
      ]
    : role == UserRoles.INSPECTOR
      ? [
          {
            id: ApplicationCategory.ILLEGAL_HF,
            name: 'XICHO',
          },
          {
            id: ApplicationCategory.ILLEGAL_EQUIPMENTS,
            name: 'Xavfli obyektlar va qurilmalar',
          },
        ]
      : role == UserRoles.MANAGER
        ? [
            {
              id: ApplicationCategory.ILLEGAL_IRS,
              name: 'INM',
            },
            {
              id: ApplicationCategory.ILLEGAL_XRAY,
              name: 'Rentgen',
            },
          ]
        : APPLICATION_CATEGORIES

export const ApplicationsGridIns: React.FC<{ section?: RegistrationSection }> = ({ section = 'registrations' }) => {
  const { user } = useAuth()
  const isCardShown = CARD_FILTERS[section]
  // A tab left with no card of this section is left out too
  const tabs = useMemo(
    () => roleTabs(user?.role).filter((tab) => hasShownCards(tab.id, isCardShown)),
    [user?.role, isCardShown]
  )
  const openTabs = useMemo(() => tabs.map((tab) => tab.id), [tabs])

  const { activeTab, mainCards, selectedMainCard, handleMainCardSelect, handleChangeTab, displayedSubCards } =
    useApplicationGrid(openTabs, isCardShown)

  const hasMainCards = useMemo(() => mainCards.length > 0, [mainCards])
  const hasSubCards = useMemo(() => displayedSubCards.length > 0, [displayedSubCards])

  const renderEmptyState = () => {
    if (!hasMainCards) {
      return (
        <div className="py-12 text-center">
          <p className="text-slate-500">Bu toifada hozircha ro‘yxatga olish turlari mavjud emas!</p>
        </div>
      )
    }

    if (selectedMainCard && !hasSubCards) {
      return (
        <div className="py-12 text-center">
          <p className="text-slate-500">Tanlangan toifaga oid ro‘yxatga olish turlari mavjud emas!</p>
        </div>
      )
    }

    return null
  }

  const SubApplication = React.memo(() => {
    const gridClasses = 'grid grid-cols-1 lg:grid-cols-2 2xl:grid-cols-3 3xl:grid-cols-4 gap-4 pb-4'

    if (!hasSubCards) {
      return null
    }

    return (
      <div className={gridClasses}>
        {displayedSubCards.map((application) => (
          <ApplicationCard key={application.id} application={application} />
        ))}
      </div>
    )
  })

  SubApplication.displayName = 'SubApplication'

  if (tabs.length === 0) {
    return (
      <div className="py-12 text-center">
        <p className="text-slate-500">Bu bo‘limda hozircha ro‘yxatga olish turlari mavjud emas!</p>
      </div>
    )
  }

  return (
    <TabsLayout
      activeTab={activeTab ?? ''}
      defaultValue={activeTab ?? undefined}
      classNameTabList="px-4 py-6"
      tabs={tabs}
      classNameTrigger="text-base mx-0.5"
      className="3xl:font-semibold font-medium"
      onTabChange={(value) => handleChangeTab(value as ApplicationCategory)}
    >
      {activeTab && hasMainCards && (
        <MainCardsList cards={mainCards} selectedCard={selectedMainCard} onCardSelect={handleMainCardSelect} />
      )}

      <SubApplication />

      {activeTab && !hasSubCards && renderEmptyState()}
    </TabsLayout>
  )
}

ApplicationsGridIns.displayName = 'ApplicationsGrid'
