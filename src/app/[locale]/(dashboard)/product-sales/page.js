import { getTranslations } from 'next-intl/server'
import { getProductSales, getProducts } from '@/lib/queries/products'
import { getClients } from '@/lib/queries/clients'
import SalesTable from '@/components/features/product-sales/SalesTable'

export default async function ProductSalesPage({ params }) {
  const { locale } = await params
  const [sales, products, clients, t] = await Promise.all([
    getProductSales(),
    getProducts({ includeInactive: false }),
    getClients(),
    getTranslations('sales'),
  ])

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-800 mb-6">{t('title')}</h1>
      <SalesTable sales={sales} products={products} clients={clients} locale={locale} />
    </div>
  )
}
