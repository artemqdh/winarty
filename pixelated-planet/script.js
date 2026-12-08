/* ===== Pixelated Planet — geography guessing game — 100% client-side ===== */
(function () {
  'use strict';

  const $ = (id) => document.getElementById(id);

  const countries = [
    { name: 'Italy', emoji: '🇮🇹', hints: ['Located in Southern Europe', 'Shaped like a boot', 'Famous for pizza and pasta'] },
    { name: 'Japan', emoji: '🇯🇵', hints: ['An island nation in East Asia', 'Known as the Land of the Rising Sun', 'Famous for sushi and anime'] },
    { name: 'Brazil', emoji: '🇧🇷', hints: ['The largest country in South America', 'Speaks Portuguese', 'Famous for the Amazon rainforest and Carnival'] },
    { name: 'Australia', emoji: '🇦🇺', hints: ['Located in Oceania', 'Known for kangaroos and koalas', 'The Great Barrier Reef is here'] },
    { name: 'Canada', emoji: '🇨🇦', hints: ['Located in North America', 'Has a maple leaf on its flag', 'Known for cold winters and maple syrup'] },
    { name: 'United States', emoji: '🇺🇸', hints: ['Located in North America', 'Fifty stars and thirteen stripes', 'Home of Hollywood and the Statue of Liberty'] },
    { name: 'Mexico', emoji: '🇲🇽', hints: ['Located in North America', 'Famous for tacos, tequila, and the Day of the Dead', 'Home to Chichen Itza and the Aztec pyramids'] },
    { name: 'United Kingdom', emoji: '🇬🇧', hints: ['An island nation in Europe', 'Union Jack flag with crosses', 'Home of London, Big Ben, and the Queen'] },
    { name: 'France', emoji: '🇫🇷', hints: ['Located in Western Europe', 'Tricolor flag: blue, white, red', 'Famous for the Eiffel Tower, wine, and cheese'] },
    { name: 'Germany', emoji: '🇩🇪', hints: ['Located in Central Europe', 'Flag has black, red, and gold stripes', 'Famous for Oktoberfest, sausages, and autobahns'] },
    { name: 'Spain', emoji: '🇪🇸', hints: ['Located in Southwestern Europe', 'Flag has red-yellow-red stripes', 'Famous for flamenco, paella, and La Liga football'] },
    { name: 'Portugal', emoji: '🇵🇹', hints: ['Located on the Iberian Peninsula', 'Flag has green and red vertical bands', 'Birthplace of the great navigators and port wine'] },
    { name: 'Netherlands', emoji: '🇳🇱', hints: ['Located in Northwestern Europe', 'Flag has horizontal red-white-blue stripes', 'Famous for tulips, windmills, and canals'] },
    { name: 'Belgium', emoji: '🇧🇪', hints: ['Located in Western Europe', 'Flag has black, yellow, red vertical stripes', 'Famous for waffles, chocolate, and the EU headquarters'] },
    { name: 'Switzerland', emoji: '🇨🇭', hints: ['A landlocked country in Central Europe', 'Flag is a white cross on red', 'Famous for watches, chocolate, and the Alps'] },
    { name: 'Austria', emoji: '🇦🇹', hints: ['Landlocked in Central Europe', 'Flag has red-white-red horizontal stripes', 'Birthplace of Mozart and famous for the waltz'] },
    { name: 'Sweden', emoji: '🇸🇪', hints: ['Located in Northern Europe', 'Flag is blue with a yellow cross', 'Famous for IKEA, ABBA, and Santa'] },
    { name: 'Norway', emoji: '🇳🇴', hints: ['Located in Northern Europe', 'Flag has a blue cross outlined in white on red', 'Famous for fjords, salmon, and the midnight sun'] },
    { name: 'Denmark', emoji: '🇩🇰', hints: ['The oldest monarchy in Europe', 'Flag is a white cross on red', 'Famous for LEGO, bicycles, and fairy tales'] },
    { name: 'Finland', emoji: '🇫🇮', hints: ['Located in Northern Europe', 'Flag is white with a blue cross', 'Famous for saunas, reindeer, and Nokia'] },
    { name: 'Iceland', emoji: '🇮🇸', hints: ['An island nation in the North Atlantic', 'Flag has a red cross on blue with white edges', 'Famous for geysers, volcanoes, and the northern lights'] },
    { name: 'Ireland', emoji: '🇮🇪', hints: ['An island nation in Europe', 'Flag has green, white, orange vertical stripes', 'Famous for St. Patrick\'s Day, Guinness, and leprechauns'] },
    { name: 'Greece', emoji: '🇬🇷', hints: ['Located in Southern Europe', 'Birthplace of democracy and the Olympics', 'Famous for the Parthenon, olives, and mythology'] },
    { name: 'Turkey', emoji: '🇹🇷', hints: ['Located at the crossroads of Europe and Asia', 'Flag is red with a white crescent and star', 'Famous for Istanbul, kebabs, and Turkish delight'] },
    { name: 'Russia', emoji: '🇷🇺', hints: ['The largest country in the world', 'Flag has white, blue, red horizontal stripes', 'Spans eleven time zones across two continents'] },
    { name: 'Ukraine', emoji: '🇺🇦', hints: ['Located in Eastern Europe', 'Flag has blue and yellow horizontal stripes', 'Famous for sunflowers, Cossacks, and Holodomor history'] },
    { name: 'Poland', emoji: '🇵🇱', hints: ['Located in Central Europe', 'Flag has white and red horizontal stripes', 'Famous for pierogi, Chopin, and vodka'] },
    { name: 'Czechia', emoji: '🇨🇿', hints: ['Located in Central Europe', 'Flag has a white and red horizontal bicolor with a blue triangle', 'Famous for Prague Castle, beer, and Bohemian crystal'] },
    { name: 'Hungary', emoji: '🇭🇺', hints: ['Located in Central Europe', 'Flag has red, white, green horizontal stripes', 'Famous for goulash, thermal baths, and Rubik\'s Cube'] },
    { name: 'Romania', emoji: '🇷🇴', hints: ['Located in Southeastern Europe', 'Flag has blue, yellow, red vertical stripes', 'Famous for Dracula, Bran Castle, and the Carpathians'] },
    { name: 'Bulgaria', emoji: '🇧🇬', hints: ['Located in Southeastern Europe', 'Flag has white, green, red horizontal stripes', 'Famous for yogurt, roses, and ancient Thracian treasures'] },
    { name: 'Croatia', emoji: '🇭🇷', hints: ['Located in Southeastern Europe', 'Flag has red, white, blue stripes with a checkerboard shield', 'Famous for Dubrovnik, the Dalmatian coast, and tennis'] },
    { name: 'Serbia', emoji: '🇷🇸', hints: ['Located in Southeastern Europe', 'Flag has red, blue, white horizontal stripes', 'Famous for Nikola Tesla, plum brandy, and Balkan music'] },
    { name: 'Slovakia', emoji: '🇸🇰', hints: ['Located in Central Europe', 'Flag has white, blue, red horizontal stripes', 'Famous for the Tatras mountains, castles, and Bryndzové halušky'] },
    { name: 'Slovenia', emoji: '🇸🇮', hints: ['A small country in Central Europe', 'Flag has white, blue, red stripes with a coat of arms', 'Famous for Lake Bled, the Julian Alps, and Ljubljana'] },
    { name: 'Estonia', emoji: '🇪🇪', hints: ['Located in Northern Europe', 'Flag has blue, black, white horizontal stripes', 'One of the world\'s most digitally advanced societies'] },
    { name: 'Latvia', emoji: '🇱🇻', hints: ['Located in Northern Europe', 'Flag has carmine red with a white stripe', 'Famous for the Song and Dance Festival and Baltic beaches'] },
    { name: 'Lithuania', emoji: '🇱🇹', hints: ['Located in Northern Europe', 'Flag has yellow, green, red horizontal stripes', 'Famous for the Hill of Crosses and amber jewelry'] },
    { name: 'Belarus', emoji: '🇧🇾', hints: ['Located in Eastern Europe', 'Flag has red and green with an ornamental pattern', 'Famous for potatoes (draniki) and the Pripyat exclusion zone'] },
    { name: 'Moldova', emoji: '🇲🇩', hints: ['A small landlocked country in Eastern Europe', 'Flag has blue, yellow, red vertical stripes', 'Famous for wine — one of the oldest wine-producing regions'] },
    { name: 'Albania', emoji: '🇦🇱', hints: ['Located in Southeastern Europe', 'Flag is red with a black double-headed eagle', 'Famous for bunkers, bunkers, and the Albanian Riviera'] },
    { name: 'North Macedonia', emoji: '🇲🇰', hints: ['Located in Southeastern Europe', 'Flag has a red field with a yellow sun', 'Famous for Lake Ohrid and Alexander the Great'] },
    { name: 'Bosnia and Herzegovina', emoji: '🇧🇦', hints: ['Located in Southeastern Europe', 'Flag is blue with a yellow triangle and stars', 'Famous for Sarajevo, ćevapi, and Ottoman bridges'] },
    { name: 'Montenegro', emoji: '🇲🇪', hints: ['Located in Southeastern Europe', 'Flag has red with a gold border and coat of arms', 'Famous for the Bay of Kotor and Durmitor National Park'] },
    { name: 'Kosovo', emoji: '🇽🇰', hints: ['A partially recognized country in Southeastern Europe', 'Flag is blue with a yellow map and six stars', 'Famous for Prizren, mountains, and Ottoman heritage'] },
    { name: 'Egypt', emoji: '🇪🇬', hints: ['Located in Northeast Africa', 'Famous for the pyramids and the Sphinx', 'The Nile River flows through it'] },
    { name: 'Morocco', emoji: '🇲🇦', hints: ['Located in North Africa', 'Famous for Marrakech, the Sahara, and mint tea', 'The only African country with Atlantic and Mediterranean coasts'] },
    { name: 'Algeria', emoji: '🇩🇿', hints: ['The largest country in Africa', 'Located in North Africa', 'Famous for the Sahara Desert and Casbah of Algiers'] },
    { name: 'Tunisia', emoji: '🇹🇳', hints: ['Located in North Africa', 'Famous for Carthage, beaches, and Star Wars filming', 'The Star on the flag represents Islam'] },
    { name: 'Libya', emoji: '🇱🇾', hints: ['Located in North Africa', 'Famous for ancient Leptis Magna and desert landscapes', 'The flag has red, black, and green stripes'] },
    { name: 'Sudan', emoji: '🇸🇩', hints: ['Located in Northeast Africa', 'Famous for the Nile, pyramids of Meroë, and deserts', 'The flag has red, white, black, and green stripes'] },
    { name: 'South Africa', emoji: '🇿🇦', hints: ['Located at the southern tip of Africa', 'Famous for Table Mountain, safari, and gold', 'Has 11 official languages'] },
    { name: 'Nigeria', emoji: '🇳🇬', hints: ['The most populous country in Africa', 'Located in West Africa', 'Famous for Nollywood, jollof rice, and Afrobeats'] },
    { name: 'Kenya', emoji: '🇰🇪', hints: ['Located in East Africa', 'Famous for the Great Migration and safaris', 'Home of marathon runners and the equator'] },
    { name: 'Ethiopia', emoji: '🇪🇹', hints: ['Located in the Horn of Africa', 'Never colonized by European powers', 'Famous for coffee origin and ancient rock churches'] },
    { name: 'Ghana', emoji: '🇬🇭', hints: ['Located in West Africa', 'First sub-Saharan African country to gain independence', 'Famous for kente cloth and gold'] },
    { name: 'Senegal', emoji: '🇸🇳', hints: ['Located in West Africa', 'Famous for Dakar, the African Renaissance Monument, and mbalax music', 'The westernmost point of mainland Africa'] },
    { name: 'Ivory Coast', emoji: '🇨🇮', hints: ['Located in West Africa', 'World\'s largest cocoa producer', 'Famous for Yamoussoukro basilica and Grand-Bassam'] },
    { name: 'Cameroon', emoji: '🇨🇲', hints: ['Located in Central Africa', 'Called "Africa in miniature" for its diversity', 'Famous for football, mountains, and beaches'] },
    { name: 'Angola', emoji: '🇦🇴', hints: ['Located in Southern Africa', 'Rich in oil and diamonds', 'Famous for Luanda, the dance kizomba, and Sable Island'] },
    { name: 'Mozambique', emoji: '🇲🇿', hints: ['Located in Southeast Africa', 'Famous for the Bazaruto Islands and prawns', 'Portuguese is an official language'] },
    { name: 'Madagascar', emoji: '🇲🇬', hints: ['An island nation off Africa\'s east coast', 'Famous for lemurs and unique wildlife', 'Split flag with red, green, and white vertical bands'] },
    { name: 'Saudi Arabia', emoji: '🇸🇦', hints: ['Located in the Middle East', 'Famous for Mecca, Medina, and oil wealth', 'The flag has Arabic calligraphy and a sword'] },
    { name: 'United Arab Emirates', emoji: '🇦🇪', hints: ['A federation of seven emirates', 'Famous for Dubai, Burj Khalifa, and desert luxury', 'Flag has green, white, black, and red bands'] },
    { name: 'Israel', emoji: '🇮🇱', hints: ['Located in the Middle East', 'Famous for Jerusalem, the Dead Sea, and tech innovation', 'Flag has blue stripes and a Star of David'] },
    { name: 'Jordan', emoji: '🇯🇴', hints: ['Located in the Middle East', 'Famous for Petra, the ancient rock city', 'Home of the Dead Sea and Wadi Rum'] },
    { name: 'Lebanon', emoji: '🇱🇧', hints: ['A small country in the Middle East', 'Famous for Beirut, cedar trees, and cuisine', 'Flag has red, white, red with a green cedar'] },
    { name: 'Iraq', emoji: '🇮🇶', hints: ['Located in the Middle East', 'Famous for Mesopotamia, the cradle of civilization', 'Between the Tigris and Euphrates rivers'] },
    { name: 'Iran', emoji: '🇮🇷', hints: ['Located in the Middle East', 'Famous for Persian carpets, poetry, and ancient ruins', 'Flag is green, white, red with an emblem'] },
    { name: 'India', emoji: '🇮🇳', hints: ['The world\'s largest democracy', 'Famous for the Taj Mahal, Bollywood, and curry', 'Flag has saffron, white, and green with a wheel'] },
    { name: 'China', emoji: '🇨🇳', hints: ['The most populous country in the world', 'Famous for the Great Wall, pandas, and dim sum', 'Flag is red with yellow stars'] },
    { name: 'South Korea', emoji: '🇰🇷', hints: ['Located in East Asia', 'Famous for K-pop, kimchi, and Seoul', 'Flag has red, blue, black, and white symbols'] },
    { name: 'Thailand', emoji: '🇹🇭', hints: ['Located in Southeast Asia', 'Famous for Bangkok, beaches, and pad thai', 'Flag has red, white, blue, white, red stripes'] },
    { name: 'Vietnam', emoji: '🇻🇳', hints: ['Located in Southeast Asia', 'Famous for pho, Ha Long Bay, and motorbikes', 'Flag is red with a yellow star'] },
    { name: 'Indonesia', emoji: '🇮🇩', hints: ['The world\'s largest archipelagic state', 'Famous for Bali, Komodo dragons, and rice terraces', 'Flag has red over white'] },
    { name: 'Malaysia', emoji: '🇲🇾', hints: ['Located in Southeast Asia', 'Famous for Petronas Towers, nasi lemak, and rainforests', 'Flag has red and white stripes with a crescent and star'] },
    { name: 'Philippines', emoji: '🇵🇭', hints: ['An archipelagic nation in Southeast Asia', 'Famous for beaches, jeepneys, and adobo', 'Flag has blue, red, white with a sun and stars'] },
    { name: 'Singapore', emoji: '🇸🇬', hints: ['A city-state in Southeast Asia', 'Famous for Marina Bay Sands, Gardens by the Bay, and hawker food', 'Flag is red over white with a crescent and stars'] },
    { name: 'New Zealand', emoji: '🇳🇿', hints: ['An island nation in Oceania', 'Famous for kiwis, hobbits, and adventure sports', 'Flag has the Union Jack and Southern Cross stars'] },
    { name: 'Fiji', emoji: '🇫🇯', hints: ['An island nation in the South Pacific', 'Famous for beaches, rugby, and kava', 'Flag has the Union Jack, shield, and blue field'] },
    { name: 'Peru', emoji: '🇵🇪', hints: ['Located in South America', 'Famous for Machu Picchu, llamas, and ceviche', 'Flag has red, white, red vertical stripes'] },
    { name: 'Argentina', emoji: '🇦🇷', hints: ['Located in South America', 'Famous for tango, steak, and the Andes', 'Flag has light blue, white, light blue with a sun'] },
    { name: 'Chile', emoji: '🇨🇱', hints: ['A long narrow country in South America', 'Famous for the Atacama Desert and Easter Island', 'Flag has white, red with a blue square and star'] },
    { name: 'Colombia', emoji: '🇨🇴', hints: ['Located in South America', 'Famous for coffee, emeralds, and Cartagena', 'Flag has yellow, blue, red horizontal stripes'] },
    { name: 'Venezuela', emoji: '🇻🇪', hints: ['Located in South America', 'Famous for Angel Falls, the highest waterfall', 'Flag has yellow, blue, red with stars'] },
    { name: 'Ecuador', emoji: '🇪🇨', hints: ['Located on the equator in South America', 'Famous for the Galápagos Islands and Cotopaxi', 'Flag has yellow, blue, red with a coat of arms'] },
    { name: 'Bolivia', emoji: '🇧🇴', hints: ['A landlocked country in South America', 'Famous for Salar de Uyuni, the largest salt flat', 'Flag has red, yellow, green horizontal stripes'] },
    { name: 'Paraguay', emoji: '🇵🇾', hints: ['A landlocked country in South America', 'Famous for the Jesuit ruins and yerba mate', 'One of two countries with different flags front and back'] },
    { name: 'Uruguay', emoji: '🇺🇾', hints: ['Located in South America', 'Famous for Montevideo, carnival, and beef', 'Flag has nine stripes and a sun'] },
    { name: 'Cuba', emoji: '🇨🇺', hints: ['An island nation in the Caribbean', 'Famous for Havana, cigars, and classic cars', 'Flag has blue stripes and a red triangle'] },
    { name: 'Dominican Republic', emoji: '🇩🇴', hints: ['Located on the Caribbean island of Hispaniola', 'Famous for baseball, merengue, and beaches', 'Flag has a white cross dividing blue and red quarters'] },
    { name: 'Puerto Rico', emoji: '🇵🇷', hints: ['A US territory in the Caribbean', 'Famous for reggaeton, Old San Juan, and bioluminescent bays', 'Flag has red and white stripes with a blue triangle and star'] },
    { name: 'Haiti', emoji: '🇭🇹', hints: ['Located on Hispaniola in the Caribbean', 'The first Black republic and second independent nation in the Americas', 'Flag is blue and red with a coat of arms'] },
    { name: 'Jamaica', emoji: '🇯🇲', hints: ['An island nation in the Caribbean', 'Famous for reggae, Bob Marley, and jerk chicken', 'Flag has green and black with a gold saltire'] },
    { name: 'Costa Rica', emoji: '🇨🇷', hints: ['Located in Central America', 'Famous for ecotourism, sloths, and "pura vida"', 'Flag has blue-white-red-white-blue stripes'] },
    { name: 'Panama', emoji: '🇵🇦', hints: ['Located in Central America', 'Famous for the Panama Canal and Casco Viejo', 'Flag has quarters of white-blue and red'] },
    { name: 'Guatemala', emoji: '🇬🇹', hints: ['Located in Central America', 'Famous for Mayan ruins like Tikal and Antigua', 'Flag is blue-white-blue vertical stripes with a coat of arms'] },
    { name: 'Honduras', emoji: '🇭🇳', hints: ['Located in Central America', 'Famous for the Bay Islands, diving, and Copán ruins', 'Flag has blue-white-blue horizontal stripes with five stars'] },
    { name: 'El Salvador', emoji: '🇸🇻', hints: ['The smallest country in Central America', 'Famous for surf beaches and the Bitcoin experiment', 'Flag has blue-white-blue horizontal stripes'] },
    { name: 'Nicaragua', emoji: '🇳🇮', hints: ['Located in Central America', 'Famous for Lake Nicaragua, volcanoes, and Granada', 'Flag has blue-white-blue horizontal stripes with a triangle'] },
    { name: 'Belize', emoji: '🇧🇿', hints: ['Located in Central America', 'Famous for the Great Blue Hole and Mayan ruins', 'Flag has blue with red stripes and a coat of arms'] },
    { name: 'Luxembourg', emoji: '🇱🇺', hints: ['A small landlocked country in Europe', 'Famous for banking, castles, and multilingualism', 'Flag has red-white-light blue horizontal stripes'] },
    { name: 'Malta', emoji: '🇲🇹', hints: ['An island nation in the Mediterranean', 'Famous for the Knights of Malta, diving, and pastizzi', 'Flag is white and red with the George Cross'] },
    { name: 'Cyprus', emoji: '🇨🇾', hints: ['An island nation in the Mediterranean', 'Famous for Aphrodite\'s birthplace, beaches, and halloumi', 'Flag is white with copper-orange stripes and a map'] },
    { name: 'Georgia', emoji: '🇬🇪', hints: ['Located in the Caucasus region', 'Famous for wine — one of the oldest wine regions', 'Flag is white with a large red cross and four small crosses'] },
    { name: 'Armenia', emoji: '🇦🇲', hints: ['Located in the Caucasus region', 'Famous for Mount Ararat, apricots, and ancient churches', 'Flag has red, blue, orange horizontal stripes'] },
    { name: 'Azerbaijan', emoji: '🇦🇿', hints: ['Located in the Caucasus region', 'Famous for Baku, carpets, and the Flame Towers', 'Flag has blue, red, green horizontal stripes with a crescent'] },
    { name: 'Kazakhstan', emoji: '🇰🇿', hints: ['The largest landlocked country in the world', 'Famous for Baikonur Cosmodrome and nomadic culture', 'Flag is sky blue with a gold sun and eagle'] },
    { name: 'Mongolia', emoji: '🇲🇳', hints: ['A landlocked country in East Asia', 'Famous for Genghis Khan, the Gobi Desert, and nomads', 'Flag has red-blue-red vertical stripes with a soyombo'] },
    { name: 'Nepal', emoji: '🇳🇵', hints: ['A landlocked Himalayan country', 'Famous for Mount Everest, Sherpas, and temples', 'The only country whose flag is not rectangular'] },
    { name: 'Bhutan', emoji: '🇧🇹', hints: ['A Himalayan kingdom', 'Famous for Gross National Happiness and Tiger\'s Nest monastery', 'Flag is divided diagonally yellow and orange with a dragon'] },
    { name: 'Bangladesh', emoji: '🇧🇩', hints: ['Located in South Asia', 'Famous for the Sundarbans mangroves and rickshaws', 'Flag is green with a red circle'] },
    { name: 'Sri Lanka', emoji: '🇱🇰', hints: ['An island nation in South Asia', 'Famous for tea, elephants, and ancient cities', 'Flag has green and orange stripes with a lion sword'] },
    { name: 'Maldives', emoji: '🇲🇻', hints: ['An island nation in the Indian Ocean', 'Famous for overwater bungalows and coral reefs', 'Flag is red with a green rectangle and white crescent'] },
    { name: 'Myanmar', emoji: '🇲🇲', hints: ['Located in Southeast Asia', 'Famous for Bagan temples, thanaka, and the Irrawaddy', 'Flag has yellow, green, red horizontal stripes with a white star'] },
    { name: 'Cambodia', emoji: '🇰🇭', hints: ['Located in Southeast Asia', 'Famous for Angkor Wat, the largest religious monument', 'Flag has blue-red-blue horizontal stripes with Angkor Wat'] },
    { name: 'Laos', emoji: '🇱🇦', hints: ['A landlocked country in Southeast Asia', 'Famous for Luang Prabang, Mekong River, and monks', 'Flag is red-blue-red horizontal stripes with a white circle'] },
    { name: 'Brunei', emoji: '🇧🇳', hints: ['A small sultanate on Borneo', 'Famous for oil wealth and Kampong Ayer water village', 'Flag is yellow with black and white diagonal stripes'] },
    { name: 'East Timor', emoji: '🇹🇱', hints: ['A small island nation in Southeast Asia', 'One of Asia\'s youngest countries', 'Flag is red with a black triangle and yellow star'] },
    { name: 'Papua New Guinea', emoji: '🇵🇬', hints: ['An island nation in Oceania', 'One of the most linguistically diverse countries', 'Flag has red and black with the Southern Cross'] },
    { name: 'Samoa', emoji: '🇼🇸', hints: ['An island nation in the South Pacific', 'Famous for traditional fa\'aSamoa culture and beaches', 'Flag is red with a blue canton and Southern Cross stars'] },
    { name: 'Tonga', emoji: '🇹🇴', hints: ['A Polynesian island kingdom', 'Famous for rugby and pristine beaches', 'Flag has a red canton with a white cross'] },
    { name: 'Vanuatu', emoji: '🇻🇺', hints: ['An island nation in the South Pacific', 'Famous for active volcanoes and land diving', 'Flag has red and green with black, red, yellow Y-shape'] },
    { name: 'Solomon Islands', emoji: '🇸🇧', hints: ['An island nation in the South Pacific', 'Famous for WWII battlefields and diving', 'Flag has blue with yellow diagonal stripes and stars'] },
    { name: 'Palau', emoji: '🇵🇼', hints: ['An island nation in Micronesia', 'Famous for Jellyfish Lake and pristine reefs', 'Flag is blue with a yellow disc'] },
    { name: 'Marshall Islands', emoji: '🇲🇭', hints: ['An island nation in the Pacific', 'Famous for Bikini Atoll and WWII history', 'Flag has blue with orange and white stripes and stars'] },
    { name: 'Kiribati', emoji: '🇰🇮', hints: ['An island nation in the Pacific', 'The only country in all four hemispheres', 'Flag is red with a gold frigatebird over waves'] },
    { name: 'Tuvalu', emoji: '🇹🇻', hints: ['A small island nation in the Pacific', 'One of the least visited countries on Earth', 'Flag is blue with the Union Jack and stars'] },
    { name: 'Nauru', emoji: '🇳🇷', hints: ['The smallest island nation in the world', 'Famous for phosphate mining history', 'Flag is blue with a yellow stripe and star'] },
    { name: 'Tajikistan', emoji: '🇹🇯', hints: ['A mountainous country in Central Asia', 'Famous for Pamir Mountains and Silk Road history', 'Flag is red, white, green with a crown and stars'] },
    { name: 'Kyrgyzstan', emoji: '🇰🇬', hints: ['A mountainous country in Central Asia', 'Famous for Tian Shan mountains and nomadic culture', 'Flag is red with a yellow sun and tunduk'] },
    { name: 'Uzbekistan', emoji: '🇺🇿', hints: ['Located in Central Asia', 'Famous for Samarkand, Registan Square, and silk road cities', 'Flag has blue, white, green horizontal stripes with crescent'] },
    { name: 'Turkmenistan', emoji: '🇹🇲', hints: ['Located in Central Asia', 'Famous for the Darvaza gas crater "Door to Hell"', 'Flag is green with a carpet gül and crescent'] },
    { name: 'Afghanistan', emoji: '🇦🇫', hints: ['A landlocked country in South Asia', 'Famous for the Hindu Kush mountains and ancient history', 'Flag is black, red, green with the national emblem'] },
    { name: 'Pakistan', emoji: '🇵🇰', hints: ['Located in South Asia', 'Famous for K2, cricket, and spicy cuisine', 'Flag is green with a white stripe and crescent star'] },
    { name: 'Tanzania', emoji: '🇹🇿', hints: ['Located in East Africa', 'Famous for Mount Kilimanjaro and Serengeti migration', 'Flag is green, yellow, black, blue with a diagonal stripe'] },
    { name: 'Uganda', emoji: '🇺🇬', hints: ['Located in East Africa', 'Famous for mountain gorillas and Lake Victoria', 'Flag has black, yellow, red with a grey crowned crane'] },
    { name: 'Rwanda', emoji: '🇷🇼', hints: ['A small landlocked country in East Africa', 'Famous for gorilla trekking and coffee', 'Flag has blue, yellow, green with a sun'] },
    { name: 'Zambia', emoji: '🇿🇲', hints: ['Located in Southern Africa', 'Famous for Victoria Falls and copper mining', 'Flag is green with an orange eagle and tricolor bars'] },
    { name: 'Zimbabwe', emoji: '🇿🇼', hints: ['Located in Southern Africa', 'Famous for Victoria Falls, Great Zimbabwe ruins', 'Flag has green, yellow, red, black with a white triangle'] },
    { name: 'Botswana', emoji: '🇧🇼', hints: ['A landlocked country in Southern Africa', 'Famous for the Okavango Delta and diamonds', 'Flag has light blue, black, white stripes with a shield'] },
    { name: 'Namibia', emoji: '🇳🇦', hints: ['Located in Southern Africa', 'Famous for the Namib Desert and Sossusvlei dunes', 'Flag has blue, red, green with a gold sun'] },
    { name: 'Malawi', emoji: '🇲🇼', hints: ['A small landlocked country in Southeast Africa', 'Famous for Lake Malawi and warm hospitality', 'Flag has black, red, green with a rising sun'] },
    { name: 'Burundi', emoji: '🇧🇮', hints: ['A small landlocked country in East Africa', 'Famous for Lake Tanganyika and coffee', 'Flag has red, green, white with three stars'] },
    { name: 'Somalia', emoji: '🇸🇴', hints: ['Located in the Horn of Africa', 'Has the longest coastline on mainland Africa', 'Flag has light blue with a white star'] },
    { name: 'Eritrea', emoji: '🇪🇷', hints: ['Located in the Horn of Africa', 'Famous for the Red Sea coast and Asmara architecture', 'Flag is green, blue, red with a gold wreath'] },
    { name: 'Djibouti', emoji: '🇩🇯', hints: ['A small country in the Horn of Africa', 'Strategic location at the Bab el-Mandeb strait', 'Flag has light blue with a red star'] },
    { name: 'Comoros', emoji: '🇰🇲', hints: ['An island nation off East Africa', 'Famous for ylang-ylang and the coelacanth fish', 'Flag has four horizontal stripes with triangles and crescent'] },
    { name: 'Mauritius', emoji: '🇲🇺', hints: ['An island nation in the Indian Ocean', 'Famous for beaches, the dodo, and sugar', 'Flag has four horizontal stripes with red, blue, yellow, green'] },
    { name: 'Seychelles', emoji: '🇸🇨', hints: ['An archipelago nation in the Indian Ocean', 'One of the smallest countries in the world', 'Flag has five oblique bands of blue, yellow, red, white, green'] },
    { name: 'Cape Verde', emoji: '🇨🇻', hints: ['An island nation off West Africa', 'Famous for morna music and volcanic beaches', 'Flag has blue with white stripes and a circle of stars'] },
    { name: 'São Tomé and Príncipe', emoji: '🇸🇹', hints: ['Africa\'s second-smallest country', 'An island nation in the Gulf of Guinea', 'Flag has green, yellow, red with two black stars'] },
    { name: 'Equatorial Guinea', emoji: '🇬🇶', hints: ['The only Spanish-speaking country in Africa', 'Located in Central Africa', 'Flag has green, white, red with a blue triangle and coat of arms'] },
    { name: 'Gabon', emoji: '🇬🇦', hints: ['Located in Central Africa', 'Famous for gorillas, rainforests, and Libreville', 'Flag has green, yellow, blue horizontal stripes'] },
    { name: 'Republic of the Congo', emoji: '🇨🇬', hints: ['Located in Central Africa', 'Famous for Congo Basin rainforest and Brazzaville', 'Flag has green, yellow, red diagonal bands'] },
    { name: 'Democratic Republic of the Congo', emoji: '🇨🇩', hints: ['Located in Central Africa', 'The second-largest country in Africa by area', 'Flag is sky blue with a yellow star and red diagonal band'] },
    { name: 'Central African Republic', emoji: '🇨🇫', hints: ['A landlocked country in Central Africa', 'Famous for Dzanga-Sangha reserve and diamonds', 'Flag has four horizontal stripes: blue, white, green, yellow, red'] },
    { name: 'Chad', emoji: '🇹🇩', hints: ['A landlocked country in Central Africa', 'Famous for Lake Chad and Sahara landscapes', 'Flag has blue, yellow, red vertical stripes'] },
    { name: 'Niger', emoji: '🇳🇪', hints: ['A landlocked country in West Africa', 'Mostly covered by the Sahara Desert', 'Flag is orange, white, green horizontal stripes'] },
    { name: 'Mali', emoji: '🇲🇱', hints: ['A landlocked country in West Africa', 'Famous for Timbuktu, the Sahara, and blues music', 'Flag has green, yellow, red vertical stripes'] },
    { name: 'Burkina Faso', emoji: '🇧🇫', hints: ['A landlocked country in West Africa', 'Famous for FESPACO film festival and artisan crafts', 'Flag has red, green vertical stripes with a yellow star'] },
    { name: 'Guinea', emoji: '🇬🇳', hints: ['Located in West Africa', 'Famous for the Source of the Nile and bauxite', 'Flag is red, yellow, green vertical stripes'] },
    { name: 'Sierra Leone', emoji: '🇸🇱', hints: ['Located in West Africa', 'Famous for diamonds, beaches, and Freetown', 'Flag has green, white, blue horizontal stripes'] },
    { name: 'Liberia', emoji: '🇱🇷', hints: ['Located in West Africa', 'Founded by freed American slaves', 'Flag has stripes and a white star in a blue canton'] },
    { name: 'Togo', emoji: '🇹🇬', hints: ['A narrow country in West Africa', 'Famous for Voodoo culture and Lomé markets', 'Flag has green and yellow stripes with a red square'] },
    { name: 'Benin', emoji: '🇧🇯', hints: ['Located in West Africa', 'Birthplace of the Vodun (Voodoo) religion', 'Flag has green vertical band with yellow and red horizontal'] },
    { name: 'Mauritania', emoji: '🇲🇷', hints: ['A large country in Northwest Africa', 'Mostly desert, crossed by the Sahara', 'Flag is green with a yellow crescent and star'] },
    { name: 'Western Sahara', emoji: '🇪🇭', hints: ['A disputed territory in Northwest Africa', 'Famous for camel caravans and phosphate', 'Flag has black, white, green with a red triangle and crescent'] },
    { name: 'Eswatini', emoji: '🇸🇿', hints: ['A small landlocked kingdom in Southern Africa', 'Famous for reed dance festival and Big Five reserves', 'Flag has blue, yellow, red with a Nguni shield and spears'] },
    { name: 'Lesotho', emoji: '🇱🇸', hints: ['A small mountain kingdom in Southern Africa', 'The highest lowest point of any country', 'Flag is blue, white, green with a black Basotho hat'] }
  ];

  const BLUR_STAGES = [20, 10, 4, 0];
  const MAX_GUESSES = 3;

  const flagEmoji = $('flag-emoji');
  const hintBox = $('hint-box');
  const guessInput = $('guess-input');
  const btnGuess = $('btn-guess');
  const btnSkip = $('btn-skip');
  const btnNext = $('btn-next');
  const statScore = $('stat-score');
  const statGuesses = $('stat-guesses');
  const statRound = $('stat-round');

  let current = null;
  let used = new Set();
  let guessesLeft = MAX_GUESSES;
  let hintsShown = 0;
  let score = 0;
  let round = 1;
  let solved = false;

  function setStatus(msg, cls) {
    const el = $('status');
    el.textContent = msg || '';
    el.className = 'tool-status' + (cls ? ' ' + cls : '');
  }

  function nextCountry() {
    /* Pick a random unused country; reset pool when exhausted */
    let pool = countries.filter((_, i) => !used.has(i));
    if (pool.length === 0) { used.clear(); pool = countries.slice(); }
    const idx = countries.indexOf(pool[Math.floor(Math.random() * pool.length)]);
    used.add(idx);
    current = countries[idx];

    guessesLeft = MAX_GUESSES;
    hintsShown = 0;
    solved = false;

    flagEmoji.textContent = current.emoji;
    flagEmoji.classList.remove('revealed');
    flagEmoji.style.filter = 'blur(20px)';

    hintBox.textContent = 'Hint: ' + current.hints[0];
    guessInput.value = '';
    btnNext.style.display = 'none';
    guessInput.disabled = false;
    btnGuess.disabled = false;
    btnSkip.disabled = false;

    statGuesses.textContent = guessesLeft;
    statRound.textContent = round;
    setStatus('Who is this country?');
    guessInput.focus();
  }

  function revealAnswer() {
    flagEmoji.classList.add('revealed');
    flagEmoji.style.filter = 'blur(0)';
    hintBox.textContent = 'Answer: ' + current.name;
    guessInput.disabled = true;
    btnGuess.disabled = true;
    btnSkip.disabled = true;
    btnNext.style.display = 'inline-block';
  }

  function awardPoints() {
    /* 100 base, −20 per hint shown beyond first, −20 per guess used beyond first */
    const penalty = (hintsShown - 1) * 20 + (MAX_GUESSES - guessesLeft) * 20;
    const pts = Math.max(20, 100 - penalty);
    score += pts;
    statScore.textContent = score;
    return pts;
  }

  function handleGuess() {
    if (solved || !current) return;
    const val = guessInput.value.trim().toLowerCase();
    if (!val) { setStatus('Type a guess first!', 'is-error'); return; }

    if (val === current.name.toLowerCase()) {
      solved = true;
      const pts = awardPoints();
      revealAnswer();
      setStatus('Correct! +' + pts + ' points — it was ' + current.name + '!', 'is-success');
      round++;
      return;
    }

    /* Wrong guess */
    guessesLeft--;
    statGuesses.textContent = guessesLeft;
    const wrongsUsed = MAX_GUESSES - guessesLeft;

    if (guessesLeft <= 0) {
      solved = true;
      revealAnswer();
      setStatus('Out of guesses! The answer was ' + current.name + '.', 'is-error');
      round++;
      return;
    }

    /* Reduce blur & reveal next hint */
    const blurIdx = Math.min(MAX_GUESSES - guessesLeft, BLUR_STAGES.length - 1);
    flagEmoji.style.filter = 'blur(' + BLUR_STAGES[blurIdx] + 'px)';
    hintsShown = Math.min(hintsShown + 1, current.hints.length - 1);
    hintBox.textContent = 'Hint: ' + current.hints[hintsShown];
    setStatus('Wrong! ' + guessesLeft + ' guess' + (guessesLeft === 1 ? '' : 'es') + ' left.', 'is-error');
    guessInput.value = '';
    guessInput.focus();
  }

  function handleSkip() {
    if (solved || !current) return;
    solved = true;
    revealAnswer();
    setStatus('Skipped — it was ' + current.name + '. 0 points.', '');
    round++;
  }

  /* ---------- Events ---------- */
  btnGuess.addEventListener('click', handleGuess);
  btnSkip.addEventListener('click', handleSkip);
  btnNext.addEventListener('click', () => {
    statRound.textContent = round;
    nextCountry();
  });
  guessInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { e.preventDefault(); handleGuess(); }
  });

  /* ---------- Init ---------- */
  nextCountry();
})();
