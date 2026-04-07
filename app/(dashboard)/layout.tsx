'use client';

import Link from 'next/link';
import { useState, Suspense } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { 
  Disc3, 
  Home, 
  LogOut, 
  Menu, 
  Users, 
  Settings, 
  Activity,
  Shield,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { signOut } from '@/app/(login)/actions';
import { User } from '@/lib/db/schema';
import useSWR, { mutate } from 'swr';

const fetcher = (url: string) => fetch(url).then((res) => res.json());

function UserMenu() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { data: user } = useSWR<User>('/api/user', fetcher);
  const router = useRouter();

  async function handleSignOut() {
    await signOut();
    mutate('/api/user');
    router.push('/');
  }

  if (!user) {
    return (
      <Button asChild className="rounded-full">
        <Link href="/sign-up">S'inscrire</Link>
      </Button>
    );
  }

  return (
    <DropdownMenu open={isMenuOpen} onOpenChange={setIsMenuOpen}>
      <DropdownMenuTrigger>
        <Avatar className="cursor-pointer size-9">
          <AvatarImage alt={user.name || ''} />
          <AvatarFallback>
            {user.email
              .split(' ')
              .map((n) => n[0])
              .join('')}
          </AvatarFallback>
        </Avatar>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="flex flex-col gap-1">
        <DropdownMenuItem className="cursor-pointer" asChild>
          <Link href="/dashboard" className="flex w-full items-center">
            <Home className="mr-2 h-4 w-4" />
            <span>Tableau de bord</span>
          </Link>
        </DropdownMenuItem>
        <form action={handleSignOut} className="w-full">
          <button type="submit" className="flex w-full">
            <DropdownMenuItem className="w-full flex-1 cursor-pointer">
              <LogOut className="mr-2 h-4 w-4" />
              <span>Se déconnecter</span>
            </DropdownMenuItem>
          </button>
        </form>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function Header({ toggleMobile, toggleDesktop, isDesktopOpen }: { toggleMobile: () => void, toggleDesktop: () => void, isDesktopOpen: boolean }) {
  const pathname = usePathname();
  const isRootPage = pathname === '/';

  return (
    <header className="border-b border-border bg-background sticky top-0 z-50 h-[73px] flex items-center">
      <div className="w-full mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
        <div className="flex items-center gap-2">
          {/* Mobile hamburger */}
          {!isRootPage && (
            <Button variant="ghost" size="icon" className="md:hidden" onClick={toggleMobile}>
              <Menu className="h-5 w-5" />
              <span className="sr-only">Basculer le menu mobile</span>
            </Button>
          )}

          {/* Desktop Sidebar Toggle */}
          {!isRootPage && (
            <Button variant="ghost" size="icon" className="hidden md:flex" onClick={toggleDesktop}>
              <Menu className="h-5 w-5 text-muted-foreground" />
              <span className="sr-only">Basculer la barre latérale</span>
            </Button>
          )}

          <Link href="/" className="flex items-center ml-2">
            <Disc3 className="h-7 w-7 text-primary" />
            <span className="ml-2 text-xl font-semibold text-foreground">Ligue Connect</span>
          </Link>
        </div>
        <div className="flex items-center space-x-4">
          <Suspense fallback={<div className="h-9" />}>
            <UserMenu />
          </Suspense>
        </div>
      </div>
    </header>
  );
}

export default function Layout({ children }: { children: React.ReactNode }) {
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isDesktopOpen, setIsDesktopOpen] = useState(true);
  const pathname = usePathname();
  const isRootPage = pathname === '/';

  const navItems = [
    { href: '/dashboard', icon: Users, label: 'Équipe' },
    { href: '/dashboard/general', icon: Settings, label: 'Général' },
    { href: '/dashboard/activity', icon: Activity, label: 'Activité' },
    { href: '/dashboard/security', icon: Shield, label: 'Sécurité' }
  ];

  return (
    <section className="flex flex-col min-h-screen bg-background">
      <Header 
        toggleMobile={() => setIsMobileOpen(!isMobileOpen)} 
        toggleDesktop={() => setIsDesktopOpen(!isDesktopOpen)} 
        isDesktopOpen={isDesktopOpen} 
      />
      
      <div className="flex flex-1 overflow-hidden relative">
        {/* Mobile Sidebar Overlay */}
        {isMobileOpen && !isRootPage && (
          <div 
            className="fixed inset-0 bg-black/50 z-40 md:hidden top-[73px]" 
            onClick={() => setIsMobileOpen(false)} 
          />
        )}
        
        {/* Sidebar */}
        {!isRootPage && (
          <aside
            className={`bg-background md:bg-muted/30 border-r border-border flex flex-col
              fixed inset-y-0 left-0 z-40 top-[73px] md:top-0 h-[calc(100vh-73px)] md:h-auto md:relative
              transition-all duration-300 ease-in-out
              ${isMobileOpen ? 'translate-x-0 w-64' : '-translate-x-full w-64'}
              md:translate-x-0 ${isDesktopOpen ? 'md:w-64' : 'md:w-20'}
            `}
          >
            <nav className="flex-1 overflow-y-auto p-4 space-y-2">
              {navItems.map((item) => {
                const isActive = pathname === item.href || (pathname.startsWith(item.href) && item.href !== '/dashboard');
                
                return (
                  <Link key={item.href} href={item.href} passHref>
                    <Button
                      variant={isActive ? 'secondary' : 'ghost'}
                      className={`shadow-none w-full flex ${isDesktopOpen ? 'justify-start' : 'md:justify-center justify-start'} ${!isDesktopOpen && 'md:px-0'}`}
                      onClick={() => setIsMobileOpen(false)}
                      title={!isDesktopOpen ? item.label : undefined}
                    >
                      <item.icon className={`h-5 w-5 ${isDesktopOpen ? 'mr-3' : 'md:mr-0 mr-3'}`} />
                      <span className={`${isDesktopOpen ? 'block' : 'md:hidden block'}`}>{item.label}</span>
                    </Button>
                  </Link>
                );
              })}
            </nav>
          </aside>
        )}

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto bg-background focus:outline-none">
          {children}
        </main>
      </div>
    </section>
  );
}
