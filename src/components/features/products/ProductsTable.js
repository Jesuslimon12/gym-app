'use client'
import { useState } from 'react'
import { useTranslations } from 'next-intl'
import { useRouter } from 'next/navigation'
import { Table, Thead, Th, Tbody, Tr, Td } from '@/components/ui/Table'
import Badge from '@/components/ui/Badge'
import Button from '@/components/ui/Button'
import { Input, InputGroup } from '@/components/catalyst-ui-kit/input'
import { formatCurrency } from '@/lib/utils'
import { Plus, Pencil, PowerOff, Search } from 'lucide-react'
import ProductFormModal from './ProductFormModal'
import { deleteProduct } from '@/lib/actions/products'

function StockBadge({ stock, t }) {
  if (stock === 0) return <Badge variant="red">{t('outOfStock')}</Badge>
  if (stock <= 5) return <Badge variant="yellow">{stock} — {t('lowStock')}</Badge>
  return <span className="text-sm text-zinc-700">{stock}</span>
}

export default function ProductsTable({ products }) {
  const t = useTranslations('products')
  const tc = useTranslations('common')
  const router = useRouter()
  const [search, setSearch] = useState('')
  const [createOpen, setCreateOpen] = useState(false)
  const [editProduct, setEditProduct] = useState(null)

  const filtered = products.filter((p) =>
    !search || p.name.toLowerCase().includes(search.toLowerCase())
  )

  async function handleDeactivate(id) {
    await deleteProduct(id)
    router.refresh()
  }

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <InputGroup className="flex-1 max-w-sm">
          <Search data-slot="icon" className="h-4 w-4" />
          <Input
            type="text"
            placeholder="Buscar producto..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </InputGroup>
        <Button onClick={() => setCreateOpen(true)}>
          <Plus className="h-4 w-4" />
          {t('new')}
        </Button>
      </div>

      <Table>
        <Thead>
          <tr>
            <Th>{t('name')}</Th>
            <Th>{t('description')}</Th>
            <Th>{t('price')}</Th>
            <Th>{t('stock')}</Th>
            <Th>{t('status')}</Th>
            <Th></Th>
          </tr>
        </Thead>
        <Tbody>
          {filtered.length === 0 ? (
            <Tr>
              <Td colSpan={6} className="text-center text-zinc-500 py-10">
                {search ? tc('noResults') : t('noProducts')}
              </Td>
            </Tr>
          ) : (
            filtered.map((product) => (
              <Tr key={product.id}>
                <Td>
                  <p className="font-medium text-zinc-800">{product.name}</p>
                </Td>
                <Td className="text-zinc-500 max-w-xs truncate">{product.description ?? '—'}</Td>
                <Td className="font-semibold text-zinc-800">{formatCurrency(product.price)}</Td>
                <Td><StockBadge stock={product.stock} t={t} /></Td>
                <Td>
                  <Badge variant={product.is_active ? 'green' : 'gray'}>
                    {product.is_active ? tc('active') : tc('inactive')}
                  </Badge>
                </Td>
                <Td>
                  <div className="flex items-center gap-2">
                    <Button variant="ghost" size="sm" onClick={() => setEditProduct(product)}>
                      <Pencil className="h-4 w-4" />
                    </Button>
                    {product.is_active && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDeactivate(product.id)}
                        className="text-red-500 hover:text-red-700"
                      >
                        <PowerOff className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </Td>
              </Tr>
            ))
          )}
        </Tbody>
      </Table>

      <ProductFormModal isOpen={createOpen} onClose={() => setCreateOpen(false)} />
      <ProductFormModal isOpen={!!editProduct} onClose={() => setEditProduct(null)} product={editProduct} />
    </div>
  )
}
