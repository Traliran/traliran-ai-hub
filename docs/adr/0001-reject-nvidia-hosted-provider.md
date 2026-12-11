# ADR 0001: Reject the NVIDIA Hosted Provider

- **Status:** Accepted
- **Date:** 2026-12-11
- **Decision owners:** Project maintainers

## Context

An attempt was made to add NVIDIA as an OpenAI-compatible provider using the
hosted API at `https://integrate.api.nvidia.com/v1`, including automatic model
discovery through `GET /v1/models`.

The implementation worked server-side but failed in the browser with
`Error fetching model list`. Investigation showed that the NVIDIA endpoint does
not return `Access-Control-Allow-Origin` for browser preflight or model-list
requests. The browser therefore blocks both `GET /v1/models` and
`POST /v1/chat/completions`. This is a limitation of the NVIDIA hosted endpoint,
not a parsing bug in the application.

## Decision

Do not add the NVIDIA hosted provider. Revert the provider integration and keep
NVIDIA out of the supported provider list.

## Considered options

1. **Keep the hosted provider and accept the browser error.**
   Rejected: the provider would be permanently unusable in this application.

2. **Use a server-side backend or self-hosted NIM relay.**
   Considered but rejected: it violates the project's serverless invariant. The
   application is a static, zero-backend web client with no server component to
   host or maintain.

3. **Route requests through a CORS proxy.**
   Rejected: it violates the privacy-first invariant and the
   "API keys in your browser only" invariant. A proxy would receive user API
   keys and prompt traffic, expanding the trust boundary beyond the browser and
   the selected provider.

4. **Reject the provider.**
   Selected: it preserves both invariants without exposing secrets or adding
   infrastructure.

## Consequences

- NVIDIA hosted models are not available in the Hub, IDE, Playground, or Notes.
- Users are not shown a provider option that cannot work in a browser.
- If NVIDIA adds browser CORS support to its hosted API, this decision can be
  revisited without changing the application architecture.
