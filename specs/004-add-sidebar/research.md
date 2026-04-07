# Research Notes: Sidebar Architecture

## Core Technology Selection

**Decision**: Native responsive CSS + `components/ui/button`
**Rationale**: Your explicitly stated requirement was to avoid creating complex UIs. Introducing a massive new Shadcn UI `<Sidebar>` abstraction would over-engineer the layout. The current `layout.tsx` already uses a functional native Tailwind CSS implementation for a responsive sidebar that just needs to be refitted with the new global navigation destinations.
**Alternatives considered**: 
- `shadcn/ui` latest `<Sidebar>` component release: Rejected due to significant boilerplate and potential over-complexity for a simple SaaS menu.
- A custom React context-driven sidebar: Rejected, client state (`useState`) in `layout.tsx` is sufficient.

## Icon Selection (Lucide React)

Mapping the requested routes to standard recognized Lucide icons:
- Dashboard: `LayoutDashboard`
- Matches: `Swords` (Padel match metaphor)
- Team: `Users`
- Settings: `Settings`
- Profile: `User`

No `[NEEDS CLARIFICATION]` tags remain for the domain definitions.
