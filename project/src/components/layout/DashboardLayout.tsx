import { type ReactNode } from 'react';
import AppShell from './AppShell';

interface DashboardLayoutProps {
  children: ReactNode;
  title?: string;
  subtitle?: string;
  showSearch?: boolean;
}
export default function DashboardLayout({children,title,subtitle}: DashboardLayoutProps) {
  return <AppShell><header className="app-page-heading"><h1>{title}</h1>{subtitle && <p>{subtitle}</p>}</header><div className="app-content">{children}</div></AppShell>;
}
