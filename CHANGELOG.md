# Changelog

All notable project changes will be documented here.

## [Unreleased]

## [0.2.0] - 2026-12-20

See the [upgrade notes](README.md#upgrading-to-020) for migrations,
extension compatibility and scheduled publishing.

### Added

- An interactive home page demo with sample bookmarks, accepted answers and
  event RSVPs. No account is needed and the examples reset on reload.
- Space Q&A and resource libraries, community catch-up, a personal event
  agenda, profile milestones, and opt-in per-conversation typing and presence.
- Local-time post scheduling and My radar for watching topics and threads.
  Scheduled posts require Laravel's scheduler to run every minute.
- Private collections for saved posts. A bookmark can belong to several
  collections and stays saved when a collection is deleted.
- Private, named feeds that combine people, Spaces and topics in chronological
  order without changing follows or Space membership.
- A first-visit welcome after joining a Space by invitation, with a shortcut to
  a visible highlighted post or the composer for that Space.
- An opt-in short-video draft and chronological Reels foundation, with private
  64 MiB uploads, 90-second duration validation, asynchronous 720p processing,
  authored descriptions, per-Space storage reservations, authorized range
  streaming, current-visibility playback checks, reduced-motion-aware UI,
  deletion cleanup and a read-only operator preflight. Disabled by default
  until a dedicated media worker and host prerequisites are verified.
- Focused community search with navigable Posts, Spaces, People and Topics
  filters, bounded previous/next pagination, deterministic ordering, per-page
  visibility enforcement, responsive category navigation and recoverable empty
  states without a new search service or database migration.
- A privacy-safe Community Onboarding journey for newly verified members, with
  four outcome-based steps, existing-policy Space and People suggestions,
  invitation-aware entry, an optional dismissal preference, personal-export
  coverage, responsive desktop/mobile UI, and a permanent account-menu return
  path without behavioral tracking or automatic social actions.
- Core Community Stories with text or one normalized private image, fixed
  24-hour expiry, transactional per-member Space limits, current Space and
  mutual block authorization, author deletion, audited moderator removal,
  hourly permanent pruning, safe personal-export metadata, no viewer tracking,
  and responsive feed, composer, and viewer surfaces.
- Shareable Space invite links with hashed one-time tokens, owner and moderator
  controls, configurable expiry and usage limits, serialized acceptance,
  member-only onboarding, revocation, append-only audit records, personal
  export metadata, and a responsive public join experience that preserves the
  invitation through registration and email verification.
- An explicit-confirmation, idempotent starter-community command for an
  existing verified and active member, with a private default Space, three
  practical starter posts, one highlight, append-only provenance, and no demo
  credentials, reset endpoint, destructive behavior, or administrator grant.
- A one-command Docker evaluation environment with MariaDB, queue worker,
  scheduler, generated local secrets, health-gated startup, persistent named
  volumes, least-privilege application containers, and explicit lifecycle and
  reset documentation.
- Author-curated Profile Highlights with transactional ownership checks, a
  three-post bound, automatic stale-state cleanup, current-viewer privacy
  filtering, read-only API and personal-export coverage, domain events, and a
  responsive swipe-first profile presentation that leaves activity
  chronological.

### Changed

- Refreshed the welcome page, sign-in and registration. Home now groups
  navigation by purpose, keeps upcoming events within reach on mobile and
  gives posts more room in both light and dark mode.
- Post actions share one toolbar. Each discussion shows a single comment
  count, with a direct link to open the full thread.

- Core compatibility now defaults to 0.2.0. Review existing version overrides
  and the [upgrade notes](README.md#upgrading-to-020) before switching versions.
- The frontend regression tests now run as part of the standard CI checks.
- Reels now supports in-place reactions and post-link sharing, with clear
  mobile action controls, accessible touch targets and a clipboard fallback.
  Reaction and save actions retain loaded pages and scroll position; sharing
  preserves the existing post and Space access rules.
- Reels can now be saved or unsaved directly in the video view, using the
  existing private Saved Posts list without discarding videos loaded in place.
- Reels now loads the next chronological video page in place on request,
  preserving the current viewing position instead of replacing the screen.
- Refocused the public onboarding around Lineweb Social as the open-source
  Laravel community foundation, with a live site link, structured pilot
  intake, Docker-first quick start and version-specific issue reports.
- Reworked the public landing, login, and registration experiences around one
  responsive product identity, with a product-led social preview, clearer
  onboarding hierarchy, passkey-aware sign-in, and explicit email-verification
  expectations without changing the Fortify authentication contracts.
- Added inbox category filtering for notifications (replies, mentions, moderation)
  on both web and `/api/v1/notifications`, including kind-scoped cursor
  pagination and graceful invalidation when cursor scope changes.
- Refreshed the public product presentation with current laptop/mobile
  mockups, dedicated native dark-mode coverage, and a more focused community
  and platform-operations tour built only from synthetic demo screens.

### Fixed

- Closing and reopening a discussion no longer discards an unsent comment
  or reply while the feed stays open.
- The planner preserves the correct UTC offset when a local time occurs
  twice, and rejects times skipped by a clock change.
- The login link remains accessible on small screens.
- Fixed the email verification button on Space invite links so unverified
  members can reach the verification screen and return to their invitation.
- Stopped expired, revoked, and fully used Space invite links from promising a
  seat that is no longer available.
- Restored a five-item mobile navigation after adding Reels, keeping the Post
  action centered. The video link appears only when video posts are enabled;
  the account avatar retains profile access when Reels replaces the Profile tab.

### Security

- Updated Composer and npm lockfiles within the existing dependency ranges,
  including Laravel, Symfony components, Vite and development tools.
- Updated the locked transitive `js-yaml` and `nanoid` packages to patched
  releases after dependency auditing.

## [0.2.0-beta.1] - 2026-08-11

### Added

- Official Space events with owner/moderator publishing and cancellation,
  timezone-safe UTC scheduling, venue or HTTPS meeting details, serialized
  capacity enforcement, private changeable member RSVPs, aggregate-only web
  and API projections, append-only Space audit records, personal-export
  coverage, responsive desktop/mobile surfaces, domain events, and a documented
  extension boundary.
- One-level direct comment replies with transactional same-post/root-only
  enforcement, flat chronological pagination, safe parent identity projections,
  parent-author notifications, mention deduplication, moderation isolation,
  parent-deletion survival, responsive reply composition, and additive API
  documentation.
- Privacy-safe quote posts and reposts that stay in the original Space, keep a
  single member-owned share state per original, prevent recursive sharing, and
  re-evaluate source visibility on every web/API read. Hidden, blocked, and
  deleted originals never leak through a share; quotes retain only the sharing
  member's own note while empty reposts disappear.
- Privacy-safe post polls with two to four distinct options, optional 1/3/7-day
  closing windows, a single changeable member vote, draft support, immutable
  published poll content, aggregate-only result projections, and member-only
  voting enforced at the server boundary.
- Bounded extension CSS/ES-module declarations, deterministic immutable asset
  releases, atomic private publication receipts, explicit deploy-time
  publication, source/public SHA-256 verification, SRI-backed runtime loading,
  Inertia version integration, activation blocking, and responsive operator
  visibility without browser uploads or build execution.
- Explicit deploy-time extension provider activation plus an extension-scoped
  migration ownership/checksum registry, bounded source inspection,
  backup-gated migrate/latest-batch rollback commands, activation blocking for
  pending or changed schema, retained-data visibility, and responsive
  administrator lifecycle status without browser execution.
- A read-only administrator Extension Center and CI-ready
  `platform:extensions` command that discover local manifests independently,
  validate Composer-compatible core constraints, identify duplicate IDs, and
  report incompatible or invalid packages without loading extension providers.
- Opt-in daily notification digests with queued provider-independent delivery,
  verified and active-account checks, delivery-time authorization, low-data
  category counts, stable high-volume cursors, privacy-safe settings and mail
  presentation, personal-export coverage, and no dependency from core writes
  on an external transport.
- Human-reviewed account appeals with one submission per unique suspension
  cycle, a polished member Account Status flow, a dedicated responsive
  administrator queue, explicit approve/deny decisions, transactional access
  restoration, bounded audit records, safe personal-export coverage, and no
  automated enforcement.
- Bounded Space highlights with owner/moderator-only transactional pinning,
  append-only audit history, after-write events, visibility-safe web and API
  projections, and a swipeable app-first presentation that leaves the
  chronological timeline unchanged.
- Author-only post drafts with a focused mobile-first composer, dedicated
  private library, 50-draft bound, bounded gallery curation, accessible
  per-image alt text, Space reassignment, deletion, and stable-ID publication
  that delays topics and notifications until commit.
- Privacy-bounded direct-message reporting with incoming-message-only
  authorization, duplicate and rate-limit protection, exact-message evidence
  without surrounding-thread disclosure, a responsive administrator queue,
  reason-required audited decisions, personal-export coverage, and scheduled
  pruning of closed evidence after 180 days.
- Privacy-safe Unicode hashtags for posts with bounded case-insensitive parsing,
  transactional indexing and migration backfill, chronological topic pages,
  viewer-specific visible counts, clickable web rendering, search discovery,
  and additive API projections.
- A dedicated responsive platform-administration control center with separate
  Overview, Members, evidence-limited Safety, and searchable append-only Audit
  surfaces, plus a collapsible desktop sidebar and mobile operator drawer.
- Console-only administrator grant and revoke commands with last-administrator
  lockout protection.
- Reason-required member suspension and reinstatement with serialized
  authorization, immediate web-session and API-token revocation, remember-token
  rotation, and an append-only audit trail.
- An Account Status screen that blocks community and API actions while
  preserving password-protected personal export and account-deletion paths.
- Password-confirmed, rate-limited personal JSON exports with chunked complete
  collections for account, community, authored content, interaction,
  moderation, messaging, notification, and safe security metadata.
- Transactional account deletion guards that require ownership transfer when
  an owned Space contains another member or another person's community
  activity, with actionable Profile settings links.
- Privacy-safe `@handle` mentions for posts and comments, including bounded
  case-insensitive parsing, viewer-resolved links across web and API surfaces,
  deduplicated low-data notifications, per-member preferences, edit-aware
  delivery, and access revalidation.
- Participant-only direct messages with one canonical thread per member pair,
  privacy-aware conversation start, block-enforced sending, owner-scoped unread
  state, bounded history, rate limits, and responsive inbox/thread views.
- Idempotent Follow/Unfollow relationships with aggregate-only profile counts,
  mutual-block cleanup, after-write extension events, and a separate
  chronological Following feed across web and read-only API surfaces.
- A contract-first authenticated `/api/v1` foundation with explicit token
  lifecycle, abilities, cursor pagination, throttling, CORS, error, and
  policy-safe serialization boundaries, plus a machine-readable OpenAPI 3.1
  definition and contract regression tests.
- The first available `GET /api/v1/me` resource, backed by bearer-only Sanctum
  authentication, verified accounts, `profile:read`, expiring token management,
  stable request IDs/errors, explicit profile serialization, and lifecycle
  revocation.
- Policy-safe `GET /api/v1/profiles/{handle}` access under the separate
  `profiles:read` ability, preserving direct-link visibility, shared-Space
  privacy, mute state, and mutual block boundaries.
- A `feed:read` API ability with `GET /api/v1/feed`, deterministic encrypted
  cursor pagination, optional visible-Space filtering, policy-safe post
  resources, and bearer-authorized normalized media delivery.
- Ordered galleries of up to four images with required per-image alternative
  text, private policy-protected item delivery, touch-first presentation,
  backward-compatible primary-image projections, bounded processing, and
  static WebP normalization that discards original metadata and filenames.
- Media lifecycle cleanup when a parent post, Space, or account is deleted,
  plus a public contract for storage, authorization, and future extensions.
- Permanent post links with a responsive full-conversation view, chronological
  20-comment pages, and policy-filtered access to older replies.
- Database-backed in-app notifications for replies and new Space moderation
  reports, with unread state, secure destinations, and paginated history.
- Notification mutation support for native clients: `PATCH
/api/v1/notifications/{notification}/read` and `PATCH
/api/v1/notifications/read-all`, preserving owner scope and policy-safe
  mark-read behavior.
- Per-member preferences for reply, mention, and moderation notification
  categories.
- Cursor-paginated post detail and comments APIs for native clients with
  policy-enforced access: `GET /api/v1/posts/{post}` and
  `GET /api/v1/posts/{post}/comments`.
- Private Saved Posts with idempotent save/remove actions, current-visibility
  filtering, and a dedicated responsive reading-list view.
- Accessible feed-card actions for copying a permanent link and opening the
  full conversation directly.
- Policy-filtered global search across visible posts, accessible Spaces, and
  discoverable people, with grouped responsive results, bounded queries, and
  dedicated desktop/mobile navigation.
- Author-controlled post and comment editing and deletion with explicit edited
  timestamps, responsive management dialogs, strict ownership checks, and
  active moderation-review locks.

### Fixed

- Gallery-order migrations now preserve an alternate foreign-key index before
  replacing the original one-image unique constraint, so clean MariaDB/MySQL
  installations complete without disabling foreign-key checks.
- Asset preload response headers are bounded to the eight most important Vite
  assets so default reverse-proxy buffers can serve every public and auth page
  without sacrificing critical script, stylesheet, and font preloading.

### Security

- Public and authenticated responses now deny framing, disable MIME sniffing,
  use a strict cross-origin referrer policy, and disable unused camera,
  microphone, and geolocation browser capabilities by default.

### Changed

- Updated `league/commonmark` to 2.9.2 after new denial-of-service and unsafe-link
  advisories affected the previously locked transitive release.
- Updated Guzzle, its promise library, PostCSS, and brace expansion lockfile
  resolutions to releases without the advisories current at validation time.
- Mobile publishing now opens a full-screen app-like workspace with persistent
  draft and publish actions, while desktop keeps a focused writing surface and
  clear privacy context.
- Suspended-account enforcement now runs before email-verification checks so
  every restricted member reaches the same account-status and data-rights
  screen.
- The fixed desktop navigation rail now scrolls on shorter viewports so account
  and administrator controls remain reachable.
- Own-profile activity cards now expose the existing author edit and delete
  controls while preserving active moderation-review locks.
- Dependabot now groups only compatible minor and patch dependency updates;
  major upgrades remain isolated for focused review.
- Mobile Space pulse cards now separate cover imagery from their text content,
  with consistent spacing for titles and member counts.
- The feed composer now brings identity, Space selection, writing, and publishing
  into one clear surface with accessible mobile touch targets.
- Mobile Space cards now begin on the shared 16px content gutter while their
  horizontal scroll rail remains edge-to-edge.
- The README now presents the project as a product: grouped feature coverage,
  an experience-led desktop/mobile tour, honest prerelease boundaries, a quick-start
  path, and a navigable map of the public architecture contracts.
- Long feed posts, comments, and Space-card descriptions now stay compact with
  explicit read-more controls that preserve the complete content on demand.
- Read-only post and comment API resources now include a nullable `edited_at`
  timestamp so clients can distinguish publication from later author changes.

## [0.1.0-alpha.1] - 2026-07-20

### Added

- Laravel 13, React 19, Inertia 3, TypeScript, and Tailwind CSS 4 application foundation.
- Verified-account access with passkeys and two-factor authentication support.
- Public, private, and hidden spaces with owner, moderator, and member roles.
- Membership-protected publishing and a chronological community feed.
- Membership-protected comments with bounded input, dedicated throttling,
  extension events, and a compact responsive conversation surface.
- Space directory with client-side discovery search and joined-space filtering.
- Rate-limited Space creation with collision-safe slugs and automatic owner membership.
- Policy-protected public join and member leave flows; owners cannot abandon their Space.
- Seven-day Space invitations with normalized recipient emails, hashed tokens, verified-account matching, cancellation, and role-aware permissions.
- Owner-only moderator role changes and atomic ownership transfer that keeps the previous owner as a moderator.
- Reason-required member removal with moderator boundaries and append-only Space audit records.
- Responsive Space management and invitation acceptance screens.
- Publishing validation, authorization policies, and per-user rate limiting.
- Bright, social-first responsive interface with light mode as the default.
- App-first responsive shell with a fixed desktop rail, compact mobile header,
  and native-style bottom navigation.
- Modern chronological feed with a focused composer, horizontal Space pulse,
  identity-aware avatars, and a contextual desktop community rail.
- Visual Space discovery with compact editorial hierarchy, responsive
  search/filter controls, and redesigned creation and management surfaces.
- Optimized photographic default covers for Space identity, a separate human
  People image, typographic profile headers, and a content-led feed context rail.
- Stable member handles and editable profiles with a concise headline,
  validated bio, location, website, and identity fields.
- Privacy-aware People discovery with public, shared-Space-only, and private
  profile visibility plus a separate discovery opt-out.
- Policy-protected profile pages that expose only Spaces and posts the current
  viewer is already allowed to see.
- One-way private muting and mutual blocking with server-enforced profile,
  discovery, and feed boundaries.
- Dedicated Safety settings for reviewing and reversing muted or blocked
  relationships.
- Refined social surfaces and controls with calmer card elevation, tactile
  button states, consistent touch targets, and a community-native visual marker.
- Editorial public homepage with an honest product story, distinct visual
  sections, responsive product previews, and no fabricated social metrics.
- Reworked desktop and mobile navigation with clearer hierarchy, five-way
  mobile access, a dedicated publishing action, and a first-class profile path.
- Complete privacy-aware profile presentation with a branded identity header,
  About details, real visible-content totals, Space context, and an activity
  timeline. Settings and People discovery now share the same visual hierarchy.
- Private post and comment reporting with shared enum-backed workflow rules,
  duplicate protection, visibility-aware policy checks, and dedicated throttling.
- A unified Space-scoped moderator queue with review, hide, dismiss, and reopen
  actions; hidden content leaves community surfaces until all removal decisions are reopened.
- Append-only moderation audit entries, after-transaction report events, and
  public extension guidance for Laravel listeners and new reportable types.
- Local extension-manifest validation with permission and UI-slot allowlists.
- Public platform-architecture guidance separating core safety invariants from
  product-specific presentation and extension-owned capabilities.
- Feature, authorization, manifest, lint, type, and build checks.

[Unreleased]: https://github.com/drewmt/lineweb-social/compare/v0.2.0...HEAD
[0.2.0]: https://github.com/drewmt/lineweb-social/compare/v0.2.0-beta.1...v0.2.0
[0.2.0-beta.1]: https://github.com/drewmt/lineweb-social/compare/v0.1.0-alpha.1...v0.2.0-beta.1
[0.1.0-alpha.1]: https://github.com/drewmt/lineweb-social/releases/tag/v0.1.0-alpha.1
