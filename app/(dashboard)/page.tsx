import { Button } from '@/components/ui/button';
import { ArrowRight, Trophy, Users, Activity, Target, Shield, Zap, ChevronRight } from 'lucide-react';
import Link from 'next/link';

export default function HomePage() {
  return (
    <main className="min-h-screen">
      {/* Hero Section */}
      <section className="relative pt-24 pb-32 overflow-hidden">
        {/* Background Gradients */}
        <div className="absolute inset-0 bg-background" />
        <div className="absolute top-0 right-0 w-1/2 h-1/2 -translate-y-12 translate-x-12 rounded-full bg-primary/10 blur-3xl" />
        <div className="absolute bottom-0 left-0 w-1/2 h-1/2 translate-y-12 -translate-x-12 rounded-full bg-primary/5 blur-3xl" />
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto">
            <div className="inline-flex items-center rounded-full px-3 py-1 text-sm font-semibold bg-primary/10 text-primary mb-6 border border-primary/20 backdrop-blur-sm shadow-sm transition-all hover:bg-primary/20 cursor-pointer">
              <Trophy className="w-4 h-4 mr-2" />
              <span>Season 2026 is officially open!</span>
              <ChevronRight className="w-4 h-4 ml-1 opacity-70" />
            </div>
            
            <h1 className="text-5xl font-extrabold tracking-tight sm:text-7xl mb-6 bg-clip-text text-transparent bg-gradient-to-r from-foreground via-foreground to-muted-foreground leading-tight">
              Master the Court. <br />
              <span className="text-primary">Elevate Your Game.</span>
            </h1>
            
            <p className="mt-4 text-xl text-muted-foreground leading-relaxed sm:mt-6">
              The premier platform for professional and amateur Padel leagues. 
              Track your stats, organize matches seamlessly, and dominate the leaderboards 
              in an intuitive, premium ecosystem.
            </p>
            
            <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Link href="/sign-up">
                <Button size="lg" className="h-14 px-8 text-lg rounded-full font-semibold shadow-lg shadow-primary/25 hover:shadow-primary/40 transition-all hover:scale-105 active:scale-95">
                  Join the League
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
              <Link href="/dashboard">
                <Button size="lg" variant="outline" className="h-14 px-8 text-lg rounded-full font-semibold border-border bg-background/50 backdrop-blur-sm hover:bg-muted transition-all hover:scale-105 active:scale-95">
                  View Leaderboards
                </Button>
              </Link>
            </div>
          </div>
          
          {/* Dashboard Preview mockup */}
          <div className="mt-20 relative mx-auto max-w-5xl group">
            <div className="absolute -inset-1 bg-gradient-to-r from-primary to-primary/50 flex blur-md opacity-20 group-hover:opacity-30 transition duration-1000 group-hover:duration-200 rounded-xl"></div>
            <div className="relative rounded-xl border border-border/50 bg-card/50 backdrop-blur-md shadow-2xl overflow-hidden ring-1 ring-border">
              <div className="flex items-center px-4 py-3 border-b border-border/50 bg-muted/30">
                <div className="flex gap-2">
                  <div className="w-3 h-3 rounded-full bg-destructive/80"></div>
                  <div className="w-3 h-3 rounded-full bg-primary/80"></div>
                  <div className="w-3 h-3 rounded-full bg-chart-5/80"></div>
                </div>
              </div>
              <div className="p-8 grid md:grid-cols-3 gap-6">
                {[
                  { title: "Current Rank", value: "#4", label: "Pro Division", icon: Trophy, trend: "+2 this week" },
                  { title: "Match Win Rate", value: "68%", label: "25 Matches Played", icon: Activity, trend: "+5% vs last month" },
                  { title: "Power Rating", value: "2,450", label: "Top 12% in League", icon: Target, trend: "Rising" }
                ].map((stat, i) => (
                  <div key={i} className="bg-background/80 rounded-xl p-6 border border-border/50 shadow-sm hover:border-primary/50 transition-colors">
                    <div className="flex justify-between items-start mb-4">
                      <h3 className="text-sm font-medium text-muted-foreground">{stat.title}</h3>
                      <div className="p-2 bg-primary/10 rounded-lg text-primary">
                        <stat.icon className="w-5 h-5" />
                      </div>
                    </div>
                    <p className="text-4xl font-bold text-foreground mb-1">{stat.value}</p>
                    <p className="text-sm text-muted-foreground">{stat.label}</p>
                    <div className="mt-4 pt-4 border-t border-border/50">
                      <span className="text-xs font-medium text-chart-5">{stat.trend}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 bg-card w-full relative border-y border-border/50">
        <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-background to-background pointer-events-none"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-primary font-semibold tracking-wide uppercase text-sm mb-3">Professional Tools</h2>
            <h3 className="text-3xl md:text-5xl font-bold text-foreground mb-4">Everything you need to run your league</h3>
            <p className="text-muted-foreground text-lg">
              Ligue Connect provides a complete ecosystem for players, teams, and tournament organizers.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: Shield,
                title: 'Team Management',
                desc: 'Create, manage, and recruit for your team. Handle substitutions and attendance effortlessly.'
              },
              {
                icon: Zap,
                title: 'Real-time Scoring',
                desc: 'Log matches instantly. Live updates push to leaderboards so everyone stays in the loop.'
              },
              {
                icon: Users,
                title: 'Player Profiles',
                desc: 'Showcase your stats, match history, and achievements on a beautiful public profile.'
              }
            ].map((feature, idx) => (
              <div key={idx} className="group relative bg-background rounded-xl p-8 border border-border/50 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
                <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 rounded-xl transition-opacity duration-300"></div>
                <div className="relative">
                  <div className="flex items-center justify-center h-14 w-14 rounded-xl bg-primary/10 text-primary mb-6 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300">
                    <feature.icon className="h-7 w-7" />
                  </div>
                  <h4 className="text-xl font-semibold text-foreground mb-3">{feature.title}</h4>
                  <p className="text-muted-foreground leading-relaxed">
                    {feature.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 relative overflow-hidden bg-background">
        <div className="absolute inset-0 bg-primary/5"></div>
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative text-center">
          <h2 className="text-4xl font-bold text-foreground sm:text-5xl mb-6">
            Ready to hit the court?
          </h2>
          <p className="text-xl text-muted-foreground mb-10 max-w-2xl mx-auto">
            Join hundreds of players already competing on Ligue Connect. Create your profile in seconds and find your next match today.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
             <Link href="/sign-up">
              <Button
                size="lg"
                className="h-14 px-10 text-lg rounded-full font-bold shadow-xl shadow-primary/20 hover:scale-105 transition-transform"
              >
                Create Free Account
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
