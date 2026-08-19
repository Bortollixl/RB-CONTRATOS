import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { Sidebar } from '@/components/layout/Sidebar'
import { ClientLayout } from '@/components/layout/ClientLayout'

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const sb = await createClient()
  const { data: { user } } = await sb.auth.getUser()
  if (!user) redirect('/login')
  return (
    <ClientLayout>
      <div className="min-h-screen bg-[#f4f6f5]">
        <Sidebar user={user}/>
        <main className="ml-[280px] min-h-screen">{children}</main>
      </div>
    </ClientLayout>
  )
}
