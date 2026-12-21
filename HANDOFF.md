# Otoro Club website — Claude handoff

**Generated 17 Dec 2026, after commit e5bf50c went live on www.otoroclub.com.**
Repo: `/Users/kevlar/Sites/otoro-club-website`. Work branch: `refine-2027`. Production: `main`, which Vercel deploys.

This file brings a new Claude session up to speed on the website. It has three parts:

1. **How to use this file.** Read this first.
2. **What we built and decided.** House rules, the build, and the Dec 16–17 2026 refine.
3. **The language.** Every word of copy on the site, page by page, taken from `src/`.

`CONTENT-HANDOFF.md` (Sep 2026) is out of date. This file replaces it.

---

# Part 1 — How to use this file

## The language is the source of truth

Treat the copy in Part 3 as the brand's approved language. Kevin approved it line by line over two days. When you write new copy (a page, an email, a proposal, a social post, a menu), work from it in this order:

1. **Use what is already written.** If a line in Part 3 says it, reuse it word for word. Don't paraphrase approved copy.
2. **Match the voice when you need something new.** Short sentences, plain words, concrete numbers. Name the cut, the fish, the chef and the minutes.
3. **Don't invent facts.** That means no guest counts, fish weights, names, partners, quotes or claims that aren't in Part 3 or the rules below. If it's missing, ask Kevin.

**If two pages disagree, use this order:**

1. The **Catering page** (`/menu`): the builder, "The service" (8 steps), "The fish", Additions.
2. The **home page**, including the 12 FAQ tiles.
3. **Products** and **Caviar**.
4. **Brand Partnerships** (the occasions pages).
5. **Older pages** (`/journey`, `/ceremony/*`, `/faq`, `/gallery`, `/about/*`). Their copy predates this refine; see "Known conflicts".
6. The **`/legal/*` pages** are unvetted drafts. Never quote them as policy.

## Copy rules (hard)

- **No prices anywhere.** No dollar figures, no "starting at", no per-person numbers. The approved line is "Pricing is shared when we confirm the date."
- **No forms.** Every call to action is a `mailto:reservations@otoroclub.com` link with a prefilled subject (and body where it helps).
- **Banned words:** elevated, curated, bespoke, journey, immersive, unforgettable, artisanal, exquisite, one-of-a-kind, unlock, transform.
  - The tagline "Elevating modern events with an elegant culinary experience" is the one approved exception.
  - "Journey" still appears on old pages (see conflicts). Don't add it anywhere new.
- **Real testimonials only.** Use only the ones in Part 3. Today that is Adam Goldberg, Founder, Popup Bagels, on the corporate page. Never invent one.
- **Instagram is @otoroclub** (https://www.instagram.com/otoroclub/). @otoroclubsd is retired.
- **Positioning:** "Otoro Club is a culinary experience brand from La Jolla, California."
- **Bluefin** is always "Bluefiná bluefin" (ranched in Ensenada). It is the only way to get the ōtoro cut. Card tagline: "Exclusive prized ōtoro cut".
- **Bigeye** is "Hawaiʻi bigeye", 60–80 lb.
- **Names, spelled as shown:**
  - Blake Ito: celebrity chef, owner of Riviera Seafood Club, @youngbluefin.
  - Brandon Greenwell: seasoned Otoro Club specialist.
  - Jacelyn Rene: gyotaku. She paints live from the fish right after the breakdown.
  - Lauren Evelyn: event photography.
  - Sascha Rosin: oyster bar.
  - Sam G. Beatty: home film. The credit is "Film by Sam G. Beatty", not yet confirmed by Kevin.
- **Cuts:** akami (lean loin), chūtoro (marbled middle belly), ōtoro (fattiest belly, torched, bluefin only). Use the macrons.
- **Caviar:** supplier, species, cost and partner names are kept off the site on purpose.

---

# Part 2 — What we built and decided

## Stack and workflow

- **No framework.** Vanilla HTML/CSS/JS.
  - Shared chrome lives in `src/partials/*.html`. Each route is one fragment in `src/pages/**.html`, opening with a `<!--META {json} META-->` block (title, description, path).
  - `node build.mjs` assembles the root `.html` files and `sitemap.xml`. **Never hand-edit the root `.html` files.** Edit `src/` and rebuild.
  - Partial order: HEAD, UTILITY, NAV, page, NOTICES, CLIENTS, GLOSSARY, FOOTER, COOKIE, BUILDPOP, SCRIPTS.
- **Code files:**
  - `styles.css` is one file with new blocks appended at the end. Later rules win, so phone media queries often have to be restated at the end.
  - `script.js` handles site behaviour. `builder.js` is the Build-your-ceremony app.
- **Copy dump:** `node tools/build-copy-dump.mjs` regenerates Part 3 of this file.
- **Kevin's working mode:**
  - Preview on localhost at http://127.0.0.1:4000/ (no-cache static server) and commit on `refine-2027`.
  - **Push only when Kevin says "push it" or "push it live".** Then:
    1. `git push origin refine-2027`
    2. `git checkout main && git merge --ff-only refine-2027 && git push origin main && git checkout refine-2027`
    3. Wait about 50 seconds and confirm the live page with curl.
    4. Comment on Linear issue OTO-100.
- **Photos** come from `~/Documents/Otoro Club/otoro club media/website photos`, synced into `assets/library/full` (2000px) and `assets/library/thumb` (600/900px). Use `<img srcset>` with thumb and full.

## Look

- **2027 brand book:**
  - Club green `--navy` #1C3E28; deep green #142D1D; paper #F3F3EF; gold #CFAA71.
  - Instrument Serif for display, Inter for body and UI. Section titles on the catering page are set in TC Hamilton Script.
- **Aimé Leon Dore layer for layout:**
  - Header: hamburger left, logo centre, Inquire right.
  - A La Jolla strip with live Windansea tide and surf and a Pacific-time clock.
  - Copy scale: 10px labels, 12/17px body at a 300px max width, ink #181818. Paragraphs are centred site-wide.
- **Top menu bar and slide-out menu are Club green** with cream type and the on-green logo.
- **Buttons:** a fill sweeps in from the left with a silk ease and the arrow glides in. Contact bands set the email large, in serif. Reduced motion is respected.
- **Footer:** the 2027 green footer. Mobile galleries are horizontal swipe carousels, not stacked columns.

## Information architecture

- **Top nav has three items:** Catering · Products · Brand Partnerships.
  - **Catering:** Build your ceremony, The service, The fish: Bluefiná, Alternative menus, Additions, How the ceremony works, What is included.
  - **Products:** Caviar, coming soon (/caviar) and Gyotaku prints by Jacelyn Rene.
  - **Brand Partnerships:** Brand activations, Venues & hotels, Client dinners, Private events, Weddings.
- **On every page:**
  - The "Who we have cooked for." logo cluster above the footer.
  - The Sushi Glossary tab pinned to the bottom of the screen.
  - A floating cream "Build your ceremony →" button in the bottom right. It hides on the builder, on legal pages, and while the cookie bar or popup is showing.
  - A first-visit popup, "First time here / Build your ceremony." It shows once per visitor, after 9 seconds or 30% scroll (`localStorage otoro.buildPopSeen`).
- **Home page, top to bottom:**
  1. Film hero by Sam G. Beatty, muted loop with a sound toggle.
  2. About. The title breaks before "from La Jolla, California."
  3. Tiles (Catering, Products with the caviar photo).
  4. A 17-photo swipe gallery with arrows.
  5. 12 FAQ tiles, all prices removed.
  6. Split inquire panel.
- **Older routes** (`/journey`, `/ceremony/*`, `/faq`, `/gallery`, `/about/*`, `/occasions`) are still live and in the sitemap, but they're no longer in the top nav. `/photo-library` is unlisted. `/featured-artist` is pre-launch.

## The Catering page (`/menu`) — the heart of the site

- **Build your ceremony app**, in six steps:
  1. Servings per person: cocktail hour (about 4 oz a guest) or all you can eat sashimi & temaki (about 8 oz).
  2. Fish: Bluefiná bluefin, 110–130 lb, or Hawaiʻi bigeye, 60–80 lb.
  3. Chef: Blake Ito or Brandon Greenwell.
  4. Kitchen:
     - Light: 3 chefs, 2 front of house. Casual party format.
     - Core: 4 chefs, 3 front of house. Best for every use case.
     - Speed: 6 chefs, 4 front of house. Trade shows and weddings.
  5. Add-ons: caviar service, caviar tasting board, inari tofu pockets, grand sashimi display (+30 min), additional sushi rolls (+1 hr, "Inquire about our signature rolls").
  6. To go: caviar with your name on the lid, gyotaku prints.
- **How the estimates work:**
  - Servings assume about 45% usable yield.
  - Team size is the kitchen's chefs plus front of house.
  - The page shows an example run of show. The prefilled Inquire email carries the selections.
  - On phones, a bar pinned to the bottom shows guests and hours.
  - The estimate notes are approved copy: "Estimates. We confirm the fish, the count and the timing with your date…".
- **The service** is 8 steps, in this exact order:
  1. Welcome drinks
  2. Tuna cutting
  3. Inari tofu appetizer
  4. First course (akami, tray passed)
  5. Grazing table (sashimi display, buffet style)
  6. Chūtoro course (tray passed)
  7. Grand finale (ōtoro, torched, bluefin only)
  8. Handroll bar (all night long)
- **The fish:** "The best ranched tuna in the game." Ranched vs wild, compared on how the fish looks on the table, fat, harvest, timing and sustainability.
- **Alternative menus:** "Two knives." Raw and seared bluefin dishes outside the sushi tradition.
- **Additions:** Gyotaku Art, Event Photography, Oyster Bar, Caviar Service.

## Other pages built in this refine

- **/caviar (new):**
  - A live tin: type a name and it appears on the lid, prefilling the mailto.
  - Three offers: Caviar Service, Caviar Tasting Board, The Guided Flight.
  - Five test-kitchen dishes and a "Be first to the tin" list.
  - Photos: `caviar-hero.jpg` and `caviar-detail.jpg`. The detail photo is used everywhere caviar is mentioned.
- **/products** leads with "Caviar, coming soon" (I.), then gyotaku by Jacelyn Rene with her bio and photo (II.).
- **/occasions/corporate:**
  - Popup Bagels photo galleries under Client dinners and Brand activations.
  - The Adam Goldberg quote: "This was one of the top culinary experiences I can recall. Great job, Otoro Club. Keep on crushing it." The source is an Instagram post, DYF9hLrgWsJ.

## Timeline (Dec 16–17 2026, all live)

- **Dec 16:**
  - Restyle to the 2027 brand book, then the ALD layer.
  - Nav cut to three items; Products page; body copy in Inter.
  - Prices pulled from the FAQ; FAQ restored on the home page.
  - Copy scale matched to ALD; paragraphs centred; Appetizers renamed Alternative menus.
  - Logo cluster; Bluefiná section; elegant buttons.
  - Catering offerings matched to the Ceremony Menu PDF.
  - Build your ceremony v1 and v2: chef photos, kitchen icons, use cases, the Bluefiná logo.
  - Fuller fish cards; sushi rolls add-on; /caviar page and caviar photos.
- **Dec 17:**
  - Service reordered to the 8 steps; first-visit popup.
  - Mobile pass; team count fix; Popup Bagels galleries and testimonial.
  - Film hero; @otoroclub everywhere with the Follow button.
  - Green top bar and slide-out menu; floating build button (icon removed).
  - About title line break; 17-photo home gallery.

## Known conflicts (open, don't resolve without Kevin)

- **Old tier names.** The home FAQ, `/faq` and older pages still use the Deluxe / Grand / Social / Plug-in tier names and guest counts: Grand bigeye 50–80, Deluxe bluefin 80–120, Social 30–50 with 35 lb of yellowfin, and Plug-in. The builder now frames the offer as format × fish × kitchen instead. Ask Kevin before rewriting either one.
- **"Journey"** still appears on `/journey`, `/inquire`, the occasions pages ("Design your journey") and `/ceremony/run-of-show`.
- **Inari** is step 3 of the service, but it's still an optional add-on in the builder.
- **Unconfirmed with Kevin:**
  - Real yield and timing numbers.
  - How long the live gyotaku takes.
  - Brandon's Instagram.
  - Which caviar we're using.
  - Whether to show the 2 hosts and the social media manager in the team count.
  - Adam Goldberg's title ("Founder" or "Founder & CEO").
  - The film credit.
  - Whether the corporate "Design your journey" button should point to the builder.

---

# Part 3 — The language (every word on the site, from `src/`)

Format notes:
- `[→ path]` after a link is where it goes.
- `[photo: …]` is the image's alt text.
- Lines that repeat are real (marquees, mobile/desktop duplicates).

### Shared chrome (every page)

#### _utility  `src/partials/_utility.html`

La Jolla, Calif.
La Jolla, Calif.
Windansea
reservations@otoroclub.com [→ mailto:reservations@otoroclub.com?subject=Otoro%20Club%20%E2%80%94%20Inquiry]
·
@otoroclub [→ https://www.instagram.com/otoroclub/]

#### _nav  `src/partials/_nav.html`

[photo: Otoro Club] [→ /]
Inquire [→ mailto:reservations@otoroclub.com?subject=Otoro%20Club%20%E2%80%94%20Inquiry&body=Date%3A%0AGuests%3A%0AVenue%3A%0A]
Menu
Catering
Build your ceremony [→ /menu#build]
The service [→ /menu#ceremony]
The fish: Bluefiná [→ /menu#bluefina]
Alternative menus [→ /menu#alternative]
Additions [→ /menu#take-home]
How the ceremony works [→ /ceremony]
What is included [→ /ceremony/included]
Products
Caviar, coming soon [→ /caviar]
Excursions, coming soon [→ /excursions]
Gyotaku prints by Jacelyn Rene [→ /products#gyotaku]
Brand Partnerships
Build your activation [→ /occasions/corporate#brand]
Venues & hotels [→ /occasions/partnerships#map]
Client dinners [→ /occasions/corporate#client]
Private events [→ /occasions/private-events]
Weddings [→ /occasions/weddings]
Inquire [→ mailto:reservations@otoroclub.com?subject=Otoro%20Club%20%E2%80%94%20Inquiry&body=Date%3A%0AGuests%3A%0AVenue%3A%0A]
Follow @otoroclub ↗ [→ https://www.instagram.com/otoroclub/]
Sushi Glossary
reservations@otoroclub.com [→ mailto:reservations@otoroclub.com?subject=Otoro%20Club%20%E2%80%94%20Inquiry]

#### _buildpop  `src/partials/_buildpop.html`

First time here

## Build your ceremony.

Pick the fish, the chef, the kitchen and the extras. See your run of show before you inquire.
Start building [→ /menu#build]
Not now
Build your ceremony → [→ /menu#build]

#### _venuemap  `src/partials/_venuemap.html`

Our venue partners

## Where we set up.

Rooms we know around San Diego. Pick one, or bring us yours.
{{VM_FILTERS}}
See all
{{VM_ROWS}}
Have your own room?
Send us the address and the date and we will tell you what is possible.
Inquire [→ {{VM_OWN_MAILTO}}]

#### _clients  `src/partials/_clients.html`

Past projects

## Esteemed clientele.

[photo: The Bishop's School, Known, Popup Bagels, Kiku Room, ROAM, Granger Hotel San Diego, World Auto Haus, Tori and Medina Art Studios.]

#### _glossary  `src/partials/_glossary.html`

Sushi Glossary
Reference

## Sushi Glossary

A counter-side reference to the words worth knowing — the formats, the fish, the technique, and the etiquette.
Search the glossary
Clear

#### _footer  `src/partials/_footer.html`

[photo: Otoro Club]
A culinary experience brand from La Jolla, California. Live tuna ceremonies, gyotaku prints, and Otoro Club caviar.
Follow @otoroclub ↗ [→ https://www.instagram.com/otoroclub/]
The Ceremony
Overview [→ /ceremony]
Run of show [→ /ceremony/run-of-show]
What is included [→ /ceremony/included]
Food safety [→ /ceremony/food-safety]
Catering & Products
Catering [→ /menu]
Build your ceremony [→ /menu#build]
Additions [→ /menu#take-home]
Alternative menus [→ /menu#alternative]
Products [→ /products]
Caviar [→ /caviar]
Excursions [→ /excursions]
Gyotaku prints [→ /products#gyotaku]
Brand Partnerships
Venues & hotels [→ /occasions/partnerships]
Brand activations [→ /occasions/corporate]
Private events [→ /occasions/private-events]
Weddings [→ /occasions/weddings]
About
Who we are [→ /about]
Gallery [→ /gallery]
FAQ [→ /faq]
Press & media kit [→ /about/press]
Sushi Glossary
Plan an Event
Inquire [→ mailto:reservations@otoroclub.com?subject=Otoro%20Club%20%E2%80%94%20Inquiry&body=Date%3A%0AGuests%3A%0AVenue%3A%0A]
Venue requirements [→ /ceremony/food-safety#venue]
Deposits & cancellation [→ /legal/cancellation]
reservations@otoroclub.com [→ mailto:reservations@otoroclub.com?subject=Otoro%20Club%20%E2%80%94%20Inquiry]
Privacy Policy [→ /legal/privacy]
Terms of Service [→ /legal/terms]
Accessibility [→ /legal/accessibility]
Food Safety & Allergens [→ /legal/food-safety-allergens]
Cancellation Policy [→ /legal/cancellation]
Cookie Preferences [→ #]
@otoroclub [→ https://www.instagram.com/otoroclub/]
·
La Jolla, Calif. · 2026
© 2026 Otoro Club LLC. All rights reserved. Otoro Club is a private event catering service and does not operate a restaurant. Every engagement is quoted to the venue, date, and headcount. Photography depicts prior engagements.

#### _cookie  `src/partials/_cookie.html`

We use a small set of cookies to understand how the site is used. You can decline non-essential cookies, manage them, or accept.
Decline
Manage [→ /legal/cookies]
Accept

#### Venues  `data/venues.js` (rendered into <!--@venuemap--> and <!--@actvenues-->)

1. ROAM Homeware · La Jolla · up to 200 guests · Dinner Circle, 2026
2. The Lotus House · La Jolla · up to 100 guests
3. Medina Art Studios · Pacific Beach · up to 40 guests · Sushi + Art Nites 1 and 2, 2026
4. Tori Cafe · East Village · up to 80 guests · Tuna Test Kitchen, 2026
5. The Granger Hotel, Parlor · Gaslamp · up to 40 guests
6. The Guild Hotel, Penthouse · Downtown · up to 20 guests
7. Heroic Athletic Club · East Village · up to 200 guests
8. Kiku Room · Little Italy · up to 100 guests · Bastian Colores Art Show, 2026
9. Coast Aviation Center · Montgomery Field · up to 300 guests

---

### /  —  `src/pages/index.html`

**Title:** Otoro Club — A culinary experience brand from La Jolla, California  
**Description:** Otoro Club is a culinary experience brand from La Jolla, California: live bluefin tuna ceremonies, sushi catering, gyotaku prints and programming for brands and venues.

Sound on Sound off
Film by Sam G. Beatty

#### Elevating modern events with an elegant culinary experience.

Inquire [→ mailto:reservations@otoroclub.com?subject=Otoro%20Club%20%E2%80%94%20Inquiry&body=Date%3A%0AGuests%3A%0AVenue%3A%0A]
About

##### Otoro Club is a culinary experience brand from La Jolla, California.

We bring a whole bluefin into the room and cut it by hand in front of
your guests, then serve it in the order it comes off the knife: akami,
chutoro, otoro. Everything happens in the room. There is no
back-of-house.
[photo: An itamae in black gloves opening a whole bluefin on the board.] Catering From a tuna handroll bar to the full bluefin ceremony. Build your ceremony → [→ /menu]
[photo: Caviar on a cracker with crème fraîche, lifted off a tray of tins on ice.] Products Caviar, coming soon. Gyotaku prints by Jacelyn Rene. See the products → [→ /products]
[photo: Boards of bluefin and rolls, guests reaching in.] Brand Partnerships Activations, venue programming and client dinners. Partner with us → [→ /occasions/partnerships]
[photo: A chef holding up a plate of bluefin sashimi.]
[photo: Martinis raised beside a tuna handroll.]
[photo: A guest served straight off the board.]
[photo: Guests laughing over the platter, mid-course.]
[photo: Chopsticks reaching into a bluefin sashimi display with marigolds.]
[photo: A crowd filming as the chef opens a whole bluefin.]
[photo: A plate of rolls passed across the table by candlelight.]
[photo: Rolls lifted from the board onto a guest's plate.]
[photo: A DJ and a full room at an Otoro Club night.]
[photo: A guest choosing rolls from the long board.]
[photo: Rolls finished with roe.]
[photo: A guest at the sushi display.]
[photo: Bluefin sashimi served in a scallop shell.]
[photo: A handroll made to order at the bar.]
[photo: A long candlelit dinner table.]
[photo: A sold-out private event sign on a table.]
[photo: A chef breaking down the loin.]
←
→
[photo: Two of the Otoro Club team smiling at one of the season's pop-ups.]

##### Otoro Club closes out

2026 inaugural season
We started with a tuna cutting ceremony at a beautiful home for a grand party at Windansea Beach. We pieced together a kitchen division led by our friends Blake Ito and Brandon Greenwell. Throughout the year, we catered mansion parties, grand openings, celebrity birthdays and more.
Our momentum led us to start hosting our own events. Each of the 7 chances we took on ourselves have paid out in full with sell outs of every room we stepped in.
The lessons we have learned and the friends we have met along the way are priceless.
- Sushi+Art Nite 1 Sold out
- Sushi+Art Nite 2 Sold out
- Tuna Test Kitchen Sold out
- Dinner Circle Sold out
- Bastian Colores Art Show Sold out
- In Good Company Sold out
- Comedy, Painting, Sushi Sold out
Photography by Lauren Evelyn · New dates on Instagram at @otoroclub [→ https://www.instagram.com/otoroclub/]
Questions

##### Tuna cutting and sushi catering, answered.

What San Diego hosts and planners need to know before they book.
Something else? reservations@otoroclub.com [→ mailto:reservations@otoroclub.com?subject=Otoro%20Club%20%E2%80%94%20Question]

###### The tuna cutting

01 What is a tuna cutting ceremony?
[photo: An itamae in black gloves opening a whole bluefin on the board.]
A tuna cutting ceremony, called maguro kaitai in Japan, is the live breakdown of a whole tuna in front of your guests. Ours takes about forty minutes. The chef opens the fish by hand, names each cut, and serves it as it comes off the knife: lean akami, richer chūtoro, and ōtoro, the fattiest part of the belly.
See how the ceremony works [→ /ceremony]
02 How much does a live tuna cutting cost in San Diego?
[photo: Boards of bluefin sashimi and rolls laid out for service.]
It depends on the fish and the size of the room. A Grand bigeye tuna cutting serves 50 to 80 guests. A Deluxe bluefin tuna cutting serves 80 to 120. Every ceremony includes a sashimi display and a dedicated social media manager, and the Deluxe and Grand service runs from welcome drinks through four courses to an unlimited handroll bar. Pricing is shared when we confirm the date.
See the full menu [→ /menu#ceremonies]
03 Where does your tuna come from?
[photo: An itamae holding a whole bluefin head overhead.]
Our bluefin is ranched by Bluefiná [→ https://bluefina.com/] in Ensenada, Mexico, just down the coast from San Diego. Our bigeye comes from Hawaii. Because the bluefin is ranched, we can source it year-round, so your date does not depend on the local season. If a whole bluefin is ever unavailable, we tell you first and offer an equivalent grade.
See the cuts [→ /ceremony#cuts]
04 Can I see a tuna cutting without hosting an event?
[photo: A full room at an Otoro Club night at Kiku Room.]
Yes. We run ticketed nights around San Diego, including dinners, handroll nights, and live cuttings. They are the easiest way to join us if you are one, two, or four people. New dates are posted on Instagram at @otoroclub [→ https://www.instagram.com/otoroclub/].
See upcoming nights [→ /#community]

###### Sushi catering

05 How much does sushi catering cost in San Diego?
[photo: Rows of rolls laid out on a board with dried citrus.]
Our lightest format is the Social ceremony: a handroll bar and sushi display for 30 to 50 guests. Next come the Grand bigeye and Deluxe bluefin cuttings. Already have a caterer? The Plug-in adds a full tuna cutting show to their menu. Plates, utensils, soy sauce, wasabi, ginger, and cleanup are included. Pricing is shared when we confirm the date.
Build your ceremony [→ /menu#build]
06 Can I hire a private sushi chef for a small party?
[photo: Gloved hand holding a bluefin tuna handroll with rice and cucumber.]
Our smallest format is the Social ceremony, for 30 to 50 guests: 35 lb of yellowfin, handrolls made to order and a sushi display. A live whole-fish cutting starts at 50 guests, because it takes a full room to eat the whole fish fresh.
Build your ceremony [→ /menu#build]
07 Do you cater weddings in San Diego?
[photo: Guests in white on a lawn as sashimi is passed.]
Yes. Most wedding formats fit into cocktail hour or the reception: a live tuna cutting or a handroll bar and sushi display. Our Plug-in ceremony adds the cutting to your main caterer, and we build the timing around your planner’s run of show. The cutting takes about forty minutes and works best when the whole room can watch.
See wedding formats [→ /occasions/weddings]
08 Do you cater corporate events and brand activations?
[photo: A host speaking to the room beside a whole bluefin.]
Yes. We cater client dinners, company parties, product launches, and brand events across San Diego. The live cutting doubles as the entertainment, so guests have something to gather around, and a handroll bar keeps the room moving. Ceremonies serve 30 to 120 guests.
See corporate events [→ /occasions/corporate]

###### Planning your event

09 What areas do you serve?
[photo: A host speaking at an outdoor party at a private home.]
We are based in La Jolla and serve greater San Diego, including Pacific Beach, Del Mar, Rancho Santa Fe, Coronado, and Downtown. If your venue is farther out, ask. Send us the address and the date and we will tell you what is possible.
Ask about your venue [→ /about#service-area]
10 What does my venue need?
[photo: A long dinner table set inside an event space.]
Four things: a clear path to load in, a stable surface for the station, standard power, and water nearby if possible. You do not need a kitchen. Most homes, hotels, clubs, and event spaces work as they are. We bring the fish, knives, boards, plates, and team, and we take everything with us, including the fish waste.
See venue details [→ /ceremony/food-safety#venue]
11 How far in advance should I book?
[photo: A sold-out private event sign on a table.]
Reach out at least a few weeks ahead. We source each fish against your final headcount, so the sooner we have a date, a venue, and a rough guest count, the better. A deposit holds your date and your fish. If you need to move the date before the fish is sourced, we apply the deposit to the new one, subject to availability.
Check your date [→ /inquire#date]
12 Can you handle food allergies?
[photo: Bluefin sashimi served on shiso leaves.]
Tell us in writing at least seven days before your event and we will plan the menu with you. Our service includes fish, shellfish, soy, sesame, wheat, and egg, and our house sauce contains dairy and cashew, so we cannot guarantee an allergen-free environment. Consuming raw or undercooked seafood may increase your risk of foodborne illness, especially if you have certain medical conditions.
Read the allergen notice [→ /legal/food-safety-allergens]
[photo: A chef in a red bandana opening a whole bluefin as guests look on.]

##### Inquire about a date.

reservations@otoroclub.com [→ mailto:reservations@otoroclub.com?subject=Otoro%20Club%20%E2%80%94%20Inquiry&body=Date%3A%0AGuests%3A%0AVenue%3A%0A]
Send the date, the guest count and the venue

---

### /about  —  `src/pages/about/index.html`

**Title:** What does otoro mean? — Otoro Club  
**Description:** Otoro is the fattiest cut of the tuna. It's also why we started buying the whole fish. Meet Otoro Club and its founders, Kevin and Brendon.

About Otoro Club

#### What does otoro mean?

ōtoro
大トロ · OH-toh-roh · noun
The fattiest cut of the tuna, taken from the belly. It's pale pink, heavily marbled, and soft enough to melt.
Toro is the fatty belly of the tuna, named for the way it melts in your mouth. Put ō , meaning big, in front and you get the fattiest part of all.
It comes from big tuna like bluefin, and even a big fish only has a little. That's what makes it rare.
[photo: Brendon Jasso holding out a plate of sliced tuna sashimi with shiso, smiling behind yellow-tinted glasses.]
I. The whole fish

##### Why we buy the whole fish.

Buy tuna by the piece and you might not get the otoro. We wanted to be sure we could serve it, so we started ordering the whole fish.
Now we cut it by hand in front of our guests and serve each cut as it comes off.
See how the ceremony works [→ /ceremony]
II. The founders

##### We met in college.

Kevin Charles Macaraeg and Brendon Jasso met at San Francisco State. Today they run Otoro Club together in San Diego.
[photo: Kevin Charles Macaraeg, left, in white, and Brendon Jasso, right, in a dark chef's jacket, standing arm in arm under string lights.]
Left

###### Kevin Charles Macaraeg

Co-founder, Creative and Community Director
Kevin is a first-generation Filipino American. He leads the brand and hosts the room.
Right

###### Brendon Jasso

Co-founder, Operations
Brendon descends from Californios, the Spanish-speaking families who lived in California before it was a state. He runs the event from kitchen setup to breakdown.
[photo: Kevin Charles Macaraeg in headphones at the DJ booth, grinning back at the camera, with a packed bar dancing behind him.]
III. The first year

##### It started at a house party.

Our first tuna cutting was at a home party at Windansea Beach. In 2026 we hosted seven nights of our own, and all seven sold out.
See the photos [→ /gallery]
IV. Where we work

##### Based in La Jolla.

We serve greater San Diego, and we bring the setup, the service and the cleanup. Somewhere farther out? Ask us.
Inquire about a date [→ /inquire]

---

### /about/press  —  `src/pages/about/press.html`

**Title:** Press & Media Kit — Otoro Club  
**Description:** Brand assets for Otoro Club: logos, photography, and boilerplate for press and partners.

Otoro Club [→ /] / About [→ /about] / Press & media kit
Press & media kit

#### Brand assets, on request.

Logos, photography, and boilerplate for press and partners. For assets
or an interview, write to us and we will send what you need.
Boilerplate

##### The short description.

Otoro Club is a seafood social club in La Jolla and greater San
Diego — private bluefin tuna-cutting ceremonies (maguro
kaitai), sushi display installs, and a running series of public
popups, built around San Diego's tightest foodie community. On
a ceremony, a whole bluefin is broken down by hand in the room over
about forty minutes, and akami, chutoro, and otoro are served in
sequence as they are cut. Events and popups only; no restaurant and
no retail.
Assets

##### Logos & photography.

A downloadable brand pack — logo lockups, cleared photography, and
usage notes — is available on request. Email
reservations@otoroclub.com [→ mailto:reservations@otoroclub.com?subject=Otoro%20Club%20%E2%80%94%20Press%20%26%20media%20kit]
and we will send the current set.
Contact us [→ /inquire]

---

### /caviar  —  `src/pages/caviar.html`

**Title:** Caviar — Otoro Club  
**Description:** Otoro Club caviar, coming soon. A house caviar to taste at the ceremony, see on the table and take home, in a 30 g gold tin with your name on the lid.

Otoro Club Caviar · coming soon

#### The house caviar.

A caviar your guests taste at the ceremony, recognize on the table, and take home.
Your name here
Sturgeon caviar · 30 g
I. Your name on the lid

##### A tin with your name on it.

Sealed 30 g gold tins of Otoro Club caviar, with your name, your date or your company on the lid. For wedding favors, client gifts, or the last thing guests carry out the door.
Try a name
Inquire about tins [→ mailto:reservations@otoroclub.com?subject=Otoro%20Club%20%E2%80%94%20Caviar%20tins]
II. At the ceremony

##### Caviar, served.

three ways to bring caviar into the room. each one adds to any ceremony.
On arrival

###### Caviar Service

- caviar bumps as guests walk in.
- white gloves and a green Otoro Club tray, moving through the room.
- mini blinis finished to order.
At the table

###### Caviar Tasting Board

- a board of caviar to taste side by side.
- blinis, crème fraîche and the accompaniments.
With the chef

###### The Guided Flight

- a 10 g tasting, led at the table.
- the house tin revealed, and how to eat it.
[photo: Caviar on a cracker with crème fraîche, lifted off a tray of tins on ice.]
Add it to your ceremony [→ /menu#build]
III. From the test kitchen

##### Caviar, off the fish.

Dishes we are working on now, where the tuna and the caviar meet.
- 01 Toro, uni & caviar handroll Crisp nori, warm rice, toro, Santa Barbara uni and house caviar. Rolled to order.
- 02 Crispy rice Chilled ōtoro with yuzu, or spicy tuna made live. Finished with caviar.
- 03 Toro sashimi & caviar Toro cut off the knife, a spoon of caviar on top.
- 04 Shell service Caviar on oysters, and uni with caviar in the shell.
- 05 Blinis Warm mini blinis, crème fraîche and caviar.
IV. Coming soon

##### Be first to the tin.

Otoro Club caviar is on its way. Join the list and we will write when it is ready.
reservations@otoroclub.com [→ mailto:reservations@otoroclub.com?subject=Otoro%20Club%20%E2%80%94%20Caviar%20list&body=Please%20let%20me%20know%20when%20Otoro%20Club%20caviar%20is%20available.]

---

### /ceremony  —  `src/pages/ceremony/index.html`

**Title:** The Ceremony — Otoro Club  
**Description:** A whole bluefin broken down by hand in the room. What happens in the room, the four movements, the cuts in sequence, and the itamae at the board.

Otoro Club [→ /] / The Ceremony
Maguro kaitai

#### Maguro kaitai, in the room.

A whole bluefin, broken down by hand in front of the guests over about
forty minutes, and served in sequence as it is cut. No back-of-house.
The ceremony is the programming — it decides how the evening moves.
What happens in the room

##### One fish, one continuous sequence.

The bluefin arrives whole and stays in view. Nothing is prepped out of sight.
The itamae opens the loin at a station in the room and works it down
by hand, naming each cut in Japanese and English as it comes off the
frame. Portions are passed as they are taken, so the first course a
guest tastes was on the fish a minute earlier. The frame stays on the
table until the last guest leaves.
Because the whole fish is present and the menu is the host's,
the room can be shaped around the cuts a restaurant rarely plates —
the collar, the cheek, the spine scraped to order.
The four movements

##### Arrival. Breakdown. Tasting. Close.

Each engagement runs in four movements, in the same order every time —
about three hours end to end. The room and the headcount change; the
sequence does not.
The full run of show [→ /ceremony/run-of-show]
The cuts, in sequence

##### Lean to fat, as the knife reaches them.


###### Akami

- The lean loin. Cut first, cleanest expression of the fish.

###### Chutoro

- The medium belly. The turn from lean to rich.

###### Otoro

- The fattest belly. Served last, at peak.

###### Kama · the collar

- A scarce cut a restaurant rarely plates. Two per fish.
[photo: Rows of bluefin sliced and laid out on a board, lean to fat.]
lean to fat, laid out in sequence.
The itamae

##### A full kitchen in the room.

The chef at the board works the whole engagement in front of the guests.
The itamae leads the breakdown, sets the pace of the tasting, and
keeps the room with the fish rather than a kitchen. A service team
handles the station, the pass, and load-out, so the host does nothing
operational.
Inquire about a date [→ /inquire]

---

### /ceremony/cutter  —  `src/pages/ceremony/cutter.html`

**Title:** The Cutter — Blake Ito — Otoro Club  
**Description:** Blake Ito at the board. Second-generation bluefin, featured at select Otoro Club engagements in La Jolla and greater San Diego.

Otoro Club [→ /] / The Ceremony [→ /ceremony] / The Cutter
The Cutter

#### The hands behind the fish.

Blake Ito is second-generation bluefin. He brings the fish, and the
family that has chosen it, into the room.
Second generation

##### The family that chooses the fish, at the board.

The knife, and the family behind it.
His father built the family's sourcing operation. Blake has worked
in seafood since he was a kid, and he has spent his life around whole
fish — selecting them, breaking them down, and learning what
separates one loin from the next.
So he does not only cut. He comes from the family that has chosen the
fish, whole, for decades. It is the same access the rest of this site
describes, with a name and a knife attached.
[photo: Blake Ito lifting a bluefin frame above the board, the loin already open in front of him.]
The frame, lifted for the room.
What it adds

##### What a named cutter changes.

Featured at select engagements. Inquire for availability.
- A named master cutter at the board for the length of the engagement
- The rare cuts — kama collar, cheek, nakaochi — worked by the family that supplies them
- The full tasting, portioned by the person who knows the fish best
[photo: Blake Ito slicing a block of akami at the board, guests watching behind him.]
Portioning to order, at the board.
the cut, narrated, minutes before it is tasted.
Recent work

##### Where the knife has been.

Inquire

##### Ask about featuring Blake.

You're inquiring about: Featuring Blake Ito, master cutter
Tell us the room and the date. Availability is confirmed by
arrangement — Blake is featured at select engagements.
Occasion — optional
Inquire about featuring Blake [→ mailto:reservations@otoroclub.com?subject=Otoro%20Club%20%E2%80%94%20Featured%20cutter%20inquiry]
or copy our address: reservations@otoroclub.com

---

### /ceremony/food-safety  —  `src/pages/ceremony/food-safety.html`

**Title:** Food Safety, Permitting & Load-out — Otoro Club  
**Description:** How Otoro Club handles cold chain, food safety, permitting, venue requirements, and load-out for a live bluefin engagement.

Otoro Club [→ /] / The Ceremony [→ /ceremony] / Food safety & permitting
Food safety & permitting

#### Cold chain, permitting, and load-out.

Safe handling of raw fish is built into how the ceremony runs. We
coordinate the requirements for each venue as part of planning the date.
How we handle it

###### Cold chain

- Temperature-controlled from delivery through service
- The fish stays whole and cold until it is opened in the room
- Portioning to order keeps the cuts at peak
Venue requirements

##### What the room needs.

- A load-in path for equipment
- A stable surface for the station
- Standard power
- A kitchen sink with running water
All four are required.
Most private homes, event spaces, hotels, and clubs qualify without
changes. We walk the specifics for your venue before we confirm the date.
Setup & load-out

##### The room is handed back clean.

Load-out is part of every engagement, never a separate charge.
At the close, the team breaks down the station, packs out the
equipment, and removes and disposes of all fish and food waste. Hosts
and venue managers do no teardown. The space leaves as it was found.
Food safety & allergen notice [→ /legal/food-safety-allergens]

---

### /ceremony/included  —  `src/pages/ceremony/included.html`

**Title:** What Is Included — The Ceremony — Otoro Club  
**Description:** What an Otoro Club engagement includes, and the short list the host provides. Everything that touches the fish and the floor is ours.

Otoro Club [→ /] / The Ceremony [→ /ceremony] / What is included
What is included

#### Everything but the venue and the guests.

Otoro Club runs every part that touches the fish and the floor — the
sourcing, the itamae, the ceremony, the station, service, and full
load-out. The host provides the room and the guest list.
Included in every engagement

###### The fish

- A whole bluefin, sourced against your locked headcount
- Cold-chain handling from delivery to service
- Portioning by hand across the tasting

###### The ceremony

- The itamae and the live breakdown
- The tasting served in sequence, cut to order
- Hand rolls and the courses your format calls for

###### The service

- Service staff for the pass and the floor
- Station, boards, knives, and the full kit
- Wasabi, ginger, serving utensils, and plates

###### Load-in & load-out

- Setup and breakdown of the station
- Removal and disposal of all fish and food waste
- The space handed back as it was found
What the host provides

##### A room, power, and the guest list.

We need a venue with access for load-in, a stable surface for the
station, and standard power. Where alcohol is served, it is arranged
and licensed separately. Anything specific to your venue we confirm
during planning.
Venue requirements [→ /ceremony/food-safety#venue]

---

### /ceremony/run-of-show  —  `src/pages/ceremony/run-of-show.html`

**Title:** Run of Show — The Ceremony — Otoro Club  
**Description:** The four movements of an Otoro Club engagement, timed: arrival, the breakdown, the tasting, and the close.

Otoro Club [→ /] / The Ceremony [→ /ceremony] / Run of show
The four movements

#### Forty minutes. One bluefin. No back-of-house.

An engagement runs about three hours in four movements, in the same
order every time. Timings scale a little with the room; the sequence
holds.
Arrival · 0:00–0:30

###### Whole, on ice.

The bluefin is on the presentation table before anything is served. Guests arrive to it, walk past it, photograph it. Welcome pours as the room fills.
The Breakdown · 0:30–1:10

###### Forty minutes, in the room.

The itamae opens the loin in front of the guests and names each cut as it is taken. Nothing is prepped out of sight. This is the movement the evening is built around.
The Tasting · 1:10–2:15

###### Served as it is cut.

Akami, then chutoro, then otoro, portioned and passed in sequence off the board. Hand rolls made to order. Warm and rice courses follow where the format calls for them.
The Close · 2:15–3:00

###### The room, after.

A final course, and the frame left on the table until the last guest leaves. The team breaks the station down and loads out; the space is handed back clean.
[photo: An itamae lifting a whole bluefin loin in front of the room.]
the loin, off the frame.

##### Design the evening around it.

Compose a journey course by course, or send us the date and let us shape it with you.
Design your journey [→ /journey]

---

### /excursions  —  `src/pages/excursions.html`

**Title:** Excursions — Otoro Club  
**Description:** Food trips and hotel takeovers from Otoro Club. Coming soon. Join the list to hear first.

Otoro Club Excursions · coming soon

#### Go where the fish is.

We're planning food trips and hotel takeovers. Join the list and you'll hear about the first one before anyone else.
Join the list [→ mailto:reservations@otoroclub.com?subject=Otoro%20Club%20Excursions%20%E2%80%94%20Join%20the%20list&body=Name%3A%0ACity%3A%0AExcursions%2C%20hotel%20takeovers%20or%20both%3A%0A]
Have a hotel? Host a takeover [→ #takeovers]
I. Excursions

##### A trip built around dinner.

We plan the meals first, then the trip around them. Meet the people who raise, catch and cook the food, then sit down and eat it.
[photo: A chef in blue gloves lifts a loin off a whole bluefin tuna while guests watch from behind the cutting table.]
II. Hotel takeovers

##### Our kitchen, your hotel.

Otoro Club moves in and runs the food for one stay: a live tuna cutting, a long dinner, and a room upstairs when it's over.
[photo: Guests seated along a long table with white tablecloths and greenery, eating dinner in a gallery room.]
Host a takeover [→ mailto:reservations@otoroclub.com?subject=Otoro%20Club%20%E2%80%94%20Host%20a%20hotel%20takeover&body=Hotel%3A%0ACity%3A%0ANumber%20of%20rooms%3A%0AYour%20name%20and%20role%3A%0A]
See how we work with venues [→ /occasions/partnerships]
III. Coming soon

##### Be first to go.

Dates and destinations go to the list first. Joining is free and doesn't hold a spot.
Join the list [→ mailto:reservations@otoroclub.com?subject=Otoro%20Club%20Excursions%20%E2%80%94%20Join%20the%20list&body=Name%3A%0ACity%3A%0AExcursions%2C%20hotel%20takeovers%20or%20both%3A%0A]

---

### /faq  —  `src/pages/faq.html`

**Title:** FAQ — Otoro Club  
**Description:** Answers on what Otoro Club is, what a full-service engagement includes, food safety and permitting, guest counts, service area, and how to inquire.

Otoro Club [→ /] / FAQ
FAQ

#### The questions we are asked.


##### Frequently asked questions


###### What is Otoro Club?

Otoro Club is a seafood social club in La Jolla — private bluefin tuna-cutting ceremonies, sushi display installs, and a running series of public popups, built around San Diego's tightest foodie community. On a ceremony, a whole bluefin is broken down by hand in the room over about forty minutes, and akami, chutoro, and otoro are served in sequence as they are cut. We bring the fish, the itamae, the station, and the service team, and run the event end to end. There is no back-of-house.

###### What is included in a full-service Otoro Club engagement?

Everything but the venue and the guests. Otoro Club sources the bluefin, brings the itamae and the ceremony, staffs the event, provides the station and service ware, serves the tasting, and handles load-in, service, and full clean up and load out at the close. The host chooses the room and the date. We manage every part that touches the fish and the floor.

###### Do you handle clean up and load out after the event?

Yes. Clean up and load out are part of every engagement, never a separate charge. The team breaks down the station, packs out the equipment, removes and disposes of all fish and food waste, and leaves the space as it was found. Hosts and venue managers do no teardown. Two staff members handle load-in and clean up from end to end.

###### Is it truly full-service, and what does the host have to do?

Nothing operational. From load-in to load-out, Otoro Club runs the setup, the breakdown, the service, and the clean up. There is no host prep, no coordination needed during the event, and no mess left behind. The host provides the venue and the guest list, and the room is handed back clean at the end of the night.

###### What kinds of events do you produce in San Diego?

Otoro Club produces private dinners, weddings, corporate evenings and brand activations, and milestone celebrations across La Jolla and greater San Diego. The ceremony is the same at every occasion: a whole bluefin broken down in the room and served in sequence. Setup, service, and clean up are included whatever the format.

###### How does the live bluefin tuna cutting work?

An itamae opens a whole bluefin loin in front of the guests and names each cut — akami, chutoro, otoro — as it comes off the frame. It runs about forty minutes and is both the performance and the meal, served as it is cut. We bring the station, the boards, and the full kit, and pack every piece of it back out during load-out.

###### How do you handle food safety and permitting?

Otoro Club handles safety, sanitation, and permitting for each event. Cold-chain handling and safe breakdown of the fish are built into how the ceremony runs, and load-out includes removing and disposing of all fish and food waste, so nothing is left behind for the venue. We coordinate the requirements for each San Diego venue as part of planning the date.

###### What areas do you serve?

Otoro Club is based in La Jolla and serves greater San Diego. If a venue sits outside the immediate area, it is worth asking. The ceremony travels, and setup, service, and clean up travel with it.

###### How many guests can you accommodate?

Ceremonies serve thirty to one hundred twenty guests. The Social handroll bar and sushi display serves thirty to fifty; the Grand bigeye tuna cutting fifty to eighty; the Deluxe bluefin tuna cutting eighty to one hundred twenty. The Plug-in adds a live cutting to your existing caterer at any size. We scale the fish, the portioning, and the team to the headcount so the room never feels stretched.

###### How do I inquire, and how far in advance?

Email the venue, the date, and a rough guest count to reservations@otoroclub.com [→ mailto:reservations@otoroclub.com?subject=Otoro%20Club%20%E2%80%94%20Inquiry]. Because the bluefin is sourced against a locked headcount, it is best to reach out a few weeks ahead. We will confirm the format, walk through what is included from setup through load-out, and hold the date.
Have a date in mind? Inquire about it. [→ /inquire]

---

### /featured-artist  —  `src/pages/featured-artist.html`

**Title:** Featured Artist — Jacelyn Rene — Otoro Club  
**Description:** Jacelyn Rene, watercolor and gyotaku artist, working alongside the cutters as Otoro Club's featured artist.

Otoro Club

##### Not yet public.

This page is in preparation. Enter the access phrase to continue.
Access phrase
Enter
Incorrect phrase. Try again.
Featured Artist

#### Jacelyn Rene

Gyotaku & Watercolor
Jacelyn Rene works in watercolor and gyotaku — the centuries-old
Japanese practice of taking an impression directly from a fish. She
makes her prints live, at the table, turning the quiet mechanics of a
single fish into something you can keep. We've invited her to work
alongside our cutters as Otoro Club's featured artist.
[photo: Jacelyn Rene laughing as she holds up the tail of a tuna at her print table.]
The tail, inked and ready to press.
The First Cut

##### The one part that is never served.

When a bluefin is broken down by hand, the first cut is the tail.
It's how the cutter reads the fish — the ring of fat, the
color, the grade — and it's the one part that never
reaches a plate. Jacelyn takes that tail and, while the rest of the
fish is served in sequence, makes a single signed gyotaku from it.
Nothing is wasted. The one part of the fish that is never served
becomes the only part that lasts — a print of the exact fish at
your table, made in the room, the night it was cut.
How it works

##### Pressed live, through the seating.

The tail comes off at the start of the ceremony and is pressed live in
front of the room. Jacelyn finishes, mounts, and signs the piece
through the seating. The host leaves with the original; a small,
naturally limited number of additional prints can be pulled from the
same fish for guests who want one.
About Jacelyn

##### Art, at the table.

Jacelyn Rene is a watercolor and gyotaku artist who has brought her
live "imprint" work to omakase and fine-dining rooms. Her
practice sits at the intersection of art and the table — pieces
made not only to be seen, but to mark a moment.
jacelynrene.com [→ https://www.jacelynrene.com]
Instagram @jacelynnrene [→ https://www.instagram.com/jacelynnrene/]
TikTok @jacelynnrene [→ https://www.tiktok.com/@jacelynnrene]
The work

##### A print of the exact fish.

[photo: A signed gyotaku print of a bluefin tail, framed and hung above a kitchen counter.]
A finished gyotaku, signed and framed.
Inquire

##### Add Jacelyn to your ceremony.

Tell us the room and the date, and we will bring the artist with the fish.
Inquire about featuring Jacelyn [→ mailto:reservations@otoroclub.com?subject=Otoro%20Club%20%E2%80%94%20Featured%20artist%20inquiry&body=Inquiring%20about%3A%20Adding%20Jacelyn%20Rene%2C%20featured%20artist%0A%0AVenue%3A%20%0ADate%3A%20%0AGuest%20count%3A%20%0A%0AAbout%20the%20event%3A%20]
or copy our address: reservations@otoroclub.com

---

### /gallery  —  `src/pages/gallery.html`

**Title:** Gallery — Otoro Club  
**Description:** A private ceremony, in frames: the whole fish, the breakdown, the tasting, and the room.

Otoro Club [→ /] / Gallery
Gallery

#### A private ceremony.

The whole fish, the breakdown, the tasting, and the room.
[photo: Chopsticks reaching for a sashimi platter dressed with flowers.]
cut to order, dressed for the room.
[photo: The team lifting a whole bluefin onto the board.]
the fish, brought in whole.
[photo: A guest served straight off the board.]
served straight off the board.
[photo: Rolls laid along a board.]
hand rolls, made to order.
[photo: An itamae working the knife along a whole bluefin.]
the knife, over the loin.
[photo: Guests laughing over the platter, mid-course.]
the room, between courses.
[photo: An itamae opening the bluefin on the board.]
nothing left off the board.
[photo: Two of the team with plates, mid-service.]
the team, before the room fills.
[photo: A long table at the close of the evening.]
the room, after.
[photo: The head of a whole bluefin, close.]
whole, before the first cut.
[photo: An itamae lifting a whole bluefin loin.]
the loin, off the frame.
[photo: Rows of bluefin sliced lean to fat on a board.]
lean to fat, in sequence.
[photo: Belly seared tableside with a torch.]
belly, seared to order.
[photo: A plate of sliced bluefin presented to a guest.]
presented, cut to order.
[photo: Rolls laid out on the board.]
hand rolls, with caviar.
[photo: A sashimi platter, dressed.]
the tasting, laid out.
[photo: Two of the team holding a plate of toro.]
the team, at the pass.
[photo: An itamae holding up a cut of bluefin.]
the room, together.

##### See it in your room.

Send the venue and the date, and we will come back with what the ceremony looks like there.
Inquire about a date [→ /inquire]

---

### /inquire  —  `src/pages/inquire/index.html`

**Title:** Inquire — Otoro Club  
**Description:** Tell us the venue, the date, and the guest count, and we will come back with what a live bluefin ceremony looks like in that room.

Otoro Club [→ /] / Inquire
Plan an event

#### Inquire about a date.

Tell us the venue, the date, and the guest count. We will come back with
the format, what is included from setup through load-out, and hold the
date.
Inquiry

##### Write us a line.

Send the venue, the date, and a rough guest count to
reservations@otoroclub.com [→ mailto:reservations@otoroclub.com?subject=Otoro%20Club%20%E2%80%94%20Inquiry]
and we will take it from there.
Email us [→ mailto:reservations@otoroclub.com?subject=Otoro%20Club%20%E2%80%94%20Inquiry&body=Venue%3A%20%0ADate%3A%20%0AGuest%20count%3A%20%0AOccasion%3A%20%0A%0AAbout%20the%20event%3A%20]
or copy our address: reservations@otoroclub.com
Because the bluefin is sourced against a locked headcount, a few weeks' notice is best.
What we need from you

##### Three things to start.

The venue, the date, and a rough guest count are enough to begin. If
you have allergies or dietary needs, note them — fish, shellfish, soy,
sesame, wheat, and egg are present in our service, and we ask for any
allergy in writing at least seven days ahead. From there we confirm the
format, walk through what is included from setup through load-out, and
hold the date. If your venue is undecided, tell us the area.
Design your journey first [→ /journey]

---

### /journey  —  `src/pages/journey.html`

**Title:** Design Your Journey — Otoro Club  
**Description:** Compose your party's experience from the whole fish — a starting point, shaped with your itamae. Every path begins an inquiry.

Otoro Club [→ /] / The Journey
The Journey

#### Design your journey.

One whole fish, served the way you choose. A starting point — your final
menu is shaped with your itamae, and set by your guest count and the
fish. No prices here; this begins a conversation, not an order.
Always included
The live cut
A whole bluefin broken down by hand in the room, served in sequence as it is cut.
Two ways in

##### Be guided, or compose your own.

Be guided
Three Signature Journeys, composed for you.
Compose your own
Step through the courses and shape the evening.
[photo: A sashimi platter of bluefin, cut to order.]

###### The Cut

Four courses
- Sashimi Platter
- Nakaochi in the room
- Otoro Signature Roll
- Grilled Kama
Choose The Cut
[photo: Belly seared tableside with a torch.]

###### The Ceremony

Five courses
- Otoro Flight
- Nakaochi in the room
- Hand-Roll Bar
- Aburi Ō-toro
- Negitoro Donburi
Choose The Ceremony
[photo: Boards of bluefin sashimi laid out for a full omakase.]

###### The Omakase

Five courses, with an elevation
- Sashimi Platter
- Nakaochi in the room
- Toro-Taku
- Chū-toro Sukiyaki
- Ochazuke
- Caviar Service elevation
Choose The Omakase
A starting point — your final menu is shaped with your itamae, and set by your guest count and the fish.
Your journey

##### The evening, so far.

Choose a Signature Journey or compose your own, and it builds here.
Every journey is confirmed with your itamae based on your guest count and the fish size.
Begin your inquiry

##### Send it as the start of a conversation.

You're planning:
Your journey travels with the email — we will confirm the format, the guest count, and the fish with your itamae.
Email your inquiry [→ mailto:reservations@otoroclub.com?subject=Otoro%20Club%20%E2%80%94%20Inquiry]
or copy our address: reservations@otoroclub.com

---

### /menu  —  `src/pages/menu/index.html`

**Title:** Catering — Otoro Club  
**Description:** Otoro Club catering, from a tuna handroll bar to the full bluefin ceremony: caviar on arrival, a live tuna breakdown, akami, chutoro and torched otoro, and gyotaku prints to take home.

Otoro Club [→ /] / Catering
Catering

#### The perfect ceremony.

choose the level of engagement. every level includes all utensils,
ginger, shoyu, wasabi, plates, and accoutrements. cleaning included.
Build your ceremony [→ #build]
The service [→ #ceremony]
The fish [→ #bluefina]
Alternative menus [→ #alternative]
Additions [→ #take-home]
Build your ceremony

##### Build your ceremony.

Choose the format, the fish, the chef and the kitchen. See how many guests one fish serves and how long the ceremony runs, then send it to us.
01 Servings per person
Cocktail hour appetizers Sashimi, nigiri and temaki while the room mingles.
All you can eat sashimi & temaki The meal. Courses off the fish and handrolls until the room is full.
02 The fish
[photo: Bluefiná]
Bluefiná bluefin tuna One whole 110–130 lb ranched bluefin, harvested calm in Ensenada and iced right away. Deep marbling and a clean, sweet finish. Firm akami, melting chūtoro and the rich ōtoro belly, all from one fish. Ōtoro The prized belly cut, only on bluefin bluefina.com ↗ [→ https://bluefina.com/]
Hawaiʻi Bigeye tuna One whole 60–80 lb bigeye, flown in fresh from Hawaiʻi. Deep ruby red and clean on the palate. Bright, silky akami and a buttery chūtoro, cut cold off the knife. Made for sashimi and handrolls.
20 lb Yellowfin tuna loin One 20 lb yellowfin (ahi) loin, cut in front of the room. Our smallest offering.
03 The chef on the knife
[photo: Chef Blake Ito holding up a side of tuna at a Popup Bagels kitchen.]
Blake Ito Celebrity chef, owner of Riviera Seafood Club. @youngbluefin [→ https://www.instagram.com/youngbluefin/]
[photo: Chef Brandon Greenwell breaking down a whole bluefin, microphone in hand.]
Brandon Greenwell Seasoned Otoro Club specialist.
04 The kitchen
More chefs, faster service. The kitchen sets the length of the ceremony.
chefs front of house
Light Casual service. A party format, not in a rush. Executive chef and 2 sous chefs. 2 front of house.
Core The best operation for every use case. Executive chef and 3 sous chefs. 3 front of house.
Speed Trade shows, weddings, or anything where every second counts. Executive chef and 5 sous chefs. 4 front of house.
05 Add-ons
Caviar service Caviar bumps on arrival.
Caviar tasting board A board of caviar to taste side by side.
Inari tofu pockets Sweet tofu pockets, served during the tuna cutting.
Grand sashimi display A big photo moment for the room. Adds 30 minutes.
Additional sushi rolls Inquire about our signature rolls. Adds an hour of service.
Veggie temaki is included at no charge. Specific rolls cost extra. Want another meat option? Add one more sous chef and we can make it.
06 To go
Caviar, your name on the lid Tins for your guests to take home.
Gyotaku prints Jacelyn Rene paints live from the fish, right after the breakdown. Needs a whole fish. Not available with the loin.
Your name here
Sturgeon caviar · 30 g
Try a name on the lid
Your name, your date or your company. It goes in your email.
[photo: A framed gyotaku print of a tuna tail by Jacelyn Rene.]
Gyotaku by Jacelyn Rene
A print of the exact fish.
Right after the breakdown, Jacelyn takes the tail of your Bluefiná bluefin and prints it live, in the room. Hand signed.
Meet Jacelyn [→ /products#gyotaku]
Your ceremony
100–120 guests from one fish
2:45 hours, start to finish
7 on the team
Bluefin · all you can eat · Brandon Greenwell on the knife
Example run of show
Inquire [→ mailto:reservations@otoroclub.com]
Estimates. We confirm the fish, the count and the timing with your date. Every ceremony includes a sashimi display and a dedicated social media manager.
Guests Hours See your ceremony ↓ [→ #bldSum]
I. The service

##### The perfect ceremony.

The ceremony in the order your guests see it. With gyotaku added, Jacelyn Rene paints live from the fish right after the breakdown.
- 01 Welcome drinks Guests arrive to a drink. Caviar service and the oyster bar open here, when added.
- 02 Tuna cutting Blake Ito or Brandon Greenwell opens the whole Bluefiná bluefin or Hawaiʻi bigeye, or breaks down the yellowfin loin, in front of the room and names each cut as it comes off the knife.
- 03 Inari tofu appetizer Sweet tofu pockets, passed while you watch the cutting.
- 04 First course Akami, the lean loin. Tray passed.
- 05 Grazing table The sashimi display, buffet style. Add the grand sashimi display for a big photo moment.
- 06 Chūtoro course Chūtoro, the marbled middle belly. Tray passed.
- 07 Grand finale Ōtoro, torched. The fattiest part of the belly. Bluefin only.
- 08 Handroll bar Handrolls made to order, all night long. Our signature rolls join here, when added.
[photo: The chef breaking down a whole tuna in front of guests.]
Build your ceremony [→ #build]
II. The fish
[photo: Bluefiná. The best way to say bluefin.] [→ https://bluefina.com/]

##### The best ranched tuna in the game.

Otoro Club cuts Bluefiná [→ https://bluefina.com/] bluefin.
Bluefiná ranches Pacific bluefin to produce the best fish, not the most,
and it is the fish we put in front of the room.
Ranched · Bluefiná
Wild caught
On the table
A full, even fish with no hook, gaff or net marks. Bright, consistent red through the loin. It presents before the first cut.
Marks from the catch, bruising, and colour that changes from fish to fish.
The fat
Rich, even marbling on every fish, so more chūtoro and ōtoro for the room.
Depends on the season and the fish. Often leaner.
The harvest
Taken calmly from the pen and iced right away. The meat stays cool and firm.
Landed after a fight on the line. The stress can heat the meat and leave it soft and pale, which the Japanese call yake , or burn.
Timing
Harvested for the date, so the fish arrives on schedule.
Depends on the boat, the weather and the trip.
Sustainability
Young fish are taken under the eastern Pacific catch limits and raised to full size on natural feed, so each fish taken yields far more. Every fish is tagged and traceable.
Every fish counts against the same catch limits, at the size it was caught. Traceability varies by boat.
Pacific bluefin is managed under international catch limits, and the 2024 stock assessment found the population rebuilt, a decade ahead of schedule.
[photo: An itamae opening a whole ranched bluefin, its tracking tag still on the fish.]
III. Alternative menus

##### Two knives.

bluefin outside the sushi tradition. italian, french, baja, sinaloan, spanish and north african preparations, raw and seared.
Raw
Bluefin Carpaccio italian
akami sliced thin. olive oil, lemon, sea salt, shaved fennel.
Bluefin Crudo italian
chūtoro cut thick. olive oil, flaky salt, citrus, chili.
Tartare Classique french
hand-cut akami. dijon, shallot, caper, chive. served on toast.
Tostada de Atún baja
raw bluefin on a crisp tostada. chipotle mayo, avocado, crispy leek.
Aguachile sinaloan
bluefin in chile-lime-cucumber broth. served cold, in glass.
Seared
Ventresca a la Plancha spanish
belly seared on the flat top. sea salt, olive oil.
Morrillo andalusian
the nape, seared. a cut from the ronqueo tradition of cádiz.
Tuna au Poivre french
pepper-crusted loin, seared rare. sliced, cognac cream.
Harissa-Seared Bluefin north african
harissa crust. yogurt-tahini.
IV. Additions

##### Add to any ceremony.


###### Gyotaku Art

by Jacelyn Rene
- painted live from the fish, right after the breakdown. ready to take home.
See the prints [→ /products#gyotaku]

###### Event Photography

by Lauren Evelyn
- the room, the cutting and the guests, shot through the night.

###### Oyster Bar

by Sascha Rosin
- oysters shucked to order, beside the cutting.

###### Caviar Service

Otoro Club
- caviar served on arrival.
Caviar [→ /caviar]
[photo: A framed gyotaku print taken from the fish served that evening.]
Inquire [→ mailto:reservations@otoroclub.com?subject=Otoro%20Club%20%E2%80%94%20Inquiry&body=Date%3A%0AGuests%3A%0AVenue%3A%0ACeremony%3A%0AAdditions%3A%0A]

##### Inquire

Send the date, the guest count, the venue and the level you have in mind.
reservations@otoroclub.com [→ mailto:reservations@otoroclub.com?subject=Otoro%20Club%20%E2%80%94%20Inquiry&body=Date%3A%0AGuests%3A%0AVenue%3A%0ALevel%3A%0A]

---

### /occasions  —  `src/pages/occasions/index.html`

**Title:** Occasions — Otoro Club  
**Description:** Where the ceremony travels: private events, weddings, corporate evenings and brand activations, and venue and chef partnerships.

Otoro Club [→ /] / Occasions
Occasions

#### Where the ceremony travels.

Wherever the room is, the fish, the itamae, the boards, and the service
come with it. The ceremony is the same at every occasion — a whole
bluefin broken down in the room and served in sequence.
The occasions

##### One ceremony, every room.

01

###### Private Events

Milestone dinners, donor evenings, and private-home hosting. The full ceremony brought to a room you have already chosen.
Private events → [→ /occasions/private-events]
02

###### Weddings

A live breakdown as the cocktail-hour centerpiece, or a reception course cut to order while the room is standing.
Weddings → [→ /occasions/weddings]
03

###### Corporate

Client dinners, brand activations, and team evenings that need something for the room to gather around.
Corporate → [→ /occasions/corporate]
04

###### Partnerships

Preferred-vendor relationships with hotels, clubs, and event spaces, and collaborations with resident chefs.
Partnerships → [→ /occasions/partnerships]

##### Tell us the occasion.

Send the venue, the date, and a rough headcount, and we will shape the ceremony to the night.
Inquire about a date [→ /inquire]

---

### /occasions/corporate  —  `src/pages/occasions/corporate.html`

**Title:** Brand Partnerships — Otoro Club  
**Description:** Plan a brand activation in San Diego: choose the occasion, the venue, a live tuna ceremony or caviar flight, and the branded pieces around it.

Otoro Club [→ /] / Occasions [→ /occasions] / Brand Partnerships
Brand Partnerships

#### Something for the room to gather around.

Client dinners, brand activations, and team evenings. The ceremony gives
a corporate room a center and a reason to stay in it.
Build your activation [→ #brand]
Recent work [→ #work]
Client dinners [→ #client]
Venues & hotels [→ #map]
Brand activations

##### Build your activation.

Choose the occasion, the venue, the ceremony and the pieces that carry your name. Then send it to us.
01 The occasion
Product launch The cutting gathers the room. Your product is there when it does.
Company holiday party One long table, one whole fish, the whole team.
Sales meeting A reason to stay after the last slide.
Add your own Tell us what you are planning.
Your occasion
02 The venue
← →
Add your own Tell us where.
Venue or neighborhood
Guests
&minus;
+
Tori Cafe holds up to 80.
03 The ceremony
Cocktail hour appetizers Sashimi, nigiri and temaki while the room mingles.
All you can eat sashimi & temaki The meal. Courses off the fish and handrolls until the room is full.
Servings apply to tuna ceremonies.
[photo: Bluefiná]
Bluefiná bluefin tuna One whole 110–130 lb ranched bluefin, harvested calm in Ensenada and iced right away. Deep marbling and a clean, sweet finish. Firm akami, melting chūtoro and the rich ōtoro belly, all from one fish. Ōtoro The prized belly cut, only on bluefin bluefina.com ↗ [→ https://bluefina.com/]
Hawaiʻi Bigeye tuna One whole 60–80 lb bigeye, flown in fresh from Hawaiʻi. Deep ruby red and clean on the palate. Bright, silky akami and a buttery chūtoro, cut cold off the knife. Made for sashimi and handrolls.
20 lb Yellowfin tuna loin One 20 lb yellowfin (ahi) loin, cut in front of the room. Our smallest offering.
Caviar flight tasting A seated tasting, led at the table. Caviar side by side, with blinis, crème fraîche and the accompaniments.
04 Activation pieces
To photograph
[photo: Guests posing in front of an Otoro Club backdrop at ROAM Homeware.]
Photo op A backdrop in your colors, set beside the station.
Branded cutting station Your name on the front of the board, in every photo of the cutting.
[photo: The team at Popup Bagels holding up the head of the bluefin.]
The fish head portrait Guests hold up the head of the fish. The photo people post.
Product reveal Your product comes out as the first cut comes off.
On the table
[photo: A host serving from the display at ROAM Homeware.]
Sashimi display branding Your logo and colors built into the sashimi display.
Custom caviar display tins Tins with your logo on the lid, set out on ice.
A roll with your name A signature roll named for the launch, on the handroll bar.
Handroll bands A printed paper band around every handroll.
Menus and place cards Printed with your mark beside ours.
To take home
Caviar, your name on the lid Tins for your guests to take home.
A gyotaku print for the office Jacelyn Rene paints live from the fish, right after the breakdown.
Your brand
Caviar
Your brand
The name that goes on the lid. It goes in your email.
Your activation
80 Guests
2:30 Hours, start to finish
0 Branded pieces
Product launch · Tori Cafe · Bluefiná bluefin · all you can eat
No pieces yet.
Inquire [→ mailto:reservations@otoroclub.com?subject=Otoro%20Club%20%E2%80%94%20Brand%20activation&body=Date%3A%0ACompany%3A%0AOccasion%3A%0AVenue%3A%0AGuests%3A%0A]
reservations@otoroclub.com
Estimates. We confirm the venue, the fish, the count and the timing with your date. Pricing is shared when we confirm the date.
Guests Pieces See your activation ↓ [→ #actSum]
Brand activations

##### Built to be in the room, not on a screen.

A live moment a brand evening can be planned around.
The whole fish, the knife, and the sequence give an activation a
genuine centerpiece — one that photographs and holds a standing crowd.
We work with your team on the format, the pass, and how it sits inside
the wider night.
[photo: The Otoro Club team behind the counter at Popup Bagels, holding up the bluefin head.]
[photo: A host outside Popup Bagels carrying a plate of fresh-cut bluefin.]
[photo: Guests gathered at the counter watching the breakdown.]
[photo: The itamae working the bluefin head in front of the crowd.]
[photo: A plate of akami and chūtoro passed through the crowd at sunset.]
Popup Bagels · a live bluefin breakdown for the brand and its crowd
"This was one of the top culinary experiences I can recall. Great job, Otoro Club. Keep on crushing it."
Adam Goldberg Founder, Popup Bagels
Client dinners

##### A dinner that carries the room.

For a table of clients or partners, the breakdown does the work a
speech usually has to. The evening has a shape without a program, and
the conversation follows the fish. Discreet, seated, and run end to
end by our team.
[photo: Akami and chūtoro sliced and laid out on the board, ready to serve.]
[photo: A guest taking bluefin sashimi from a plate with chopsticks.]

##### Plan a corporate evening.

Send the venue, the date, and a rough headcount, and we will come back with the format.
Inquire about a date [→ /inquire]

---

### /occasions/partnerships  —  `src/pages/occasions/partnerships.html`

**Title:** Partnerships — Occasions — Otoro Club  
**Description:** Preferred-vendor relationships with hotels, clubs, and event spaces, and collaborations with resident chefs.

Otoro Club [→ /] / Occasions [→ /occasions] / Partnerships
Partnerships

#### A ceremony your calendar can rely on.

For venues, hotels, clubs, and resident chefs: a recurring live bluefin
engagement that gives your programming a night guests remember.
Venues & hotels · Preferred vendor

##### Programming, not just catering.

As a preferred vendor, Otoro Club brings a repeatable centerpiece to
your event calendar — one your team can offer hosts without building
it from scratch each time. We handle the fish, the ceremony, and
load-out; your room and your team stay yours.
Host a hotel takeover [→ /excursions#takeovers]
Resident chefs

##### A collaboration at the board.

The breakdown as one movement inside a larger menu.
We collaborate with resident and guest chefs on recurring dates — the
live cut and the tasting alongside a kitchen's own courses. The
format is planned together so the ceremony sits inside the evening
rather than beside it.
Start a conversation [→ /inquire]

##### Build a partnership.

Tell us about your venue or your program, and we will find the right recurring shape.
Inquire [→ /inquire]

---

### /occasions/private-events  —  `src/pages/occasions/private-events.html`

**Title:** Private Events — Occasions — Otoro Club  
**Description:** Milestone dinners, donor evenings, and private-home hosting, with the full live bluefin ceremony brought to your room.

Otoro Club [→ /] / Occasions [→ /occasions] / Private events
Private events

#### The ceremony, in your room.

Milestone dinners, private-home hosting, and donor evenings. We bring
the whole engagement to a venue you have already chosen and run it end
to end.
Milestone dinners

##### A night people remember by the fish.

A birthday, an anniversary, a homecoming, a private celebration. The
breakdown gives the evening a center, and the tasting gives it a
shape — guests move from the arrival to the cut to the courses
together. Everything that touches the fish and the floor is ours; the
host provides the room and the guest list.
Design your journey [→ /journey]

##### Host the evening.

Send the venue, the date, and a rough headcount, and we will come back with the format.
Inquire about a date [→ /inquire]

---

### /occasions/weddings  —  `src/pages/occasions/weddings.html`

**Title:** Weddings — Occasions — Otoro Club  
**Description:** A live bluefin breakdown as the cocktail-hour centerpiece, or a reception course cut to order while the room is standing.

Otoro Club [→ /] / Occasions [→ /occasions] / Weddings
Weddings

#### The cocktail hour, remembered.

A live breakdown as the centerpiece of the cocktail hour, or a reception
course cut to order. The ceremony holds a standing room and gives guests
a moment to gather around.
Cocktail hour · Reception

##### A course guests talk about.

The whole fish arrives before service and the breakdown opens the
hour — sashimi and hand rolls cut to order, passed while the room
mingles. It sits alongside your caterer and bar rather than replacing
them, and the pacing is set with your planner and itamae.
Design your journey [→ /journey]
Two ways to serve it

##### The appetizer, or the meal.

The same whole fish and the same cutting. What changes is where it sits in the day, and how many guests one fish serves.
[photo: A tray of sashimi carried through the room beside a glass of sparkling wine.]
Scenario 01 · Cocktail hour

###### The cutting as the appetizer

The breakdown opens the hour between the vows and the reception. Sashimi, nigiri and temaki are passed and stationed while the room mingles, then guests sit down to your caterer's dinner.
- 01 Welcome drinks as guests arrive from the ceremony.
- 02 The cutting. The chef opens the whole fish in front of the room and names each cut.
- 03 Sashimi, nigiri and temaki, passed and stationed.
- 04 Guests head in to the reception dinner.
One whole Bluefiná bluefin
200–230 guests
One whole Hawaiʻi bigeye
110–140 guests
[photo: Long tables set for dinner at ROAM Homeware.]
Scenario 02 · Reception

###### The cutting as the main course

The breakdown opens the reception and the fish is the meal. Courses come off the fish and handrolls are made to order until the room is full.
- 01 Welcome drinks.
- 02 The cutting opens the reception, in front of the room.
- 03 Akami, then chūtoro, tray passed.
- 04 Ōtoro, torched, as the grand finale. Bluefin only.
- 05 Handrolls made to order, all night long.
One whole Bluefiná bluefin
100–120 guests
One whole Hawaiʻi bigeye
50–70 guests
Estimates. We confirm the fish, the count and the timing with your date. Add a gyotaku print: Jacelyn Rene paints live from the fish, right after the breakdown.
Build your ceremony [→ /menu#build]
At ROAM Homeware

##### The room, the fish, the table.

[photo: Rolls topped with ikura, plated for passing.]
[photo: A scallop shell of dressed tuna, finished by hand.]
[photo: A long sashimi and roll display, with guests serving themselves.]
[photo: Rows of plated tuna with greens.]
[photo: Guests seated along a long table for dinner.]
[photo: Two scallop shells of tuna held out to guests.]
[photo: A host serving from the display at ROAM Homeware.]
[photo: Plated bites of seared tuna, ready to pass.]
[photo: A platter of nigiri.]
[photo: A chef finishing plates of tuna with a squeeze bottle.]
[photo: Guests at dinner along the long tables.]
[photo: A guest holding a plate of sashimi and cucumber.]
Dinner Circle at ROAM Homeware, La Jolla, 2026

##### Plan the hour.

Send the venue, the date, and a rough headcount, and we will shape it with your planner.
Inquire about a date [→ /inquire]

---

### /photo-library  —  `src/pages/photo-library.html`

**Title:** Photo Library — Otoro Club  
**Description:** Otoro Club photo library.

Otoro Club

#### Photo Library

102 photographs from the ceremonies so far. Tap any frame to view it full size and download.
Known [→ #lib-known-party]World Auto Haus [→ #lib-world-auto-haus]Tuna Test Kitchen [→ #lib-tuna-test-kitchen]Popup Bagels [→ #lib-popup-bagels]Addison's Birthday [→ #lib-addison-bday-party]Kiku Room [→ #lib-kiku-room]ROAM Homeware [→ #lib-roam-homeware]Portraits [→ #lib-portraits]

##### Known

20
[photo: Otoro Club, Known] [→ /assets/library/full/known-party1.jpg]
[photo: Otoro Club, Known] [→ /assets/library/full/known-party2.jpg]
[photo: Otoro Club, Known] [→ /assets/library/full/known-party3.jpg]
[photo: Otoro Club, Known] [→ /assets/library/full/known-party4.jpg]
[photo: Otoro Club, Known] [→ /assets/library/full/known-party5.jpg]
[photo: Otoro Club, Known] [→ /assets/library/full/known-party6.jpg]
[photo: Otoro Club, Known] [→ /assets/library/full/known-party7.jpg]
[photo: Otoro Club, Known] [→ /assets/library/full/known-party8.jpg]
[photo: Otoro Club, Known] [→ /assets/library/full/known-party9.jpg]
[photo: Otoro Club, Known] [→ /assets/library/full/known-party10.jpg]
[photo: Otoro Club, Known] [→ /assets/library/full/known-party11.jpg]
[photo: Otoro Club, Known] [→ /assets/library/full/known-party12.jpg]
[photo: Otoro Club, Known] [→ /assets/library/full/known-party13.jpg]
[photo: Otoro Club, Known] [→ /assets/library/full/known-party14.jpg]
[photo: Otoro Club, Known] [→ /assets/library/full/known-party15.jpg]
[photo: Otoro Club, Known] [→ /assets/library/full/known-party16.jpg]
[photo: Otoro Club, Known] [→ /assets/library/full/known-party17.jpg]
[photo: Otoro Club, Known] [→ /assets/library/full/known-party18.jpg]
[photo: Otoro Club, Known] [→ /assets/library/full/known-party19.jpg]
[photo: Otoro Club, Known] [→ /assets/library/full/known-party20.jpg]

##### World Auto Haus

14
[photo: Otoro Club, World Auto Haus] [→ /assets/library/full/world-auto-haus1.jpg]
[photo: Otoro Club, World Auto Haus] [→ /assets/library/full/world-auto-haus2.jpg]
[photo: Otoro Club, World Auto Haus] [→ /assets/library/full/world-auto-haus3.jpg]
[photo: Otoro Club, World Auto Haus] [→ /assets/library/full/world-auto-haus4.jpg]
[photo: Otoro Club, World Auto Haus] [→ /assets/library/full/world-auto-haus5.jpg]
[photo: Otoro Club, World Auto Haus] [→ /assets/library/full/world-auto-haus6.jpg]
[photo: Otoro Club, World Auto Haus] [→ /assets/library/full/world-auto-haus7.jpg]
[photo: Otoro Club, World Auto Haus] [→ /assets/library/full/world-auto-haus8.jpg]
[photo: Otoro Club, World Auto Haus] [→ /assets/library/full/world-auto-haus9.jpg]
[photo: Otoro Club, World Auto Haus] [→ /assets/library/full/world-auto-haus10.jpg]
[photo: Otoro Club, World Auto Haus] [→ /assets/library/full/world-auto-haus11.jpg]
[photo: Otoro Club, World Auto Haus] [→ /assets/library/full/world-auto-haus12.jpg]
[photo: Otoro Club, World Auto Haus] [→ /assets/library/full/world-auto-haus13.jpg]
[photo: Otoro Club, World Auto Haus] [→ /assets/library/full/world-auto-haus15.jpg]

##### Tuna Test Kitchen

9
[photo: Otoro Club, Tuna Test Kitchen] [→ /assets/library/full/tuna-test-kitchen1.jpg]
[photo: Otoro Club, Tuna Test Kitchen] [→ /assets/library/full/tuna-test-kitchen2.jpg]
[photo: Otoro Club, Tuna Test Kitchen] [→ /assets/library/full/tuna-test-kitchen3.jpg]
[photo: Otoro Club, Tuna Test Kitchen] [→ /assets/library/full/tuna-test-kitchen4.jpg]
[photo: Otoro Club, Tuna Test Kitchen] [→ /assets/library/full/tuna-test-kitchen5.jpg]
[photo: Otoro Club, Tuna Test Kitchen] [→ /assets/library/full/tuna-test-kitchen6.jpg]
[photo: Otoro Club, Tuna Test Kitchen] [→ /assets/library/full/tuna-test-kitchen7.jpg]
[photo: Otoro Club, Tuna Test Kitchen] [→ /assets/library/full/tuna-test-kitchen8.jpg]
[photo: Otoro Club, Tuna Test Kitchen] [→ /assets/library/full/tuna-test-kitchen9.jpg]

##### Popup Bagels

13
[photo: Otoro Club, Popup Bagels] [→ /assets/library/full/popup-bagels1.jpg]
[photo: Otoro Club, Popup Bagels] [→ /assets/library/full/popup-bagels2.jpg]
[photo: Otoro Club, Popup Bagels] [→ /assets/library/full/popup-bagels3.jpg]
[photo: Otoro Club, Popup Bagels] [→ /assets/library/full/popup-bagels4.jpg]
[photo: Otoro Club, Popup Bagels] [→ /assets/library/full/popup-bagels5.jpg]
[photo: Otoro Club, Popup Bagels] [→ /assets/library/full/popup-bagels6.jpg]
[photo: Otoro Club, Popup Bagels] [→ /assets/library/full/popup-bagels7.jpg]
[photo: Otoro Club, Popup Bagels] [→ /assets/library/full/popup-bagels8.jpg]
[photo: Otoro Club, Popup Bagels] [→ /assets/library/full/popup-bagels9.jpg]
[photo: Otoro Club, Popup Bagels] [→ /assets/library/full/popup-bagels10.jpg]
[photo: Otoro Club, Popup Bagels] [→ /assets/library/full/popup-bagels11.jpg]
[photo: Otoro Club, Popup Bagels] [→ /assets/library/full/popup-bagels12.jpg]
[photo: Otoro Club, Popup Bagels] [→ /assets/library/full/popup-bagels13.jpg]

##### Addison's Birthday

8
[photo: Otoro Club, Addison's Birthday] [→ /assets/library/full/addison-bday-party1.jpg]
[photo: Otoro Club, Addison's Birthday] [→ /assets/library/full/addison-bday-party2.jpg]
[photo: Otoro Club, Addison's Birthday] [→ /assets/library/full/addison-bday-party3.jpg]
[photo: Otoro Club, Addison's Birthday] [→ /assets/library/full/addison-bday-party4.jpg]
[photo: Otoro Club, Addison's Birthday] [→ /assets/library/full/addison-bday-party5.jpg]
[photo: Otoro Club, Addison's Birthday] [→ /assets/library/full/addison-bday-party6.jpg]
[photo: Otoro Club, Addison's Birthday] [→ /assets/library/full/addison-bday-party7.jpg]
[photo: Otoro Club, Addison's Birthday] [→ /assets/library/full/addison-bday-party8.jpg]

##### Kiku Room

9
[photo: Otoro Club, Kiku Room] [→ /assets/library/full/kiku-room1.jpg]
[photo: Otoro Club, Kiku Room] [→ /assets/library/full/kiku-room2.jpg]
[photo: Otoro Club, Kiku Room] [→ /assets/library/full/kiku-room3.jpg]
[photo: Otoro Club, Kiku Room] [→ /assets/library/full/kiku-room4.jpg]
[photo: Otoro Club, Kiku Room] [→ /assets/library/full/kiku-room5.jpg]
[photo: Otoro Club, Kiku Room] [→ /assets/library/full/kiku-room6.jpg]
[photo: Otoro Club, Kiku Room] [→ /assets/library/full/kiku-room7.jpg]
[photo: Otoro Club, Kiku Room] [→ /assets/library/full/kiku-room8.jpg]
[photo: Otoro Club, Kiku Room] [→ /assets/library/full/kiku-room9.jpg]

##### ROAM Homeware

25
[photo: Otoro Club, ROAM Homeware] [→ /assets/library/full/roam-homeware1.jpg]
[photo: Otoro Club, ROAM Homeware] [→ /assets/library/full/roam-homeware2.jpg]
[photo: Otoro Club, ROAM Homeware] [→ /assets/library/full/roam-homeware3.jpg]
[photo: Otoro Club, ROAM Homeware] [→ /assets/library/full/roam-homeware4.jpg]
[photo: Otoro Club, ROAM Homeware] [→ /assets/library/full/roam-homeware5.jpg]
[photo: Otoro Club, ROAM Homeware] [→ /assets/library/full/roam-homeware6.jpg]
[photo: Otoro Club, ROAM Homeware] [→ /assets/library/full/roam-homeware7.jpg]
[photo: Otoro Club, ROAM Homeware] [→ /assets/library/full/roam-homeware8.jpg]
[photo: Otoro Club, ROAM Homeware] [→ /assets/library/full/roam-homeware18.jpg]
[photo: Otoro Club, ROAM Homeware] [→ /assets/library/full/roam-homeware19.jpg]
[photo: Otoro Club, ROAM Homeware] [→ /assets/library/full/roam-homeware20.jpg]
[photo: Otoro Club, ROAM Homeware] [→ /assets/library/full/roam-homeware21.jpg]
[photo: Otoro Club, ROAM Homeware] [→ /assets/library/full/roam-homeware22.jpg]
[photo: Otoro Club, ROAM Homeware] [→ /assets/library/full/roam-homeware23.jpg]
[photo: Otoro Club, ROAM Homeware] [→ /assets/library/full/roam-homeware24.jpg]
[photo: Otoro Club, ROAM Homeware] [→ /assets/library/full/roam-homeware25.jpg]
[photo: Otoro Club, ROAM Homeware] [→ /assets/library/full/roam-homeware26.jpg]
[photo: Otoro Club, ROAM Homeware] [→ /assets/library/full/roam-homeware27.jpg]
[photo: Otoro Club, ROAM Homeware] [→ /assets/library/full/roam-homeware28.jpg]
[photo: Otoro Club, ROAM Homeware] [→ /assets/library/full/roam-homeware29.jpg]
[photo: Otoro Club, ROAM Homeware] [→ /assets/library/full/roam-homeware30.jpg]
[photo: Otoro Club, ROAM Homeware] [→ /assets/library/full/roam-homeware31.jpg]
[photo: Otoro Club, ROAM Homeware] [→ /assets/library/full/roam-homeware32.jpg]
[photo: Otoro Club, ROAM Homeware] [→ /assets/library/full/roam-homeware33.jpg]
[photo: Otoro Club, ROAM Homeware] [→ /assets/library/full/roam-homeware34.jpg]

##### Portraits

4
[photo: Otoro Club, Portraits] [→ /assets/library/full/brandon-greenwell.jpg]
[photo: Otoro Club, Portraits] [→ /assets/library/full/brendon-jasso.jpg]
[photo: Otoro Club, Portraits] [→ /assets/library/full/lauren-evelyn.jpg]
[photo: Otoro Club, Portraits] [→ /assets/library/full/marcus.jpg]
Otoro Club. For use with permission.
×
‹
›
Download [→ #]

---

### /products  —  `src/pages/products.html`

**Title:** Products — Otoro Club  
**Description:** Otoro Club caviar is coming soon. Gyotaku prints by Jacelyn Rene, taken from the fish at your table and hand signed.

Products

#### What stays after the fish.

Things made from the table, and for it. Otoro Club caviar, coming soon,
and gyotaku prints by our featured artist.
I. Coming soon

##### Caviar.

[photo: Caviar on a cracker with crème fraîche, lifted off a tray of tins on ice.]
Otoro Club caviar is on its way. Join the list and we will write when
it is ready.
See the caviar [→ /caviar]
Join the list [→ mailto:reservations@otoroclub.com?subject=Otoro%20Club%20%E2%80%94%20Caviar%20list&body=Please%20let%20me%20know%20when%20Otoro%20Club%20caviar%20is%20available.]
II. Gyotaku prints by Jacelyn Rene

##### A print of the exact fish.

Gyotaku is the Japanese practice of printing directly from a fish.
Jacelyn Rene works in the room during the ceremony and takes the
print from the fish your guests are eating. Each piece is a single
impression of a single fish, hand signed, and finished in watercolor
where she chooses. Prints are added to a ceremony, and five are made
per event.
[photo: An original pompano gyotaku by Jacelyn Rene, framed above a low white console.]
Original pompano gyotaku, Jacelyn Rene.
Add prints to a ceremony [→ mailto:reservations@otoroclub.com?subject=Otoro%20Club%20%E2%80%94%20Gyotaku%20prints&body=Date%3A%0AGuests%3A%0AVenue%3A%0A]
Original prints and watercolors are also in
Jacelyn's shop [→ https://www.jacelynrene.com/shop].
The artist

##### Jacelyn Rene

Gyotaku & Watercolor
[photo: Jacelyn Rene laughing as she holds up the tail of a tuna at her print table.]
Jacelyn Rene is a gyotaku and watercolor artist based in St.
Petersburg, Florida. She grew up on Florida's Gulf Coast and
spent a decade in the Florida Keys, freediving and spearfishing.
After moving to San Diego she came back to art through watercolor,
and then found gyotaku. She makes her impressions live, at tuna
carvings and omakase dinners, and enhances select pieces in
watercolor.
Her selected exhibitions and collaborations include ART San Diego
2024, a custom gyotaku for the 2026 menu at Akiko's in San
Francisco, and a live demonstration on Daytime (WFLA News Channel 8).
jacelynrene.com/shop [→ https://www.jacelynrene.com/shop]
Instagram @jacelynnrene [→ https://www.instagram.com/jacelynnrene/]

---

### /legal/accessibility  —  `src/pages/legal/accessibility.html`

**Title:** Accessibility Statement — Otoro Club  
**Description:** Our commitment to an accessible website, known gaps, and how to report a barrier.

Otoro Club [→ /] / Legal / Accessibility
Legal

#### Accessibility Statement

Last updated: July 2026.
Otoro Club wants this site to be usable by everyone. We aim to meet the Web Content Accessibility Guidelines (WCAG) 2.1, Level AA.

##### What we do

- Text is set at readable sizes with sufficient contrast.
- The site works with a keyboard; menus and controls are reachable and dismissible, with a visible focus indicator.
- Images carry descriptive alternative text.
- Motion is limited to gentle fades and respects the "reduce motion" setting.

##### Known gaps


##### Report a barrier

If you run into a barrier on this site, tell us and we will work to fix it and to give you the information you need another way. Email reservations@otoroclub.com [→ mailto:reservations@otoroclub.com?subject=Accessibility] and a person will respond.

---

### /legal/cancellation  —  `src/pages/legal/cancellation.html`

**Title:** Cancellation Policy — Otoro Club  
**Description:** Deposits, the headcount lock, cancellation inside the sourcing window, and rescheduling.

Otoro Club [→ /] / Legal / Cancellation Policy
Legal

#### Cancellation Policy

Last updated: July 2026.
Because each engagement is built around a whole bluefin sourced for your date and headcount, our deposit and cancellation terms protect the sourcing. The signed services agreement controls; this page summarizes it.

##### Deposits & headcount

A deposit secures the date and the fish. Final headcount locks ahead of the event, and the bluefin is sourced against that number.

##### Cancellation

Once the fish is sourced for your date, that cost cannot be recovered, so cancellations inside the sourcing window are non-refundable to the extent of what has been committed.

##### Rescheduling

Where a date can be moved before the fish is sourced, we will work with you to reschedule and to apply your deposit to the new date, subject to availability.

##### Contact

reservations@otoroclub.com [→ mailto:reservations@otoroclub.com?subject=Cancellation%20policy].

---

### /legal/cookies  —  `src/pages/legal/cookies.html`

**Title:** Cookie Policy & Preferences — Otoro Club  
**Description:** The categories of cookies this site uses, their purposes, and how to change your preferences.

Otoro Club [→ /] / Legal / Cookie Policy
Legal

#### Cookie Policy & Preferences

Last updated: July 2026.
This site uses a small set of cookies and similar storage. You can decline non-essential cookies without losing access to the site.

##### Categories


###### Essential

Used to remember your cookie choice so we do not ask again. Stored in your browser under otoro.cookieConsent . Always on; without it we cannot honor your preference.

###### Analytics

Vercel Web Analytics and Speed Insights help us understand how the site is used and how fast it loads. These are first-party and cookieless, and they load only after you accept. If you decline, they are not loaded.

##### Change your preferences

Reopen the cookie choices at any time using the button below, or clear this site's data in your browser.
Manage cookie preferences

##### Contact

reservations@otoroclub.com [→ mailto:reservations@otoroclub.com?subject=Cookie%20policy].

---

### /legal/food-safety-allergens  —  `src/pages/legal/food-safety-allergens.html`

**Title:** Food Safety & Allergen Notice — Otoro Club  
**Description:** Raw seafood, allergens, sourcing and substitution, cold-chain handling, permitting, and the seven-day written allergy notice.

Otoro Club [→ /] / Legal / Food Safety & Allergens
Legal

#### Food Safety & Allergen Notice

Last updated: July 2026.

##### Raw seafood

Our engagements serve raw and undercooked fish. Consuming raw or undercooked seafood may increase your risk of foodborne illness, particularly for guests who are pregnant, immunocompromised, elderly, or who have certain medical conditions. Guests should make their own decision accordingly.

##### Allergens

Fish, shellfish, soy, sesame, wheat, and egg are present in our service. Please notify us in writing of any allergy at least seven days before the engagement so we can plan for it. We prepare food in a shared environment and cannot guarantee an allergen-free environment.

##### Sourcing & substitution

Species, cuts, and portioning are subject to availability at market. Where a whole bluefin is unavailable, an equivalent grade may be substituted with notice to the host.

##### Cold chain & handling

The fish is kept temperature-controlled from delivery through service. It stays whole and cold until it is opened in the room, and portions are cut to order. Load-out includes removing and disposing of all fish and food waste, so nothing is left behind for the venue.

##### Permitting

We handle safety, sanitation, and permitting for each event, and coordinate the requirements for each venue as part of planning the date.

##### Photography

Engagements may be photographed for our portfolio. Hosts may opt out in writing before the event date. Alcohol service, where added, requires separate arrangement and licensing.

---

### /legal/privacy  —  `src/pages/legal/privacy.html`

**Title:** Privacy Policy — Otoro Club  
**Description:** How Otoro Club collects, uses, and protects the information you share through an inquiry.

Otoro Club [→ /] / Legal / Privacy Policy
Legal

#### Privacy Policy

Last updated: July 2026.
This policy explains what Otoro Club LLC ("Otoro Club," "we") collects when you contact us, why we collect it, and the choices you have. We are a private event catering service in La Jolla, California.

##### What we collect

When you email us an inquiry, we receive whatever you include: your name, email address, and any details you choose to share — typically the venue, the event date, the estimated guest count, and notes about the occasion. We do not run a form on this site; inquiries reach us by email.

##### Why we collect it

We use this information to respond to your inquiry, plan and quote an engagement, coordinate the event, and keep records of our bookings. We do not sell your information.

##### How it is handled

Inquiries reach us by email and are stored in our email and business records. We use hosting and analytics providers to run this site.
- Hosting: Vercel.
- Analytics: Vercel Web Analytics and Speed Insights, loaded only after you accept cookies.

##### Retention

We keep inquiry records for as long as needed to respond and to maintain our business records.

##### Your rights — California residents

Under the California Consumer Privacy Act (CCPA/CPRA), California residents may request access to, correction of, or deletion of the personal information we hold, and may ask how it is used. We do not sell personal information. To make a request, email reservations@otoroclub.com [→ mailto:reservations@otoroclub.com?subject=Privacy%20request].

##### Contact

Questions about this policy: reservations@otoroclub.com [→ mailto:reservations@otoroclub.com?subject=Privacy%20policy].

---

### /legal/terms  —  `src/pages/legal/terms.html`

**Title:** Terms of Service — Otoro Club  
**Description:** The terms that apply to using this site and to inquiring about an Otoro Club engagement.

Otoro Club [→ /] / Legal / Terms of Service
Legal

#### Terms of Service

Last updated: July 2026.
These terms apply to your use of otoroclub.com and to inquiries made through it. The engagement itself is governed by the written services agreement between Otoro Club LLC and the host, which controls if anything here conflicts with it.

##### What we provide

Otoro Club is a private event catering service. We stage live bluefin tuna-cutting ceremonies as event programming. We do not operate a restaurant and do not sell fish at retail.

##### Inquiries and quotes are not offers

Information on this site, and any estimate or quote we provide, is for planning only and is not a binding offer. An engagement is confirmed only by a signed services agreement and the required deposit.

##### Deposits, headcount, and substitution

A deposit secures the date and the sourcing of the fish. Final headcount locks ahead of the event, and the fish is sourced against it. Species, cuts, and portioning are subject to availability at market, and an equivalent grade may be substituted with notice to the host.

##### Venue access

The host is responsible for arranging venue access for load-in and load-out, a suitable space and power for the station, and any permissions the venue requires. Where alcohol is served, it is arranged and licensed separately.

##### Limitation of liability


##### Governing law

These terms are governed by the laws of the State of California, without regard to conflict-of-laws rules.

##### Contact

reservations@otoroclub.com [→ mailto:reservations@otoroclub.com?subject=Terms%20of%20service].

