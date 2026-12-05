import type { StopTexts } from '../content';

// STILL IN ENGLISH: replace every name, note and fact with the Portuguese.
/** Each stop of both routes, by id: its name, the line when it's reached, and its facts. */
export const routeStops: StopTexts = {
  iceland: {
    name: 'Iceland',
    note: 'Heading south, the route passes Iceland, home to one of the largest Arctic tern colonies anywhere.',
    facts: [
      'Icelanders call the Arctic tern kría, after the sound of its call.',
      'Nesting terns dive at anyone who walks too close, so walkers near colonies sometimes hold a stick above their heads.',
      'In midsummer the sun barely sets here, so terns can fish almost around the clock.',
    ],
  },
  'north-atlantic': {
    name: 'The North Atlantic stopover',
    note: 'Tracked terns pause out here for weeks, feeding up before the long run south.',
    facts: [
      'Nobody knew about this stopover until tiny trackers, fitted to Greenland terns in 2007, showed them circling this patch of ocean.',
      'Greenland terns spend about 25 days out here, feeding up before the long run south.',
      'Terns from Iceland and from the Netherlands stop here too, though the Dutch birds only stay about a week.',
    ],
  },
  azores: {
    name: 'The Azores',
    note: 'Islands in the middle of the ocean, a rare patch of land that terns fly past on the way south.',
    facts: [
      'The Azores are nine volcanic islands, about 1,400 km west of Portugal.',
      'Common and roseate terns nest here, and the islands are one of the most important places in Europe for roseate terns.',
    ],
  },
  canaries: {
    name: 'The Canary Islands',
    note: 'Off northwest Africa the cool Canary Current runs south, and the terns follow it toward the tropics.',
    facts: [
      'The nearest of the islands is only about 100 km from the coast of Morocco.',
      'Mount Teide on Tenerife, at 3,715 m, is the highest mountain in Spain.',
      'The islands are named after dogs (canis in Latin), not birds. The canary was named after the islands.',
    ],
  },
  'cape-verde': {
    name: 'Cape Verde',
    note: 'The terns keep south past these islands, toward the place where their routes split.',
    facts: [
      'Ten volcanic islands sit about 570 km off the coast of West Africa.',
      'The Cape Verde shearwater, a seabird that breeds nowhere else in the world, nests on these islands.',
    ],
  },
  bijagos: {
    name: 'The Bijagós Islands',
    note: 'Around here the routes split: most tracked terns kept to the African coast, while some crossed the ocean to Brazil.',
    facts: [
      'The archipelago off Guinea-Bissau has 88 islands and islets, and people live on only about 20 of them.',
      'Its tidal mudflats hold hundreds of thousands of wintering shorebirds, among the most anywhere in West Africa.',
      'Hippos here swim in the sea between the islands, something they do almost nowhere else.',
    ],
  },
  'cape-palmas': {
    name: 'Cape Palmas',
    note: 'At the southern tip of Liberia the coast turns east, and the Gulf of Guinea begins.',
    facts: [
      'Geographers draw the western edge of the Gulf of Guinea from here.',
      'The town of Harper, on the cape, began in the 1830s as Maryland in Africa, a colony founded by freed African Americans.',
    ],
  },
  'gulf-of-guinea': {
    name: 'São Tomé and the Gulf of Guinea',
    note: 'The route crosses the equator in the Gulf of Guinea, past the volcanic islands of São Tomé and Príncipe.',
    facts: [
      'The equator and the prime meridian cross in this gulf, out at sea south of Ghana.',
      'The equator runs right across Ilhéu das Rolas, a small island just off São Tomé.',
      'São Tomé and Príncipe is the second-smallest country in Africa.',
    ],
  },
  angola: {
    name: 'The Angolan coast',
    note: 'South of the equator, the terns follow cold, fish-rich water down the coast of Angola.',
    facts: [
      'The Benguela Current, the cold current that feeds terns all the way down to the Cape, is named after the Angolan port of Benguela.',
      'In the far south of Angola the Namib Desert runs right down to the sea.',
      "The country's currency, the kwanza, takes its name from the Kwanza River.",
    ],
  },
  namibia: {
    name: 'The Namibian coast',
    note: 'Tracked terns linger in the cold, rich Benguela Current, feeding up for the Southern Ocean.',
    facts: [
      'The cold Benguela Current flows north along this coast, carrying rich water up from the deep.',
      'The Namib, one of the oldest deserts on Earth, runs right down to the sea here.',
      'Damara terns, among the smallest terns in the world, nest on the gravel plains near the shore.',
    ],
  },
  'cape-town': {
    name: 'Cape Town',
    note: 'At the tip of Africa, the route turns toward the Southern Ocean.',
    facts: [
      'Many say the Atlantic and Indian Oceans meet at Cape Point, though the official line is at Cape Agulhas, further east.',
      'Antarctic terns, close cousins of the Arctic tern, spend the southern winter on these shores.',
    ],
  },
  'polar-front': {
    name: 'The Antarctic Polar Front',
    note: 'Here the cold Southern Ocean slides under warmer water from the north, and the sea turns colder within a short distance.',
    facts: [
      'Sailors named these latitudes the Roaring Forties and the Furious Fifties, for winds that blow almost unbroken round the globe.',
      'The front circles the whole of Antarctica without a break, at roughly 50 to 60 degrees south.',
    ],
  },
  'maud-land': {
    name: 'The ice off Dronning Maud Land',
    note: 'Most tracked Greenland terns swung east before they reached the ice, then turned west and followed its edge.',
    facts: [
      'This coast is named after Queen Maud of Norway, wife of King Haakon VII.',
      'Sea ice around Antarctica grows to about 18 million km² each winter and shrinks to about 3 million km² by the end of summer.',
      'Tracked terns reached the ice in November, as it began to break up for the southern summer.',
    ],
  },
  brunt: {
    name: 'The Brunt Ice Shelf',
    note: 'Through the southern summer the terns drift slowly west along the ice, feeding as they go.',
    facts: [
      "The British Antarctic Survey's Halley station stands on this floating ice on legs with skis, so it can be towed somewhere safer.",
      'In 1985 scientists working at Halley published the discovery of the ozone hole.',
      'In 2023 a piece of the shelf about 1,550 km² broke away as a new iceberg.',
    ],
  },
  weddell: {
    name: 'The Weddell Sea',
    note: 'Terns spend the southern summer here by the pack ice, in almost constant daylight.',
    facts: [
      'The sea is named after James Weddell, a British sealer who sailed into it in 1823.',
      "Shackleton's ship Endurance was crushed by its ice in 1915. The wreck was found in 2022, about 3,000 m down.",
      'With summer at both ends of the trip, Arctic terns see more daylight than any other animal.',
    ],
  },
  peninsula: {
    name: 'The Antarctic Peninsula',
    note: 'At the western edge of their summer range, terns reach the long arm of Antarctica that points toward South America.',
    facts: [
      'The Drake Passage, about 800 km wide, separates the peninsula from Cape Horn.',
      'Since the 1950s, its western side has warmed faster than almost anywhere else in the Southern Hemisphere.',
      'Antarctic terns nest here; Arctic terns, only visiting for the southern summer, never do.',
    ],
  },
  'south-orkney': {
    name: 'The South Orkney Islands',
    note: 'The last stop by the ice. Tracked terns set off north from these waters in mid-April.',
    facts: [
      "Argentina's Orcadas base on Laurie Island has been staffed since 1904, the longest of any station in Antarctica.",
      'The sealers George Powell and Nathaniel Palmer found the islands in 1821.',
      'In 2009 the sea south of the islands became the first marine protected area set up entirely on the high seas.',
    ],
  },
  'south-georgia': {
    name: 'South Georgia',
    note: 'A wild island famous for its seabirds, at the edge of the Southern Ocean that terns leave behind on the way north.',
    facts: [
      "The explorer Ernest Shackleton is buried at Grytviken, the island's old whaling station.",
      'Millions of seabirds, seals and penguins breed here, including king penguins and wandering albatrosses.',
    ],
  },
  tristan: {
    name: 'Tristan da Cunha',
    note: 'Heading home, the terns loop anticlockwise round the South Atlantic, past the most remote inhabited island on Earth.',
    facts: [
      'About 250 people live here, some 2,400 km from Cape Town, all in one village, Edinburgh of the Seven Seas.',
      'In 1961 a volcanic eruption sent the whole island to England for two years.',
      'Nearby Gough Island is one of the most important seabird islands in the world.',
    ],
  },
  'st-helena': {
    name: 'St Helena',
    note: 'Riding the trade winds, the terns swing northwest past this lone island.',
    facts: [
      'Napoleon was exiled here after Waterloo, and died on the island in 1821.',
      'Jonathan, a giant tortoise living here, hatched around 1832 and is thought to be the oldest land animal alive.',
      'Until its airport opened to regular flights in 2017, the only way to get here was by ship.',
    ],
  },
  ascension: {
    name: 'Ascension Island',
    note: 'A volcanic island in the middle of the ocean, and one of the great tern colonies of the tropics.',
    facts: [
      'Sooty terns nest here in huge numbers. Their call earned them the local name "wideawake", and the airfield is named after them.',
      'Green turtles swim more than 2,000 km from Brazil to lay their eggs on its beaches.',
      'The cloud forest on Green Mountain was planted by people, starting in the 1840s on the advice of the botanist Joseph Hooker.',
    ],
  },
  'mid-atlantic': {
    name: 'The mid-Atlantic',
    note: 'Tracked terns crossed the equator here in early May, much faster than on the way south.',
    facts: [
      'The trip home is much quicker than the trip south: about 40 days instead of about 90.',
      'Heading north, tracked terns averaged about 520 km a day, against about 330 km a day going south.',
      'Far below runs the Mid-Atlantic Ridge, the longest mountain range on Earth, almost all of it under water.',
    ],
  },
  sargasso: {
    name: 'The edge of the Sargasso Sea',
    note: 'North of the equator the route bends west, clockwise round the North Atlantic gyre, whose calm centre is the Sargasso Sea.',
    facts: [
      'It is the only sea with no coastline. Ocean currents are its only borders.',
      'It is named after sargassum, a seaweed that floats on the surface in great golden mats.',
      'European and American eels both travel here to spawn.',
    ],
  },
  newfoundland: {
    name: 'Newfoundland',
    note: 'Round the gyre the route turns north past Newfoundland, back to the stretch of ocean the terns stopped at on the way south.',
    facts: [
      'Arctic terns and common terns both nest along these coasts.',
      'In spring, icebergs from Greenland drift past here along what locals call Iceberg Alley.',
    ],
  },
  scoresby: {
    name: 'Scoresby Sound',
    note: 'Almost home: the last stretch runs up the east coast of Greenland.',
    facts: [
      'It is one of the largest fjord systems in the world, with arms reaching about 350 km inland.',
      'Ittoqqortoormiit, at its mouth, is one of the most remote towns on Earth, home to about 330 people.',
      'The whaler and scientist William Scoresby charted this coast in 1822.',
    ],
  },
  greenland: {
    name: 'Home to Greenland',
    note: 'Back at the colony, where terns return to nest year after year, often to the same spot.',
    facts: [
      'Tracked Greenland terns flew about 70,900 km in a year, the longest migration then recorded for any animal.',
      'Arctic terns can live for more than 30 years, and a lifetime of migrations adds up to about three trips to the Moon and back.',
    ],
  },
  'nl-channel': {
    name: 'The English Channel',
    note: 'After a while at sea near the North Sea, Dutch terns head west through the English Channel or the Irish Sea.',
    facts: [
      'After breeding, Dutch terns first stay at sea near the North Sea, then head west through the English Channel or the Irish Sea.',
      'All seven terns fitted with 1.5 g trackers in the Netherlands in 2011 were recaptured the next year, and five loggers still held their data.',
    ],
  },
  'nl-north-atlantic': {
    name: 'The North Atlantic stopover',
    note: 'Dutch terns stop out here too, but only for about a week.',
    facts: [
      'Greenland terns lingered about a month at their North Atlantic stopover, while Dutch terns stayed only about a week.',
      'An Arctic tern doesn’t fly nonstop. It stops along the way to feed and rest, and it reaches the far end all the same.',
    ],
  },
  'nl-cape-verde': {
    name: 'Off West Africa',
    note: 'From here the Dutch birds take a direct line south across the Atlantic.',
    facts: [
      'Unlike some Greenland birds, none of the tracked Dutch terns followed the South American coast. They took a more direct route across the Atlantic.',
      'When the winds are with it, a migrating tern can cover hundreds of kilometres in a day.',
    ],
  },
  'nl-equatorial-atlantic': {
    name: 'The equatorial Atlantic',
    note: 'Over the equator and into the southern half of the world.',
    facts: [
      'In one year an Arctic tern flies farther than the distance around the Earth at the equator.',
      'Migrating Arctic terns usually travel in small flocks of fewer than 15 birds, yet the tracked birds crossed the equator within days of each other.',
    ],
  },
  'nl-walvis-ridge': {
    name: 'The Walvis Ridge',
    note: 'A month of feeding in the Benguela Current, over a chain of underwater mountains.',
    facts: [
      'Dutch terns spent about a month in the Benguela Current off Namibia, feeding over an underwater chain of seamounts called the Walvis Ridge.',
    ],
  },
  'nl-agulhas': {
    name: 'Cape Agulhas',
    note: 'Round the southern tip of Africa, out of the Atlantic and into a second ocean.',
    facts: [
      'Arctic terns from the Netherlands flew about 90,000 km in a year, nearly 20,000 km more than Greenland terns, the longest bird migration recorded.',
    ],
  },
  'nl-southwest-indian': {
    name: 'The southwest Indian Ocean',
    note: 'East across the Indian Ocean, where Greenland terns never go.',
    facts: [
      'Arctic terns that nest in the Netherlands also fly to Antarctica, and some spend the southern summer on the opposite side of the continent from the Greenland birds.',
    ],
  },
  'nl-amsterdam-island': {
    name: 'Amsterdam Island',
    note: 'A stopover in the middle of the Indian Ocean that nobody knew about until these terns were tracked.',
    facts: [
      'Dutch Arctic terns found a stopover nobody knew of, in the Indian Ocean near Amsterdam Island, between 20 and 40°S.',
    ],
  },
  'nl-great-australian-bight': {
    name: 'The Great Australian Bight',
    note: 'Some Dutch terns detour along southern Australia before turning south for the ice.',
    facts: [
      'Two tracked Dutch terns spent time in the Great Australian Bight on their way south to Antarctica.',
      'One tern tagged in the Netherlands flew on past Australia to New Zealand before turning south to Antarctica.',
    ],
  },
  'nl-wilkes-land': {
    name: 'Wilkes Land',
    note: 'Antarctic waters at last, on the far side of the world from home.',
    facts: [
      'Dutch terns reached Antarctic waters around 12 November, after about 110 days and 29,700 km of travel.',
      'A Dutch tern’s breeding colony and its farthest winter spot lie almost exactly on opposite sides of the globe.',
      'A ringed Danish tern was recovered in Wilkes Land, East Antarctica, long before trackers confirmed that terns winter there.',
    ],
  },
  'nl-knox-coast': {
    name: 'The Knox Coast',
    note: 'Drifting slowly west along the edge of the ice, feeding through the southern summer.',
    facts: [
      'In Antarctica, tracked Dutch terns drifted slowly westward along the ice edge between mid-November and mid-March.',
    ],
  },
  'nl-shackleton': {
    name: 'The Shackleton Ice Shelf',
    note: 'Still westward along the ice, in waters busy with terns.',
    facts: [
      'Arctic terns are among the most abundant birds off East Antarctica in the southern summer, according to ship surveys.',
    ],
  },
  'nl-queen-mary-land': {
    name: 'Queen Mary Land',
    note: 'Pack ice as far as the eye can see, and food all through it.',
    facts: [
      'In the Antarctic, Arctic terns concentrate in the pack-ice zone, notably off East Antarctica and in the Weddell, Ross and Amundsen seas.',
    ],
  },
  'nl-west-ice-shelf': {
    name: 'The West Ice Shelf',
    note: 'A chance to rest on the ice between long days of fishing.',
    facts: [
      'Terns have been seen resting on drifting ice floes in the southern summer.',
    ],
  },
  'nl-prydz-bay': {
    name: 'Prydz Bay',
    note: 'Still on the ice edge, months into the long Antarctic summer.',
    facts: [
      'Terns tracked from the Netherlands spent about 273 days away from their colony, nearly nine months, including roughly 128 days in the Antarctic ice zone.',
    ],
  },
  'nl-lars-christensen': {
    name: 'The Lars Christensen Coast',
    note: 'Fishing in the channels between the floes.',
    facts: [
      'In winter, Arctic terns forage near ice floes and icebergs, up to about 24 km offshore, often in the channels between floes.',
    ],
  },
  'nl-mac-robertson-land': {
    name: 'Mac. Robertson Land',
    note: 'The westward drift goes on, between the ice and the open Southern Ocean.',
    facts: [
      'Dutch terns spent most of the austral summer in the Southern Ocean between about 35°E and 150°E.',
      'Researchers once suggested that terns circle Antarctica before flying north, but tracking of Dutch terns found no sign of it.',
    ],
  },
  'nl-kemp-land': {
    name: 'Kemp Land',
    note: 'Krill swarms in the cold water feed the whole long summer.',
    facts: [
      'In the far south, terns feed on krill, tiny shrimp-like animals that swarm in the cold ocean.',
      'In the Antarctic, Arctic terns may forage alongside Antarctic minke whales in open water north of the pack ice.',
    ],
  },
  'nl-enderby-land': {
    name: 'Enderby Land',
    note: 'Nearing the western end of the summer on the ice.',
    facts: [
      'Terns from the Netherlands winter off East Antarctica, not in the Weddell Sea like Greenland terns, so not all Arctic terns share one winter home.',
    ],
  },
  'nl-lutzow-holm': {
    name: 'Lützow-Holm Bay',
    note: 'The last of the ice before the long flight home.',
    facts: [
      'An Arctic tern’s winter range is about twice the size of its breeding range, roughly 126 million versus 65 million square kilometers.',
    ],
  },
  'nl-south-atlantic': {
    name: 'The South Atlantic',
    note: 'Heading home: north up the Atlantic, fast.',
    facts: [
      'All five tracked Dutch terns were back at their colonies by the end of April, after a 34-day trip north that averaged about 610 km a day.',
    ],
  },
  'nl-tropical-atlantic': {
    name: 'The tropical South Atlantic',
    note: 'Warm water again after months on the ice.',
    facts: [
      'Arctic terns recorded on the way north have taken between 25 and 46 days to fly from Antarctic waters back to the Arctic.',
    ],
  },
  'nl-equator': {
    name: 'The equator',
    note: 'Back into the northern half of the world, halfway home.',
    facts: [
      'Researchers suggest that terns from Norway, Svalbard or Arctic Russia could migrate even farther than Dutch terns if they winter off East Antarctica.',
    ],
  },
  'nl-azores': {
    name: 'Past the Azores',
    note: 'The North Atlantic once more, with Europe ahead.',
    facts: [
      'The first big review of where Arctic terns migrate, in 1967, was pieced together from ring recoveries and sightings.',
    ],
  },
  'nl-biscay': {
    name: 'The Bay of Biscay',
    note: 'Europe again, with the North Sea only a few days away.',
    facts: [
      'Hundreds of Arctic terns cross Britain from the Atlantic to the North Sea each spring, and may pause at lakes and reservoirs on the way.',
    ],
  },
  'nl-colony': {
    name: 'The Netherlands',
    note: 'Home to the Dutch coast, about 90,000 km later.',
    facts: [
      'Arctic terns reach their colonies from late April in the Netherlands to late June around Hudson Bay.',
    ],
  },
};
