import SermonsManager from '@/components/admin/SermonsManager';

export default async function AdminSermons({ searchParams }) {
  const sp = await searchParams;
  return <SermonsManager startNew={sp.new === '1'} />;
}
