import CategoriesManager from '@/components/admin/CategoriesManager';

export default async function AdminCategories({ searchParams }) {
  const sp = await searchParams;
  return <CategoriesManager startNew={sp.new === '1'} />;
}
