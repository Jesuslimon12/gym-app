'use client'
import { useState } from 'react'
import { useTranslations } from 'next-intl'
import { Table, Thead, Th, Tbody, Tr, Td } from '@/components/ui/Table'
import Button from '@/components/ui/Button'
import { Input, InputGroup } from '@/components/catalyst-ui-kit/input'
import { formatDate, formatCurrency } from '@/lib/utils'
import { Plus, Search, ChevronDown, ChevronRight } from 'lucide-react'
import SaleFormModal from './SaleFormModal'

function SaleRow({ sale, locale, t }) {
  const [expanded, setExpanded] = useState(false)
  const clientName = sale.profiles
    ? `${sale.profiles.first_name} ${sale.profiles.last_name}`
    : t('noClient')

  return (
    <>
      <Tr>
        <Td>
          <button
            onClick={() => setExpanded(!expanded)}
            className="flex items-center gap-1 text-zinc-600 hover:text-zinc-800"
          >
            {expanded
              ? <ChevronDown className="h-4 w-4" />
              : <ChevronRight className="h-4 w-4" />}
            {sale.product_sale_items?.length ?? 0} {t('items')}
          </button>
        </Td>
        <Td className="text-zinc-600">{clientName}</Td>
        <Td className="font-semibold text-zinc-800">{formatCurrency(sale.total_amount)}</Td>
        <Td className="text-zinc-600">{formatDate(sale.sold_at, locale)}</Td>
        <Td className="text-zinc-500 max-w-xs truncate">{sale.notes ?? '—'}</Td>
      </Tr>
      {expanded && sale.product_sale_items?.map((item, i) => (
        <Tr key={i} className="bg-zinc-50/50">
          <Td colSpan={5}>
            <div className="pl-8 flex items-center gap-6 text-sm text-zinc-600">
              <span className="font-medium text-zinc-700">{item.products?.name}</span>
              <span>{item.quantity} × {formatCurrency(item.unit_price)}</span>
              <span className="font-semibold">{formatCurrency(item.subtotal)}</span>
            </div>
          </Td>
        </Tr>
      ))}
    </>
  )
}

export default function SalesTable({ sales, products, clients, locale }) {
  const t = useTranslations('sales')
  const tc = useTranslations('common')
  const [search, setSearch] = useState('')
  const [showModal, setShowModal] = useState(false)

  const filtered = sales.filter((s) => {
    if (!search) return true
    const q = search.toLowerCase()
    const clientName = s.profiles
      ? `${s.profiles.first_name} ${s.profiles.last_name}`.toLowerCase()
      : ''
    return clientName.includes(q)
  })

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <InputGroup className="flex-1 max-w-sm">
          <Search data-slot="icon" className="h-4 w-4" />
          <Input
            type="text"
            placeholder="Buscar por cliente..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </InputGroup>
        <Button onClick={() => setShowModal(true)}>
          <Plus className="h-4 w-4" />
          {t('new')}
        </Button>
      </div>

      <Table>
        <Thead>
          <tr>
            <Th>{t('items')}</Th>
            <Th>{t('client')}</Th>
            <Th>{t('total')}</Th>
            <Th>{t('soldAt')}</Th>
            <Th>{t('notes')}</Th>
          </tr>
        </Thead>
        <Tbody>
          {filtered.length === 0 ? (
            <Tr>
              <Td colSpan={5} className="text-center text-zinc-500 py-10">
                {search ? tc('noResults') : t('noSales')}
              </Td>
            </Tr>
          ) : (
            filtered.map((sale) => (
              <SaleRow key={sale.id} sale={sale} locale={locale} t={t} />
            ))
          )}
        </Tbody>
      </Table>

      <SaleFormModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        products={products}
        clients={clients}
      />
    </div>
  )
}
