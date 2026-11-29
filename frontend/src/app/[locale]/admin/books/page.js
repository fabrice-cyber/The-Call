import BooksManager from '@/components/admin/BooksManager';

export default async function AdminBooks({ searchParams }) {
  const sp = await searchParams;
  return <BooksManager startNew={sp.new === '1'} />;
}
