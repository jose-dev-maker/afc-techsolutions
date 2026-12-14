(function () {
'use strict';
const AFC = (window.AFC = window.AFC || {});

/**
 * Textos de cada página, en inglés. El mismo archivo en español: paginas-es.js.
 * --------------------------------------------------------------
 * Los dos archivos tienen que tener las mismas claves y las mismas listas.
 *
 * Precios dentro de un texto: nunca se escribe el número. Se pone {$plan} con el
 * id del plan en precios.js ({$business}), o {$plan.year} para el precio del año.
 */
AFC.dict.en.pages = {
  home: {
    meta: {
      title: 'AFC Tech Solutions · If you can imagine it, we can create it.',
      description: 'Websites, online stores, apps and business software, designed and built for you, with the price of everything in the open.',
    },
    prices: 'See the prices',
    offer: {
      title: 'Pick where to start.',
      lead: 'Each service has its own page, with its plans, what they include and how long they take.',
      all: 'See every price',
    },
    imagine: 'Imagine yours',
    work: 'See them all full size',
    trust: {
      title: 'What you can count on.',
      list: [
        { t: 'The price is the price.', d: 'What you see here is what you pay. If something costs more, we tell you before we start.' },
        { t: 'Half now, half when it is ready.', d: 'We start with the first half. The second one comes when you have seen it finished.' },
        { t: 'It belongs to you.', d: 'The domain is in your name and the website is yours, even if one day you stop working with us.' },
        { t: 'You talk with the people who make it.', d: 'You write to us and we answer you ourselves, in English or Spanish.' },
      ],
      more: 'How we work',
    },
  },

  services: {
    meta: {
      title: 'Services · AFC Tech Solutions',
      description: 'Websites, stores and bookings, apps, business software, Google and WhatsApp, design, social media and care. Everything we make, with its price.',
    },
    title: 'What we make.',
    lead: 'From a one-page website to the system that runs the whole business. Open any of them to see the plans.',
    open: 'See it in detail',
  },

  // Textos que se repiten en las ocho páginas de servicio
  service: {
    all: 'All services',
    see: 'See the plans',
    points: 'What it does for you.',
    plans: 'The plans.',
    needs: 'What we need from you.',
    questions: 'Before you ask.',
    related: 'Goes well with.',
    other: 'Not sure which one is yours? Tell us about your business and we will tell you, even if it is the cheapest one.',
    otherCta: 'Ask us',
  },

  websites: {
    meta: {
      title: 'Websites from {$onepage} · AFC Tech Solutions',
      description: 'Websites made for the phone first, with your photos, your prices and a button to WhatsApp. One page from {$onepage}, a business website for {$business}.',
    },
    lead: 'Your business on a page that opens fast, looks like you and brings people to your WhatsApp.',
    points: [
      { t: 'People find you.', d: 'We set it up so Google understands what you do, where you are and when you open.' },
      { t: 'They understand you in seconds.', d: 'Your photos, your prices and your hours come first. There is nothing to hunt for.' },
      { t: 'They write to you with one tap.', d: 'WhatsApp, calls and directions are always within reach of a thumb.' },
    ],
    needs: ['Your photos, just as they come out of your phone', 'Your services, your prices and your hours', 'The name you want for the domain, or the one you already have', 'Your logo, if you have one'],
    stepsTitle: 'A website, day by day.',
    steps: [
      { w: 'Day 1', d: 'We talk, agree on the plan, and you send us your photos and your prices.' },
      { w: 'Days 2 to 4', d: 'We design it and build the first version.' },
      { w: 'Day 5', d: 'You open it on your own phone and tell us what to change.' },
      { w: 'Day 7', d: 'With your changes made, it goes live on your domain.' },
    ],
    faqs: [
      { q: 'Do I have to write the texts?', a: 'No. Tell us the basics the way you would explain them to a customer and we write them, in English or in Spanish.' },
      { q: 'What if my photos are not good?', a: 'Photos from a phone are usually enough: we crop them and correct the light. If one is missing, we tell you which one to take and how.' },
      { q: 'What do I pay once it is live?', a: 'Only the domain, $12 to $20 a year, and from the Business website up the first year is already included. So is the hosting, in every plan. If you would rather not touch anything, Website care is {$webcare} a month.' },
      { q: 'I already have a website. Do I lose my domain?', a: 'No. Your domain and your email stay as they are, and your old site stays up until the new one is ready.' },
    ],
    related: ['found', 'design', 'care'],
  },

  stores: {
    meta: {
      title: 'Online stores and bookings from {$catalogue} · AFC Tech Solutions',
      description: 'Orders by WhatsApp with a cart, bookings with the price worked out live, or a store with card payments. The order reaches you already written. From {$catalogue}.',
    },
    lead: 'On a website, people see you and write to you. Here they also choose and order on their own, and you get the order already written.',
    points: [
      { t: 'One message, one order.', d: 'The order arrives with the products, the sizes, the quantities and the total.' },
      { t: 'The price is worked out live.', d: 'Dates, people, extras and discounts add up while they choose.' },
      { t: 'It takes orders while you sleep.', d: 'Your window stays open day and night, also for someone planning the trip from another country.' },
    ],
    needs: ['The list of your products or services, with prices', 'A photo of each one', 'Your rules: minimum days, deposits, delivery areas', 'For card payments, a PayPal Business account in your name'],
    stepsTitle: 'A store, week by week.',
    steps: [
      { w: 'First days', d: 'We go through your products and your rules together.' },
      { w: 'First week', d: 'We design the store and load your products and your photos.' },
      { w: 'Second week', d: 'You place real orders from your own phone, and we adjust what is needed.' },
      { w: 'Ready', d: 'It goes live, and the next order reaches your WhatsApp.' },
    ],
    faqs: [
      { q: 'Can my customers pay by card?', a: 'Yes, with the Store with payments plan, through PayPal. PayPal keeps its own fee from each payment, and we tell you the one for your country before you decide.' },
      { q: 'Does a booking block the date by itself?', a: 'The request reaches your WhatsApp and you confirm it, so you always have the last word. If you need dates to block on their own, that is part of a Full system.' },
      { q: 'What if I have more than 40 products?', a: 'No problem. It depends on how many there are and whether you have the photos, and we tell you the price before starting.' },
      { q: 'Do I need a website as well?', a: 'No. The store already includes everything in the Business website, so you only pay for one.' },
    ],
    related: ['websites', 'social', 'care'],
  },

  apps: {
    meta: {
      title: 'Apps for your business from {$webapp} · AFC Tech Solutions',
      description: 'An app with your own icon for orders, bookings or a loyalty card. Installed from your website for {$webapp}, or published on Google Play for {$android}.',
    },
    lead: 'Your icon on your customers’ phones, one tap away from an order, a booking or their points card.',
    points: [
      { t: 'You are on their home screen.', d: 'Next to the apps they open every day, with your name and your own icon.' },
      { t: 'It opens with a bad signal.', d: 'The menu, the prices and their points are already saved on the phone.' },
      { t: 'You can let them know.', d: 'With the Android app, a notification reaches them even when the app is closed.' },
    ],
    needs: ['The one thing you want people to do in the app', 'Your logo and your colours', 'Your products, your services or the rules of your card', 'For Google Play, an account in your name ($25 once, paid to Google)'],
    stepsTitle: 'An app, week by week.',
    steps: [
      { w: 'First week', d: 'We draw the screens and you try them on your phone.' },
      { w: 'Second week', d: 'We build it with your real products and your real prices.' },
      { w: 'Third week', d: 'Your team tests it, we fix what comes up, and it is ready to install.' },
    ],
    faqs: [
      { q: 'Which of the two do I need?', a: 'If your customers already visit your website, start with the App from your website: nobody has to look for it in a store. Choose the Android app if you want to appear on Google Play.' },
      { q: 'And the App Store, for iPhone?', a: 'An iPhone can install the App from your website. To be in the App Store, Apple asks for an account of $99 a year and its own version: tell us and we will give you a price.' },
      { q: 'Do I need a website first?', a: 'The App from your website needs one. If you do not have it, we make the two together.' },
    ],
    related: ['stores', 'software', 'care'],
  },

  software: {
    meta: {
      title: 'Business software from {$tool} · AFC Tech Solutions',
      description: 'Programs made for how you work: appointments, receipts, reports, sales, stock and daily closing. One tool for {$tool}, a full system for {$system}.',
    },
    lead: 'The notebook, the calculator and the loose papers, in one program made for the way you already work.',
    points: [
      { t: 'You know how the day went.', d: 'Sales, stock and the daily closing, without adding anything up by hand.' },
      { t: 'Nothing gets lost.', d: 'Customers, appointments and receipts are saved and easy to find again.' },
      { t: 'Everyone sees what they should.', d: 'In the Full system each person has their own access, and you see the whole picture.' },
    ],
    needs: ['How you do it today: a photo of the notebook is enough', 'Who will use it, and what each person should see', 'Your lists: products, prices, customers', 'Your logo, for the receipts and the reports'],
    stepsTitle: 'One tool, week by week.',
    steps: [
      { w: 'First week', d: 'We see how you work and draw it with you.' },
      { w: 'Second week', d: 'You get a first version that works, with your own information.' },
      { w: 'Third week', d: 'Your team uses it for real, we adjust it and it stays with you.' },
    ],
    faqs: [
      { q: 'What can it do?', a: 'What you do on paper today: appointments, receipts, client records, reports with your logo, stock, sales. Tell us about it and we will tell you honestly if it is worth a program.' },
      { q: 'Is my information safe?', a: 'Each person signs in with their own password and there are backups. The information is always yours, and you can ask for a copy whenever you want.' },
      { q: 'What if something fails?', a: 'If it is our mistake, we fix it at no cost. Updates, backups and new needs are covered by App and software care, {$appcare} a month.' },
    ],
    related: ['apps', 'care', 'stores'],
  },

  found: {
    meta: {
      title: 'Google listing and WhatsApp Business from {$whatsapp} · AFC Tech Solutions',
      description: 'Your business on Google Maps with the right photos and hours, a WhatsApp that answers by itself and an email with your own name. From {$whatsapp}.',
    },
    lead: 'Someone nearby is looking for what you do. Let them find the right hours, your photos and a button to write to you.',
    points: [
      { t: 'You are on the map, in the right place.', d: 'Address, hours, phone, photos and services, just as they really are.' },
      { t: 'It is easy to leave you a review.', d: 'One link that you send on WhatsApp after each job, with nothing to explain.' },
      { t: 'You answer even when you are busy.', d: 'WhatsApp welcomes them, shows your catalogue and says when you will be back.' },
    ],
    needs: ['The Google account that manages your listing, if you already have one', 'Your address, or the area you work in', 'Your hours, your phone number and a few photos'],
    stepsTitle: 'A Google listing, step by step.',
    steps: [
      { w: 'Day 1', d: 'We check if you already have a listing and what it says about you.' },
      { w: 'Day 2', d: 'We create it or fix it, with your photos and your real hours.' },
      { w: 'After that', d: 'Google checks that the business is real, sometimes by video and sometimes by phone. We go through it with you.' },
    ],
    faqs: [
      { q: 'Will I be the first one on Google?', a: 'Nobody can honestly promise you that. What we do is leave your listing complete, correct and linked to your website, which is what Google takes into account.' },
      { q: 'Do I have to pay Google?', a: 'No. The listing is free. You pay us once, for leaving it the way it should be.' },
      { q: 'I cannot get into my listing. Can it be recovered?', a: 'Usually, yes. Google has a process to claim a business and we do it together with you.' },
    ],
    related: ['websites', 'social', 'design'],
  },

  design: {
    meta: {
      title: 'Logo, QR menu and flyers from {$print} · AFC Tech Solutions',
      description: 'A logo that works anywhere for {$logo}, a QR menu that is never out of date for {$menu}, and flyers and cards for {$print} each.',
    },
    lead: 'The same look on your sign, your menu, your website and your Instagram.',
    points: [
      { t: 'People recognise you.', d: 'One logo, the same colours and the same letters everywhere they see you.' },
      { t: 'Your menu is never out of date.', d: 'With the QR menu a price changes once, and everybody sees the new one.' },
      { t: 'It is ready to use.', d: 'You get the files for the printer, for the web and for social media, with nothing to convert.' },
    ],
    needs: ['The name, exactly as you want to see it', 'Two or three businesses whose look you like', 'The texts and the prices for the menu or the flyer'],
    stepsTitle: 'A logo, day by day.',
    steps: [
      { w: 'Day 1', d: 'You tell us about the business and show us what you like.' },
      { w: 'Day 3', d: 'You get two ideas, and you see them on a sign, a card and a phone.' },
      { w: 'Day 4', d: 'We refine the one you choose and send you all the files.' },
    ],
    faqs: [
      { q: 'Is the logo mine?', a: 'Yes, completely, as soon as it is paid. We also give you the original files.' },
      { q: 'What if I like neither of the two ideas?', a: 'You tell us why, and the round of changes goes into a new direction.' },
      { q: 'Do you print as well?', a: 'No. We send the files ready for the printer you choose.' },
    ],
    related: ['websites', 'social', 'found'],
  },

  social: {
    meta: {
      title: 'Social media and ads from {$ads} a month · AFC Tech Solutions',
      description: 'Posts for {$posts} a month, short videos for {$videos} a month and ads for {$ads} a month. You approve everything before it goes out.',
    },
    lead: 'Your business shows up every week, even in the weeks when you do not have a minute.',
    points: [
      { t: 'You approve everything.', d: 'You see the posts before they go out and change whatever you want.' },
      { t: 'It looks like your business.', d: 'With your photos, your colours and the way you talk to your customers.' },
      { t: 'You know what you spend.', d: 'With ads, you set the budget and pay it straight to Meta. That money never goes through us.' },
    ],
    needs: ['Photos and clips, just as they come out of your phone', 'What is coming this month: offers, events, days you close', 'Access to your page as a helper. We never need your password'],
    stepsTitle: 'A month of posts.',
    steps: [
      { w: 'First days', d: 'We plan the month with you.' },
      { w: 'That same week', d: 'You get the posts, change what you want and approve them.' },
      { w: 'During the month', d: 'They go out two a week.' },
      { w: 'At the end', d: 'We look at what people liked and plan the next one.' },
    ],
    faqs: [
      { q: 'Do I have to sign for a year?', a: 'No. It is month to month. If you want to stop, tell us before the next month starts and that is it.' },
      { q: 'Do you answer the messages?', a: 'No, that is you: people want to talk with the business. We can leave quick replies ready in your WhatsApp Business.' },
      { q: 'How much should I put into ads?', a: 'Start small. We tell you what makes sense for your area, you decide, and you pay it straight to Meta.' },
    ],
    related: ['design', 'found', 'websites'],
  },

  care: {
    meta: {
      title: 'Website and app care from {$webcare} a month · AFC Tech Solutions',
      description: 'Small changes, hosting, domain, backups and help on WhatsApp. Website care for {$webcare} a month or {$webcare.year} a year.',
    },
    lead: 'A new price, another photo, different hours. You send it to us on WhatsApp and we take care of it.',
    points: [
      { t: 'It is always up to date.', d: 'Whoever opens your website sees today’s prices and today’s hours.' },
      { t: 'Nothing expires.', d: 'We keep an eye on the domain, the hosting and the backups.' },
      { t: 'Someone answers.', d: 'You write on WhatsApp and talk with the people who made it.' },
    ],
    needs: ['A message that says what changes', 'The new photo or the new text, if there is one'],
    stepsTitle: 'How a change goes.',
    steps: [
      { w: 'You write', d: 'One WhatsApp message with what you want to change.' },
      { w: 'We do it', d: 'And we send you a picture of how it looks.' },
      { w: 'You check it', d: 'If it is right, that is all. If not, we fix it.' },
    ],
    faqs: [
      { q: 'Is it required?', a: 'No. Your website works just the same without it. It is for people who would rather not think about it.' },
      { q: 'What counts as a small change?', a: 'Texts, photos, prices and hours. A new page or a new feature has its own price, and we tell you before doing it.' },
      { q: 'Do you look after websites made by others?', a: 'It depends on how they are built. Send us the address and we will tell you.' },
      { q: 'Can I stop?', a: 'Whenever you want. It is month to month, and if you paid for the year, it runs until the year ends.' },
    ],
    related: ['websites', 'apps', 'software'],
  },

  prices: {
    meta: {
      title: 'Prices · AFC Tech Solutions',
      description: 'Every price in one place: websites from {$onepage}, stores from {$catalogue}, apps from {$webapp}, and care for {$webcare} a month. Build your list and see the total.',
    },
    title: 'Every price, in the open.',
    lead: 'Add what you need to your list. The total updates as you choose, and you can send it to us with one tap.',
    details: 'What it includes',
    pay: {
      title: 'How you pay.',
      list: [
        { t: 'Half to start, half when it is ready.', d: 'We begin when the first half arrives. The second one comes when you have seen it finished.' },
        { t: 'Cash, bank transfer or PayPal.', d: 'Monthly services are paid by transfer or in cash, at the start of each month.' },
        { t: 'In US dollars.', d: 'The total you see in your list is the one you pay. If you ask for something else on the way, we agree on its price first.' },
      ],
    },
    others: {
      title: 'What you pay to others.',
      lead: 'These are not ours and we add nothing on top. You pay them directly, and everything is in your name.',
      list: [
        { t: 'Domain', d: '$12 to $20 a year. From the Business website up, the first year is included' },
        { t: 'Google Play account', d: '$25, once' },
        { t: 'Payments by card', d: 'PayPal’s fee from each payment' },
        { t: 'Ads', d: 'The budget you choose, paid to Meta' },
        { t: 'Printing', d: 'Whatever your printer charges' },
      ],
    },
    questions: 'Questions about money.',
    faqs: [
      { q: 'Are these the final prices?', a: 'Yes, for what each plan says. If your business needs something that is not there, we give you the price before we start, never at the end.' },
      { q: 'Is there a discount for taking several?', a: 'Yes. A Business website, the Google listing and WhatsApp Business together are cheaper than one by one. The list works it out for you.' },
      { q: 'What if I change my mind?', a: 'If we have not started, we give you back what you paid. If we have, the first half covers the work that is already done.' },
      { q: 'Do I need to pay every month?', a: 'Only if you want. A website has no monthly cost: care, social media and ads are optional, and you can stop them whenever you want.' },
    ],
  },

  work: {
    meta: {
      title: 'Work · AFC Tech Solutions',
      description: 'Sample websites for restaurants, shops, clinics, studios and personal brands. Choose one and see it with your own name, colour and mood.',
    },
    title: 'Pick one and make it yours.',
    lead: 'They are our own examples, not clients. Choose one and put your name, your colour and your mood on it.',
    make: 'Make it yours',
    // Cuando haya proyectos de clientes en datos.js
    titleClients: 'What we have made.',
    leadClients: 'Websites that are already online, and examples of ours to put your name on.',
    clients: 'Websites we have delivered.',
    samples: 'Examples to make yours.',
    visit: 'Visit the website',
    end: 'None of them looks like you?',
    endText: 'Good. The real one starts from your business, not from a template.',
    endCta: 'Imagine it from zero',
  },

  imagine: {
    meta: {
      title: 'Imagine yours · AFC Tech Solutions',
      description: 'Choose what you do, a mood and a colour, give it a name and see a sketch of your website right away. Then send it to us.',
    },
    next: 'What happens next.',
    steps: [
      { w: 'We read it', d: 'And we ask you what is missing: photos, services, prices.' },
      { w: 'We tell you the price', d: 'It is the one on the prices page, and the day it would be ready.' },
      { w: 'We design it', d: 'The sketch is only the starting point. The real one is made for your business.' },
    ],
  },

  process: {
    meta: {
      title: 'How we work · AFC Tech Solutions',
      description: 'We listen, design, build and launch. What happens each day, what we need from you and what comes after your website is live.',
    },
    title: 'How we work.',
    lead: 'Four steps, and you are part of every one of them.',
    days: 'A website, day by day.',
    daysNote: 'A one-page website takes about 3 days. Stores, apps and software take longer, and each one says how long on its own page.',
    yours: 'Your part.',
    yoursLead: 'You do not need to know about websites. Only about your business.',
    after: 'After it is live.',
    afterList: [
      { t: 'You get everything.', d: 'The domain in your name, the accounts in your name and a copy of your website.' },
      { t: 'We do not disappear.', d: 'If something is wrong because of us, we fix it at no cost.' },
      { t: 'If you want, we look after it.', d: 'Website care keeps it up to date for {$webcare} a month. It is optional.' },
    ],
  },

  about: {
    meta: {
      title: 'About us · AFC Tech Solutions',
      description: 'AFC Tech Solutions is a small studio that designs and builds websites, apps and software for businesses, in English and Spanish.',
    },
    title: 'We make what you imagine.',
    lead: 'AFC Tech Solutions is a small studio. We design and build websites, apps and software for businesses, in English and in Spanish.',
    storyTitle: 'Why with eyes closed?',
    story: [
      'Almost everyone who writes to us already has the idea. They can see the colour, the photo on the cover, the customer who finally finds them. What is missing is someone who builds it.',
      'That is our work: to listen until we see the same thing you see, and then to make it real, piece by piece, with you looking.',
    ],
    ways: 'How we like to work.',
    list: [
      { t: 'We say the price first.', d: 'It is here, in the open, before you even write to us.' },
      { t: 'We speak plainly.', d: 'No technical words to make it sound difficult. If something is not worth it for you, we tell you.' },
      { t: 'We do not invent anything.', d: 'Your reviews are the real ones, your photos are yours, and our examples say that they are examples.' },
      { t: 'We think of the phone first.', d: 'It is where your customers will see you, often with a bad signal and one free hand.' },
      { t: 'What is yours stays yours.', d: 'Domain, accounts and files are in your name from the first day.' },
      { t: 'In two languages.', d: 'You can talk to us in English or in Spanish, and your website can speak either of them.' },
    ],
    team: 'Who you will talk to.',
  },

  reviews: {
    meta: {
      title: 'Reviews · AFC Tech Solutions',
      description: 'Have we worked together? Tell us how it went, in your own words. We publish it exactly as you write it.',
    },
    title: 'How did it go?',
    lead: 'If we have worked together, tell us in your own words. We publish it exactly as you write it.',
    google: {
      lead: 'If we have worked together, tell others how it was. On Google it takes a minute.',
      write: 'Leave a review on Google',
      note: 'It opens Google in another tab. You need a Google account, the one on your phone will do.',
      none: 'I do not have a Google account',
      read: 'Read them on Google',
      from: 'on Google',
    },
    form: {
      stars: 'Your stars',
      star: ['1 star', '2 stars', '3 stars', '4 stars', '5 stars'],
      starsMissing: 'Choose from one to five stars.',
      text: 'Your review',
      textHint: 'What you needed, how it was to work together and what has changed since then.',
      textMissing: 'Write at least one sentence.',
      nameMissing: 'Tell us your name, so people know who is speaking.',
      send: 'Send my review',
      note: 'It opens WhatsApp with your review written, and you press send there. By sending it, you let us publish it here with your name and your business.',
    },
    message: {
      hello: 'Hi AFC! I am {name}. This is my review:',
      helloBusiness: 'Hi AFC! I am {name}, from {business}. This is my review:',
      end: 'You can publish it on your website.',
    },
    words: 'In their own words.',
    wordsLead: 'What the people we have worked with say, exactly as they wrote it.',
    all: 'Read them all',
    rated: '{n} of 5 stars',
  },

  questions: {
    meta: {
      title: 'Questions · AFC Tech Solutions',
      description: 'How we start, how long it takes, how you pay, what is yours and what happens after your website is live. Clear answers to the usual questions.',
    },
    title: 'Good questions.',
    lead: 'The ones almost everyone asks before starting.',
    groups: [
      {
        t: 'Starting',
        list: [
          { q: 'How do we start?', a: 'Write to us and tell us what you do. We ask you a few questions, tell you which plan fits and how much it is, and if you like it we set a date.' },
          { q: 'I have nothing ready. Is that a problem?', a: 'No. Many businesses start with a phone full of photos and a price list on paper. We help you put it in order.' },
          { q: 'Do I have to meet you in person?', a: 'No. Everything can be done on WhatsApp. If we are close by and you prefer to talk face to face, we find a time.' },
          { q: 'Do you work with businesses in other countries?', a: 'Yes. A website is made just as well from a distance: we talk on WhatsApp and you follow it on your phone.' },
        ],
      },
      {
        t: 'Time and money',
        list: [
          { q: 'How long does it take?', a: 'A one-page website, about 3 days. A business website, about a week. Every plan says its time, counted from the day we have your photos and your information.' },
          { q: 'How do I pay?', a: 'Half to start and half when it is ready, in cash, by bank transfer or with PayPal. Monthly services, by transfer or in cash.' },
          { q: 'Are there costs I do not see?', a: 'No. Every website includes its hosting. The domain is $12 to $20 a year, in your name, and from the Business website up we include the first one. Anything you pay to others is listed on the prices page.' },
          { q: 'What if I change my mind?', a: 'If we have not started, we give you back what you paid. If we have, the first half covers the work that is already done.' },
        ],
      },
      {
        t: 'Your website',
        list: [
          { q: 'Who owns the website?', a: 'You. The domain is in your name from the first day, and when it is paid the website is yours too, with a copy of everything.' },
          { q: 'How many changes can I ask for?', a: 'One round with the One page plan, two with the Business website and three with the Complete one. A round is a full list of everything you want to change, as long as you like.' },
          { q: 'Will people find it on Google?', a: 'We leave it ready for Google to read: your name, what you do and where you are. How high it appears also depends on your reviews, your listing and your competitors, so nobody can promise you the first place.' },
          { q: 'Can it be in English and Spanish?', a: 'Yes. The Complete website already comes in both. For the other plans, tell us at the start and we give you the price before we begin.' },
        ],
      },
      {
        t: 'Afterwards',
        list: [
          { q: 'Can I change things later?', a: 'Yes. With Website care, small changes are included. Without it, you write to us, we tell you the price and we do it.' },
          { q: 'What if I stop paying for care?', a: 'Nothing happens to your website. It stays online and it stays yours.' },
          { q: 'What if something breaks?', a: 'If it is our mistake, we fix it at no cost, with or without care.' },
        ],
      },
    ],
  },

  contact: {
    meta: {
      title: 'Contact · AFC Tech Solutions',
      description: 'Tell us what you imagine, the way you would tell a friend. We answer you ourselves, in English or Spanish.',
    },
    title: 'Tell us what you imagine.',
    lead: 'Write it the way you would tell a friend. We answer you ourselves.',
    form: {
      name: 'Your name',
      business: 'Your business',
      optional: 'optional',
      need: 'What do you need?',
      unsure: 'I am not sure yet',
      text: 'Your idea',
      textHint: 'What you do, what you would like to have and when you need it.',
      missing: 'Tell us at least your name, so we know who we are talking to.',
      whatsapp: 'Send on WhatsApp',
      mail: 'or send it by email',
      note: 'It opens WhatsApp with everything written. Nothing is sent until you press send there.',
    },
    list: 'From your list',
    message: {
      hello: 'Hi AFC! I am {name}.',
      helloBusiness: 'Hi AFC! I am {name}, from {business}.',
      need: 'I am interested in: {need}.',
    },
    subject: 'New project: {name}',
    direct: 'Or directly',
    languages: 'We speak English and Spanish.',
    next: 'What happens next.',
    steps: [
      { w: 'We read it', d: 'And if something is missing, we ask you.' },
      { w: 'We give you an answer', d: 'The plan that fits, its price and the day it would be ready.' },
      { w: 'You decide', d: 'If you like it, we start. If not, nothing happens.' },
    ],
  },

  privacy: {
    meta: {
      title: 'Privacy · AFC Tech Solutions',
      description: 'What this website keeps, what it does not, and what we do with what you send us.',
    },
    title: 'Privacy.',
    lead: 'The short version: this website does not follow you and has no advertising.',
    updated: 'Updated on December 13, 2026.',
    sections: [
      { t: 'What stays in your browser', p: ['Your language, the services you add to your list and whether you have already seen the opening. They are saved on your own device so you do not have to choose again, and you can delete them by clearing the data of this website. We cannot see them.'] },
      { t: 'What we do not use', p: ['No advertising cookies, no visitor statistics and no social media buttons that track you.'] },
      { t: 'When you write to us', p: ['The contact and review forms do not send anything by themselves: they open WhatsApp or your email with the message written, and you decide whether to send it. What you send reaches us through those services, which have their own privacy policies.', 'We use it to answer you and to do the work you ask for. We do not sell it or share it with anyone who is not needed for that work.', 'We publish a review only when you send it to us for that or when you have already posted it on Google, and we take it down whenever you ask.'] },
      { t: 'Where this website lives', p: ['It is hosted on GitHub Pages. Like any hosting service, GitHub may record the address of whoever visits, for security.'] },
      { t: 'Your information', p: ['You can ask us at any time what we keep about you, or ask us to delete it. Write to us from the contact page.'] },
    ],
  },

  terms: {
    meta: {
      title: 'Terms · AFC Tech Solutions',
      description: 'What we agree on when we work together: price, changes, times, and what is yours.',
    },
    title: 'What we agree on.',
    lead: 'The conditions of our work, written to be understood.',
    updated: 'Updated on December 13, 2026.',
    sections: [
      { t: 'The price', p: ['The price is the one of the plan you choose, in US dollars. If you ask for something the plan does not include, we agree on its price in writing before doing it.'] },
      { t: 'How you pay', p: ['One-time work is paid in two halves: the first one to start and the second one when it is ready. Monthly services are paid at the start of each month, or for the whole year where the plan offers it.'] },
      { t: 'What you give us', p: ['We need your photos, your texts or your information, and you confirm that you have the right to use them. The time of each plan counts from the day we have everything.'] },
      { t: 'Changes', p: ['Each plan says how many rounds of changes it includes. A round is one list with everything you want to change. After those rounds, we tell you the price of each new change first.'] },
      { t: 'What is yours', p: ['The domain and the accounts are in your name from the beginning. The website, the app, the program or the design is yours when it is fully paid, and we give you a copy of the files.', 'We may show the finished work as an example of what we do, only if you agree.'] },
      { t: 'What belongs to others', p: ['Domains, app stores, payment services, mailboxes, ads and printing belong to other companies, with their own prices and conditions. You pay them directly, except the first year of the domain in the plans that include it.'] },
      { t: 'If something fails', p: ['If it is our mistake, we fix it at no cost. We cannot answer for failures of the services of other companies, but we help you solve them.'] },
      { t: 'If you change your mind', p: ['If we have not started, we give you back what you paid. If we have, the first half covers the work already done and you keep it. Monthly services stop when you tell us, at the end of the month or the year you have paid.'] },
    ],
  },

  notfound: {
    meta: {
      title: 'Page not found · AFC Tech Solutions',
      description: 'This page does not exist.',
    },
    title: 'You imagined this page.',
    lead: 'It does not exist yet. But these do.',
  },
};
})();
