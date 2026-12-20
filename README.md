![Lineweb Social: Community Home on a laptop and My radar on a phone](docs/mockups/lineweb-social-community.webp)

<div align="center">
  <h1>Lineweb Social</h1>

  <p><strong>A self-hosted, open-source community platform built with Laravel and React.</strong></p>

  <p>
    Bring discussions, shared resources and events into one place.<br />
    Give members control over what they follow and who can see their work.
  </p>

  <p>
    <a href="https://github.com/drewmt/lineweb-social/actions/workflows/tests.yml"><img src="https://github.com/drewmt/lineweb-social/actions/workflows/tests.yml/badge.svg" alt="Tests" /></a>
    <a href="https://github.com/drewmt/lineweb-social/releases/tag/v0.2.0"><img src="https://img.shields.io/badge/release-0.2.0-2563eb.svg" alt="Release 0.2.0" /></a>
    <a href="LICENSE"><img src="https://img.shields.io/badge/license-GPL--3.0--or--later-254ada.svg" alt="GPL 3.0 or later" /></a>
    <img src="https://img.shields.io/badge/Laravel-13-FF2D20.svg?logo=laravel&logoColor=white" alt="Laravel 13" />
    <img src="https://img.shields.io/badge/React-19-087EA4.svg?logo=react&logoColor=white" alt="React 19" />
  </p>

  <p>
    <a href="https://social.lineweb.gr/">Live site</a> ·
    <a href="#product-tour">Product tour</a> ·
    <a href="#feature-map">Features</a> ·
    <a href="#roadmap">Roadmap</a> ·
    <a href="#quick-start">Quick start</a> ·
    <a href="#architecture-and-contracts">Architecture</a> ·
    <a href="CONTRIBUTING.md">Contributing</a>
  </p>
</div>

## A community on your own terms

A photography club needs a place to plan its next walk. A design team needs a
way to keep the answer to a good question long after the conversation moves
on. Lineweb Social gives both a shared timeline, smaller **Spaces** and a
searchable home for the work members want to keep.

Run it on your own infrastructure. Members choose who to follow and which
posts to save. Organizers can invite new members, pin useful discussions
and plan events without making attendance lists public.

> **[Lineweb Social 0.2.0](https://github.com/drewmt/lineweb-social/releases/tag/v0.2.0)** is the first stable release.
> This tour uses sample data. The live site may run a different revision.
> See the [upgrade notes](#upgrading-to-020) or
> [propose a controlled pilot](https://github.com/drewmt/lineweb-social/issues/new?template=pilot.yml).

## Product tour

[Home](#catch-up-on-your-community) · [Spaces](#turn-a-question-into-a-reference) · [Scheduling](#plan-a-post-in-local-time) · [My radar](#follow-a-topic-or-a-single-conversation) · [Milestones](#recognize-helpful-contributions)

Select any desktop or mobile screenshot to open it at full size.

### Catch up on your community

Come back after a few days and choose **Catch up** to see the last seven
days of new posts from Spaces you belong to. **Mark all seen** sets your
next starting point. Switch between the community timeline, **Following**,
**Favorites** and **My feeds** without losing the chronological order.

On a phone, expand **Upcoming events** when you need your agenda. You can
close and reopen a discussion without losing the comment you’re writing.
Unsent comments stay on the current page only.

<p align="center">
  <a href="docs/screenshots/interface-feed-desktop.png"><img src="docs/screenshots/interface-feed-desktop.png" alt="Home with the seven-day catch-up count, timeline and Space navigation" width="73%" /></a>
  <a href="docs/screenshots/interface-feed-mobile.png"><img src="docs/screenshots/interface-feed-mobile.png" alt="Mobile Home with Catch up, Mark all seen and the compact composer" width="23%" /></a>
</p>

### Turn a question into a reference

Someone asks how to test keyboard navigation. In **Q&A**, members can find
open questions, jump to an accepted answer or revisit a solved thread. Share
the team's checklist in **Library** so the next person can find it by name.
Space owners can enable either channel independently without deleting posts
when they switch it off.

<p align="center">
  <a href="docs/screenshots/studio-desktop.png"><img src="docs/screenshots/studio-desktop.png" alt="Design Studio Q&amp;A showing a solved question and filters for open and solved discussions" width="73%" /></a>
  <a href="docs/screenshots/studio-mobile.png"><img src="docs/screenshots/studio-mobile.png" alt="Mobile Library with channel search and Share a resource" width="23%" /></a>
</p>

### Plan a post in local time

Write an invitation for the Athens photo walk today and schedule it for
Monday morning. **Drafts & schedule** keeps up to 50 drafts and scheduled
posts together. Search by text or Space, schedule up to 90 days ahead, or
choose **Reschedule** on your phone. Use **Back to drafts** to edit the post.

When the clocks go back, choose the first or second occurrence of a repeated
time. The planner shows both UTC offsets. When the clocks go forward, it
rejects missing times instead of silently shifting your post.

<p align="center">
  <a href="docs/screenshots/publishing-planner-desktop.png"><img src="docs/screenshots/publishing-planner-desktop.png" alt="Two scheduled posts and a private draft, with filters and local publication times" width="73%" /></a>
  <a href="docs/screenshots/reschedule-mobile.png"><img src="docs/screenshots/reschedule-mobile.png" alt="Reschedule dialog confirming the Space, local date, time and time zone" width="23%" /></a>
</p>

The scheduler checks the account, membership, Space visibility and video
readiness again before publishing. If those checks fail, the post stays
private under **Needs review**. A timed poll starts when the post goes live.

Laravel's scheduler runs `posts:publish-due`
every minute. Each run considers up to 100 due posts and publishes at most
10 per author. Posts stay private until a scheduler run publishes them.

### Follow a topic or a single conversation

Watch **#photowalk** for every new post you can see, or watch just the thread
about where to meet. **My radar** keeps separate counts for posts and replies.
Refresh, filter to **New**, jump to the latest reply and **Mark caught up**
for that conversation alone.

<p align="center">
  <a href="docs/screenshots/my-radar-desktop.png"><img src="docs/screenshots/my-radar-desktop.png" alt="My radar showing a new post under #photowalk and a new reply about the meeting point" width="73%" /></a>
  <a href="docs/screenshots/my-radar-mobile.png"><img src="docs/screenshots/my-radar-mobile.png" alt="Mobile radar with search, filters and Mark caught up for a single topic" width="23%" /></a>
</p>

Watch up to 50 topics and 50 threads. The list is private and checks current
access each time you open it. Watching adds no email or push notifications.

### Recognize helpful contributions

A profile shows three ways someone has helped. **Problem solver** counts
answers accepted on other members' questions. **Curator** counts resources
shared in active Space libraries. **Conversation starter** counts original
posts that earned a reply from someone else, once per post.

<p align="center">
  <a href="docs/screenshots/milestones-desktop.png"><img src="docs/screenshots/milestones-desktop.png" alt="Dark profile overview with a solution credit and three contribution counts" width="73%" /></a>
  <a href="docs/screenshots/milestones-mobile.png"><img src="docs/screenshots/milestones-mobile.png" alt="Private progress toward the next milestone on a member’s own profile" width="23%" /></a>
</p>

Visitors only see contributions they can access. The next goals at 1, 5, 10,
25, 50 and 100 are visible only to the profile owner.

### More ways to connect

- **Spaces:** illustrated covers, weekly activity for moderators and a personal agenda with calendar export. The exported reminder runs in the calendar app.
- **Direct chat:** an open conversation checks for replies about every three seconds. Sharing presence and typing is optional, off by default and specific to the conversation.

## Explore the rest of the platform

Expand a collection to tour the existing platform with demo data. Some earlier
screens show previous versions of the navigation.

<details>
<summary><strong>Getting started · Sign-in, onboarding, Home, themes and search</strong></summary>

#### Product identity from the first visit

Choose **Try the demo** on the home page to save a sample post, reveal an
accepted answer or RSVP to an open studio. You don't need an account. Nothing is
sent to another person, and reloading the page clears your choices.

<p align="center">
  <a href="docs/screenshots/interactive-demo-desktop.png"><img src="docs/screenshots/interactive-demo-desktop.png" alt="Interactive demo of the community feed on desktop" width="73%" /></a>
  <a href="docs/screenshots/interactive-demo-mobile.png"><img src="docs/screenshots/interactive-demo-mobile.png" alt="The sample question with its accepted answer on a phone" width="23%" /></a>
</p>

<table>
  <tr>
    <td width="50%">
      <img src="docs/screenshots/interface-login-desktop.png" alt="Lineweb Social secure login experience" />
    </td>
    <td width="50%">
      <img src="docs/screenshots/interface-register-desktop.png" alt="Lineweb Social community registration experience" />
    </td>
  </tr>
  <tr>
    <td align="center"><sub>Passkey-ready login with a focused return path</sub></td>
    <td align="center"><sub>Clear registration and email-verification expectations</sub></td>
  </tr>
</table>

#### A useful first session, not a forced product tour

Newly verified members receive an optional four-step route into the community:
make the profile recognizable, join a Space, follow one person, and publish a
first post. Every step reflects real account state, existing invite links keep
priority, and members can open the feed or hide the guide at any time.

Suggestions reuse the same Space visibility, profile discovery, and mutual
block policies as the rest of the platform. Lineweb Social does not create a
behavioral profile, track guide views, or perform social actions automatically.

<table>
  <tr>
    <td width="70%">
      <img src="docs/screenshots/getting-started-desktop.png" alt="Lineweb Social outcome-based Community Onboarding journey on desktop" />
    </td>
    <td width="30%">
      <img src="docs/screenshots/getting-started-mobile.png" alt="Lineweb Social Community Onboarding journey in the mobile app layout" />
    </td>
  </tr>
  <tr>
    <td align="center"><sub>Four real outcomes with privacy-safe discovery</sub></td>
    <td align="center"><sub>App-like mobile guidance without a forced tour</sub></td>
  </tr>
</table>

#### Community home

A responsive, chronological experience with clear publishing, conversation,
relationship, and navigation paths. Direct replies add human context without
recursive thread depth or changing the timeline's deterministic order.

![Lineweb Social chronological feed, gallery publishing, and private messages across desktop and mobile](docs/mockups/readme-community.webp)

#### Light when you want it. Dark when you need it.

The full social experience follows one visual system in light, dark, or the
member's device preference. Contrast, hierarchy, and touch targets stay clear
instead of treating dark mode as a simple color inversion.

![Lineweb Social native dark mode across laptop and mobile profile highlights](docs/mockups/readme-dark.webp)

#### Find the conversation beyond the first few results

Start with a community-wide overview, then focus on Posts, Spaces, People or
Topics. Shareable search URLs, previous/next pages and a swipeable mobile
category rail help members reach older matches. Every page reapplies current
visibility and safety rules, with no separate search service to configure.

![Community search with focused categories and visible topic counts](docs/screenshots/search-desktop.jpg)

<table>
  <tr>
    <td width="72%" valign="top">
      <img src="docs/screenshots/search-dark-desktop.jpg" alt="Community search in dark mode" />
    </td>
    <td width="28%" valign="top">
      <img src="docs/screenshots/search-mobile.jpg" alt="Focused People search with a swipeable category rail on mobile" />
    </td>
  </tr>
  <tr>
    <td align="center"><sub>The same search experience in dark mode</sub></td>
    <td align="center"><sub>Focused discovery on mobile</sub></td>
  </tr>
</table>

See the [community search contract](docs/community-search.md) for ordering,
privacy and pagination boundaries.

</details>

<details>
<summary><strong>Creating and sharing · Stories, replies, polls, drafts, video and galleries</strong></summary>

#### Timely Stories without surveillance mechanics

Members can share a short thought, one private normalized image, or both inside
a Space. Every Story expires after 24 hours, keeps the Space and mutual block
boundaries on every view, and stores no viewer identity. Authors can delete
their own Story early, Space moderators can remove unsafe content with a
minimal audit trail, and the scheduler permanently removes expired records and
media.

![Lineweb Social Community Stories on the chronological desktop feed](docs/screenshots/stories-feed-desktop.jpg)

<table>
  <tr>
    <td width="56%">
      <img src="docs/screenshots/stories-viewer-desktop.jpg" alt="Lineweb Social private Community Story viewer on desktop" />
    </td>
    <td width="22%">
      <img src="docs/screenshots/stories-feed-mobile.jpg" alt="Lineweb Social Community Stories rail in the mobile feed" />
    </td>
    <td width="22%">
      <img src="docs/screenshots/stories-viewer-mobile.jpg" alt="Lineweb Social Community Story viewer in the mobile app layout" />
    </td>
  </tr>
  <tr>
    <td align="center"><sub>Space-aware viewer and clear retention boundary</sub></td>
    <td align="center"><sub>Edge-to-edge mobile discovery rail</sub></td>
    <td align="center"><sub>Immersive mobile Story with no horizontal overflow</sub></td>
  </tr>
</table>

#### Threaded conversations without the maze

Members can reply directly to a top-level comment while the conversation stays
chronological and easy to scan. A focused reply composer, clear parent identity,
recipient-aware notifications, and a strict one-level boundary provide useful
context without recursive thread depth.

<table>
  <tr>
    <td width="58%">
      <img src="docs/screenshots/threaded-replies-desktop.jpg" alt="Lineweb Social one-level threaded conversation on desktop" />
    </td>
    <td width="21%">
      <img src="docs/screenshots/threaded-replies-mobile.jpg" alt="Lineweb Social one-level threaded conversation on mobile" />
    </td>
    <td width="21%">
      <img src="docs/screenshots/threaded-reply-composer-mobile.jpg" alt="Lineweb Social focused mobile reply composer" />
    </td>
  </tr>
  <tr>
    <td align="center"><sub>Chronological context on desktop</sub></td>
    <td align="center"><sub>Readable one-level replies on mobile</sub></td>
    <td align="center"><sub>Focused mobile reply composer</sub></td>
  </tr>
</table>

#### Share with context, not leakage

Members can add a perspective to a post or send a clean repost without creating
a second, detached copy. Shares remain in the original Space, preserve its
visibility rules, and quietly drop source context if the original later becomes
unavailable. A quote still belongs to its author; an empty repost does not
survive without its source.

<table>
  <tr>
    <td width="68%">
      <img src="docs/screenshots/quote-share-desktop.jpg" alt="Lineweb Social quote post dialog on desktop" />
    </td>
    <td width="32%">
      <img src="docs/screenshots/quote-share-mobile.jpg" alt="Lineweb Social quote post dialog in the mobile app layout" />
    </td>
  </tr>
  <tr>
    <td align="center"><sub>Optional context with the original post kept visible</sub></td>
    <td align="center"><sub>Focused, touch-friendly mobile share flow</sub></td>
  </tr>
</table>

#### Decisions without exposing individual votes

Members can publish a focused poll with two to four answers and an optional
closing window. Each member has one changeable vote, while timelines and APIs
receive aggregate results only. Drafts stay private, published choices stay
immutable, and the server enforces Space membership before accepting a vote.

<table>
  <tr>
    <td width="68%">
      <img src="docs/screenshots/post-poll-desktop.jpg" alt="Lineweb Social community poll with aggregate results on desktop" />
    </td>
    <td width="32%">
      <img src="docs/screenshots/post-poll-mobile.jpg" alt="Lineweb Social community poll in the mobile app layout" />
    </td>
  </tr>
  <tr>
    <td align="center"><sub>Clear aggregate results on desktop</sub></td>
    <td align="center"><sub>Touch-friendly voting on mobile</sub></td>
  </tr>
</table>

#### Publishing without pressure

A focused composer supports accessible four-image galleries and keeps unfinished
text and media private until the author chooses to publish. Members can return
through a dedicated draft library, curate retained images without reuploading
them, move a draft to another Space they can post in, and publish without
changing its post identity.

An optional video mode adds one short clip per post. Uploads remain private while
an isolated media worker validates and processes them. A draft cannot publish
until its video is ready. Reels then shows visible video posts in chronological
order, with current permissions checked for every playback request. Video is
disabled by default and requires the [operator preflight](docs/media.md#video-operator-readiness)
before a deployment enables it.

<table>
  <tr>
    <td width="58%">
      <img src="docs/screenshots/gallery-composer-desktop.jpg" alt="Lineweb Social accessible four-image post composer on desktop" />
    </td>
    <td width="21%">
      <img src="docs/screenshots/gallery-composer-mobile.jpg" alt="Lineweb Social app-like four-image post composer on mobile" />
    </td>
    <td width="21%">
      <img src="docs/screenshots/drafts-mobile.jpg" alt="Lineweb Social private draft library on mobile" />
    </td>
  </tr>
  <tr>
    <td align="center"><sub>Focused writing and explicit publication</sub></td>
    <td align="center"><sub>App-first mobile composer</sub></td>
    <td align="center"><sub>Private unfinished work</sub></td>
  </tr>
</table>

#### Short video, with the same community rules

The optional Reels view is chronological and uses the post's existing Space,
author, block and moderation rules. The preview below uses synthetic local
content. Members can like, celebrate or mark a Reel insightful, save it to
their private Saved Posts list, and share its post link from this view.
Sharing never grants access to a restricted Space or exposes a video file.
Actions preserve the loaded videos and viewing position. Older videos load
into the same view only when a member chooses to continue.
Video publishing is a private-draft
workflow and remains disabled by default until an operator completes the media
preflight.

<table>
  <tr>
    <td width="62%">
      <img src="docs/screenshots/reels-desktop.png" alt="Lineweb Social chronological Reels on desktop with a synthetic video" />
    </td>
    <td width="13%">
      <img src="docs/screenshots/reels-mobile.png" alt="Chronological Reels in the light mobile layout" />
    </td>
    <td width="13%">
      <img src="docs/screenshots/reels-dark-mobile.png" alt="Chronological Reels in the dark mobile layout" />
    </td>
    <td width="12%">
      <img src="docs/screenshots/reels-share-mobile.png" alt="Share a Reel using its post link, without exposing the video file" />
    </td>
  </tr>
  <tr>
    <td align="center"><sub>Policy-aware desktop discovery</sub></td>
    <td align="center"><sub>Mobile light</sub></td>
    <td align="center"><sub>Mobile dark</sub></td>
    <td align="center"><sub>Post-link sharing</sub></td>
  </tr>
</table>

#### Accessible galleries in the timeline

Published galleries stay private behind the same post policy as their Space,
preserve an accessible description for every image, and use touch-friendly
swipe navigation with visible position and keyboard-sized controls.

<table>
  <tr>
    <td width="68%">
      <img src="docs/screenshots/gallery-feed-desktop.jpg" alt="Lineweb Social four-image gallery in the desktop timeline" />
    </td>
    <td width="32%">
      <img src="docs/screenshots/gallery-feed-mobile.jpg" alt="Lineweb Social swipeable four-image gallery in the mobile timeline" />
    </td>
  </tr>
  <tr>
    <td align="center"><sub>Policy-protected gallery on desktop</sub></td>
    <td align="center"><sub>Touch-first gallery on mobile</sub></td>
  </tr>
</table>

</details>

<details>
<summary><strong>Running a community · Spaces, invitations, events, discovery and profiles</strong></summary>

#### Spaces and community operations

Public, private, and hidden Spaces combine publishing context with explicit
membership, account-specific and shareable invitations, role, ownership,
moderation, and a bounded highlights layer that never reorders the
chronological timeline.

<table>
  <tr>
    <td width="38%">
      <img src="docs/screenshots/spaces-desktop.jpg" alt="Lineweb Social searchable Spaces directory" />
    </td>
    <td width="42%">
      <img src="docs/screenshots/space-highlights-desktop.jpg" alt="Lineweb Social curated Space highlights on desktop" />
    </td>
    <td width="20%">
      <img src="docs/screenshots/space-highlights-mobile.jpg" alt="Lineweb Social swipeable Space highlights on mobile" />
    </td>
  </tr>
  <tr>
    <td align="center"><sub>Searchable community directory</sub></td>
    <td align="center"><sub>Bounded curation without timeline ranking</sub></td>
    <td align="center"><sub>App-first swipe rail</sub></td>
  </tr>
</table>

#### Invite a real community

Owners and moderators can onboard a cohort with an expiring, limited-use link
without exposing elevated roles. The full link is shown only once, its token is
stored as a hash, and every successful membership or revocation becomes part of
the Space audit history. Guests can preview safe Space details and return to
the invitation after registration and email verification.

<table>
  <tr>
    <td width="68%">
      <img src="docs/screenshots/space-invite-management-desktop.png" alt="Lineweb Social shareable Space invite link management on desktop" />
    </td>
    <td width="32%">
      <img src="docs/screenshots/space-invite-link-mobile.png" alt="Lineweb Social public Space invitation experience on mobile" />
    </td>
  </tr>
  <tr>
    <td align="center"><sub>Bounded links, one-time token display, and accountable controls</sub></td>
    <td align="center"><sub>Focused guest onboarding on mobile</sub></td>
  </tr>
</table>

#### Gather beyond the timeline

Space owners and moderators can publish official in-person, online, or hybrid
events with timezone-safe scheduling and bounded capacity. Members can answer
Going or Interested without joining a public attendee directory: every shared
surface exposes aggregate attendance plus only the current member's own RSVP.
Cancellation remains visible and audited instead of silently deleting history.

<table>
  <tr>
    <td width="68%">
      <img src="docs/screenshots/space-events-desktop.jpg" alt="Lineweb Social official Space events and event studio on desktop" />
    </td>
    <td width="32%">
      <img src="docs/screenshots/space-events-mobile.jpg" alt="Lineweb Social private RSVP controls in the mobile app layout" />
    </td>
  </tr>
  <tr>
    <td align="center"><sub>Official events and a focused creator studio</sub></td>
    <td align="center"><sub>Private, touch-friendly RSVP controls</sub></td>
  </tr>
</table>

#### Discovery without weakening privacy

People, posts, Spaces, relationships, and topics remain discoverable only when
the current member is allowed to see them.

<table>
  <tr>
    <td width="68%">
      <img src="docs/screenshots/following-desktop.jpg" alt="Lineweb Social chronological Following feed on desktop" />
    </td>
    <td width="32%">
      <img src="docs/screenshots/following-mobile.jpg" alt="Lineweb Social chronological Following feed on mobile" />
    </td>
  </tr>
  <tr>
    <td align="center"><sub>People you chose, in chronological order</sub></td>
    <td align="center"><sub>Private relationship state on mobile</sub></td>
  </tr>
</table>

#### Profiles with an intentional first impression

Members can feature up to three of their own conversations without changing
the chronological feed. Every Profile Highlight is rechecked against the
current viewer's Space, moderation, mute, and block boundaries, while the
mobile presentation stays swipe-first and app-like.

<table>
  <tr>
    <td width="68%">
      <img src="docs/screenshots/profile-highlights-desktop.png" alt="Lineweb Social creator profile with three privacy-safe highlights on desktop" />
    </td>
    <td width="32%">
      <img src="docs/screenshots/profile-highlights-mobile.png" alt="Lineweb Social edge-to-edge Profile Highlights rail on mobile" />
    </td>
  </tr>
  <tr>
    <td align="center"><sub>A deliberate creator-led introduction</sub></td>
    <td align="center"><sub>Swipe-first highlights on mobile</sub></td>
  </tr>
</table>

</details>

<details>
<summary><strong>Behind the scenes · Extensions, notifications, messages, moderation and appeals</strong></summary>

#### A guarded foundation for extensions

Operators can inspect every local extension manifest, its declared access,
compatibility, activation state, pending schema, checksum integrity, and
retained-data ownership plus immutable browser releases before deployment. A
broken package is reported independently, while provider activation,
backup-gated migrations, and asset publication stay in trusted deploy
operations rather than the browser.

<table>
  <tr>
    <td width="68%">
      <img src="docs/screenshots/extensions-desktop.jpg" alt="Lineweb Social extension schema and browser asset lifecycle center on desktop" />
    </td>
    <td width="32%">
      <img src="docs/screenshots/extensions-mobile.jpg" alt="Lineweb Social immutable extension browser release details on mobile" />
    </td>
  </tr>
  <tr>
    <td align="center"><sub>Schema, immutable browser releases, and retained ownership at a glance</sub></td>
    <td align="center"><sub>Content-addressed CSS and ES modules with SRI</sub></td>
  </tr>
</table>

<table>
  <tr>
    <td width="68%">
      <img src="docs/screenshots/topic-desktop.jpg" alt="Lineweb Social privacy-aware topic trail on desktop" />
    </td>
    <td width="32%">
      <img src="docs/screenshots/topic-mobile.jpg" alt="Lineweb Social privacy-aware topic trail on mobile" />
    </td>
  </tr>
  <tr>
    <td align="center"><sub>Chronological, access-aware topic trails</sub></td>
    <td align="center"><sub>Mobile hashtag discovery</sub></td>
  </tr>
</table>

#### Useful notifications without inbox leakage

Members can keep delivery entirely in-app or opt into one daily email when
unread updates are waiting. The queued digest exposes only category counts,
rechecks access before delivery, and keeps private content and identities out of
email.

<table>
  <tr>
    <td width="68%">
      <img src="docs/screenshots/notification-digest-desktop.png" alt="Lineweb Social privacy-safe daily notification digest settings on desktop" />
    </td>
    <td width="32%">
      <img src="docs/screenshots/notification-digest-mobile.png" alt="Lineweb Social daily notification digest settings in the mobile app layout" />
    </td>
  </tr>
  <tr>
    <td align="center"><sub>Separate in-app categories and opt-in email delivery</sub></td>
    <td align="center"><sub>Clear privacy boundary in an app-first layout</sub></td>
  </tr>
</table>

#### Private conversations with a visible safety boundary

Direct Messages are participant-only, block-aware, and honest about server
access. A member can report the exact incoming message without exposing the
surrounding conversation to administrators.

<table>
  <tr>
    <td width="68%">
      <img src="docs/screenshots/messages-desktop.png" alt="Lineweb Social participant-only Direct Messages on desktop" />
    </td>
    <td width="32%">
      <img src="docs/screenshots/messages-mobile.png" alt="Lineweb Social Direct Message thread on mobile" />
    </td>
  </tr>
  <tr>
    <td align="center"><sub>Focused two-person inbox and thread</sub></td>
    <td align="center"><sub>App-first mobile messaging</sub></td>
  </tr>
</table>

<table>
  <tr>
    <td width="68%">
      <img src="docs/screenshots/message-safety-admin-desktop.jpg" alt="Lineweb Social evidence-limited Direct Message safety queue on desktop" />
    </td>
    <td width="32%">
      <img src="docs/screenshots/message-report-dialog-mobile.jpg" alt="Lineweb Social privacy-aware Direct Message report dialog on mobile" />
    </td>
  </tr>
  <tr>
    <td align="center"><sub>Exact-message evidence and documented operator decisions</sub></td>
    <td align="center"><sub>Clear reporting scope before submission</sub></td>
  </tr>
</table>

#### Moderation and platform ownership

Space moderation and platform administration are separate permission
boundaries. Community teams manage their Spaces; trusted platform operators
work from a dedicated responsive control center with separate Overview,
Members, Appeals, Safety, and append-only Audit surfaces. Account restrictions
remain reason-required, account appeals are human-reviewed, and private safety
reviews expose only the evidence a member explicitly submitted.

![Lineweb Social accountable platform operations across desktop and mobile](docs/mockups/readme-operations.webp)

#### Account decisions with a visible path back

Restricted members keep one clear Account Status surface, their data rights, and
one bounded appeal for each distinct restriction. Operators review it in a
dedicated queue; approval explicitly restores access and no automated system
makes the final decision.

<table>
  <tr>
    <td width="68%">
      <img src="docs/screenshots/account-appeals-admin-desktop.jpg" alt="Lineweb Social human-reviewed account appeals queue on desktop" />
    </td>
    <td width="32%">
      <img src="docs/screenshots/account-status-mobile.jpg" alt="Lineweb Social restricted member Account Status on mobile" />
    </td>
  </tr>
  <tr>
    <td align="center"><sub>Member context, internal record, and explicit operator action</sub></td>
    <td align="center"><sub>Clear status, human review, and preserved data rights</sub></td>
  </tr>
</table>

<table>
  <tr>
    <td width="33%">
      <img src="docs/screenshots/moderation-mobile.jpg" alt="Lineweb Social Space moderation queue on mobile" />
    </td>
    <td width="33%">
      <img src="docs/screenshots/profile-mobile.jpg" alt="Lineweb Social privacy-aware member profile on mobile" />
    </td>
    <td width="33%">
      <img src="docs/screenshots/notifications-mobile.jpg" alt="Lineweb Social low-noise notification center on mobile" />
    </td>
  </tr>
  <tr>
    <td align="center"><sub>Accountable moderation</sub></td>
    <td align="center"><sub>Complete member profiles</sub></td>
    <td align="center"><sub>Low-noise notifications</sub></td>
  </tr>
</table>

</details>

## Feature map

The [roadmap](#roadmap) lists future work separately.

### For members

| Area | What you can do |
| :--- | :--- |
| Accounts | Verify your email, choose a stable handle and secure sign-in with passkeys or two-factor authentication. Try the optional [first-session guide](docs/community-onboarding.md). |
| Joining a Space | After accepting an invitation, look for a [one-time welcome](docs/community-onboarding.md#first-visit-after-accepting-an-invitation) with a highlighted post or a shortcut to write your own. |
| Profiles | Edit your profile, write a headline, highlight up to three posts and review your activity. Set profile visibility and opt out of discovery. |
| Timelines | Follow people, mark people and Spaces as Favorites, or combine people, Spaces and topics in [private feeds](docs/personal-feeds.md). Matching posts appear once, newest first. |
| Search & bookmarks | Search posts, people, Spaces and Unicode hashtags. Organize bookmarks into [private collections](docs/saved-collections.md). Deleting a collection keeps the bookmarks. |
| Publishing | Write posts, keep private drafts, schedule in local time or publish immediately. Share up to four images with alt text, run polls with aggregate results or post [24-hour Stories](docs/stories.md) without a viewer list. |
| Video | Upload one short clip, wait for processing and watch chronological Reels with access checks on playback. Video is off by default and requires a [dedicated media worker](docs/media.md#video-operator-readiness). |
| Conversation | Mention someone, comment, reply directly, react with Like, Celebrate or Insightful, copy a link, or [quote and repost](docs/post-sharing.md) within the same Space. |
| Updates | Watch topics or threads in My radar. Filter reply, mention and moderation notifications, set category preferences and opt into a daily email summary. |
| Messages | Follow one-to-one conversations, track unread messages and optionally share typing and presence in the open thread. |
| Personal controls | Mute, block, report content or a specific incoming message, review safety settings, request an export or delete your account after resolving Space ownership. |

### For organizers and developers

| Area | What you can do |
| :--- | :--- |
| Spaces | Set public, private or hidden access, pin highlights, enable Q&A and a resource library, manage roles, remove members and transfer ownership. Invite individuals or issue limited-use links. |
| Events | Host in-person, online or hybrid gatherings, manage capacity and see aggregate attendance. Members can RSVP privately and see aggregate attendance. |
| Moderation | Handle post and comment reports, and record decisions. Platform administrators have separate queues for members, private reports and appeals. |
| Platform operations | Grant administrator access from the console, suspend or reinstate accounts, revoke sessions and API tokens, review one appeal per restriction and search the append-only audit log. |
| Integrations | Build with expiring, scoped Sanctum tokens, a [versioned API](docs/api-v1.md), an [OpenAPI draft](docs/openapi.json), domain events and allowlisted [extension providers](docs/extensions.md). |

## Product principles

<details>
<summary><strong>How timelines, access controls, messages and trusted extensions work</strong></summary>

### Chronological before algorithmic

The core does not rank a member's Home, Following, or Favorites feed. Select
**Favorite** on a profile or Space to add its visible posts to a private
chronological timeline. A post matching both sources appears once. Favorites
do not follow an account, join a Space, or grant access to its content.

### Safety belongs in the core

Visibility, mute, block, moderation, account access, report evidence, and audit
history are rules enforced on the server.

### Who can read private messages?

Direct Messages and private media are access-controlled by the application.
Messages are not end-to-end encrypted, and server operators retain normal
database access.

### Extension points should not bypass the platform

The current extension foundation accepts configured local manifests with known
permissions and UI slots. Administrators can review each manifest,
compatibility, and active state; deployers explicitly allowlist reviewed
providers and enforce the same contract with `php artisan platform:extensions`. Reviewed schema changes run only from explicit,
backup-gated CLI commands while providers are disabled; applied source is
checksum locked and removed source retains its data. Pre-built browser assets
use explicit content-addressed publication and SRI; their same-origin JavaScript
is reviewed trusted code, not a sandbox. Remote downloads, arbitrary ZIP
installation, browser actions, and destructive uninstall are intentionally
unavailable.

</details>

## Release status

The core version used for extension compatibility is **0.2.0**. For a
specific deployment, check the installed revision and the output of
`php artisan platform:extensions`. A 1.0 long-term compatibility policy has
not been defined.

- **Messaging:** messages are access-controlled, not end-to-end encrypted.
  Group chat, attachments and delivery receipts are not included.
- **Media and events:** short videos need separate processing. Long-form video,
  livestreaming, direct object-storage uploads, recurring events, ticketing
  and public attendee lists are outside the current scope.
- **Notifications:** calendar export is one-way. Reminders run in your calendar
  app. My radar does not send push notifications or email.
- **Operations:** advanced indexed search, a stable JavaScript extension SDK,
  destructive extension removal and full audit archival and retention tooling
  remain outside the core.

## Roadmap

These are proposed directions, **not shipped features or release commitments**.

| Direction | Next step |
| :--- | :--- |
| Group conversations | Extend one-to-one messaging to group chats and voice messages. |
| Story interactions | Let members react and reply to Stories. |
| Flexible Spaces | Go beyond the built-in channels with custom channels and deeper activity analytics for each Space. |
| Installable app | Offer an installable PWA and optional web push with explicit opt-in. |
| Branded communities | Expand themes into full white-label controls, then add membership plans, subscriptions and a marketplace. |

## Technology

| Layer                  | Stack                                                         |
| ---------------------- | ------------------------------------------------------------- |
| Backend                | PHP 8.3+, Laravel 13, Fortify, Sanctum                        |
| Frontend               | React 19, Inertia 3, TypeScript, Tailwind CSS 4               |
| Interface primitives   | Radix UI, Lucide icons                                        |
| Default local database | SQLite                                                        |
| Quality                | PHPUnit, PHPStan/Larastan, Pint, ESLint, Prettier, TypeScript |
| License                | GPL-3.0-or-later                                              |

## Quick start

The commands below install the default branch. For a repeatable installation, check out a specific release before setup.

### Docker evaluation (recommended)

Requirements: Docker with Compose v2, OpenSSL, and curl.

```bash
git clone https://github.com/drewmt/lineweb-social.git
cd lineweb-social
./bin/docker-setup
```

Open `http://127.0.0.1:8080`. The command builds the application, starts
MariaDB, runs migrations, starts the queue worker and scheduler, and waits for
the health endpoint. Generated secrets stay in the ignored `.env.docker` file;
database and private media persist in named volumes. Read the
[`Docker evaluation guide`](docs/docker.md) for lifecycle and reset commands.

### Native development

Requirements:

- PHP 8.3+ with GD/WebP, EXIF, Fileinfo, and SQLite support.
- Composer 2.
- Node.js 22.13+ and npm.

```bash
git clone https://github.com/drewmt/lineweb-social.git
cd lineweb-social
composer run setup
composer run dev
```

`composer run setup` installs dependencies, creates the local environment,
generates the application key, runs migrations, and builds the frontend. The
default example mailer writes messages to the local log; configure a real
transactional provider before inviting members in a deployment. Daily email
delivery is off by default; enabling it also requires Laravel's scheduler and a
worker that processes the `notifications` queue (for example,
`php artisan queue:work --queue=notifications,default`). Read the
[`notification delivery contract`](docs/notifications.md) before turning it on.

### Upgrading to 0.2.0

1. Back up your database, private media and configuration. Rehearse the
   upgrade on a copy before switching traffic. The Docker setup above is
   for a new installation.
2. Install from both lockfiles and rebuild the assets. If an earlier
   installation pins `LINEWEB_SOCIAL_CORE_VERSION`, remove the old pin or set
   it to `0.2.0`. Rebuild cached configuration and review
   `php artisan platform:extensions` before enabling providers.
3. Review and apply the pending migrations. For MariaDB, use the CI baseline
   (10.11) or newer. On older servers, check that
   `explicit_defaults_for_timestamp` is enabled before creating event tables.
4. Restart the application workers and verify `php artisan schedule:list`.
   Run Laravel's scheduler every minute for scheduled posts. Verify with a
   test post in a private Space before relying on automatic publication.
   Video remains opt-in and needs its own [worker checks](docs/media.md#video-operator-readiness).

### Bootstrap the first community

After an owner has registered and verified their email, a trusted operator can
prepare an idempotent private starter Space without creating a shared demo
account or password:

```bash
php artisan platform:starter-community owner@example.com --confirm
```

The starter includes welcome, introductions, and roadmap prompts plus one
highlighted post. Read the [`starter community contract`](docs/starter-community.md)
for customization and safety boundaries.

### Quality checks

```bash
composer run ci:check
npm run build
composer validate --strict
composer audit
npm audit
```

## Architecture and contracts

Start with [platform architecture](docs/platform-architecture.md) for the
overall design, or look up a specific flow below.

<details>
<summary><strong>Browse the developer guides and API contracts</strong></summary>

| Contract                                         | Documentation                                                                        |
| ------------------------------------------------ | ------------------------------------------------------------------------------------ |
| Member onboarding and discovery | [First session](docs/community-onboarding.md) · [Search](docs/community-search.md) |
| Profile curation | [Profile highlights](docs/profile-highlights.md) |
| Curation and distribution | [Space highlights](docs/space-highlights.md) · [Sharing](docs/post-sharing.md) · [Stories](docs/stories.md) |
| Reproducible local Docker evaluation              | [`docs/docker.md`](docs/docker.md)                                                     |
| Idempotent first-community bootstrap              | [`docs/starter-community.md`](docs/starter-community.md)                              |
| Extension manifests and compatibility inspection | [`docs/extensions.md`](docs/extensions.md)                                           |
| Extension migration ownership and rollback       | [`docs/extension-migrations.md`](docs/extension-migrations.md)                       |
| Extension browser assets and integrity           | [`docs/extension-assets.md`](docs/extension-assets.md)                               |
| Authenticated API and machine-readable draft     | [`docs/api-v1.md`](docs/api-v1.md) · [`docs/openapi.json`](docs/openapi.json)        |
| Direct Messages                                  | [`docs/direct-messages.md`](docs/direct-messages.md)                                 |
| Chronological comments and direct replies        | [`docs/conversations.md`](docs/conversations.md)                                     |
| Private message reporting and evidence retention | [`docs/message-reporting.md`](docs/message-reporting.md)                             |
| Post/comment moderation and domain events        | [`docs/moderation.md`](docs/moderation.md)                                           |
| Notification privacy and delivery categories     | [`docs/notifications.md`](docs/notifications.md)                                     |
| Private post drafts and publication boundary     | [`docs/post-drafts.md`](docs/post-drafts.md)                                         |
| Post polls and aggregate-result boundary         | [`docs/post-polls.md`](docs/post-polls.md)                                           |
| Post media validation and lifecycle              | [`docs/media.md`](docs/media.md)                                                     |
| Unicode topics and visibility                    | [`docs/topics.md`](docs/topics.md)                                                   |
| Official Space events and private RSVP boundary  | [`docs/space-events.md`](docs/space-events.md)                                       |
| Shareable Space invite links and onboarding      | [`docs/space-invite-links.md`](docs/space-invite-links.md)                           |
| Platform administration                          | [`docs/platform-administration.md`](docs/platform-administration.md)                 |
| Account status and human-reviewed appeals        | [`docs/account-appeals.md`](docs/account-appeals.md)                                 |
| Personal export and account deletion             | [`docs/privacy-and-data-rights.md`](docs/privacy-and-data-rights.md)                 |
| Example extension manifest                       | [`extensions/example-polls/extension.json`](extensions/example-polls/extension.json) |

</details>

## Contributing

Contributions are welcome when they strengthen the shared core without
weakening privacy, moderation, or authorization boundaries.

1. Read [`CONTRIBUTING.md`](CONTRIBUTING.md).
2. Check existing issues and pull requests before starting.
3. Open an issue before a large architectural change.
4. Keep changes focused, tested, documented, and compatible with the public
   contracts.

Please also follow the [`Code of Conduct`](CODE_OF_CONDUCT.md) and report
security concerns through [`SECURITY.md`](SECURITY.md), not a public issue.

## License and credits

Lineweb Social is free and open-source software licensed under
[`GPL-3.0-or-later`](LICENSE).

Created by [Andrew Matia](https://andrewmatia.eu) and
[Lineweb](https://www.lineweb.gr).

Copyright © 2026 Andrew Matia and Lineweb.
