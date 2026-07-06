# UAM Project UI Design Guidelines

Whenever creating or modifying UI components in this project, adhere strictly to the following minimalist design language established for the UAM frontend:

## Layout & Architecture
- **Soft Geometry**: Use generous roundings like `rounded-xl`, `rounded-2xl`, and `rounded-full` for inputs, cards, and buttons.
- **Minimalist Depth**: Avoid hard, thick borders. Instead, rely on `shadow-sm` or `shadow-md` for elevation, and `border-gray-100` or `border-gray-200` for subtle definition.
- **Micro-interactions**: Consistently apply `transition-all duration-300` or `transition-colors` to buttons, rows, and interactive elements.

## Modals & Drawers
- Avoid default browser dialogs or clunky boxy modals. 
- State changes (Add/Edit/Purge) should be managed via floating modal overlays (`fixed inset-0 z-[100] ... max-w-2xl bg-white rounded-2xl shadow-2xl`) or sleek slide-in right panels.
- Include a backdrop blur (`bg-gray-900/40 backdrop-blur-sm`).

## Data Tables & Actions
- **Batch Action Bars**: Hide batch actions by default. Only show a floating, animated "Batch Action Bar" when table rows are explicitly selected.
- **Table Headers**: Make column headers subtle but readable by using small, uppercase text with letter-spacing (`text-[12px] font-semibold text-gray-500 uppercase tracking-wider`).
- **Status Pills**: Use soft background colors paired with vibrant text for statuses (e.g., `bg-green-50 text-green-700` for Active).

## Colors & Aesthetics
- Base UI background is primarily white with `bg-gray-50` or `bg-gray-50/50` used to distinct functional areas (like headers or input fields).
- Primary confirmation actions default to a sleek `bg-black hover:bg-gray-800` rather than bright brand colors, except when context dictates otherwise (e.g., Red for destructive "Purge", Green for "Enable").
