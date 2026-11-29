import { getDictionary } from '@/i18n/dictionaries';
import AdminShell from '@/components/admin/AdminShell';

export async function generateMetadata({ params }) {
  const { locale } = await params;
  return { title: getDictionary(locale).admin.title, robots: { index: false, follow: false } };
}

export default async function AdminLayout({ children, params }) {
  const { locale } = await params;
  const dict = getDictionary(locale);
  return <AdminShell locale={locale} dict={dict.admin}>{children}</AdminShell>;
}
