import { getTranslations } from 'next-intl/server'
import { getProducts } from '@/lib/queries/products'
import ProductsTable from '@/components/features/products/ProductsTable'

export default async function ProductsPage({ params }) {
  const { locale } = await params
  const [products, t] = await Promise.all([
    getProducts({ includeInactive: true }),
    getTranslations('products'),
  ])

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-800 mb-6">{t('title')}</h1>
      <ProductsTable products={products} locale={locale} />
    </div>
  )
}
