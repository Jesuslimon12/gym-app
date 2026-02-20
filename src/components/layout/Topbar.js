'use client'
import { useTranslations } from 'next-intl'
import { LogOut, ChevronDown } from 'lucide-react'
import { getInitials } from '@/lib/utils'
import LanguageSwitcher from './LanguageSwitcher'
import { Navbar, NavbarSection, NavbarSpacer } from '@/components/catalyst-ui-kit/navbar'
import { Avatar } from '@/components/catalyst-ui-kit/avatar'
import {
  Dropdown,
  DropdownButton,
  DropdownMenu,
  DropdownItem,
  DropdownLabel,
  DropdownDivider,
  DropdownHeader,
} from '@/components/catalyst-ui-kit/dropdown'

export default function Topbar({ profile, locale }) {
  const t = useTranslations('auth')

  async function handleLogout() {
    await fetch(`/${locale}/logout`, { method: 'POST' })
    window.location.href = `/${locale}/login`
  }

  return (
    <Navbar>
      <NavbarSpacer />
      <NavbarSection>
        <LanguageSwitcher locale={locale} />
        <Dropdown>
          <DropdownButton plain className="gap-2">
            <Avatar
              initials={getInitials(profile.first_name, profile.last_name)}
              className="bg-blue-600 text-white size-7"
            />
            <span className="text-sm font-medium text-zinc-700 max-sm:hidden">
              {profile.first_name}
            </span>
            <ChevronDown className="h-4 w-4 text-zinc-400" />
          </DropdownButton>
          <DropdownMenu anchor="bottom end">
            <DropdownHeader>
              <p className="text-sm font-medium text-zinc-800">
                {profile.first_name} {profile.last_name}
              </p>
              <p className="text-xs text-zinc-500 capitalize">{profile.role}</p>
            </DropdownHeader>
            <DropdownDivider />
            <DropdownItem onClick={handleLogout}>
              <LogOut data-slot="icon" className="text-red-500" />
              <DropdownLabel className="text-red-600">{t('logout')}</DropdownLabel>
            </DropdownItem>
          </DropdownMenu>
        </Dropdown>
      </NavbarSection>
    </Navbar>
  )
}
