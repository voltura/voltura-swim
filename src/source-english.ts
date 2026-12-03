import { englishPoolLabels, englishTimetableLabels } from "./source-english-pools.ts";
import { englishVisitLabels } from "./source-english-visit.ts";

// Match the source wording. Changed rules use a verified translation or the original text.
const normalized = (text: string) => text.normalize("NFC").trim().replace(/\s+/gu, " ").toLocaleLowerCase("sv");
const pairs = (text: string) => text.trim().split("\n").map(line => {
  const [original, english] = line.split("|");
  return [normalized(original), english] as const;
});

const phrases = new Map([
  ...pairs(englishVisitLabels),
  ...pairs(englishPoolLabels),
  ...pairs(englishTimetableLabels),
  ...pairs(`
Simhall|Swimming hall
Öppet bara för personer med funktionsnedsättning|Open only to people with disabilities
bara öppet för personer med funktionsnedsättning|Open only to people with disabilities
Öppet för alla|Open to everyone
Bad och gym|Swimming and gym
Stora bassängen|Main pool
Undervisningsbassängen|Teaching pool
Gym (ordinarie tider)|Gym (regular hours)
Bara för dig som har träningskort|Gym pass holders only
Reception (ordinarie tider)|Reception (regular hours)
25-metersbassängen|25 m pool
Undervisningsbassängerna|Teaching pools
Gym och reception (ordinarie tider)|Gym and reception (regular hours)
Motionsbassäng, undervisningsbassäng (ordinarie tider)|Lap and teaching pools (regular hours)
Huvudstabadet|Huvudstabadet
Receptionen (ordinarie tider)|Reception (regular hours)
Gymmet (ordinarie tider)|Gym (regular hours)
Simhall & Gym|Swimming hall and gym
Reception & Café|Reception and café
Gym|Gym
Reception|Reception
25m bassängen|25 m pool
Multibassängen|Multi-purpose pool
Reception & entré|Reception and admission
Kvinnosim (OBS: 12-årsgräns)|Women-only swimming (ages 12 and over)
Gym, bastu och reception|Gym, sauna and reception
Simhall och gym (ordinarie tider)|Swimming hall and gym (regular hours)
Gym och simhall (ordinarie tider)|Gym and swimming hall (regular hours)
Undervisningsbassängen (ordinarie tider)|Teaching pool (regular hours)
Simhallen (25 m bassäng)|Swimming hall (25 m pool)
Simhallen (25m bassäng)|Swimming hall (25 m pool)
Undervisningsbassäng|Teaching pool
Äventyrsplasken|Children’s splash pool
Entré & insläpp|Admission and entry
Öppet i samband med bokad aktivitet|Open by booking only
Öppettider|Opening hours
Öppettider för alla|Public opening hours
Äventyrsbadet & Rutschkana|Leisure pool and waterslide
Reception, Entré & Café|Reception, admission and café
Familjebad|Family swimming
50-m motionssim|50 m lap swimming
50-m snabbsim|50 m fast-lane swimming
Multibassäng 1|Multi-purpose pool 1
Multibassäng 2|Multi-purpose pool 2
Äventyrsbad|Leisure pool
Lilla undervisningsbassängen|Small teaching pool
Reception och gym (ordinarie tider)|Reception and gym (regular hours)
25-metersbassäng|25 m pool
Terapibassäng (höj- och sänkbar)|Therapy pool (adjustable height)
Tävlingsbassängen 25 meter|25 m competition pool
Simbassängen 50 meter|50 m swimming pool
Undervisningsbassängen 17 meter|17 m teaching pool
Hoppbassängen|Diving pool
50-metersbassäng avsedd för motionssim och lek|50 m pool for lap swimming and play
Plaskdamm|Paddling pool
Litet äventyrsbad för små barn|Small leisure pool for young children
En 25-metersbassäng|One 25 m pool
Två undervisningsbassänger|Two teaching pools
25–metersbassäng|25 m pool
Barnbassäng|Children’s pool
50-metersbassäng|50 m pool
25-metersbassäng 1|25 m pool 1
Undervisningsbassäng 0|Teaching pool 0
Litet småbarnsäventyr för små barn|Small play pool for toddlers
50 m|50 m
Motionsbassängen|Lap pool
Barnbassängen|Children’s pool
Året-runt-öppen 50-metersbassäng|Year-round 50 m pool
Undervisningsbassäng utomhus (bara öppen under sommaren)|Outdoor teaching pool (summer only)
Plaskdamm för de små barnen utomhus (bara öppen på sommaren)|Outdoor paddling pool for young children (summer only)
25 m|25 m
Äventyrsdel för de små barnen|Play area for young children
25-meters bassäng|25 m pool
Plaskbassäng för de minsta|Splash pool for young children
25-metersbassäng 2|25 m pool 2
Undervisningsbassäng 1|Teaching pool 1
Undervisningsbassäng 2|Teaching pool 2
Äventyrsdel för små barn|Play area for young children
Trettondagsafton|Epiphany Eve
Trettondagen|Epiphany
Skärtorsdag|Maundy Thursday
Långfredagen|Good Friday
Påskafton|Easter Eve
Påskdagen|Easter Sunday
Annandag påsk|Easter Monday
Valborgsmässoafton|Walpurgis Night
Första maj|May Day
Dag före Kristi himmelsfärd|Day before Ascension Day
Kristi Himmelsfärd|Ascension Day
Pingstafton|Pentecost Eve
Pingstdagen|Pentecost Sunday
Nationaldagen|Sweden’s National Day
Midsommarafton|Midsummer Eve
Midsommardagen|Midsummer Day
Dag före alla helgons dag|Day before All Saints’ Day
Alla helgons dag|All Saints’ Day
Dag före julafton|Day before Christmas Eve
Julafton|Christmas Eve
Juldagen|Christmas Day
Annandag jul|Boxing Day
Dag före nyårsafton|Day before New Year’s Eve
Nyårsafton|New Year’s Eve
Nyårsdagen|New Year’s Day
Simskola|Swimming lessons
Aktivitetsbokningen|Book activities
Inför ditt besök|Before your visit
Boka pass|Book a session
Boka kurs|Book a course
Boka plats på simhall, webbutiken|Book a pool visit online
Priser|Prices
Hitta hit/kontakt|Directions and contact information
Trivselregler|Pool rules
Bassängschema|Pool schedule
Alla veckoscheman för kombibassängen|All weekly schedules for the combination pool
Skola|School session
Avrigg|Equipment removal
Polo USM Grundserie|Swedish youth water polo league
Avsim USM-reg|Regional Swedish youth championships warm-down
Elitserien / Allsvenskan vattenpolo|Elitserien / Allsvenskan water polo
Nordiska Ligan (Dam & Herr) vattenpolo|Nordic League water polo (women and men)
Simtävling|Swimming competition
Endast för simskola|Swimming lessons only
Stängt|Closed
Akut städning, 25:an + Bassäng 2|Urgent cleaning, 25 m pool and pool 2
Akut städning, Bassäng 3|Urgent cleaning, pool 3
`),
  ...pairs(`
Öppettiderna anger receptionens öppettider.|The opening times shown are reception hours.
Alltså öppet även för dig som har en funktionsnedsättning, förstås!|People with disabilities are welcome during these hours too.
Under vissa tider kan bara du som har ett träningskort hos oss använda gymmet.|At certain times the gym is open only to holders of one of our gym passes.
Öppettiderna ovan anger sista inpasseringstid.|The times above indicate last admission.
Tillträde för personer med funktionsnedsättning och deras gäster.|Access for people with disabilities and their guests.
Öppettiderna anger sista tid för inpassering.|The times shown indicate last admission.
Tiderna anger när receptionen stänger.|The times shown indicate when reception closes.
Öppettiderna anger sista receptionens öppettider.|The times shown are reception hours.
bara kvinnosim tidigare på dagen|Women-only swimming earlier in the day
Vi har anpassade omklädningsrum samt lift i/ur bassängerna.|Accessible changing rooms and pool lifts are available.
Flexomklädningsrum|Private changing room
Toalett med plats för eldriven rullstol|Toilet with space for a powered wheelchair
Entré och entréhall för rullstolsburen|Wheelchair-accessible entrance and entrance hall
Tillgänglig hiss|Accessible lift
En portabel bassänglift finns - kontakta personalen om du behöver använda den.|A portable pool lift is available. Ask the staff if you need to use it.
En bassänglift finns vid bassängen.|A pool lift is available beside the pool.
Bada i badkläder. Lämna dina underkläder i omklädningsrummet.|Wear swimwear in the pool and leave underwear in the changing room.
Entré och entréhall tillgänglig för rullstolsburen|Wheelchair-accessible entrance and entrance hall
Två anpassade omklädningsrum för dig med funktionsnedsättning.|Two accessible changing rooms for visitors with disabilities.
Två omklädningsrum för dig som vill byta om avskilt.|Two changing rooms for visitors who prefer to change in private.
God tillgänglighet, med hissar till alla våningsplan.|Accessible facilities, with lifts to all floors.
Ta med eget hänglås till skåp och värdeskåp.|Bring a padlock for the lockers and valuables lockers.
Du kan använda GIH-badet som omklädningsrum för till exempel en löptur i Lill-Jansskogen. Ordinarie entréavgift gäller.|You can use the changing rooms at GIH-badet before a run in Lill-Jansskogen. The regular entry fee applies.
Du behöver ett hänglås till skåpen i omklädningsrummen. Ta med eller köp i receptionen.|Bring a padlock for the changing-room lockers or buy one at reception.
Det här badet har inte någon entréavgift.|Admission is free.
Du behöver hänglås till klädskåp och till förvaringsskåp. Finns att köpa i receptionen.|You need a padlock for clothing and storage lockers. You can buy one at reception.
Omklädningsrum finns.|Changing rooms are available.
Du betalar entréavgift oavsett om du badar eller inte.|The admission fee applies whether or not you swim.
Kampementsbadet ansvarar inte för värdesaker. Det finns skåp för förvaring. Ta med eget hänglås till skåpen eller köp i kassan.|Kampementsbadet is not responsible for valuables. Storage lockers are available. Bring a padlock or buy one at the ticket desk.
Flexomklädningsrum – bokas i receptionen|Private changing room. Book at reception.
Flexomklädningsrum – kan bokas i receptionen|Private changing room, bookable at reception.
På badet finns hjälpmedel som duschbädd, duschstolar, stolslift ner i bassängen med mera.|Accessibility equipment includes a shower bed, shower chairs and a pool chairlift.
25-metersbassäng. Djup 1,60 meter. Trappan ner i bassängen ligger i marknivå. En lift finns för att komma upp och ner sittande.|25 m pool, 1.60 m deep. The pool steps start at floor level. A lift is available for seated entry and exit.
Dam-, herr- och flexomklädningsrum.|Women’s, men’s and private changing rooms.
Toalett med plats för eldriven rullstol (i entrén)|Toilet with space for a powered wheelchair (at the entrance)
Du behöver ett hänglås för att låsa ditt klädskåp. Ta med eget eller köp ett i receptionen.|Bring a padlock for your locker or buy one at reception.
`),
  ...pairs(`
Föräldrar ansvarar för sina barn. Barn under 12 år får inte bada utan vuxet sällskap.|Parents are responsible for their children. Children under 12 must be accompanied by an adult to swim.
Barn under 12 år ska ha med sig simkunnig vuxen.|Children under 12 must be accompanied by an adult who can swim.
Barn under 12 år måste ha simkunnig vuxen i sällskap.|Children under 12 must be accompanied by an adult who can swim.
Barn under 12 år, och vuxna som inte kan simma, måste ha simkunnig vuxen i sällskap.|Children under 12 and adults who cannot swim must be accompanied by an adult who can swim.
Barn under 12 år, och besökare som inte kan simma måste ha en vuxen person (minst 18 år) med sig hela tiden, som ansvarar för barnet och barnets säkerhet och ska kunna hjälpa till vid klädombyte med mera.|Children under 12 and visitors who cannot swim must be accompanied at all times by an adult aged 18 or over. The adult is responsible for their safety and must be able to help them change.
Barn under 12 år, och besökare som inte kan simma, måste ha en vuxen person (minst 18 år) med sig hela tiden. Denna person ansvarar för barnets eller den medföljandes besök och säkerhet och ska kunna hjälpa till vid klädombyte med mera.|Children under 12 and visitors who cannot swim must be accompanied at all times by an adult aged 18 or over. The adult is responsible for their visit and safety and must be able to help them change.
Barn under 12 år måste, oavsett simkunnighet, alltid ha sällskap av ombytt, simkunnig och betalande vuxen. Läs igenom våra säkerhetsregler före ditt besök här hos oss.|Children under 12 must always be accompanied by a paying adult who can swim and is wearing swimwear, even if the child can swim. Read the facility’s safety rules before visiting.
Underhållsarbeten pågår i anläggningen och kan påverka din rörelsefrihet. Vissa delar kan vara stängda periodvis, vilket kan innebära att du hänvisas till alternativa vägar.|Maintenance is underway. Some areas may close periodically and you may need to follow an alternative route through the facility.
Eriksdalsbadet är Sveriges nationalarena för simidrott. Här genomförs därför en rad olika tävlingar i bland annat simning, simhopp och vattenpolo.|Eriksdalsbadet is Sweden’s national venue for aquatic sports. It hosts swimming, diving and water polo competitions.
Vid tävlingarna kommer vissa bassänger och andra delar av anläggningen vara stängda för allmänheten.|Some pools and other areas close to the public during competitions.
Anläggningen är stängd för säsongen. Välkommen till våra simhallar istället! Simhallarna|The facility is closed for the season. The city’s indoor pools are available as alternatives.
Nu är alla våra utomhusbassänger stängda. Välkommen in till våra simhallar istället!|All of the city’s outdoor pools are currently closed. The indoor pools are available as alternatives.
Snart öppnar Myrsjö badhus|Myrsjö badhus opens soon.
Onsdagen 9 och söndagen 13 december stänger hela vår anläggning redan klockan 16.00 på grund av ett evenemang.|The entire facility closes early at 16:00 on Wednesday 9 December and Sunday 13 December because of an event.
Den 11–31 januari 2027 håller vi alla bassänger stängda för underhåll.|All pools are closed for maintenance from 11 to 31 January 2027.
Vällingby sim- och idrottshall har stängt för en stor renovering. Vi räknar med att öppna igen i augusti 2028. Kom till Nälstabadet istället!|Vällingby swimming and sports hall is closed for a major renovation. It is expected to reopen in August 2028. Visit Nälstabadet instead.
Badet renoveras och är stängt 2026. Välkommen till våra andra bassänger.Hitta utomhusbassänger|The pool is closed for renovation in 2026. See the city’s other outdoor pools.
14–15 november: Movember Cup vattenpolo (50 meter)|14–15 November: Movember Cup water polo (50 m pool)
21–22 november: Nordiskt mästerskap, U18 vattenpolo (50 meter)|21–22 November: Nordic under-18 water polo championship (50 m pool)
28–29 november: USM-Regional simning (25 meter)|28–29 November: regional Swedish youth swimming championships (25 m pool)
5–6 december: USM grundserie vattenpolo (50 meter)|5–6 December: Swedish youth water polo league (50 m pool)
12–13 december: Nordic Waterpolo League (50 meter)|12–13 December: Nordic Water Polo League (50 m pool)
2026-11-13 Hiss upp till switch-sal avstängd ca 2 veckor.|13 November 2026: the lift to the switch hall is out of service for about two weeks.
Omklädningsrum HERR stängt 21-22 november|Men’s changing room closed 21–22 November.
Omklädningsrum DAM stängt fr.o.m. måndag 23 november och ca 4 veckor framåt .|Women’s changing room closed from Monday 23 November for about four weeks.
Omklädningsrum 1-3 ersätter när underhållsarbeten görs.|Use changing rooms 1–3 during maintenance.
15 oktober pågrund av tekniskt problem så har vi ingen lugn musik mellan 20-21 tills vidare.|15 October: quiet music between 20:00 and 21:00 is suspended until further notice because of a technical issue.
Söndag 15 november 2026 - Simhallen stängd p.g.a simtävling. All aktivitet i simhallen är inställd.|Sunday 15 November 2026: the swimming hall is closed for a competition. All activities in the swimming hall are cancelled.
Lördag 21 november 2026 - Simhallen stängd p.g.a simtävling. Simskola pågår som vanligt, övrig planerad aktivitet i simhallen är inställd.|Saturday 21 November 2026: the swimming hall is closed for a competition. Swimming lessons run as usual. Other scheduled activities in the swimming hall are cancelled.
Stängt på grund av simtävling|Closed for a swimming competition
Allmänhetens bad: Stängt på grund av simtävling|Public swimming is closed for a competition
Simhallen och bastun är stängda lördag 5 december på grund av simtävling.|The swimming hall and sauna are closed on Saturday 5 December for a swimming competition.
Den 5-6 december är stora bassängen stängd på grund av simtävling. Varmbadet håller öppet som vanligt. Öppettider i varmbadet: 08.00-10.00 Träna, 10.00-14.00 Leka|The main pool is closed for a swimming competition on 5–6 December. The warm pool is open as usual for exercise from 08:00 to 10:00 and for play from 10:00 to 14:00.
Simtävling fram till klockan 14.00. Gym egen ingång.|Swimming competition until 14:00. Use the separate entrance for the gym.
Nu stänger alla äventyrsdelar i badet. Skadorna är så omfattande att äventyrsdelen inte går att reparera. Även bubbelpoolen och plaskdammen är stängda. Samtidigt börjar vi nu planera för ”Nya Husbybadet” och ser fram emot att få berätta mer om det när vi har mer information.|All leisure areas at Husbybadet are closing because the damage is too extensive to repair. The hot tub and paddling pool are also closed. Planning has started for a new Husbybadet.
2026-12-01 Elfel i basturna som gör att temperaturen har sjunkit. Felanmälan skickad.|1 December 2026: an electrical fault has lowered the temperature in the saunas. The fault has been reported.
7 juni Dusch i herr och damflex ur funktion inväntar reparation|7 June: showers in the men’s and women’s private changing rooms are out of service and awaiting repair.
På Solskiftesbadet finns en varmbassäng, en bubbelpool och en bastu. Vi har öppet i samband med bokade aktiviteter. Du kan boka öppet bad och terminsbad, samt hyra hela badet. Här bedrivs även babysimskola och minisimskola. Vi erbjuder också badkalas och vattenträning.|Solskiftesbadet has a warm pool, a hot tub and a sauna. It opens by booking only. You can book a public swimming session or term swimming, hire the whole facility, or book baby and toddler swimming lessons, pool parties and water exercise.
Undervisninsbassängen är stängd tillsvidare Sommaren 2023 finns ingen kiosk på området|The teaching pool is closed until further notice. There was no kiosk on site in summer 2023.
`),
  ...pairs(`
En interiörbild av Beckomberga simhall som visar en simbassäng.|The indoor pool at Beckomberga simhall.
En översiktsbild med personer som springer på löpband och med Eriksdalsbadets stora bassäng i bakgrunden.|People running on treadmills overlooking the main pool at Eriksdalsbadet.
En trappa ned i en av Eriksdalsbadets lekbassänger i äventyrsbadet.|Steps down to one of the play pools in the leisure area at Eriksdalsbadet.
En kvinna som är mitt i ett simhopp, men några av Eriksdalsbadets simhoppstorn i bakgrunden.|A woman mid-dive with diving platforms at Eriksdalsbadet behind her.
Ett stort öppet område med en utomhuspool i mitten och många människor som solar och badar.|An outdoor pool with people swimming and sunbathing around it.
En interiörbild av Farsta simhall som visar en simbassäng.|The indoor pool at Farsta simhall.
En interiörbild av Forsgrénska badet som visar badets simbassäng.|The indoor pool at Forsgrénska badet.
En av GIH-badets bassänger.|One of the pools at GIH-badet.
En person som hänger på en bassängkant med ett stort härligt leeende.|A person smiling at the edge of a swimming pool.
Foto: Ludde Minton|Photo by Ludde Minton
Högdalens simhalls stora bassäng.|The main pool at Högdalens simhall.
Simbassängen utomhus|Outdoor swimming pool
Inomhuspool med flera banor, blått vatten och banavgränsare. Stora fönster sträcker sig längs väggen och släpper in naturligt ljus. Pooltrappan syns i förgrunden. Det finns inga människor i bild.|An empty indoor lap pool with lane ropes, large windows and pool steps in the foreground.
En rad svarta vertikala dragträningsmaskiner av märket Technogym i ett ljust, modernt gym med mörkgrå väggar och orange pelare. En maskin i förgrunden har en skärm som visar en träningsguide.|Technogym cable machines in a bright gym with grey walls and orange columns. One machine shows a training guide.
Ett rent och modernt gym med olika träningsmaskiner från Technogym, svart golv, klarorange pelare och stora fönster som släpper in naturligt ljus.|A gym with Technogym machines, black flooring, orange columns and large windows.
Interiörbild från ett modernt gym med en rad svarta löpband i förgrunden till vänster. I bakgrunden syns olika styrketräningsmaskiner, ett viktrack och en stor väggspegel som speglar utrustningen. Golvet har en mörk gummibeläggning.|Treadmills, strength machines and a weight rack in a gym with a wall mirror and dark rubber flooring.
Inomhuspool med stora fönster, badleksaker som flyter i vattnet och en digital klocka på bakväggen. Poolområdet är väl upplyst och tomt på människor.|An empty indoor pool with large windows, floating pool toys and a wall clock.
Människor som använder en inomhuspool, där en person hoppar i från ett startblock och andra simmar längder.|One swimmer dives from a starting block while others swim laps in an indoor pool.
En inomhusbarnpool med en rutschkana, fontäner och människor som leker i vattnet.|A children’s indoor pool with a slide, fountains and people playing in the water.
Vissa simmar längder i en inomhuspool med flera banor, medan andra står på det kaklade golvet.|People swim laps in an indoor pool while others stand on the tiled pool deck.
Två barn simmar i en simbassäng-bana inomhus. Den ena personen har simglasögon på sig.|Two children swimming in an indoor lane. One is wearing goggles.
En inomhuspool med klart blått vatten, stora fönster från golv till tak och utsikt över en sjö och träd utanför. Solljuset strömmar in och speglas i vattnet. En röd livboj hänger på väggen bredvid fönstret.|An indoor pool with tall windows overlooking a lake and trees. A red lifebuoy hangs by the windows.
Inomhuspoolområde med turkosa kakelplattor, en bubblande jacuzzi, flera små vattenfontäner och solljus som strömmar in genom stora fönster och speglas i vattnet. Utanför fönstren syns tennisbanor.|An indoor pool area with turquoise tiles, a hot tub and small fountains. Tennis courts are visible through the windows.
Inomhuspoolområde med en liten spapool, bubblande vatten, en grön rutschkana, stora fönster som släpper in naturligt ljus och utsikt över tennisbanor och träd utanför. Inredningen präglas av en guldfärgad trädkonstruktion i imiterat material.|An indoor pool area with a spa pool, a green slide and a gold-coloured tree decoration. The windows overlook tennis courts and trees.
Inomhuspool med klart blått vatten, banavgränsningar, startblock och en livräddningsstol. Poolområdet är väl upplyst av naturligt ljus som strömmar in genom stora fönster till höger. I förgrunden syns en trappa som leder ner i poolen.|An indoor lap pool with starting blocks, a lifeguard chair and steps into the water.
Nälstabadets stora bassäng, i tältet.|The main pool at Nälstabadet beneath its covered roof.
Nälstabadets stora bassäng, under tälttaket.|The main pool at Nälstabadet beneath its covered roof.
En instruktör och deltagare i ett vattengympapass i Sandsborgsbadet.|An instructor and participants in a water aerobics class at Sandsborgsbadet.
En simbassäng i Skärholmen simhall.|A swimming pool at Skärholmen simhall.
En inomhuspool med startblock, klart blått vatten, stora fönster som släpper in solljus och trappsteg vid poolen. Utrymmet är tomt, rent och modernt.|An empty indoor pool with starting blocks, wide windows and steps into the water.
Ett tomt gym med styrketräningsställ, skivstänger och viktskivor uppradade längs en spegelvägg; träningsmaskiner och bänkar syns i bakgrunden.|An empty gym with racks, barbells and weight plates along a mirror wall.
Ett gym med rader av hantlar på ställningar, ett vertikalt ställ med mindre vikter, bänkar och stora fönster som släpper in naturligt ljus.|A gym with dumbbell racks, benches and large windows.
Stor inomhuspool med klart blått vatten, omgiven av fönster från golv till tak som släpper in naturligt ljus. Utanför fönstren syns träd och grönska. Poolområdet ger ett rent och modernt intryck.|A large indoor pool with floor-to-ceiling windows overlooking trees.
En rad löpband står uppställda i ett gym med stora fönster som vetter mot en grön, trädbevuxen utomhusmiljö. Gymmet har brunt golv och modern utrustning.|A row of treadmills beside gym windows overlooking trees.
Ett gym med rader av motionscyklar på ett grönt golv, vända mot en spegelvägg. Motionscyklarna har olika färger, och rummet är väl upplyst av taklampor.|Rows of exercise bikes on a green floor facing a wall mirror.
Ett modernt gym med justerbara bänkar och flera ställningar med hantlar, beläget vid stora fönster som släpper in naturligt ljus. Lokalen är ren, öppen och inredd för styrketräning.|A light strength-training room with adjustable benches and dumbbell racks.
Inomhuspool med flera banor, banavdelare i rött, blått och vitt, en hopptorn, startblock och stora fönster som släpper in naturligt ljus. En stege vid poolen och en skylt med texten ”Hoppning förbjuden” syns tydligt.|An indoor lap pool with coloured lane ropes, a diving tower, starting blocks and a sign that says “No jumping.”
En liten inomhuspool med en röd rutschkana, bord och stolar i närheten samt en större simbassäng som syns i bakgrunden genom glasrutorna.|A small indoor pool with a red slide and seating. A larger pool is visible through the glass.
Bild på löpband och träningscyklar i träningslokal.|Treadmills and exercise bikes in the gym.
Inomhuspool med klart vatten, kaklat område runt poolen, en blå rutschkana, ledstänger, stora fönster med tunna gardiner samt en väggmonterad TV och en digital klocka som visar 1:25. Det finns inga människor i bild.|An empty indoor pool with a blue slide, handrails, large windows and a wall clock.
En inomhuspool med klart vatten, omgiven av kaklat golv, stora fönster och grå tegelväggar. Det finns stegar i två av poolens hörn och en fördragen gardin på ena sidan.|An indoor pool with a tiled deck, grey brick walls and ladders in two corners.
A group doing water aerobics.|A group doing water aerobics.
Bild på tjej som gör hantelpress liggandes på en bänk|A woman doing a dumbbell press on a bench.
Bild på gymmet som är utan fönster men har spegelvägg och ett stort urval av styrketräningsmaskiner och fria vikter|A gym with strength machines, free weights and a wall mirror.
Bild på gummiband , kettlebells och medicinbollar i olika färger och vikter|Resistance bands, kettlebells and medicine balls in different colours and weights.
En simbassäng i Tensta simhall.|A swimming pool at Tensta simhall.
Vällingby simhall fotograferad från utsidan.|The exterior of Vällingby simhall.
En bassäng i Västertorps simhall.|A swimming pool at Västertorps simhall.
En interiörbild av Åkeshovs simhalls äldre simbassäng med en väggmålning från när byggnaden uppfördes.|The older pool at Åkeshovs simhall with a mural dating to the building’s construction.
Älvsjöbadets bassäng|The outdoor pool at Älvsjöbadet
`),
]);

const clocks = (time: string) => time.replace(/\./gu, ":");

const policies: [RegExp, (...values: string[]) => string][] = [
  [/^den (\d{1,2})[–-](\d{1,2}) (januari|februari|mars|april|maj|juni|juli|augusti|september|oktober|november|december) (\d{4}) håller vi alla bassänger stängda för underhåll\.$/u,
    (from, to, month, year) => {
      const months: Record<string, string> = { januari: "January", februari: "February", mars: "March", april: "April", maj: "May", juni: "June",
        juli: "July", augusti: "August", september: "September", oktober: "October", november: "November", december: "December" };
      return `All pools are closed for maintenance from ${from} to ${to} ${months[month]} ${year}.`;
    }],
  [/^under skollov kan öppettiderna för undervisningsbassängen ändras på grund av extra simundervisning\. för information om vilka tider som gäller under loven kan du kontakta simhallens reception på telefon ([\d -]+)\.$/u,
    phone => "The teaching pool’s hours may change during school holidays because of extra swimming lessons. Call reception on " + phone + " for holiday hours."],
  [/^schema undervisningsbassäng, höstterminen (\d{4}) \(pdf\)$/u, year => "Teaching pool schedule · autumn term " + year + " (PDF)"],
  [/^det är möjligt att träna och simma (\d+) min(?:uter)? efter receptionen stängt\.$/u,
    minutes => `You can work out or swim for ${minutes} minutes after reception closes.`],
  [/^samtliga besökare ska ha lämnat anläggningen (\d+) min(?:uter)? efter sista (?:inpasseringstid|tid för inpassering)\.$/u,
    minutes => `All visitors must leave within ${minutes} minutes of last admission.`],
  [/^dusch och omklädning är tillåten i (\d+) minuter efter att gymmet stänger, sedan ska man vara ute ur anläggningen\.$/u,
    minutes => `You may shower and change for ${minutes} minutes after the gym closes. You must then leave the facility.`],
  [/^det är möjligt att duscha och bada bastu (\d+) minuter efter sista inpasseringstid, men inte bada längre än till (\d{1,2}\.\d{2})\.$/u,
    (minutes, end) => `You can shower and use the sauna for ${minutes} minutes after last admission. Swimming ends at ${clocks(end)}.`],
  [/^efter receptionens stängning är aktivitet möjlig i (\d+) minuter och dusch och omklädning i (\d+) minuter\.$/u,
    (activity, changing) => `After reception closes, activities can continue for ${activity} minutes and showering and changing for ${changing} minutes.`],
  [/^det är möjligt att (simma|träna) (\d+) min(?:uter)? efter sista tid för inpassering\.$/u,
    (activity, minutes) => `You can ${activity === "simma" ? "swim" : "work out"} for ${minutes} minutes after last admission.`],
  [/^gymmet är öppet (\d+) minuter efter att receptionen stängs\.$/u,
    minutes => `The gym stays open for ${minutes} minutes after reception closes.`],
  [/^en bassänglift finns och är i bruk fram till klockan (\d{1,2}\.\d{2}) på vardagar\.$/u,
    end => `A pool lift is available until ${clocks(end)} on weekdays.`],
  [/^vi erbjuder två gym, varav ett riktar sig till enbart kvinnor\. kvinnogymmet stänger (\d+) minuter innan det allmänna gymmet\.$/u,
    minutes => `There are two gyms, one of which is women-only. The women-only gym closes ${minutes} minutes before the general gym.`],
  [/^du behöver hänglås till klädskåp och till förvaringsskåp\. finns att köpa för (\d+) kronor\.$/u,
    price => `You need a padlock for clothing and storage lockers. Padlocks are available for SEK ${price}.`],
  [/^ta med eget hänglås(?: \(bygel cirka (\d+) mm i diameter\))? till klädskåpen eller köp ett i receptionen för (\d+) (?:kronor|kr)\.$/u,
    (diameter, price) => `Bring a padlock${diameter ? ` with a shackle about ${diameter} mm in diameter` : ""} for your locker or buy one at reception for SEK ${price}.`],
  [/^hänglås behövs till skåpen i omklädningsrummen\. ta med eller köp ett hänglås i receptionen för (\d+) kr\.$/u,
    price => `Bring a padlock for the changing-room lockers or buy one at reception for SEK ${price}.`],
  [/^du som vill göra simtest kan ringa till receptionen för att boka tid\. simtest kostar (\d+) kr plus entréavgift\.$/u,
    price => `Call reception to book a swimming test. The test costs SEK ${price} plus the admission fee.`],
  [/^bara motionssim till lugn musik (.+)$/u, time => `Lap swimming only, with quiet music, ${clocks(time)}`],
  [/^lektid (.+), inget motionssim då$/u, time => `Play time ${clocks(time)}. No lap swimming during this period.`],
  [/^lek( och hopptorn)?, endast två motionsbanor, (.+)$/u,
    (diving, time) => `Play${diving ? " and diving tower" : ""}, with only two lap lanes, ${clocks(time)}`],
  [/^lek i hela bassängen och inget motionssim (.+)$/u, time => `Play throughout the pool and no lap swimming ${clocks(time)}`],
  [/^bara motionssim (.+)$/u, time => `Lap swimming only ${clocks(time)}`],
  [/^bassängerna stänger (\d{1,2}\.\d{2})$/u, time => `Pools close at ${clocks(time)}`],
  [/^endast kvinnor ([\d.–]+) och bassängerna stänger (\d{1,2}\.\d{2})$/u,
    (window, end) => `Women only ${clocks(window)}. Pools close at ${clocks(end)}.`],
  [/^inget motionssim från (\d{1,2}\.\d{2})$/u, time => `No lap swimming from ${clocks(time)}`],
  [/^kombibassängen · vecka (\d{1,2}) \(pdf\)$/u, week => `Combination pool · week ${week} (PDF)`],
];

export function englishForSource(text: string): string | undefined {
  const key = normalized(text);
  const exact = phrases.get(key);
  if (exact) return exact;
  for (const [pattern, translate] of policies) {
    const match = key.match(pattern);
    if (match) return translate(...match.slice(1));
  }
  const notice = text.match(/^([^:]+):\s*(.*?)\s*\((\d{1,2}) ([A-Za-z]{3})\) · (.+)$/u);
  if (notice) {
    const [, room, reason, day, month, status] = notice;
    const area = phrases.get(normalized(room));
    const event = reason ? phrases.get(normalized(reason)) : "";
    const state = phrases.get(normalized(status)) ?? (/^\d{1,2}:\d{2}[-–]\d{1,2}:\d{2}$/u.test(status) ? status.replace("-", "–") : undefined);
    const monthName = { Maj: "May", Okt: "Oct" }[month] ?? month;
    if (area && event !== undefined && state) return `${area}: ${event ? event + " " : ""}(${monthName} ${day}) · ${state}`;
  }
  return undefined;
}
