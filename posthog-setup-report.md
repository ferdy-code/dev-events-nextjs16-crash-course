<wizard-report>
# PostHog post-wizard report

The wizard has completed a deep integration of PostHog analytics into your **DevEvent** Next.js App Router application. Here's a summary of every change made:

- **`instrumentation-client.ts`** *(new)* — Initialises PostHog client-side using the Next.js 15.3+ `instrumentation-client` pattern. Configured with a reverse proxy path (`/ingest`), automatic exception capture (`capture_exceptions: true`), and debug mode in development.
- **`next.config.ts`** *(updated)* — Added `/ingest` reverse-proxy rewrites so PostHog requests are routed through your own domain, reducing ad-blocker interference. Also set `skipTrailingSlashRedirect: true` as required by PostHog.
- **`components/ExploreBtn.tsx`** *(updated)* — Added `posthog.capture("explore_events_clicked")` on button click, tracking when users express intent to browse the event listing.
- **`components/EventCard.tsx`** *(updated)* — Converted to a client component and added `posthog.capture("event_card_clicked", { event_title, event_slug, event_location, event_date, event_time })` on card click, capturing rich context about which event the user selected.
- **`components/Navbar.tsx`** *(updated)* — Converted to a client component and added `posthog.capture("nav_link_clicked", { label })` for every nav link (Home, Events, Create Event) and the logo, revealing navigation intent patterns.
- **`.env.local`** *(updated)* — `NEXT_PUBLIC_POSTHOG_KEY` and `NEXT_PUBLIC_POSTHOG_HOST` environment variables written; `.gitignore` coverage ensured.

## Instrumented events

| Event name | Description | File |
|---|---|---|
| `explore_events_clicked` | User clicks the "Explore Events" button on the homepage hero section, indicating intent to browse featured events | `components/ExploreBtn.tsx` |
| `event_card_clicked` | User clicks on an event card to view event details — captures `event_title`, `event_slug`, `event_location`, `event_date`, `event_time` | `components/EventCard.tsx` |
| `nav_link_clicked` | User clicks a navigation link in the top navbar — captures `label` (Home, Events, Create Event, Logo) | `components/Navbar.tsx` |

## Next steps

We've built some insights and a dashboard for you to keep an eye on user behavior, based on the events we just instrumented:

- 📊 **Dashboard — Analytics basics**: https://us.posthog.com/project/329776/dashboard/1325427
- 🔀 **Explore → Event Card Conversion Funnel**: https://us.posthog.com/project/329776/insights/jEnKHD6L
- 📈 **Event Card Clicks Over Time**: https://us.posthog.com/project/329776/insights/ollJilUW
- 🧭 **Nav Link Click Breakdown**: https://us.posthog.com/project/329776/insights/2gKcSmJw
- 👥 **Unique Users Exploring Events**: https://us.posthog.com/project/329776/insights/GJBaE9zL
- 🏆 **Top Clicked Events**: https://us.posthog.com/project/329776/insights/SuCXAz7J

### Agent skill

We've left an agent skill folder in your project at `.claude/skills/posthog-integration-nextjs-app-router/`. You can use this context for further agent development when using Claude Code. This will help ensure the model provides the most up-to-date approaches for integrating PostHog.

</wizard-report>
