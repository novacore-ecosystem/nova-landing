# OpenWolf

@.wolf/OPENWOLF.md

This project uses OpenWolf for context management. Read and follow .wolf/OPENWOLF.md every session. Check .wolf/cerebrum.md before generating code. Check .wolf/anatomy.md before reading files.
- Render and logic are separate files: a component with logic has a sibling `use<Name>.ts` hook (state, effects, queries, handlers) and only destructures it; split big hooks into small single-purpose hooks.
