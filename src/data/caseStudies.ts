import type { CaseStudy } from '@/types';

/**
 * Long-form case-study content, one entry per project, merged into
 * PROJECT_DETAILS by slug. Nothing here replaces the original fields.
 *
 * Sources, and the only sources:
 * - the project's existing portfolio copy (role, challenge, approach, process);
 * - its public App Store / Google Play listing or website (read Dec 2026);
 * - the screenshots already in /public/projects, which name the screens;
 * - for the web platforms, the CSS the live product serves.
 *
 * Colours marked "sampled" were read off the published screenshots and are
 * approximate to JPEG/WebP compression; colours marked "CSS" are the product's
 * own declared values. No research, metric, timeline or team size appears here
 * that a source does not state. Items to confirm are listed in the delivery
 * report, not hidden in the copy.
 */
export const CASE_STUDIES: Record<string, CaseStudy> = {
  sailorshub: {
    overview:
      'SailorsHUB is a social and professional network for the merchant navy. It brings a seafarer’s working life into one app: a profile and résumé, live vacancies from shipping companies, networking groups and the “Day Room” for meet-ups, industry news, merchant-navy courses and tracking for the documents a career at sea depends on.',
    context: [
      { label: 'Platforms', value: 'iOS & Android' },
      { label: 'Store category', value: 'Social Networking' },
      { label: 'Publisher', value: 'EC Infosolutions Pvt. Ltd.' },
    ],
    role: {
      summary:
        'I was the UI/UX designer on SailorsHUB, working from the first mapping of the seafarer journey through to developer handoff.',
      items: [
        'Mapped the seafarer journey across job hunting, networking and document management, for crew and for hiring companies.',
        'Structured the app into connected spaces: profile and résumé, jobs, groups, the Day Room and document tracking.',
        'Designed the maritime visual language and the feed, listing, profile and messaging screens.',
        'Prototyped the key flows and prepared developer-ready specs and assets for iOS and Android.',
      ],
    },
    problems: [
      'Jobs, networking and paperwork lived in separate places, with no professional space built around life at sea.',
      'Two sides had to be served at once: seafarers looking for their next role, and companies whose vacancies need to reach them in real time.',
      'Careers at sea run on documents with expiry dates, so their validity had to be visible in the same app.',
      'The crew is global and mixed in how familiar they are with apps, so every flow had to be learnable at first sight.',
    ],
    goals: {
      users: [
        'Find and apply for relevant roles quickly.',
        'Stay in touch with peers, groups and events ashore.',
        'Keep track of which documents are still valid.',
      ],
      product: [
        'Give companies a real-time channel for their vacancies.',
        'Bring jobs, news, courses and community into one place seafarers return to.',
      ],
    },
    discovery: [
      {
        label: 'Journey mapping',
        text: 'The design started from the seafarer journey: how crew look for work, keep in touch and manage documents, and what hiring companies need from the same app.',
        source: 'Project process',
      },
      {
        label: 'Who it serves',
        text: 'The store listing names recruiters, educational institutes, and aspiring and accomplished sailors. Each space had to make sense to both sides of hiring.',
        source: 'App Store listing',
      },
      {
        label: 'Life ashore',
        text: 'The listing describes the Day Room as a space for arranging offline events, networking, social groups, news, pictures and ideas.',
        source: 'App Store listing',
      },
    ],
    audience: [
      { name: 'Aspiring sailors', need: 'Courses and a first route into the industry.' },
      { name: 'Serving seafarers', need: 'The next contract, their network and their document validity.' },
      { name: 'Recruiters and shipping companies', need: 'A place to post vacancies and reach candidates directly.' },
      { name: 'Educational institutes', need: 'A way to reach students with merchant-navy courses.' },
    ],
    structure: {
      root: 'SailorsHUB',
      kind: 'tabs',
      nodes: [
        { label: 'Home' },
        {
          label: 'Dashboard',
          children: ['To-Do', 'Sign On', 'My GPS', 'Country Visited', 'News & Announcements', 'Learning', 'Settings'],
        },
        { label: 'My Network' },
        { label: 'Notifications' },
        { label: 'Jobs', children: ['Search', 'Job Role filter', 'Ship Type filter', 'Application status'] },
      ],
      extras: ['Messages: Private and Groups', 'Day Room', 'Document tracking', 'Profile & résumé'],
      flows: [
        {
          name: 'Applying for a role',
          steps: ['Open Jobs', 'Search or filter by job role and ship type', 'Open a listing', 'Apply, with the phone number filled in', 'Follow its status'],
        },
        {
          name: 'Starting a conversation',
          steps: ['Open Messages', 'Choose Private or Groups', 'Search a contact', 'Start a new chat'],
        },
      ],
    },
    system: {
      colors: [
        { name: 'Deep sea', hex: '#066383', role: 'Primary: icons, headers, actions' },
        { name: 'Tide', hex: '#136B8A', role: 'Icon tiles and active states' },
        { name: 'Shallows', hex: '#94C2DA', role: 'Tints and secondary fills' },
        { name: 'Foam', hex: '#F3FCFE', role: 'Light surfaces' },
      ],
      colorSource: 'Sampled from the published screens',
      patterns: [
        'A five-tab bottom bar: Home, Dashboard, My Network, Notifications, Jobs.',
        'The dashboard is a grid of rounded icon tiles, one per tool.',
        'Application status uses a word and a colour together: green for “Job Role Confirmed”, amber for “Pending”.',
        'A floating action button starts a new conversation.',
      ],
    },
    features: [
      {
        name: 'Real-time jobs',
        problem: 'Vacancies were spread across agencies, sites and apps.',
        solution: 'A Jobs tab with search, job role and ship type filters, and cards showing location and date.',
        benefit: 'Candidates browse and apply in one place, and companies reach them as soon as a role is posted.',
      },
      {
        name: 'Application status',
        problem: 'After applying, a candidate needs to know where each application stands.',
        solution: 'Every listing a seafarer has applied to carries a labelled status chip.',
        benefit: 'Progress reads at a glance, and the label still works without the colour.',
      },
      {
        name: 'Dashboard tiles',
        problem: 'To-dos, sign-on, GPS, countries visited and learning all compete for space.',
        solution: 'A dashboard of equal tiles, each one a single tool.',
        benefit: 'Every tool is one tap away, and new tools can be added without reworking navigation.',
      },
      {
        name: 'Day Room',
        problem: 'Life ashore was organised outside the app.',
        solution: 'A dedicated space for offline events, groups, news and pictures.',
        benefit: 'Networking and meet-ups sit beside the professional tools.',
      },
    ],
    captions: [
      'Dashboard: a tile for each tool, from To-Do to Learning',
      'Messages: private and group chats with search',
      'Jobs: filters by job role and ship type, with each application’s status',
    ],
    impact: [
      { value: '5.0★', label: 'App Store rating, from 13 ratings', source: 'App Store, Dec 2026' },
      { value: '2', label: 'Stores: App Store and Google Play', source: 'Store listings' },
      { value: 'v1.9', label: 'Phone number now fills itself in job applications', source: 'App Store version notes' },
    ],
    quotes: [
      {
        text: 'The user interface is clean, intuitive, and easy to navigate, even when internet connectivity is limited.',
        cite: 'Chief Officer, App Store review, July 2025',
      },
      {
        text: 'Very user friendly and a one stop solution for mariners.',
        cite: 'Captain, App Store review, April 2025',
      },
    ],
    learnings: [
      'A two-sided product needs each screen to answer a different question for crew and for companies, without splitting into two apps.',
      'Status that pairs a word with a colour holds up for every reader and on every screen.',
    ],
    next: [
      'Bring document expiry onto the dashboard as a reminder, not only a record.',
      'Watch how often applications reach “Job Role Confirmed” now that phone numbers fill themselves in.',
    ],
  },

  soul33: {
    overview:
      'The Beacon by Soul33 is the companion app of international healer Gaia Chinniah. Her one-to-one practice has an extensive wait list; the app gives members support at any hour, through weekly guided meditations, teachings on intuition and energy work, a quarterly Spiritual Health Magazine, mood tracking with moon phases, an oracle card reading and a group chat where Gaia answers.',
    context: [
      { label: 'Platform', value: 'iOS' },
      { label: 'Store category', value: 'Lifestyle' },
      { label: 'Seller', value: 'Gaia Chinniah Consultancy Ltd' },
    ],
    role: {
      summary: 'I was the UI/UX designer on Soul33, responsible for its structure, visual language and core flows.',
      items: [
        'Organised the content library (meditations, teachings, magazine, oracle and community) into a calm navigation.',
        'Designed the lunar-phase mood tracking and the daily touchpoints that make the app part of a routine.',
        'Developed the soft, spiritual visual language: typography, imagery and colour.',
        'Prototyped and refined onboarding, meditation playback and community interaction.',
      ],
    },
    problems: [
      'Many kinds of content (audio, reading, a magazine, mood tracking and chat) had to live together without crowding each other.',
      'Members come for stillness, so every screen had to feel calm and safe rather than busy.',
      'The app has to keep members supported between sessions with Gaia, whose wait list is long.',
    ],
    goals: {
      users: [
        'Settle into a guided meditation in a few taps.',
        'Receive a daily practice and message without searching for it.',
        'Share and ask questions within a supportive community.',
      ],
      product: [
        'Extend Gaia’s guidance to members at any hour.',
        'Give members reasons to return daily, weekly and quarterly.',
      ],
    },
    discovery: [
      {
        label: 'Content inventory',
        text: 'The starting point was a broad library: meditations, teachings, a magazine, an oracle and community. Mapping it shaped the five-tab navigation.',
        source: 'Project process',
      },
      {
        label: 'The practitioner’s need',
        text: 'The listing explains the app exists because Gaia’s wait list is extensive, so the app has to carry her voice when she cannot.',
        source: 'App Store listing',
      },
      {
        label: 'Rhythms of use',
        text: 'Content arrives on different cycles: a daily oracle card, weekly meditations, a quarterly magazine and moon-phase mood tracking. Each cycle needs its own place in the app.',
        source: 'App Store listing',
      },
    ],
    audience: [
      { name: 'Gaia’s members', need: 'Ongoing guidance between sessions, available at any hour.' },
      { name: 'People exploring spiritual wellness', need: 'Approachable meditations and teachings on intuition and energy work.' },
      { name: 'Community members', need: 'A safe place to share thoughts and have questions answered.' },
    ],
    structure: {
      root: 'The Beacon',
      kind: 'tabs',
      nodes: [
        { label: 'Home', children: ['Today’s oracle card', 'Daily spiritual exercise', 'Inspirational message'] },
        { label: 'Meditations', children: ['Search', 'Playlist', 'Favourites', 'Downloads', 'Shuffle'] },
        { label: 'Podcast' },
        { label: 'Videos' },
        { label: 'Me' },
      ],
      extras: ['Group Chat', 'Soul Progression Oracle Reading', 'Spiritual Health Magazine', 'Mood tracking with moon phases'],
      flows: [
        {
          name: 'A guided meditation',
          steps: ['Open Meditations', 'Search or browse the playlist', 'Favourite or download', 'Play'],
        },
        {
          name: 'The daily ritual',
          steps: ['Open Home', 'See today’s oracle card', 'Read the exercise and message', 'Open the full reading'],
        },
      ],
    },
    system: {
      colors: [
        { name: 'Night plum', hex: '#32214C', role: 'Action circles and headings' },
        { name: 'Magenta', hex: '#9E4179', role: 'Chat bubbles and accents' },
        { name: 'Blush', hex: '#FCEBF5', role: 'Page ground' },
        { name: 'Voice note', hex: '#6ACAE0', role: 'Audio messages' },
      ],
      colorSource: 'Sampled from the published screens',
      patterns: [
        'White content cards float on a cosmic watercolour backdrop.',
        'A pill title sits between round back and menu buttons at the top of every screen.',
        'A five-tab bottom bar: Home, Meditations, Podcast, Videos, Me.',
        'Each meditation row carries favourite, artwork, title, length, download and play.',
      ],
    },
    features: [
      {
        name: 'Guided meditation playlist',
        problem: 'A growing audio library is hard to browse on a phone.',
        solution: 'A searchable playlist with artwork, lengths, shuffle, favourites and downloads.',
        benefit: 'Members find a session that fits their time, and can keep it for offline listening.',
      },
      {
        name: 'Daily oracle card',
        problem: 'A daily practice only works if it arrives without effort.',
        solution: 'Home opens on the day’s Soul Progression oracle card, with an exercise and a message.',
        benefit: 'There is something new each day, one tap from launch.',
      },
      {
        name: 'Group chat',
        problem: 'Members need support between sessions, and from each other.',
        solution: 'A community chat with text, emoji and voice notes, where Gaia answers.',
        benefit: 'Guidance and peer support stay inside the app.',
      },
      {
        name: 'Oracle reading',
        problem: 'A digital card risks losing the ritual of a physical deck.',
        solution: 'A dedicated reading screen with fanned, illustrated cards.',
        benefit: 'The reading keeps its sense of ceremony on screen.',
      },
    ],
    captions: [
      'Launch: The Beacon by Soul33 wordmark',
      'Launch, continued across the store gallery',
      'Home: today’s oracle card, exercise and message',
      'Meditations: searchable playlist with favourites and downloads',
      'Group Chat: text, emoji and voice notes',
      'Soul Progression Oracle Reading',
    ],
    impact: [
      { value: '4.8★', label: 'App Store rating, from 14 ratings', source: 'App Store, Dec 2026' },
      { value: '4.0.6', label: 'Current App Store version', source: 'App Store version history' },
    ],
    learnings: [
      'Calm is built from restraint: one white card per screen, generous spacing and a soft palette.',
      'Giving each content rhythm (daily, weekly, quarterly) its own place keeps a large library from feeling crowded.',
    ],
    next: [
      'A public review reports the magazine pop-up getting stuck; that interaction is the first to revisit.',
      'Bring mood history and moon phase together into a single reflective view.',
    ],
  },

  'yoke-yoga': {
    overview:
      'Yoke Yoga is a social platform that connects people with culturally aware yoga teachers through short, creative videos. The scroll is always free; a subscription to the Yoga Solution Center unlocks courses, longer practices and downloads, and progress is rewarded with chakra levels, badges and milestones.',
    context: [
      { label: 'Platforms', value: 'Android & iOS' },
      { label: 'Store category', value: 'Social' },
      { label: 'Publisher', value: 'Yoke Yoga LLC' },
    ],
    role: {
      summary: 'I was the UI/UX designer on Yoke Yoga, from the short-video concept to the component system.',
      items: [
        'Reframed yoga instruction as short, scrollable video to lower the barrier to a daily practice.',
        'Designed the vertical video feed and its interactions.',
        'Designed the Yoga Solution Center and the subscription journey.',
        'Built the warm component system used across the feed, library and profile.',
      ],
    },
    problems: [
      'Traditional yoga apps feel long-form and intimidating to people starting out.',
      'The free scroll and the paid library had to coexist without the upgrade getting in the way of practice.',
      'Yoga’s roots, diversity and accessibility needed to come through, not just poses.',
    ],
    goals: {
      users: [
        'Start practising in seconds, from a feed they already know how to use.',
        'Find longer practices and courses when ready.',
        'See their progress grow.',
      ],
      product: [
        'Turn bite-sized practice into a daily habit.',
        'Make the path from free scroll to membership clear.',
      ],
    },
    discovery: [
      {
        label: 'Concept',
        text: 'The design started from one reframing: yoga taught through short, scrollable video, meeting people where they already spend time.',
        source: 'Project process',
      },
      {
        label: 'Free and paid',
        text: 'The listing sets the model: the scroll is always free, and the Yoga Solution Center subscription unlocks courses, longer practices and downloads.',
        source: 'Google Play listing',
      },
      {
        label: 'Values',
        text: 'The platform describes itself as honouring diversity, accessibility and yoga’s roots, values its onboarding illustrations show directly.',
        source: 'Store screenshots',
      },
    ],
    audience: [
      { name: 'Newcomers to yoga', need: 'A low-pressure way in, in short sessions.' },
      { name: 'Regular practitioners', need: 'Longer practices, courses and downloads.' },
      { name: 'Teachers', need: 'A creative space to share culturally aware practice.' },
    ],
    structure: {
      root: 'Yoke Yoga',
      kind: 'modules',
      nodes: [
        { label: 'Feed', children: ['Short practice videos', 'Like, comment, share'] },
        { label: 'Search' },
        { label: 'Yoga Solution Center', children: ['Recent Practices', 'New Classes', 'Recorded Live', 'Themed classes'] },
        { label: 'Progress', children: ['Chakra levels', 'Badges', 'Milestones'] },
        { label: 'Profile' },
      ],
      flows: [
        {
          name: 'First run',
          steps: ['Answer “What do you want more in your life?”', 'Pick interests', 'Land in a personalised feed'],
        },
        {
          name: 'Growing a practice',
          steps: ['Watch and practise', 'Unlock chakra energy', 'Climb the Self Care path', 'Reach a milestone'],
        },
      ],
    },
    system: {
      colors: [
        { name: 'Saffron', hex: '#ED9A2A', role: 'Brand ground and icon circles' },
        { name: 'Ochre', hex: '#DD8B1B', role: 'Deeper accent' },
        { name: 'Parchment', hex: '#F3F1E2', role: 'Cards and onboarding' },
        { name: 'Charcoal', hex: '#131415', role: 'Text and centre action' },
      ],
      colorSource: 'Sampled from the published screens',
      patterns: [
        'A full-bleed vertical video feed with actions stacked on the right edge.',
        'A raised centre button anchors the bottom bar.',
        'Celebration modals on parchment cards with a single gold action.',
        'A winding level path, illustrated per theme, charts progress.',
      ],
    },
    features: [
      {
        name: 'Short-form practice feed',
        problem: 'Long classes put people off before they begin.',
        solution: 'A familiar vertical feed of bite-sized practice videos.',
        benefit: 'Starting takes seconds, and practice fits into a day.',
      },
      {
        name: 'Personalised onboarding',
        problem: 'A generic feed doesn’t speak to why someone came.',
        solution: 'One question, “What do you want more in your life?”, and a set of interests.',
        benefit: 'The first feed reflects the person’s own goals.',
      },
      {
        name: 'Yoga Solution Center',
        problem: 'Deeper practice needs structure the feed can’t give.',
        solution: 'A library of recent practices, new classes, recorded live sessions and themed classes.',
        benefit: 'A clear next step for those ready to subscribe.',
      },
      {
        name: 'Levels, badges and milestones',
        problem: 'Habits fade without a sense of progress.',
        solution: 'Chakra energy, an illustrated Self Care path and milestone celebrations.',
        benefit: 'Progress is visible, and each session counts toward something.',
      },
    ],
    captions: [
      'Store introduction: what Yoke Yoga is',
      'Brand illustration and logo',
      'Onboarding: “What do you want more in your life?”',
      'Feed: a short practice video',
      'Chakra energy unlocked',
      'Yoga Solution Center: practices and themed classes',
      'Self Care path: earning badges',
      'Milestone reached',
    ],
    impact: [
      { value: '4.6★', label: 'Google Play rating, from 30 reviews', source: 'Google Play, Dec 2026' },
      { value: '1K+', label: 'Downloads on Google Play', source: 'Google Play, Dec 2026' },
    ],
    learnings: [
      'A familiar pattern, the vertical feed, carried the newest idea in the product: yoga as a short daily habit.',
      'Rewards read as encouragement when they celebrate effort, not compare people.',
    ],
    next: [
      'Show clearly which practices are free and which are part of the membership, right in the feed.',
      'Let progress milestones suggest the next practice in the library.',
    ],
  },

  rewater: {
    overview:
      'Plataforma RE Water is the customer app for AirOWater’s Atmospheric Water Generators, which make drinking water from the humidity in the air. It turns a novel piece of hardware into an everyday utility: real-time consumption metering, a wallet and payment gateway, invoices, usage analytics and account management.',
    context: [
      { label: 'Platform', value: 'Android' },
      { label: 'Store category', value: 'Food & Drink' },
      { label: 'Developer', value: 'Plataforma Asia' },
    ],
    role: {
      summary: 'I was the UI/UX designer on RE Water, from mapping how the utility is used to Android handoff.',
      items: [
        'Mapped how customers consume and pay for AWG water.',
        'Designed real-time consumption metering, the payment gateway and invoice generation as clear flows.',
        'Created the fresh, water-inspired visual language.',
        'Delivered developer-ready screens and assets for Android.',
      ],
    },
    problems: [
      'Water made from air is unfamiliar, so the app has to build trust in what customers drink.',
      'Metering, payments and invoices are utility chores that had to feel simple.',
      'Device technology had to be translated for a general audience.',
    ],
    goals: {
      users: [
        'See how much water they have used and what it cost.',
        'Top up and pay without friction.',
        'Find invoices and support when needed.',
      ],
      product: [
        'Turn AWG hardware into a self-service utility.',
        'Combine metering and billing in one app.',
      ],
    },
    discovery: [
      {
        label: 'Understanding the utility',
        text: 'The design began by mapping how customers consume and pay for AWG water, so metering, billing and account management could feel effortless.',
        source: 'Project process',
      },
      {
        label: 'The technology',
        text: 'AirOWater’s generators draw water from humidity and describe it as bacteria-free and meeting international standards. Purity became the visual theme.',
        source: 'Google Play listing and AirOWater website',
      },
    ],
    audience: [
      { name: 'Customers with an AirOWater unit', need: 'Visibility of consumption and an easy way to pay.' },
      { name: 'Account holders managing several units', need: 'Active and inactive resources at a glance.' },
    ],
    structure: {
      root: 'RE Water',
      kind: 'modules',
      nodes: [
        { label: 'Home', children: ['Water dispensed', 'Active resources', 'Inactive resources', 'Spending'] },
        { label: 'Account', children: ['My Resource', 'Wallet', 'Usage Analytics', 'Resource Invoice', 'Support'] },
      ],
      extras: ['Splash', 'Login', 'Welcome: “Stay Hydrated, Effortlessly!”'],
      flows: [
        {
          name: 'Getting started',
          steps: ['Splash', 'Log in with email and password', 'Get Started', 'Home dashboard'],
        },
        {
          name: 'Topping up',
          steps: ['Account', 'Wallet', 'See balance and history', 'Top Up'],
        },
      ],
    },
    system: {
      colors: [
        { name: 'Aqua', hex: '#3CC9C8', role: 'Brand ground' },
        { name: 'Deep teal', hex: '#349B97', role: 'Logo and headings' },
        { name: 'Sky', hex: '#55B8E1', role: 'Buttons and active tab' },
        { name: 'Mist', hex: '#F3FBFE', role: 'Card surfaces' },
      ],
      colorSource: 'Sampled from the published screens',
      patterns: [
        'Stat cards pair a label and value with a small 3D device illustration.',
        'A floating pill bottom bar with the active tab labelled.',
        'The wallet balance sits in a soft circular header with a single Top Up action.',
        'Debits are listed in red against each date in the transaction history.',
      ],
    },
    features: [
      {
        name: 'Live consumption',
        problem: 'Customers can’t see water they make from air the way they see a meter.',
        solution: 'Home cards for water dispensed, active and inactive resources, and spending.',
        benefit: 'Usage and cost are visible the moment the app opens.',
      },
      {
        name: 'Wallet and payments',
        problem: 'Paying for a utility shouldn’t take steps to find.',
        solution: 'A wallet with total balance, Top Up and a dated transaction history.',
        benefit: 'Customers can see what they’ve spent and top up from one screen.',
      },
      {
        name: 'Invoices and analytics',
        problem: 'Records are needed for accounting and peace of mind.',
        solution: 'Resource invoices and usage analytics under Account.',
        benefit: 'History is available on demand, with no paperwork.',
      },
    ],
    captions: [
      'Splash: Plataforma RE+ Water',
      'Login',
      'Welcome: “Stay Hydrated, Effortlessly!”',
      'Home: water dispensed, resources and spending',
      'Account: resources, wallet, analytics, invoices and support',
      'Wallet: balance, top-up and transaction history',
    ],
    impact: [{ value: 'Android', label: 'Published on Google Play', source: 'Google Play listing' }],
    learnings: [
      'An unfamiliar technology earns trust through familiar patterns: balances, meters and receipts.',
      'Illustrating each resource made abstract hardware feel tangible.',
    ],
    next: [
      'Add consumption trends over time to Home.',
      'Alert customers before their wallet balance runs low.',
    ],
  },

  landrecords: {
    overview:
      'LandRecords.ai is a web GIS platform for people who need maps but are not GIS specialists. Teams draw points, lines and polygons, organise them in nested categories and tags, style them by their data, collaborate in real time and export reports, across property boundaries, natural resources, infrastructure and business assets.',
    context: [
      { label: 'Platform', value: 'Web app' },
      { label: 'Sign-in', value: 'Email or Google' },
      { label: 'Account', value: 'Free to start' },
    ],
    role: {
      summary: 'I was the UI/UX designer on LandRecords.ai, focused on making GIS approachable.',
      items: [
        'Identified where existing GIS tools overwhelm non-expert users.',
        'Designed the drawing tools and the hierarchical data model.',
        'Created the data-driven map styling and the reporting layouts.',
        'Designed real-time sharing and stakeholder views.',
      ],
    },
    problems: [
      'GIS tools are powerful but assume specialist training.',
      'Map data grows quickly and needs structure to stay usable.',
      'Maps are shared work; collaborators and stakeholders need different views.',
    ],
    goals: {
      users: [
        'Create a custom map without GIS training.',
        'Keep features organised as a project grows.',
        'Share, report and export without extra tools.',
      ],
      product: ['Make GIS approachable across property, resources and infrastructure.', 'Turn geospatial data into decisions.'],
    },
    discovery: [
      {
        label: 'Problem framing',
        text: 'The work began by identifying where existing GIS tools overwhelm non-expert users in property and infrastructure work.',
        source: 'Project process',
      },
      {
        label: 'Use cases',
        text: 'The product names property boundaries, natural resources, infrastructure and business assets as its main uses, so tools had to stay generic and data-driven.',
        source: 'landrecords.ai',
      },
    ],
    audience: [
      { name: 'Property and land professionals', need: 'Boundaries and parcels mapped and documented.' },
      { name: 'Resource and infrastructure teams', need: 'Assets organised and styled by their data.' },
      { name: 'Businesses tracking assets', need: 'Shareable maps and exportable reports.' },
    ],
    structure: {
      root: 'LandRecords.ai',
      kind: 'modules',
      nodes: [
        { label: 'Home', children: ['Features', 'Use cases', 'Create a free account'] },
        { label: 'Sign in / Sign up', children: ['Email', 'Google'] },
        { label: 'Dashboard', children: ['Maps', 'Drawing tools', 'Categories & tags', 'Styling', 'Reports & export'] },
        { label: 'Profile' },
      ],
      flows: [
        {
          name: 'Making a map',
          steps: ['Draw points, lines or polygons', 'Attach attributes', 'Group into categories and tags', 'Style by data'],
        },
        {
          name: 'Sharing the result',
          steps: ['Invite collaborators', 'Work in real time', 'Generate a report', 'Export screenshots or data'],
        },
      ],
    },
    system: {
      colors: [
        { name: 'Primary', hex: '#0B588D', role: '--color-primary' },
        { name: 'Secondary blue', hex: '#ABC0FF', role: '--color-secondary-blue' },
        { name: 'Secondary light', hex: '#EEF2FF', role: '--color-secondary-light' },
        { name: 'Green', hex: '#16A34A', role: '--color-green' },
        { name: 'Dark', hex: '#252525', role: '--color-dark' },
        { name: 'Muted', hex: '#6B6B6B', role: '--color-muted' },
        { name: 'Red', hex: '#DC2626', role: '--color-red' },
      ],
      colorSource: 'Declared in the live product’s CSS',
      type: [{ family: 'Nunito Sans', use: 'All text, weights 400, 700 and 800' }],
      patterns: [
        'A small named palette: one primary blue, two supporting blues, and green and red for status.',
        'The wordmark carries the line “Build maps, add value”.',
      ],
    },
    features: [
      {
        name: 'Intuitive drawing tools',
        problem: 'Creating geometry in GIS software takes training.',
        solution: 'Direct tools for points, lines and polygons.',
        benefit: 'Anyone can map a boundary or an asset in minutes.',
      },
      {
        name: 'Hierarchical organisation',
        problem: 'Flat layers become unmanageable.',
        solution: 'Nested categories and tags, with unlimited attributes.',
        benefit: 'Large projects stay navigable.',
      },
      {
        name: 'Flexible visualisation',
        problem: 'A map that looks uniform hides its data.',
        solution: 'Style features by their data properties.',
        benefit: 'Patterns show up on the map itself.',
      },
      {
        name: 'Collaboration and export',
        problem: 'Maps have to leave the tool to be useful.',
        solution: 'Real-time sharing, automated reports, screenshots and data export.',
        benefit: 'Work reaches stakeholders in the format they need.',
      },
    ],
    impact: [{ value: 'Web', label: 'Live at landrecords.ai, with free sign-up', source: 'landrecords.ai' }],
    learnings: [
      'Hiding complexity is mostly about order: draw first, structure later, style last.',
      'Generic tools need a strong data model so the interface can stay simple.',
    ],
    next: [
      'Add screens of the map workspace to this case study as they become shareable.',
      'Offer starter templates for common uses such as property boundaries.',
    ],
  },

  intrinsicvalue: {
    overview:
      'IntrinsicValue.ai is an Indian equities research platform that pairs value investing with technical strategy. It calculates a stock’s intrinsic value, ranks stocks on fundamental, technical and sentiment signals, schedules strategy alerts through the FTSM Algo Trader and tracks portfolios, on the principle of “facts over advice”: it shows data, never recommendations.',
    context: [
      { label: 'Platform', value: 'Web app' },
      { label: 'Market', value: 'NSE, India' },
      { label: 'Plans', value: 'Free to Visionary' },
    ],
    role: {
      summary: 'I was the UI/UX designer on IntrinsicValue.ai, turning a broad analytical toolkit into a workspace.',
      items: [
        'Split a large feature set into value-investor and momentum-investor journeys plus shared tools.',
        'Designed the dashboards, rankings and financial data views.',
        'Created the charting and analysis screens.',
        'Built the component system behind the platform’s analytical modules.',
      ],
    },
    problems: [
      'Investment analysis is dense and intimidating.',
      'Two different investors, value and momentum, needed different tools in one product.',
      'Tables of market data had to stay scannable without losing precision.',
    ],
    goals: {
      users: [
        'See the market and their portfolio at a glance.',
        'Build a strategy and act on its alerts.',
        'Compare stocks on facts rather than tips.',
      ],
      product: ['Serve value and momentum investors in one workspace.', 'Stay data-led, with no recommendations.'],
    },
    discovery: [
      {
        label: 'Structuring complexity',
        text: 'The design started by sorting the toolkit into a value-investor journey, a momentum-investor journey and tools both share.',
        source: 'Project process',
      },
      {
        label: 'Facts over advice',
        text: 'The product makes no recommendations; it presents data and lets the investor decide. The interface had to stay neutral in tone and colour.',
        source: 'intrinsicvalue.ai',
      },
      {
        label: 'Execution stays with the investor',
        text: 'The FTSM Algo Trader schedules buy and sell alerts that the investor executes through their broker. Alerts are reviewed before they become orders.',
        source: 'intrinsicvalue.ai',
      },
    ],
    audience: [
      { name: 'Value investors', need: 'Intrinsic value, financial statements, ratios and margin of safety.' },
      { name: 'Momentum investors', need: 'Trend rankings, technical strategies, charting and alerts.' },
      { name: 'Investors learning the market', need: 'A free tier and a leaderboard to compare strategies.' },
    ],
    structure: {
      root: 'IntrinsicValue.ai',
      kind: 'sidebar',
      nodes: [
        { label: 'Dashboard', children: ['NSE Indices', 'NSE Top Gainers', 'NSE Top Losers'] },
        { label: 'FTSM Rankings' },
        { label: 'FTSM Algo Trader', children: ['Today’s Alerts', 'Historical Alerts', 'Trading Strategy'] },
        { label: 'My Portfolio' },
        { label: 'Leaderboard' },
        { label: 'My Strategies', children: ['Technical Strategy', 'FTSM Trading Strategy'] },
        { label: 'Settings' },
        { label: 'Help' },
        { label: 'Feedback' },
      ],
      flows: [
        {
          name: 'From strategy to order',
          steps: ['Create a trading strategy', 'Receive today’s alerts', 'Choose order type and quantity', 'Execute with the broker'],
        },
        {
          name: 'Reading the market',
          steps: ['Open the dashboard', 'Scan index cards', 'Switch between indices, gainers and losers'],
        },
      ],
    },
    system: {
      colors: [
        { name: 'Primary', hex: '#0B588D', role: 'Active navigation, headings, primary buttons' },
        { name: 'Header', hex: '#F2F4F6', role: 'Top bar surface' },
        { name: 'Logo green', hex: '#1CA517', role: 'Brand mark; gains in tables' },
        { name: 'Surface', hex: '#FFFFFF', role: 'Cards and tables' },
      ],
      colorSource: 'Sampled from the published screens',
      patterns: [
        'A fixed left sidebar of nine destinations with icon and label; the active item fills with the primary blue.',
        'Tabs split each workspace: indices, gainers and losers; today’s and historical alerts.',
        'Sortable table columns throughout, with green and red reserved for change.',
        'Index summary cards sit above the tables, with the last-updated time shown beside them.',
      ],
    },
    features: [
      {
        name: 'Market dashboard',
        problem: 'Investors start the day needing the market’s shape, fast.',
        solution: 'Index cards with change, and tabs for indices, top gainers and top losers.',
        benefit: 'The day’s picture forms in one screen.',
      },
      {
        name: 'FTSM Algo Trader',
        problem: 'Strategies are only useful if their signals reach the investor on time.',
        solution: 'Today’s and historical alerts with order type and quantity, ready to execute.',
        benefit: 'Signals become orders in a reviewed, deliberate step.',
      },
      {
        name: 'My Strategies',
        problem: 'Technical and FTSM strategies have different settings.',
        solution: 'One screen, two tabs; each strategy shows an active toggle, its time to execute, the days it repeats on, and edit and delete.',
        benefit: 'All strategies are managed in one place.',
      },
      {
        name: 'Leaderboard',
        problem: 'Hard to know which approaches work.',
        solution: 'A ranked leaderboard of strategies.',
        benefit: 'Investors learn by comparison, on facts.',
      },
    ],
    captions: [
      'Index cards above tabs for NSE indices, top gainers and top losers, stamped with the time of the last update.',
      'Current value, amount invested and all-time return above a sortable holdings table.',
      'Each FTSM strategy with an active toggle, its time to execute and the days it repeats on.',
      'Today’s and historical alerts, each with an order type and quantity to confirm.',
      'Technical strategies, managed beside FTSM ones under the same two tabs.',
      'Strategies ranked in one table.',
    ],
    impact: [{ value: '4', label: 'Plans, from Free to Visionary', source: 'intrinsicvalue.ai pricing' }],
    learnings: [
      'In a data product, restraint in colour is a feature: green and red mean change and nothing else.',
      'Splitting by investor type, not by data type, made a large toolkit navigable.',
    ],
    next: [
      'Bring intrinsic value and margin of safety into the portfolio view.',
      'Explain each ranking signal in place, for investors still learning.',
    ],
  },

  pinion: {
    overview:
      'Pinion is SoilDX’s web platform for working with soil and land data, from clients and their farms to fields, assessments and reports. Access is restricted to signed-in users, with email or single sign-on.',
    context: [
      { label: 'Platform', value: 'Web app' },
      { label: 'Access', value: 'Email or SSO' },
      { label: 'Client', value: 'SoilDX' },
    ],
    role: {
      summary: 'I was the UI/UX designer on Pinion, from sign-in to the structure of a data-heavy workspace.',
      items: [
        'Designed a clear, secure sign-in with email and password, or SSO.',
        'Organised soil and land data into a navigable hierarchy.',
        'Built a clean, professional interface for a data-heavy platform.',
        'Delivered developer-ready screens and specifications.',
      ],
    },
    problems: [
      'Soil and land data is technical and detailed.',
      'Professionals need secure access without friction.',
      'Many modules (clients, farms, maps, assessments) had to feel like one tool.',
    ],
    goals: {
      users: ['Sign in quickly and securely.', 'Move between clients, farms and fields without losing context.'],
      product: ['Present structured soil intelligence credibly.', 'Support organisations with SSO.'],
    },
    discovery: [
      {
        label: 'Access first',
        text: 'The first decision was how people get in: email and password with clear rules, or single sign-on for organisations.',
        source: 'Project process',
      },
      {
        label: 'Information structure',
        text: 'Soil and land data was organised into a hierarchy the navigation could follow, from client to farm to field.',
        source: 'Project process',
      },
    ],
    audience: [
      { name: 'Soil and agronomy professionals', need: 'Assessments and reports for the land they manage.' },
      { name: 'Organisations using SSO', need: 'Access through their own identity provider.' },
    ],
    structure: {
      root: 'Pinion',
      kind: 'sidebar',
      nodes: [
        { label: 'Dashboard' },
        { label: 'Map' },
        { label: 'Map Binder', children: ['Farms', 'Fields'] },
        { label: 'Clients', children: ['Client details', 'Client intake'] },
        { label: 'Contacts' },
        { label: 'Cases' },
        { label: 'Assessments', children: ['Answers', 'Report'] },
      ],
      flows: [
        {
          name: 'Signing in',
          steps: ['Enter email and password', 'Or choose Login With SSO', 'Arrive at the dashboard'],
        },
        {
          name: 'From client to report',
          steps: ['Open a client', 'Map their farms and fields', 'Complete an assessment', 'Read the report'],
        },
      ],
    },
    system: {
      colors: [
        { name: 'Sidebar', hex: '#005565', role: '--sidebar-bg, --client-heading' },
        { name: 'Active border', hex: '#BCCF05', role: '--sidebar-active-border' },
        { name: 'Info', hex: '#1F71B5', role: '--status-info-fg' },
        { name: 'Success', hex: '#22914A', role: 'Status success' },
        { name: 'Danger', hex: '#D94B39', role: 'Status danger' },
        { name: 'Neutral', hex: '#64748B', role: 'Status neutral' },
        { name: 'Shell', hex: '#F7FBFE', role: '--client-shell' },
      ],
      colorSource: 'Declared in the live product’s CSS',
      type: [{ family: 'Nunito Sans, Inter, Jost, Poppins', use: 'Families the live app loads' }],
      patterns: [
        'Radii step from 5px for controls to 10px for cards and 17px for pills.',
        'The sidebar is 180–220px wide and collapses to a 72px rail.',
        'Each module has its own accent in the sidebar: indigo for the dashboard, sky for the map, green for the map binder, amber for clients.',
        'Status pairs a foreground with a soft background, such as success #22914A on #E9F8E9.',
      ],
    },
    features: [
      {
        name: 'Sign-in with SSO',
        problem: 'Organisations need their own identity provider; individuals need a simple login.',
        solution: 'Email and password with visible rules and a show-password toggle, plus Login With SSO.',
        benefit: 'Each kind of user gets in their own way, securely.',
      },
      {
        name: 'Module accents',
        problem: 'Many modules risk looking identical.',
        solution: 'A distinct accent per module in the sidebar.',
        benefit: 'Users always know where they are.',
      },
      {
        name: 'Tokenised styles',
        problem: 'A data-heavy app needs consistent status and surfaces.',
        solution: 'Named tokens for sidebar, status, radii and shadows.',
        benefit: 'Screens stay consistent as modules are added.',
      },
    ],
    impact: [{ value: 'Web', label: 'In use at pinionfe.soildx.com', source: 'Live site' }],
    learnings: [
      'In a multi-module tool, colour can carry orientation: each module’s accent says where you are.',
      'Writing password rules up front prevents the error before it happens.',
    ],
    next: [
      'Add screens from inside the workspace to this case study when they can be shared.',
      'Document the token set as a public style guide for the team.',
    ],
  },

  'culture-max': {
    overview:
      'Culture Max is a word and script game from Culture Infotainment, created by linguist Ankita Vikhankar Gapchup, that makes Marathi and Indian scripts playable. Players unscramble words, guess the script, guess a noun’s gender and solve a daily idiom challenge, earning coins and climbing a leaderboard.',
    context: [
      { label: 'Platforms', value: 'Android & iOS' },
      { label: 'Store category', value: 'Educational game' },
      { label: 'Publisher', value: 'EC Infosolutions Pvt. Ltd.' },
    ],
    role: {
      summary: 'I was the UI/UX designer on Culture Max, from game concept to Android prototype.',
      items: [
        'Shaped card-based puzzles and script-identification play.',
        'Designed the daily challenges and leaderboards that keep players returning.',
        'Created the bright visual style for a wide age range.',
        'Prototyped and refined the core gameplay and navigation for Android.',
      ],
    },
    problems: [
      'A learning game has to be fun first, or nobody learns.',
      'It had to work for an 8-year-old and an 80-year-old alike.',
      'Players need a reason to come back tomorrow.',
    ],
    goals: {
      users: ['Play a quick round any time.', 'Learn words, scripts and idioms through play.', 'See their standing against others.'],
      product: ['Make Marathi and Indian scripts approachable.', 'Build a daily return habit.'],
    },
    discovery: [
      {
        label: 'Game concept',
        text: 'The concept came first: card puzzles and script identification that make language learning feel like play.',
        source: 'Project process',
      },
      {
        label: 'Card origins',
        text: 'Culture Max began as a physical card game; its website describes three kinds of card, including script multiple-choice and idioms.',
        source: 'culturemax.in',
      },
      {
        label: '“8 or 80”',
        text: 'The store listing promises play for every age, from 8 to 80, which asks the screens to stay readable and the controls simple across that whole range.',
        source: 'Google Play listing',
      },
    ],
    audience: [
      { name: 'Marathi speakers', need: 'Play with their own language and its idioms.' },
      { name: 'Learners of Indian scripts', need: 'Recognise Tamil, Gurmukhi, Telugu, Malayalam and more.' },
      { name: 'Families and all ages', need: 'A quick, shared brain-teaser.' },
    ],
    structure: {
      root: 'Culture Max',
      kind: 'modules',
      nodes: [
        { label: 'Play', children: ['Arrange the Words', 'Guess the Script', 'Guess the Gender'] },
        { label: 'Daily Challenge', children: ['Guess the idiom from its meaning'] },
        { label: 'Leaderboard' },
        { label: 'Info' },
        { label: 'Settings' },
      ],
      flows: [
        {
          name: 'A round',
          steps: ['Play', 'Choose a game', 'Answer: drag, pick or type', 'Submit', '“Good job!” and coins'],
        },
        {
          name: 'Daily challenge',
          steps: ['Open Daily Challenge', 'Read the meaning', 'Build the idiom from the letter keys', 'Submit'],
        },
      ],
    },
    system: {
      colors: [
        { name: 'Teal', hex: '#04ACB1', role: 'Brand ground' },
        { name: 'Deep blue', hex: '#024284', role: 'Game screen gradient' },
        { name: 'Navy', hex: '#021634', role: 'Question cards' },
        { name: 'Coin gold', hex: '#F6E498', role: 'Score and coins' },
      ],
      colorSource: 'Sampled from the published screens',
      patterns: [
        'Teal-to-blue gradient screens with white, fully rounded answer pills.',
        'A coin balance stays in the top-right of every game.',
        'Condensed, all-caps headlines on the store art.',
        'The Devanagari wordmark sits above its Latin name.',
      ],
    },
    features: [
      {
        name: 'Arrange the Words',
        problem: 'Vocabulary drills are dull.',
        solution: 'Picture clues with words to drag into the right order.',
        benefit: 'Words are learned through play and recall.',
      },
      {
        name: 'Guess the Script',
        problem: 'Indian scripts look alike to newcomers.',
        solution: 'A sentence in one script, and four script names to choose from.',
        benefit: 'Players learn to recognise scripts at sight.',
      },
      {
        name: 'Daily Challenge',
        problem: 'Without something new, players drift away.',
        solution: 'A dated idiom puzzle, answered with an on-screen letter keyboard.',
        benefit: 'A reason to open the app every day.',
      },
      {
        name: 'Coins and leaderboard',
        problem: 'Progress feels invisible.',
        solution: 'Coins for every round and a leaderboard from the home screen.',
        benefit: 'Players can see they’re improving, and a little friendly competition keeps them going.',
      },
    ],
    captions: [
      'Home: Play, Daily Challenge, Info and Leaderboard',
      'Arrange the Words: picture clues to put in order',
      'Correct answer: “Good job!”',
      'Daily Challenge: build the idiom from its meaning',
      'Arrange the Words: a second round',
      'Guess the Script: choose the script of a sentence',
      'Guess the Gender',
    ],
    impact: [
      { value: '1K+', label: 'Downloads on Google Play', source: 'Google Play, Dec 2026' },
      { value: '2', label: 'Stores: Google Play and the App Store', source: 'Store listings' },
    ],
    learnings: [
      'Simple controls (drag, pick or type) let one game work across a very wide age range.',
      'A daily, dated challenge gives a reason to return that a static game doesn’t have.',
    ],
    next: [
      'Add more scripts and idiom sets as the card game grows.',
      'Let players review the words and idioms they’ve learned.',
    ],
  },

  'clinical-compass-md': {
    overview:
      'Clinical Compass MD is a physician-only decision-support app from CurbsideIR. It turns specialty guidelines into structured clinical pathways (diagnosis, severity, treatment) and goes on to prior-authorisation guidance and pre-filled appeal letters. Its store gallery cites 20+ specialties, and its App Store privacy label declares that no data is collected.',
    context: [
      { label: 'Platform', value: 'iOS' },
      { label: 'Store category', value: 'Health & Fitness' },
      { label: 'Privacy', value: 'Data not collected' },
    ],
    role: {
      summary: 'I was the UI/UX designer on Clinical Compass MD, focused on speed, trust and clarity at the point of care.',
      items: [
        'Mapped the clinician workflow at the point of care.',
        'Designed the secure physician authentication flow and privacy-first patterns.',
        'Structured multi-specialty content into a scannable hierarchy built to grow.',
        'Built the calm, credible interface, optimised for speed and legibility.',
      ],
    },
    problems: [
      'Guidelines are scattered across specialties and sources.',
      'Decisions are made under time pressure, in seconds.',
      'Access must be limited to verified clinicians, and patient privacy protected.',
      'Paperwork such as prior authorisations and appeals takes time away from care.',
    ],
    goals: {
      users: [
        'Find the right module in seconds, by keyword or CPT code.',
        'Follow a structured pathway to a recommendation.',
        'Produce documentation and appeal letters faster.',
      ],
      product: ['Be a trusted, physician-only source of guidance.', 'Grow into new specialties without restructuring.'],
    },
    discovery: [
      {
        label: 'Clinician workflow',
        text: 'The design started from the clinician’s workflow at the point of care, to find where fast, trustworthy guidance matters most.',
        source: 'Project process',
      },
      {
        label: 'Who it is for',
        text: 'The listing names physicians and specialists, allied health professionals and clinical educators.',
        source: 'App Store listing',
      },
      {
        label: 'Privacy by design',
        text: 'The App Store privacy label declares that the app collects no data, alongside a physician authentication gate.',
        source: 'App Store privacy label',
      },
    ],
    audience: [
      { name: 'Physicians and specialists', need: 'Fast, evidence-based guidance during care.' },
      { name: 'Allied health professionals', need: 'Structured pathways and documentation support.' },
      { name: 'Clinical educators', need: 'Guideline-based content to teach from.' },
    ],
    structure: {
      root: 'Clinical Compass',
      kind: 'tabs',
      nodes: [
        { label: 'Home', children: ['Search by keyword or CPT code', 'Specialty list'] },
        { label: 'Modules', children: ['Guided pathway, step 1 to 4', 'Results'] },
        { label: 'Info & Support' },
      ],
      extras: ['Physician authentication', 'Results: Assessment, Auth Guide, Appeal Letter'],
      flows: [
        {
          name: 'A guided decision',
          steps: ['Search or pick a specialty', 'Open a module', 'Diagnosis and symptoms', 'Severity', 'Results'],
        },
        {
          name: 'An appeal letter',
          steps: ['Results', 'Appeal Letter', 'Review pre-filled content', 'Produce letter'],
        },
      ],
    },
    system: {
      colors: [
        { name: 'Midnight', hex: '#010D2B', role: 'Brand ground' },
        { name: 'Navy', hex: '#01143B', role: 'Panels and cards on dark' },
        { name: 'Ink blue', hex: '#143575', role: 'Primary actions' },
        { name: 'Paper', hex: '#F5F6FA', role: 'In-app surfaces' },
      ],
      colorSource: 'Sampled from the published screens',
      patterns: [
        'Light, high-contrast app screens shown against a deep navy brand.',
        'A numbered stepper shows where the clinician is in each pathway (step 1 to 4).',
        'Results are split into tabs: Assessment, Auth Guide and Appeal Letter.',
        'Toggles and dropdowns capture clinical inputs without free typing.',
      ],
    },
    features: [
      {
        name: 'Smart search',
        problem: 'With dozens of modules, browsing is too slow at the bedside.',
        solution: 'Search by keyword or CPT code from Home, beside the specialty list.',
        benefit: 'The right module is seconds away.',
      },
      {
        name: 'Guided pathways',
        problem: 'Guidelines are long and dense.',
        solution: 'A stepper through diagnosis, severity and treatment inputs.',
        benefit: 'A recommendation that fits the patient, without reading the whole guideline.',
      },
      {
        name: 'Evidence-based results',
        problem: 'Recommendations need their reasoning.',
        solution: 'A results view with plan, diagnostics and treatment guidance.',
        benefit: 'Decisions come with the evidence behind them.',
      },
      {
        name: 'Appeal letters',
        problem: 'Writing appeals takes time away from patients.',
        solution: 'Guideline-backed, pre-filled letters to review and produce.',
        benefit: 'Documentation is ready to edit and send.',
      },
    ],
    captions: [
      'Clinical decisions, simplified: guidance across 20+ specialties',
      'From guidelines to care execution',
      'Home: modules, specialties and search',
      'Specialty modules',
      'Guided pathway: diagnosis and symptoms',
      'Results: evidence-based recommendations',
      'Appeal letter: pre-filled and ready to send',
    ],
    impact: [
      { value: '20+', label: 'Medical specialties covered', source: 'App Store screenshots' },
      { value: 'None', label: 'Data collected, as declared', source: 'App Store privacy label' },
    ],
    learnings: [
      'At the point of care, speed comes from structure: search, a stepper and tabs, rather than long text.',
      'Trust is visible design work: authentication, citations and privacy all show on screen.',
    ],
    next: [
      'Add new specialties as modules within the existing hierarchy.',
      'Recently used modules on Home would save repeat searches.',
    ],
  },
};
