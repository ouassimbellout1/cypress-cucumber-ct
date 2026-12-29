# Changelog

## Unreleased

### Added

- Framework-independent Universal Mount registry, dispatcher, and automatic or explicit renderer selection.
- Public `configureMount`, `registerMountAdapter` and `getActiveMountAdapter` APIs.
- Named React, Vue, Svelte, Stencil and Angular adapters, with a functional custom renderer example.
- Native HTML mounting and per-test cleanup with registry isolation across Cypress specs and reruns.
- Dedicated Node `/cucumber` entry and source-mapped feature transformations in Vite.
- Unit, browser integration, Cucumber reporting, and package-consumer validation.
- Format-specific TypeScript declarations for ESM (`.d.ts`) and CommonJS (`.d.cts`).

### Changed

- One Core installation owns the Cypress mount commands across ESM and CommonJS modules.
- Specialized legacy registration helpers remain available, retain HTML-string routing, and are documented as deprecated.
- Registered adapter names must be unique per spec. Ambiguous automatic selection requires explicit configuration.
- Angular is validated with its official Webpack devServer and Badeball Webpack loader. Framework dependencies remain in the consumer projects.
- CI runs unit tests, the packed consumer, Cypress integration, framework examples and report checks before publishing. A successful push to `main` publishes automatically; `workflow_dispatch` can request publication manually.
- A package version set ahead of the latest npm version is published as requested. Otherwise, Conventional Commit messages select a major, minor or patch increment; manual releases can choose the increment in `workflow_dispatch`.

### Known limitations

- Svelte's official Cypress component integration is alpha and may log `lifecycle_double_unmount` on consecutive mounts.
- Some third-party dependency source maps omit source content. Cucumber step definition locations are validated in the examples.
- Cross-framework replacement within a test requires the active renderer to dispose its component first.
