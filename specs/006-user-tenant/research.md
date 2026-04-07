# Research & Decisions

No `NEEDS CLARIFICATION` tags were present in the spec.
The decision is to execute a structural removal of all "Team" layers and remap authorization middleware (`withTeam`) to purely check `validatedActionWithUser`.
