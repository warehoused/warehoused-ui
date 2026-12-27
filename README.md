# Warehoused UI

Dashboard components and 3D models for Warehoused. Presentational only: no requests and no application state.

```sh
pnpm install
pnpm storybook
```

## Use

```sh
pnpm add https://github.com/warehoused/warehoused-ui/releases/download/v0.2.0/ui.tgz
```

```css
@import 'tailwindcss';
@import '@warehoused/ui/theme.css';
@source '../node_modules/@warehoused/ui/dist';
```

```tsx
import { Badge, Panel } from '@warehoused/ui';
import { Truck, Warehouse } from '@warehoused/ui/models';
```

Models are built in code from coloured primitives and merged, so one truck or building costs one draw call. There are no model files to load. `Mesher` is exported for building your own.

## Release

Change `version` in `package.json`, merge, then push a matching tag such as `v0.2.0`. The workflow attaches `ui.tgz` to a GitHub release.
