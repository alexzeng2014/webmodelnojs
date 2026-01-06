"use client"

/**
 * Admin Layout Entry Point
 * Wraps admin routes with the AdminLayout component
 */

import { AdminLayout } from "@/components/admin/admin-layout"

export default function Layout({ children }: { children: React.ReactNode }) {
  return <AdminLayout>{children}</AdminLayout>
}
