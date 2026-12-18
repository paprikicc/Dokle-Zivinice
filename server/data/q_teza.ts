import type { RawQuestion } from '../../shared/types.ts';

const CAT_GEO = 'Teža geografija';
const CAT_HIST = 'Teža historija';
const CAT_SCI = 'Nauka i svemir';
const CAT_SPORT = 'Sportski izazovi';
const CAT_CULT = 'Kultura, film i muzika';
const CAT_BIH = 'BiH duboko znanje';
const CAT_TECH = 'Tehnologija i ekonomija';

export const Q_TEZA: RawQuestion[] = [
  // Teža geografija
  { id: 501, category: CAT_GEO, difficulty: 'hard', prompt: 'Navedi jednu državu bez izlaza na more (landlocked) u Evropi', answers: ['Švicarska', 'Austrija', 'Mađarska', 'Češka', 'Slovačka', 'Srbija', 'Bjelorusija', 'Moldavija'] },
  { id: 502, category: CAT_GEO, difficulty: 'hard', prompt: 'Navedi jednu državu kroz koju prolazi ekvator', answers: ['Brazil', 'Kolumbija', 'Ekvador', 'Kenija', 'Indonezija', 'Uganda', 'DR Kongo', 'Gabon'] },
  { id: 503, category: CAT_GEO, difficulty: 'hard', prompt: 'Navedi jednu državu koja se nalazi na dva kontinenta (transkontinentalna)', answers: ['Turska', 'Rusija', 'Egipat', 'Kazahstan', 'Gruzija', 'Azerbejdžan', 'Indonezija'] },
  { id: 504, category: CAT_GEO, difficulty: 'hard', prompt: 'Navedi jedan glavni grad koji NIJE najveći grad u svojoj državi', answers: ['Canberra', 'Washington', 'Brasilia', 'Ottawa', 'Ankara', 'Bern', 'Pretoria', 'Rabat'] },
  { id: 505, category: CAT_GEO, difficulty: 'hard', prompt: 'Navedi jednu državu čiji glavni grad počinje istim slovom kao i država', answers: ['Luksemburg', 'Monako', 'San Marino', 'Singapur', 'Alžir', 'Tunis', 'Andora', 'Meksiko'] },
  { id: 506, category: CAT_GEO, difficulty: 'hard', prompt: 'Navedi jedno ostrvo u Sredozemnom moru (veće od 100 km²)', answers: ['Sicilija', 'Sardinija', 'Kipar', 'Korzika', 'Kreta', 'Mallorca', 'Rodos', 'Malta'] },
  { id: 507, category: CAT_GEO, difficulty: 'hard', prompt: 'Navedi jednu afričku državu čiji je službeni jezik portugalski', answers: ['Angola', 'Mozambik', 'Gvineja Bisao', 'Zelenortska Ostrva', 'Sveti Toma i Princip'] },
  { id: 508, category: CAT_GEO, difficulty: 'hard', prompt: 'Navedi jednu od bivših sovjetskih republika (osim Rusije i Ukrajine)', answers: ['Kazahstan', 'Gruzija', 'Azerbejdžan', 'Uzbekistan', 'Litvanija', 'Latvija', 'Estonija', 'Armenija'] },
  { id: 509, category: CAT_GEO, difficulty: 'hard', prompt: 'Navedi jednu državu koja ima samo jednu kopnenu granicu (graniči s jednom državom)', answers: ['Portugal', 'Irska', 'Kanada', 'Danska', 'Južna Koreja', 'Katar', 'Monako', 'San Marino'] },
  { id: 510, category: CAT_GEO, difficulty: 'hard', prompt: 'Navedi jedan grad na svijetu koji leži na rijeci Dunav, Rajni ili Temzi', answers: ['Beč', 'Budimpešta', 'Beograd', 'Bratislava', 'London', 'Keljn', 'Bazel', 'Ulm'] },
  { id: 511, category: CAT_GEO, difficulty: 'hard', prompt: 'Navedi jednu državu Južne Amerike koja NE graniči s Brazilom', answers: ['Čile', 'Ekvador'] },
  { id: 512, category: CAT_GEO, difficulty: 'hard', prompt: 'Navedi jedan arhipelag na svijetu', answers: ['Japan', 'Indonezija', 'Filipini', 'Maldivi', 'Havaji', 'Kanarska ostrva', 'Baleari', 'Azori'] },
  { id: 513, category: CAT_GEO, difficulty: 'hard', prompt: 'Navedi jednu rijeku koja se ulijeva u Crno more', answers: ['Dunav', 'Dnjepar', 'Dnjestar', 'Don', 'Kuban', 'Kizilirmak'] },
  { id: 514, category: CAT_GEO, difficulty: 'hard', prompt: 'Navedi jednu saveznu pokrajinu Njemačke (Bundesland)', answers: ['Bavarska', 'Berlin', 'Hamburg', 'Hesen', 'Baden-Württemberg', 'Saksonija', 'Tiringija', 'Brandenburg'] },
  { id: 515, category: CAT_GEO, difficulty: 'hard', prompt: 'Navedi jedan planinski vrh viši od 4.000 metara u Evropi (Alpe ili Kavkaz)', answers: ['Mont Blanc', 'Elbrus', 'Matterhorn', 'Monte Rosa', 'Jungfrau', 'Eiger', 'Kazbek'] },

  // Teža historija
  { id: 516, category: CAT_HIST, difficulty: 'hard', prompt: 'Navedi jednu državu članicu bivše Antante u Prvom svjetskom ratu', answers: ['Francuska', 'Velika Britanija', 'Rusija', 'Italija', 'SAD', 'Srbija', 'Japan', 'Belgija'] },
  { id: 517, category: CAT_HIST, difficulty: 'hard', prompt: 'Navedi jednog američkog predsjednika iz 19. vijeka', answers: ['Abraham Lincoln', 'Andrew Jackson', 'Ulysses Grant', 'Thomas Jefferson', 'James Madison', 'Theodore Roosevelt', 'Andrew Johnson'] },
  { id: 518, category: CAT_HIST, difficulty: 'hard', prompt: 'Navedi jednu državu koja je postojala u srednjem vijeku, a danas više ne postoji', answers: ['Bizantija', 'Osmansko carstvo', 'Dubrovačka republika', 'Mletačka republika', 'Pruska', 'Burgunsko vojvodstvo', 'Kijevska Rusija', 'Habsburška monarhija'] },
  { id: 519, category: CAT_HIST, difficulty: 'hard', prompt: 'Navedi jednog rimskog imperatora iz dinastije Flavijevaca ili Antonina', answers: ['Vespazijan', 'Tit', 'Domicijan', 'Trajan', 'Hadrijan', 'Antonin Pije', 'Marko Aurelije', 'Komod'] },
  { id: 520, category: CAT_HIST, difficulty: 'hard', prompt: 'Navedi jedan historijski mirovni sporazum', answers: ['Dejtonski sporazum', 'Versajski sporazum', 'Vestfalski mir', 'Bečki kongres', 'Pariški mir', 'Brest-Litovski mir', 'Požarevački mir', 'Sremskokarlovački mir'] },
  { id: 521, category: CAT_HIST, difficulty: 'hard', prompt: 'Navedi jednu ženu vladarku ili državnicu iz historije (prije 1990.)', answers: ['Kleopatra', 'Elizabeta I', 'Katarina Velika', 'Marija Terezija', 'Margaret Thatcher', 'Indira Gandhi', 'Golda Meir', 'Hatšepsut'] },
  { id: 522, category: CAT_HIST, difficulty: 'hard', prompt: 'Navedi jedan grad koji je bio sjedište srednjovjekovne Bosne ili kraljeva', answers: ['Bobovac', 'Jajce', 'Kraljeva Sutjeska', 'Visoko', 'Travnik', 'Ključ', 'Milodraž'] },
  { id: 523, category: CAT_HIST, difficulty: 'hard', prompt: 'Navedi jednog nobelovca za mir (osoba ili organizacija)', answers: ['Nelson Mandela', 'Martin Luther King', 'Malala Yousafzai', 'Majka Tereza', 'Barack Obama', 'Mihail Gorbačov', 'Crveni krst', 'UN'] },
  { id: 524, category: CAT_HIST, difficulty: 'hard', prompt: 'Navedi jednu bitku iz Napoleonovih ratova ili Drugog svjetskog rata', answers: ['Waterloo', 'Austerlitz', 'Staljingrad', 'Normandija', 'Kursk', 'El Alamein', 'Midway', 'Ardeni'] },
  { id: 525, category: CAT_HIST, difficulty: 'hard', prompt: 'Navedi jedan starogrčki polis (grad-državu)', answers: ['Atina', 'Sparta', 'Korint', 'Teba', 'Sirakuza', 'Milet', 'Efes', 'Delphi'] },
  { id: 526, category: CAT_HIST, difficulty: 'hard', prompt: 'Navedi jednu evropsku monarhiju koja postoji i danas', answers: ['Velika Britanija', 'Španija', 'Švedska', 'Norveška', 'Danska', 'Holandija', 'Belgija', 'Monako'] },

  // Nauka i svemir
  { id: 527, category: CAT_SCI, difficulty: 'hard', prompt: 'Navedi jedan hemijski element čiji je simbol jedno slovo (npr. O, H, C)', answers: ['Kisik', 'Vodik', 'Ugljik', 'Azot', 'Sumpor', 'Fosfor', 'Jod', 'Kalij'] },
  { id: 528, category: CAT_SCI, difficulty: 'hard', prompt: 'Navedi jedan plemeniti gas iz periodnog sistema', answers: ['Helij', 'Neon', 'Argon', 'Kripton', 'Ksenon', 'Radon'] },
  { id: 529, category: CAT_SCI, difficulty: 'hard', prompt: 'Navedi jedan prirodni satelit (mjesec) Jupitera ili Saturna', answers: ['Evropa', 'Titan', 'Ganimed', 'Io', 'Kalisto', 'Enkelad', 'Rea'] },
  { id: 530, category: CAT_SCI, difficulty: 'hard', prompt: 'Navedi jedno sazviježđe (konstelaciju) na noćnom nebu', answers: ['Orion', 'Veliki medvjed', 'Mali medvjed', 'Kasiopeja', 'Škorpion', 'Lav', 'Andromeda', 'Labud'] },
  { id: 531, category: CAT_SCI, difficulty: 'hard', prompt: 'Navedi jednu vrstu ćelije, proteina ili molekule u biologiji', answers: ['DNK', 'RNK', 'Neuron', 'Eritrocit', 'Leukocit', 'Hemoglobin', 'Inzulin', 'Kolagen'] },
  { id: 532, category: CAT_SCI, difficulty: 'hard', prompt: 'Navedi jedan fizički zakon ili princip po imenu naučnika', answers: ['Arhimedov zakon', 'Omov zakon', 'Njutnov zakon', 'Kulonov zakon', 'Faradejev zakon', 'Boyleov zakon', 'Hubbleov zakon'] },
  { id: 533, category: CAT_SCI, difficulty: 'hard', prompt: 'Navedi jednu subatomsku česticu ili kvantni pojam', answers: ['Proton', 'Neutron', 'Elektron', 'Foton', 'Kvark', 'Gluon', 'Higgsov bozon', 'Neutrino'] },
  { id: 534, category: CAT_SCI, difficulty: 'hard', prompt: 'Navedi jedan hemijski element iz grupe alkalnih metala ili halogena', answers: ['Natrij', 'Kalij', 'Litij', 'Hlor', 'Fluor', 'Brom', 'Jod', 'Cezij'] },
  { id: 535, category: CAT_SCI, difficulty: 'hard', prompt: 'Navedi jednu endokrinu žlijezdu u ljudskom tijelu', answers: ['Štitnjača', 'Hipofiza', 'Gušterača', 'Nadbubrežna žlijezda', 'Timus', 'Epifiza'] },
  { id: 536, category: CAT_SCI, difficulty: 'hard', prompt: 'Navedi jednu patuljastu planetu u Sunčevom sistemu', answers: ['Pluton', 'Cerera', 'Eris', 'Makemake', 'Haumea'] },
  { id: 537, category: CAT_SCI, difficulty: 'hard', prompt: 'Navedi jednu geološku epohu ili period (npr. Jura)', answers: ['Jura', 'Kreda', 'Trijas', 'Kambrij', 'Devon', 'Perm', 'Pleistocen', 'Holocen'] },
  { id: 538, category: CAT_SCI, difficulty: 'hard', prompt: 'Navedi jednog dobitnika Nobelove nagrade za fiziku ili hemiju', answers: ['Albert Einstein', 'Marie Curie', 'Niels Bohr', 'Max Planck', 'Richard Feynman', 'Werner Heisenberg', 'Vladimir Prelog', 'Peter Higgs'] },

  // Sportski izazovi
  { id: 539, category: CAT_SPORT, difficulty: 'hard', prompt: 'Navedi jednog osvajača Lige prvaka koji je iz Portugala, Holandije ili Francuske', answers: ['Porto', 'Benfica', 'Ajax', 'PSV', 'Feyenoord', 'Marseille', 'PSG'] },
  { id: 540, category: CAT_SPORT, difficulty: 'hard', prompt: 'Navedi jednog fudbalera koji je igrao i za Real Madrid i za Barcelonu', answers: ['Luis Figo', 'Ronaldo Nazario', 'Samuel Eto\'o', 'Michael Laudrup', 'Luis Enrique', 'Robert Prosinečki', 'Javier Saviola'] },
  { id: 541, category: CAT_SPORT, difficulty: 'hard', prompt: 'Navedi jednu državu koja je igrala finale Svjetskog prvenstva u fudbalu, a NIKAD nije osvojila', answers: ['Holandija', 'Hrvatska', 'Mađarska', 'Čehoslovačka', 'Švedska'] },
  { id: 542, category: CAT_SPORT, difficulty: 'hard', prompt: 'Navedi jednog vozača Formule 1 sa više od jedne svjetske titule (osim Schumachera i Hamiltona)', answers: ['Juan Manuel Fangio', 'Alain Prost', 'Sebastian Vettel', 'Max Verstappen', 'Ayrton Senna', 'Niki Lauda', 'Fernando Alonso', 'Nelson Piquet'] },
  { id: 543, category: CAT_SPORT, difficulty: 'hard', prompt: 'Navedi jednu NBA franšizu koja NIKAD nije osvojila NBA prsten (titulu)', answers: ['Phoenix Suns', 'Utah Jazz', 'Indiana Pacers', 'Orlando Magic', 'Brooklyn Nets', 'LA Clippers', 'Memphis Grizzlies', 'Minnesota Timberwolves'] },
  { id: 544, category: CAT_SPORT, difficulty: 'hard', prompt: 'Navedi jednog osvajača Grand Slama u muškom tenisu u 21. vijeku (osim Đokovića, Nadala i Federera)', answers: ['Andy Murray', 'Stan Wawrinka', 'Juan Martin del Potro', 'Marin Čilić', 'Dominic Thiem', 'Daniil Medvedev', 'Carlos Alcaraz', 'Jannik Sinner'] },
  { id: 545, category: CAT_SPORT, difficulty: 'hard', prompt: 'Navedi jednog osvajača Zlatne kopačke (najboljeg strijelca SP-a u fudbalu)', answers: ['Kylian Mbappe', 'Harry Kane', 'James Rodriguez', 'Thomas Müller', 'Miroslav Klose', 'Ronaldo Nazario', 'Davor Šuker', 'Gary Lineker'] },
  { id: 546, category: CAT_SPORT, difficulty: 'hard', prompt: 'Navedi jednog bh. sportistu ili klub koji je osvojio evropsku ili svjetsku titulu', answers: ['KK Bosna', 'RK Borac', 'Jedinstvo Aida', 'Lana Pudar', 'Amel Tuka', 'Larisa Cerić', 'SK BiH'] },
  { id: 547, category: CAT_SPORT, difficulty: 'hard', prompt: 'Navedi jednu zemlju koja je bila domaćin Zimskih olimpijskih igara', answers: ['Bosna i Hercegovina', 'Austrija', 'Švicarska', 'Norveška', 'Kanada', 'SAD', 'Italija', 'Japan'] },
  { id: 548, category: CAT_SPORT, difficulty: 'hard', prompt: 'Navedi jednog fudbalskog trenera koji je osvojio Ligu prvaka sa dva različita kluba', answers: ['Carlo Ancelotti', 'Pep Guardiola', 'Jose Mourinho', 'Jupp Heynckes', 'Ottmar Hitzfeld', 'Ernst Happel', 'Luis Enrique'] },

  // Kultura, film i muzika
  { id: 549, category: CAT_CULT, difficulty: 'hard', prompt: 'Navedi jednog dobitnika Nobelove nagrade za književnost', answers: ['Ivo Andrić', 'Ernest Hemingway', 'Gabriel Garcia Marquez', 'Bob Dylan', 'Albert Camus', 'Orhan Pamuk', 'Jean-Paul Sartre', 'Samuel Beckett'] },
  { id: 550, category: CAT_CULT, difficulty: 'hard', prompt: 'Navedi jedan film Stanleya Kubricka, Davida Finchera ili Denisa Villeneuvea', answers: ['Isijavanje', 'Paklena narandža', '2001 Odiseja u svemiru', 'Klub boraca', 'Sedam', 'Dina', 'Blade Runner 2049', 'Arrival'] },
  { id: 551, category: CAT_CULT, difficulty: 'hard', prompt: 'Navedi jedan roman Fjodora Dostojevskog ili Lava Tolstoja', answers: ['Zločin i kazna', 'Braća Karamazovi', 'Idiot', 'Kockar', 'Rat i mir', 'Ana Karenjina', 'Smrt Ivana Iljiča'] },
  { id: 552, category: CAT_CULT, difficulty: 'hard', prompt: 'Navedi jedan film koji je osvojio Zlatnu palmu u Cannesu', answers: ['Parazit', 'Pakleni šund', 'Taksista', 'Pijanist', 'Apokalipsa danas', 'Otac na službenom putu', 'Anatomija pada', 'Anora'] },
  { id: 553, category: CAT_CULT, difficulty: 'hard', prompt: 'Navedi jednog slikara iz perioda renesanse ili impresionizma', answers: ['Leonardo da Vinci', 'Michelangelo', 'Rafael', 'Botticelli', 'Claude Monet', 'Edgar Degas', 'Pierre-Auguste Renoir', 'Paul Cezanne'] },
  { id: 554, category: CAT_CULT, difficulty: 'hard', prompt: 'Navedi jedan muzički album koji spada među najprodavanije u historiji', answers: ['Thriller', 'Back in Black', 'The Dark Side of the Moon', 'Abbey Road', 'Rumours', 'The Bodyguard', 'Nevermind', '21'] },
  { id: 555, category: CAT_CULT, difficulty: 'hard', prompt: 'Navedi jednog filozofa iz 18., 19. ili 20. vijeka', answers: ['Immanuel Kant', 'Friedrich Nietzsche', 'Karl Marx', 'Jean-Paul Sartre', 'Arthur Schopenhauer', 'Soren Kierkegaard', 'Michel Foucault', 'John Locke'] },
  { id: 556, category: CAT_CULT, difficulty: 'hard', prompt: 'Navedi jedan film koji je osvojio Oscara za najbolji film u 21. vijeku', answers: ['Gladiator', 'Oppenheimer', 'Parasite', 'Gospodar prstenova Povratak kralja', 'Departed', 'No Country for Old Men', 'Moonlight', 'Everything Everywhere All at Once'] },
  { id: 557, category: CAT_CULT, difficulty: 'hard', prompt: 'Navedi jednu operu Giuseppea Verdija, Giacoma Puccinija ili Mozarta', answers: ['La Traviata', 'Aida', 'Nabucco', 'Rigoletto', 'La Boheme', 'Tosca', 'Madama Butterfly', 'Čarobna frula'] },
  { id: 558, category: CAT_CULT, difficulty: 'hard', prompt: 'Navedi jednog lika iz antičke grčke tragedije (Sofokle, Euripid, Eshil)', answers: ['Edip', 'Antigona', 'Medeja', 'Elektra', 'Agamemnon', 'Prometej', 'Orest'] },

  // BiH duboko znanje
  { id: 559, category: CAT_BIH, difficulty: 'hard', prompt: 'Navedi jednu planinu u BiH višu od 2.000 metara', answers: ['Maglić', 'Volujak', 'Čvrsnica', 'Prenj', 'Vranica', 'Bjelašnica', 'Treskavica', 'Vran'] },
  { id: 560, category: CAT_BIH, difficulty: 'hard', prompt: 'Navedi jednu pećinu ili kraški fenomen u BiH', answers: ['Vjetrenica', 'Bijambare', 'Orlovača', 'Titova pećina', 'Dabarska pećina', 'Ledenjača', 'Hrustovača', 'Duvanjsko polje'] },
  { id: 561, category: CAT_BIH, difficulty: 'hard', prompt: 'Navedi jedno djelo Meše Selimovića ili Maka Dizdara', answers: ['Derviš i smrt', 'Tvrđava', 'Tišine', 'Ostrvo', 'Kameni spavač', 'Modra rijeka', 'Plivačica'] },
  { id: 562, category: CAT_BIH, difficulty: 'hard', prompt: 'Navedi jednu nekropolu stećaka na UNESCO-voj listi u BiH', answers: ['Radimlja', 'Biskup', 'Kalufi', 'Mramorje', 'Boljuni', 'Gvozno', 'Poljice', 'Ravanjska vrata'] },
  { id: 563, category: CAT_BIH, difficulty: 'hard', prompt: 'Navedi jednu općinu u BiH koja graniči sa Tuzlanskim kantonom', answers: ['Zavidovići', 'Olovo', 'Maglaj', 'Doboj', 'Šekovići', 'Zvornik', 'Ugljevik', 'Brčko'] },
  { id: 564, category: CAT_BIH, difficulty: 'hard', prompt: 'Navedi jednog reditelja filma iz BiH (osim Danisa Tanovića)', answers: ['Jasmila Žbanić', 'Emir Kusturica', 'Pjer Žalica', 'Ademir Kenović', 'Ahmed Imamović', 'Aida Begić', 'Dino Mustafić'] },
  { id: 565, category: CAT_BIH, difficulty: 'hard', prompt: 'Navedi jednu endemsku biljku, životinju ili pasminu iz BiH', answers: ['Čovječija ribica', 'Bosanski ljiljan', 'Pančićeva omorika', 'Tornjak', 'Bosanski brdski konj', 'Neretvanska glavatica', 'Bosanski barak'] },
  { id: 566, category: CAT_BIH, difficulty: 'hard', prompt: 'Navedi jednu rijeku koja je pritoka Save ili Neretve u BiH', answers: ['Una', 'Vrbas', 'Bosna', 'Drina', 'Buna', 'Trebižat', 'Rama', 'Spreča'] },

  // Tehnologija i ekonomija
  { id: 567, category: CAT_TECH, difficulty: 'hard', prompt: 'Navedi jedan HTTP statusni kod (npr. 404)', answers: ['200', '404', '500', '403', '401', '301', '502', '429'] },
  { id: 568, category: CAT_TECH, difficulty: 'hard', prompt: 'Navedi jednu kriptovalutu ili blockchain mrežu (osim Bitcoina)', answers: ['Ethereum', 'Solana', 'Cardano', 'Ripple', 'Dogecoin', 'Polkadot', 'Litecoin', 'BNB'] },
  { id: 569, category: CAT_TECH, difficulty: 'hard', prompt: 'Navedi jednu bazu podataka (SQL ili NoSQL)', answers: ['PostgreSQL', 'MySQL', 'MongoDB', 'Redis', 'SQLite', 'Oracle', 'Cassandra', 'Firebase'] },
  { id: 570, category: CAT_TECH, difficulty: 'hard', prompt: 'Navedi jedan algoritam sortiranja ili strukturu podataka u računarstvu', answers: ['QuickSort', 'MergeSort', 'BubbleSort', 'Binarno stablo', 'Hash mapa', 'Stog', 'Red', 'Graf'] },
  { id: 571, category: CAT_TECH, difficulty: 'hard', prompt: 'Navedi jednu poznatu berzu ili berzanski indeks na svijetu', answers: ['NYSE', 'NASDAQ', 'S&P 500', 'Dow Jones', 'DAX', 'FTSE 100', 'Nikkei', 'Sarajevska berza'] },
  { id: 572, category: CAT_TECH, difficulty: 'hard', prompt: 'Navedi jedan otvoreni Linux sistem (distribuciju)', answers: ['Ubuntu', 'Debian', 'Fedora', 'Arch Linux', 'Kali Linux', 'Mint', 'Manjaro', 'CentOS'] },
  { id: 573, category: CAT_TECH, difficulty: 'hard', prompt: 'Navedi jednu zemlju članicu G7 (najrazvijenije ekonomije)', answers: ['SAD', 'Njemačka', 'Japan', 'Velika Britanija', 'Francuska', 'Italija', 'Kanada'] },
  { id: 574, category: CAT_TECH, difficulty: 'hard', prompt: 'Navedi jednu valutu koja nije euro, dolar ili funta, a pripada evropskoj državi', answers: ['Švicarski franak', 'Konvertibilna marka', 'Srpski dinar', 'Poljski zlot', 'Češka kruna', 'Mađarska forinta', 'Švedska kruna', 'Norveška kruna'] },
  { id: 575, category: CAT_TECH, difficulty: 'hard', prompt: 'Navedi jednu kompaniju koja proizvodi čipove (poluprovodnike)', answers: ['Nvidia', 'Intel', 'AMD', 'TSMC', 'Qualcomm', 'ASML', 'Broadcom', 'Samsung'] },
];
