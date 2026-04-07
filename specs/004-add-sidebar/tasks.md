# Implementation Tasks: add-sidebar

**Spec**: [spec.md](./spec.md) | **Plan**: [plan.md](./plan.md)
**Total Tasks**: 7
**Parallel Opportunities**: Phase 4 Mobile Logic

## Execution Strategy

1. **MVP First:** Phase 3 delivers the US1 desktop sidebar functionality. This MVP can be independently deployed and demonstrated.
2. **Incremental Delivery:** Following MVP, Phase 4 addresses mobile UX.
3. **Polish Lastly:** Final styling hooks for active pathways are addressed last so they don't block core navigation.

---

## Phase 1: Setup

*(Minor preparatory checks for file assets before implementation begins)*

- [ ] T001 Verify Lucide React icons `LayoutDashboard`, `Swords`, `Users`, `Settings`, and `User` are available to be imported in `app/(dashboard)/layout.tsx`.

## Phase 2: Foundational

*(Structural layout preparation before implementing stories)*

- [ ] T002 Verify responsive wrapper structure (`flex-col`, `lg:block`) exists around the main layout in `app/(dashboard)/layout.tsx`.

## Phase 3: Global Navigation Access (US1)

**Story Goal:** Users should be able to access main areas of the platform from any view using a persistent sidebar navigation menu.
**Independent Test Criteria:** Can be fully tested by verifying that clicking sidebar links navigates the user directly to the correct top-level views.

- [ ] T003 [US1] Define updated `navItems` array representing (Dashboard, Matches, Team, Settings, Profile) complete with label, href, and mapped Lucide icon arrays inside `app/(dashboard)/layout.tsx`.
- [ ] T004 [US1] Rebuild the sidebar `<aside>` HTML UI mapping over `navItems` rendering standard anchor/button implementations using native Tailwind classes in `app/(dashboard)/layout.tsx`.

## Phase 4: Mobile Responsive Navigation (US2)

**Story Goal:** Users on mobile devices should access the sidebar via a collapsible menu, ensuring screen real estate prioritizes content.
**Independent Test Criteria:** Can be fully tested by shrinking the viewport to mobile dimensions and opening/closing the hamburger menu to reveal the sidebar.

- [ ] T005 [P] [US2] Ensure an `isSidebarOpen` React state exists and wire a Hamburger `<Menu>` header button to toggle it in `app/(dashboard)/layout.tsx`.
- [ ] T006 [P] [US2] Enhance the sidebar `<aside>` wrapper with responsive CSS transition logic (`-translate-x-full` vs `translate-x-0` coupled with z-index logic) tied directly to the `isSidebarOpen` state in `app/(dashboard)/layout.tsx`.

## Phase 5: Polish & Cross-Cutting Concerns

- [ ] T007 Integrate `usePathname()` logic to dynamically apply `variant="secondary"` (or similar active indicator class) to the currently matched routes in `app/(dashboard)/layout.tsx`.
