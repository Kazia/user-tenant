'use client';

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { User } from '@/lib/db/schema';
import useSWR from 'swr';
import { Suspense } from 'react';
import { Activity, Shield, Settings } from 'lucide-react';
import Link from 'next/link';

const fetcher = (url: string) => fetch(url).then((res) => res.json());

function DashboardContentSkeleton() {
  return (
    <div className="grid gap-6 md:grid-cols-3">
      {[1, 2, 3].map((i) => (
        <Card key={i} className="h-[140px]">
          <CardHeader>
            <div className="h-5 w-32 bg-muted rounded animate-pulse"></div>
          </CardHeader>
          <CardContent>
            <div className="h-4 w-48 bg-muted rounded animate-pulse"></div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function DashboardContent() {
  const { data: user } = useSWR<User>('/api/user', fetcher);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-foreground">
          Bienvenue{user?.name ? `, ${user.name}` : ''} 👋
        </h2>
        <p className="text-muted-foreground mt-1">
          Voici votre tableau de bord. Gérez votre compte depuis les options ci-dessous.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Link href="/dashboard/general">
          <Card className="hover:border-primary/50 transition-colors cursor-pointer">
            <CardHeader className="flex flex-row items-center gap-3">
              <Settings className="h-5 w-5 text-muted-foreground" />
              <CardTitle className="text-base">Général</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Modifier votre nom et adresse e-mail.
              </p>
            </CardContent>
          </Card>
        </Link>

        <Link href="/dashboard/activity">
          <Card className="hover:border-primary/50 transition-colors cursor-pointer">
            <CardHeader className="flex flex-row items-center gap-3">
              <Activity className="h-5 w-5 text-muted-foreground" />
              <CardTitle className="text-base">Activité</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Consultez l'historique de vos actions récentes.
              </p>
            </CardContent>
          </Card>
        </Link>

        <Link href="/dashboard/security">
          <Card className="hover:border-primary/50 transition-colors cursor-pointer">
            <CardHeader className="flex flex-row items-center gap-3">
              <Shield className="h-5 w-5 text-muted-foreground" />
              <CardTitle className="text-base">Sécurité</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Modifier votre mot de passe et gérer votre compte.
              </p>
            </CardContent>
          </Card>
        </Link>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <section className="flex-1 p-4 lg:p-8">
      <h1 className="text-lg lg:text-2xl font-medium mb-6">Tableau de bord</h1>
      <Suspense fallback={<DashboardContentSkeleton />}>
        <DashboardContent />
      </Suspense>
    </section>
  );
}
