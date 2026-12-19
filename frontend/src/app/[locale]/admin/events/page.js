import EventsManager from '@/components/admin/EventsManager';

export default async function AdminEvents({ searchParams }) {
  const sp = await searchParams;
  return <EventsManager startNew={sp.new === '1'} />;
}
