'use strict';
const RAW_DEX = [
  [1, "Bulbasaur", ["grass", "poison"], [45, 49, 49, 65, 65, 45]],
  [2, "Ivysaur", ["grass", "poison"], [60, 62, 63, 80, 80, 60]],
  [3, "Venusaur", ["grass", "poison"], [80, 82, 83, 100, 100, 80]],
  [4, "Charmander", ["fire"], [39, 52, 43, 60, 50, 65]],
  [5, "Charmeleon", ["fire"], [58, 64, 58, 80, 65, 80]],
  [6, "Charizard", ["fire", "flying"], [78, 84, 78, 109, 85, 100]],
  [7, "Squirtle", ["water"], [44, 48, 65, 50, 64, 43]],
  [8, "Wartortle", ["water"], [59, 63, 80, 65, 80, 58]],
  [9, "Blastoise", ["water"], [79, 83, 100, 85, 105, 78]],
  [10, "Caterpie", ["bug"], [45, 30, 35, 20, 20, 45]],
  [11, "Metapod", ["bug"], [50, 20, 55, 25, 25, 30]],
  [12, "Butterfree", ["bug", "flying"], [60, 45, 50, 90, 80, 70]],
  [13, "Weedle", ["bug", "poison"], [40, 35, 30, 20, 20, 50]],
  [14, "Kakuna", ["bug", "poison"], [45, 25, 50, 25, 25, 35]],
  [15, "Beedrill", ["bug", "poison"], [65, 90, 40, 45, 80, 75]],
  [16, "Pidgey", ["normal", "flying"], [40, 45, 40, 35, 35, 56]],
  [17, "Pidgeotto", ["normal", "flying"], [63, 60, 55, 50, 50, 71]],
  [18, "Pidgeot", ["normal", "flying"], [83, 80, 75, 70, 70, 101]],
  [19, "Rattata", ["normal"], [30, 56, 35, 25, 35, 72]],
  [20, "Raticate", ["normal"], [55, 81, 60, 50, 70, 97]],
  [21, "Spearow", ["normal", "flying"], [40, 60, 30, 31, 31, 70]],
  [22, "Fearow", ["normal", "flying"], [65, 90, 65, 61, 61, 100]],
  [23, "Ekans", ["poison"], [35, 60, 44, 40, 54, 55]],
  [24, "Arbok", ["poison"], [60, 95, 69, 65, 79, 80]],
  [25, "Pikachu", ["electric"], [35, 55, 40, 50, 50, 90]],
  [26, "Raichu", ["electric"], [60, 90, 55, 90, 80, 110]],
  [27, "Sandshrew", ["ground"], [50, 75, 85, 20, 30, 40]],
  [28, "Sandslash", ["ground"], [75, 100, 110, 45, 55, 65]],
  [29, "Nidoran♀", ["poison"], [55, 47, 52, 40, 40, 41]],
  [30, "Nidorina", ["poison"], [70, 62, 67, 55, 55, 56]],
  [31, "Nidoqueen", ["poison", "ground"], [90, 92, 87, 75, 85, 76]],
  [32, "Nidoran♂", ["poison"], [46, 57, 40, 40, 40, 50]],
  [33, "Nidorino", ["poison"], [61, 72, 57, 55, 55, 65]],
  [34, "Nidoking", ["poison", "ground"], [81, 102, 77, 85, 75, 85]],
  [35, "Clefairy", ["fairy"], [70, 45, 48, 60, 65, 35]],
  [36, "Clefable", ["fairy"], [95, 70, 73, 95, 90, 60]],
  [37, "Vulpix", ["fire"], [38, 41, 40, 50, 65, 65]],
  [38, "Ninetales", ["fire"], [73, 76, 75, 81, 100, 100]],
  [39, "Jigglypuff", ["normal", "fairy"], [115, 45, 20, 45, 25, 20]],
  [40, "Wigglytuff", ["normal", "fairy"], [140, 70, 45, 85, 50, 45]],
  [41, "Zubat", ["poison", "flying"], [40, 45, 35, 30, 40, 55]],
  [42, "Golbat", ["poison", "flying"], [75, 80, 70, 65, 75, 90]],
  [43, "Oddish", ["grass", "poison"], [45, 50, 55, 75, 65, 30]],
  [44, "Gloom", ["grass", "poison"], [60, 65, 70, 85, 75, 40]],
  [45, "Vileplume", ["grass", "poison"], [75, 80, 85, 110, 90, 50]],
  [46, "Paras", ["bug", "grass"], [35, 70, 55, 45, 55, 25]],
  [47, "Parasect", ["bug", "grass"], [60, 95, 80, 60, 80, 30]],
  [48, "Venonat", ["bug", "poison"], [60, 55, 50, 40, 55, 45]],
  [49, "Venomoth", ["bug", "poison"], [70, 65, 60, 90, 75, 90]],
  [50, "Diglett", ["ground"], [10, 55, 25, 35, 45, 95]],
  [51, "Dugtrio", ["ground"], [35, 100, 50, 50, 70, 120]],
  [52, "Meowth", ["normal"], [40, 45, 35, 40, 40, 90]],
  [53, "Persian", ["normal"], [65, 70, 60, 65, 65, 115]],
  [54, "Psyduck", ["water"], [50, 52, 48, 65, 50, 55]],
  [55, "Golduck", ["water"], [80, 82, 78, 95, 80, 85]],
  [56, "Mankey", ["fighting"], [40, 80, 35, 35, 45, 70]],
  [57, "Primeape", ["fighting"], [65, 105, 60, 60, 70, 95]],
  [58, "Growlithe", ["fire"], [55, 70, 45, 70, 50, 60]],
  [59, "Arcanine", ["fire"], [90, 110, 80, 100, 80, 95]],
  [60, "Poliwag", ["water"], [40, 50, 40, 40, 40, 90]],
  [61, "Poliwhirl", ["water"], [65, 65, 65, 50, 50, 90]],
  [62, "Poliwrath", ["water", "fighting"], [90, 95, 95, 70, 90, 70]],
  [63, "Abra", ["psychic"], [25, 20, 15, 105, 55, 90]],
  [64, "Kadabra", ["psychic"], [40, 35, 30, 120, 70, 105]],
  [65, "Alakazam", ["psychic"], [55, 50, 45, 135, 95, 120]],
  [66, "Machop", ["fighting"], [70, 80, 50, 35, 35, 35]],
  [67, "Machoke", ["fighting"], [80, 100, 70, 50, 60, 45]],
  [68, "Machamp", ["fighting"], [90, 130, 80, 65, 85, 55]],
  [69, "Bellsprout", ["grass", "poison"], [50, 75, 35, 70, 30, 40]],
  [70, "Weepinbell", ["grass", "poison"], [65, 90, 50, 85, 45, 55]],
  [71, "Victreebel", ["grass", "poison"], [80, 105, 65, 100, 70, 70]],
  [72, "Tentacool", ["water", "poison"], [40, 40, 35, 50, 100, 70]],
  [73, "Tentacruel", ["water", "poison"], [80, 70, 65, 80, 120, 100]],
  [74, "Geodude", ["rock", "ground"], [40, 80, 100, 30, 30, 20]],
  [75, "Graveler", ["rock", "ground"], [55, 95, 115, 45, 45, 35]],
  [76, "Golem", ["rock", "ground"], [80, 120, 130, 55, 65, 45]],
  [77, "Ponyta", ["fire"], [50, 85, 55, 65, 65, 90]],
  [78, "Rapidash", ["fire"], [65, 100, 70, 80, 80, 105]],
  [79, "Slowpoke", ["water", "psychic"], [90, 65, 65, 40, 40, 15]],
  [80, "Slowbro", ["water", "psychic"], [95, 75, 110, 100, 80, 30]],
  [81, "Magnemite", ["electric", "steel"], [25, 35, 70, 95, 55, 45]],
  [82, "Magneton", ["electric", "steel"], [50, 60, 95, 120, 70, 70]],
  [83, "Farfetch'd", ["normal", "flying"], [52, 90, 55, 58, 62, 60]],
  [84, "Doduo", ["normal", "flying"], [35, 85, 45, 35, 35, 75]],
  [85, "Dodrio", ["normal", "flying"], [60, 110, 70, 60, 60, 110]],
  [86, "Seel", ["water"], [65, 45, 55, 45, 70, 45]],
  [87, "Dewgong", ["water", "ice"], [90, 70, 80, 70, 95, 70]],
  [88, "Grimer", ["poison"], [80, 80, 50, 40, 50, 25]],
  [89, "Muk", ["poison"], [105, 105, 75, 65, 100, 50]],
  [90, "Shellder", ["water"], [30, 65, 100, 45, 25, 40]],
  [91, "Cloyster", ["water", "ice"], [50, 95, 180, 85, 45, 70]],
  [92, "Gastly", ["ghost", "poison"], [30, 35, 30, 100, 35, 80]],
  [93, "Haunter", ["ghost", "poison"], [45, 50, 45, 115, 55, 95]],
  [94, "Gengar", ["ghost", "poison"], [60, 65, 60, 130, 75, 110]],
  [95, "Onix", ["rock", "ground"], [35, 45, 160, 30, 45, 70]],
  [96, "Drowzee", ["psychic"], [60, 48, 45, 43, 90, 42]],
  [97, "Hypno", ["psychic"], [85, 73, 70, 73, 115, 67]],
  [98, "Krabby", ["water"], [30, 105, 90, 25, 25, 50]],
  [99, "Kingler", ["water"], [55, 130, 115, 50, 50, 75]],
  [100, "Voltorb", ["electric"], [40, 30, 50, 55, 55, 100]],
  [101, "Electrode", ["electric"], [60, 50, 70, 80, 80, 150]],
  [102, "Exeggcute", ["grass", "psychic"], [60, 40, 80, 60, 45, 40]],
  [103, "Exeggutor", ["grass", "psychic"], [95, 95, 85, 125, 75, 55]],
  [104, "Cubone", ["ground"], [50, 50, 95, 40, 50, 35]],
  [105, "Marowak", ["ground"], [60, 80, 110, 50, 80, 45]],
  [106, "Hitmonlee", ["fighting"], [50, 120, 53, 35, 110, 87]],
  [107, "Hitmonchan", ["fighting"], [50, 105, 79, 35, 110, 76]],
  [108, "Lickitung", ["normal"], [90, 55, 75, 60, 75, 30]],
  [109, "Koffing", ["poison"], [40, 65, 95, 60, 45, 35]],
  [110, "Weezing", ["poison"], [65, 90, 120, 85, 70, 60]],
  [111, "Rhyhorn", ["ground", "rock"], [80, 85, 95, 30, 30, 25]],
  [112, "Rhydon", ["ground", "rock"], [105, 130, 120, 45, 45, 40]],
  [113, "Chansey", ["normal"], [250, 5, 5, 35, 105, 50]],
  [114, "Tangela", ["grass"], [65, 55, 115, 100, 40, 60]],
  [115, "Kangaskhan", ["normal"], [105, 95, 80, 40, 80, 90]],
  [116, "Horsea", ["water"], [30, 40, 70, 70, 25, 60]],
  [117, "Seadra", ["water"], [55, 65, 95, 95, 45, 85]],
  [118, "Goldeen", ["water"], [45, 67, 60, 35, 50, 63]],
  [119, "Seaking", ["water"], [80, 92, 65, 65, 80, 68]],
  [120, "Staryu", ["water"], [30, 45, 55, 70, 55, 85]],
  [121, "Starmie", ["water", "psychic"], [60, 75, 85, 100, 85, 115]],
  [122, "Mr. Mime", ["psychic", "fairy"], [40, 45, 65, 100, 120, 90]],
  [123, "Scyther", ["bug", "flying"], [70, 110, 80, 55, 80, 105]],
  [124, "Jynx", ["ice", "psychic"], [65, 50, 35, 115, 95, 95]],
  [125, "Electabuzz", ["electric"], [65, 83, 57, 95, 85, 105]],
  [126, "Magmar", ["fire"], [65, 95, 57, 100, 85, 93]],
  [127, "Pinsir", ["bug"], [65, 125, 100, 55, 70, 85]],
  [128, "Tauros", ["normal"], [75, 100, 95, 40, 70, 110]],
  [129, "Magikarp", ["water"], [20, 10, 55, 15, 20, 80]],
  [130, "Gyarados", ["water", "flying"], [95, 125, 79, 60, 100, 81]],
  [131, "Lapras", ["water", "ice"], [130, 85, 80, 85, 95, 60]],
  [132, "Ditto", ["normal"], [48, 48, 48, 48, 48, 48]],
  [133, "Eevee", ["normal"], [55, 55, 50, 45, 65, 55]],
  [134, "Vaporeon", ["water"], [130, 65, 60, 110, 95, 65]],
  [135, "Jolteon", ["electric"], [65, 65, 60, 110, 95, 130]],
  [136, "Flareon", ["fire"], [65, 130, 60, 95, 110, 65]],
  [137, "Porygon", ["normal"], [65, 60, 70, 85, 75, 40]],
  [138, "Omanyte", ["rock", "water"], [35, 40, 100, 90, 55, 35]],
  [139, "Omastar", ["rock", "water"], [70, 60, 125, 115, 70, 55]],
  [140, "Kabuto", ["rock", "water"], [30, 80, 90, 55, 45, 55]],
  [141, "Kabutops", ["rock", "water"], [60, 115, 105, 65, 70, 80]],
  [142, "Aerodactyl", ["rock", "flying"], [80, 105, 65, 60, 75, 130]],
  [143, "Snorlax", ["normal"], [160, 110, 65, 65, 110, 30]],
  [144, "Articuno", ["ice", "flying"], [90, 85, 100, 95, 125, 85]],
  [145, "Zapdos", ["electric", "flying"], [90, 90, 85, 125, 90, 100]],
  [146, "Moltres", ["fire", "flying"], [90, 100, 90, 125, 85, 90]],
  [147, "Dratini", ["dragon"], [41, 64, 45, 50, 50, 50]],
  [148, "Dragonair", ["dragon"], [61, 84, 65, 70, 70, 70]],
  [149, "Dragonite", ["dragon", "flying"], [91, 134, 95, 100, 100, 80]],
  [150, "Mewtwo", ["psychic"], [106, 110, 90, 154, 90, 130]],
  [151, "Mew", ["psychic"], [100, 100, 100, 100, 100, 100]],
  [152, "Chikorita", ["grass"], [45, 49, 65, 49, 65, 45]],
  [153, "Bayleef", ["grass"], [60, 62, 80, 63, 80, 60]],
  [154, "Meganium", ["grass"], [80, 82, 100, 83, 100, 80]],
  [155, "Cyndaquil", ["fire"], [39, 52, 43, 60, 50, 65]],
  [156, "Quilava", ["fire"], [58, 64, 58, 80, 65, 80]],
  [157, "Typhlosion", ["fire"], [78, 84, 78, 109, 85, 100]],
  [158, "Totodile", ["water"], [50, 65, 64, 44, 48, 43]],
  [159, "Croconaw", ["water"], [65, 80, 80, 59, 63, 58]],
  [160, "Feraligatr", ["water"], [85, 105, 100, 79, 83, 78]],
  [161, "Sentret", ["normal"], [35, 46, 34, 35, 45, 20]],
  [162, "Furret", ["normal"], [85, 76, 64, 45, 55, 90]],
  [163, "Hoothoot", ["normal", "flying"], [60, 30, 30, 36, 56, 50]],
  [164, "Noctowl", ["normal", "flying"], [100, 50, 50, 86, 96, 70]],
  [165, "Ledyba", ["bug", "flying"], [40, 20, 30, 40, 80, 55]],
  [166, "Ledian", ["bug", "flying"], [55, 35, 50, 55, 110, 85]],
  [167, "Spinarak", ["bug", "poison"], [40, 60, 40, 40, 40, 30]],
  [168, "Ariados", ["bug", "poison"], [70, 90, 70, 60, 70, 40]],
  [169, "Crobat", ["poison", "flying"], [85, 90, 80, 70, 80, 130]],
  [170, "Chinchou", ["water", "electric"], [75, 38, 38, 56, 56, 67]],
  [171, "Lanturn", ["water", "electric"], [125, 58, 58, 76, 76, 67]],
  [172, "Pichu", ["electric"], [20, 40, 15, 35, 35, 60]],
  [173, "Cleffa", ["fairy"], [50, 25, 28, 45, 55, 15]],
  [174, "Igglybuff", ["normal", "fairy"], [90, 30, 15, 40, 20, 15]],
  [175, "Togepi", ["fairy"], [35, 20, 65, 40, 65, 20]],
  [176, "Togetic", ["fairy", "flying"], [55, 40, 85, 80, 105, 40]],
  [177, "Natu", ["psychic", "flying"], [40, 50, 45, 70, 45, 70]],
  [178, "Xatu", ["psychic", "flying"], [65, 75, 70, 95, 70, 95]],
  [179, "Mareep", ["electric"], [55, 40, 40, 65, 45, 35]],
  [180, "Flaaffy", ["electric"], [70, 55, 55, 80, 60, 45]],
  [181, "Ampharos", ["electric"], [90, 75, 85, 115, 90, 55]],
  [182, "Bellossom", ["grass"], [75, 80, 95, 90, 100, 50]],
  [183, "Marill", ["water", "fairy"], [70, 20, 50, 20, 50, 40]],
  [184, "Azumarill", ["water", "fairy"], [100, 50, 80, 60, 80, 50]],
  [185, "Sudowoodo", ["rock"], [70, 100, 115, 30, 65, 30]],
  [186, "Politoed", ["water"], [90, 75, 75, 90, 100, 70]],
  [187, "Hoppip", ["grass", "flying"], [35, 35, 40, 35, 55, 50]],
  [188, "Skiploom", ["grass", "flying"], [55, 45, 50, 45, 65, 80]],
  [189, "Jumpluff", ["grass", "flying"], [75, 55, 70, 55, 95, 110]],
  [190, "Aipom", ["normal"], [55, 70, 55, 40, 55, 85]],
  [191, "Sunkern", ["grass"], [30, 30, 30, 30, 30, 30]],
  [192, "Sunflora", ["grass"], [75, 75, 55, 105, 85, 30]],
  [193, "Yanma", ["bug", "flying"], [65, 65, 45, 75, 45, 95]],
  [194, "Wooper", ["water", "ground"], [55, 45, 45, 25, 25, 15]],
  [195, "Quagsire", ["water", "ground"], [95, 85, 85, 65, 65, 35]],
  [196, "Espeon", ["psychic"], [65, 65, 60, 130, 95, 110]],
  [197, "Umbreon", ["dark"], [95, 65, 110, 60, 130, 65]],
  [198, "Murkrow", ["dark", "flying"], [60, 85, 42, 85, 42, 91]],
  [199, "Slowking", ["water", "psychic"], [95, 75, 80, 100, 110, 30]],
  [200, "Misdreavus", ["ghost"], [60, 60, 60, 85, 85, 85]],
  [201, "Unown", ["psychic"], [48, 72, 48, 72, 48, 48]],
  [202, "Wobbuffet", ["psychic"], [190, 33, 58, 33, 58, 33]],
  [203, "Girafarig", ["normal", "psychic"], [70, 80, 65, 90, 65, 85]],
  [204, "Pineco", ["bug"], [50, 65, 90, 35, 35, 15]],
  [205, "Forretress", ["bug", "steel"], [75, 90, 140, 60, 60, 40]],
  [206, "Dunsparce", ["normal"], [100, 70, 70, 65, 65, 45]],
  [207, "Gligar", ["ground", "flying"], [65, 75, 105, 35, 65, 85]],
  [208, "Steelix", ["steel", "ground"], [75, 85, 200, 55, 65, 30]],
  [209, "Snubbull", ["fairy"], [60, 80, 50, 40, 40, 30]],
  [210, "Granbull", ["fairy"], [90, 120, 75, 60, 60, 45]],
  [211, "Qwilfish", ["water", "poison"], [65, 95, 85, 55, 55, 85]],
  [212, "Scizor", ["bug", "steel"], [70, 130, 100, 55, 80, 65]],
  [213, "Shuckle", ["bug", "rock"], [20, 10, 230, 10, 230, 5]],
  [214, "Heracross", ["bug", "fighting"], [80, 125, 75, 40, 95, 85]],
  [215, "Sneasel", ["dark", "ice"], [55, 95, 55, 35, 75, 115]],
  [216, "Teddiursa", ["normal"], [60, 80, 50, 50, 50, 40]],
  [217, "Ursaring", ["normal"], [90, 130, 75, 75, 75, 55]],
  [218, "Slugma", ["fire"], [40, 40, 40, 70, 40, 20]],
  [219, "Magcargo", ["fire", "rock"], [60, 50, 120, 90, 80, 30]],
  [220, "Swinub", ["ice", "ground"], [50, 50, 40, 30, 30, 50]],
  [221, "Piloswine", ["ice", "ground"], [100, 100, 80, 60, 60, 50]],
  [222, "Corsola", ["water", "rock"], [65, 55, 95, 65, 95, 35]],
  [223, "Remoraid", ["water"], [35, 65, 35, 65, 35, 65]],
  [224, "Octillery", ["water"], [75, 105, 75, 105, 75, 45]],
  [225, "Delibird", ["ice", "flying"], [45, 55, 45, 65, 45, 75]],
  [226, "Mantine", ["water", "flying"], [85, 40, 70, 80, 140, 70]],
  [227, "Skarmory", ["steel", "flying"], [65, 80, 140, 40, 70, 70]],
  [228, "Houndour", ["dark", "fire"], [45, 60, 30, 80, 50, 65]],
  [229, "Houndoom", ["dark", "fire"], [75, 90, 50, 110, 80, 95]],
  [230, "Kingdra", ["water", "dragon"], [75, 95, 95, 95, 95, 85]],
  [231, "Phanpy", ["ground"], [90, 60, 60, 40, 40, 40]],
  [232, "Donphan", ["ground"], [90, 120, 120, 60, 60, 50]],
  [233, "Porygon2", ["normal"], [85, 80, 90, 105, 95, 60]],
  [234, "Stantler", ["normal"], [73, 95, 62, 85, 65, 85]],
  [235, "Smeargle", ["normal"], [55, 20, 35, 20, 45, 75]],
  [236, "Tyrogue", ["fighting"], [35, 35, 35, 35, 35, 35]],
  [237, "Hitmontop", ["fighting"], [50, 95, 95, 35, 110, 70]],
  [238, "Smoochum", ["ice", "psychic"], [45, 30, 15, 85, 65, 65]],
  [239, "Elekid", ["electric"], [45, 63, 37, 65, 55, 95]],
  [240, "Magby", ["fire"], [45, 75, 37, 70, 55, 83]],
  [241, "Miltank", ["normal"], [95, 80, 105, 40, 70, 100]],
  [242, "Blissey", ["normal"], [255, 10, 10, 75, 135, 55]],
  [243, "Raikou", ["electric"], [90, 85, 75, 115, 100, 115]],
  [244, "Entei", ["fire"], [115, 115, 85, 90, 75, 100]],
  [245, "Suicune", ["water"], [100, 75, 115, 90, 115, 85]],
  [246, "Larvitar", ["rock", "ground"], [50, 64, 50, 45, 50, 41]],
  [247, "Pupitar", ["rock", "ground"], [70, 84, 70, 65, 70, 51]],
  [248, "Tyranitar", ["rock", "dark"], [100, 134, 110, 95, 100, 61]],
  [249, "Lugia", ["psychic", "flying"], [106, 90, 130, 90, 154, 110]],
  [250, "Ho-Oh", ["fire", "flying"], [106, 130, 90, 110, 154, 90]],
  [251, "Celebi", ["psychic", "grass"], [100, 100, 100, 100, 100, 100]],
  [252, "Treecko", ["grass"], [40, 45, 35, 65, 55, 70]],
  [253, "Grovyle", ["grass"], [50, 65, 45, 85, 65, 95]],
  [254, "Sceptile", ["grass"], [70, 85, 65, 105, 85, 120]],
  [255, "Torchic", ["fire"], [45, 60, 40, 70, 50, 45]],
  [256, "Combusken", ["fire", "fighting"], [60, 85, 60, 85, 60, 55]],
  [257, "Blaziken", ["fire", "fighting"], [80, 120, 70, 110, 70, 80]],
  [258, "Mudkip", ["water"], [50, 70, 50, 50, 50, 40]],
  [259, "Marshtomp", ["water", "ground"], [70, 85, 70, 60, 70, 50]],
  [260, "Swampert", ["water", "ground"], [100, 110, 90, 85, 90, 60]],
  [261, "Poochyena", ["dark"], [35, 55, 35, 30, 30, 35]],
  [262, "Mightyena", ["dark"], [70, 90, 70, 60, 60, 70]],
  [263, "Zigzagoon", ["normal"], [38, 30, 41, 30, 41, 60]],
  [264, "Linoone", ["normal"], [78, 70, 61, 50, 61, 100]],
  [265, "Wurmple", ["bug"], [45, 45, 35, 20, 30, 20]],
  [266, "Silcoon", ["bug"], [50, 35, 55, 25, 25, 15]],
  [267, "Beautifly", ["bug", "flying"], [60, 70, 50, 100, 50, 65]],
  [268, "Cascoon", ["bug"], [50, 35, 55, 25, 25, 15]],
  [269, "Dustox", ["bug", "poison"], [60, 50, 70, 50, 90, 65]],
  [270, "Lotad", ["water", "grass"], [40, 30, 30, 40, 50, 30]],
  [271, "Lombre", ["water", "grass"], [60, 50, 50, 60, 70, 50]],
  [272, "Ludicolo", ["water", "grass"], [80, 70, 70, 90, 100, 70]],
  [273, "Seedot", ["grass"], [40, 40, 50, 30, 30, 30]],
  [274, "Nuzleaf", ["grass", "dark"], [70, 70, 40, 60, 40, 60]],
  [275, "Shiftry", ["grass", "dark"], [90, 100, 60, 90, 60, 80]],
  [276, "Taillow", ["normal", "flying"], [40, 55, 30, 30, 30, 85]],
  [277, "Swellow", ["normal", "flying"], [60, 85, 60, 75, 50, 125]],
  [278, "Wingull", ["water", "flying"], [40, 30, 30, 55, 30, 85]],
  [279, "Pelipper", ["water", "flying"], [60, 50, 100, 95, 70, 65]],
  [280, "Ralts", ["psychic", "fairy"], [28, 25, 25, 45, 35, 40]],
  [281, "Kirlia", ["psychic", "fairy"], [38, 35, 35, 65, 55, 50]],
  [282, "Gardevoir", ["psychic", "fairy"], [68, 65, 65, 125, 115, 80]],
  [283, "Surskit", ["bug", "water"], [40, 30, 32, 50, 52, 65]],
  [284, "Masquerain", ["bug", "flying"], [70, 60, 62, 100, 82, 80]],
  [285, "Shroomish", ["grass"], [60, 40, 60, 40, 60, 35]],
  [286, "Breloom", ["grass", "fighting"], [60, 130, 80, 60, 60, 70]],
  [287, "Slakoth", ["normal"], [60, 60, 60, 35, 35, 30]],
  [288, "Vigoroth", ["normal"], [80, 80, 80, 55, 55, 90]],
  [289, "Slaking", ["normal"], [150, 160, 100, 95, 65, 100]],
  [290, "Nincada", ["bug", "ground"], [31, 45, 90, 30, 30, 40]],
  [291, "Ninjask", ["bug", "flying"], [61, 90, 45, 50, 50, 160]],
  [292, "Shedinja", ["bug", "ghost"], [1, 90, 45, 30, 30, 40]],
  [293, "Whismur", ["normal"], [64, 51, 23, 51, 23, 28]],
  [294, "Loudred", ["normal"], [84, 71, 43, 71, 43, 48]],
  [295, "Exploud", ["normal"], [104, 91, 63, 91, 73, 68]],
  [296, "Makuhita", ["fighting"], [72, 60, 30, 20, 30, 25]],
  [297, "Hariyama", ["fighting"], [144, 120, 60, 40, 60, 50]],
  [298, "Azurill", ["normal", "fairy"], [50, 20, 40, 20, 40, 20]],
  [299, "Nosepass", ["rock"], [30, 45, 135, 45, 90, 30]],
  [300, "Skitty", ["normal"], [50, 45, 45, 35, 35, 50]],
  [301, "Delcatty", ["normal"], [70, 65, 65, 55, 55, 90]],
  [302, "Sableye", ["dark", "ghost"], [50, 75, 75, 65, 65, 50]],
  [303, "Mawile", ["steel", "fairy"], [50, 85, 85, 55, 55, 50]],
  [304, "Aron", ["steel", "rock"], [50, 70, 100, 40, 40, 30]],
  [305, "Lairon", ["steel", "rock"], [60, 90, 140, 50, 50, 40]],
  [306, "Aggron", ["steel", "rock"], [70, 110, 180, 60, 60, 50]],
  [307, "Meditite", ["fighting", "psychic"], [30, 40, 55, 40, 55, 60]],
  [308, "Medicham", ["fighting", "psychic"], [60, 60, 75, 60, 75, 80]],
  [309, "Electrike", ["electric"], [40, 45, 40, 65, 40, 65]],
  [310, "Manectric", ["electric"], [70, 75, 60, 105, 60, 105]],
  [311, "Plusle", ["electric"], [60, 50, 40, 85, 75, 95]],
  [312, "Minun", ["electric"], [60, 40, 50, 75, 85, 95]],
  [313, "Volbeat", ["bug"], [65, 73, 75, 47, 85, 85]],
  [314, "Illumise", ["bug"], [65, 47, 75, 73, 85, 85]],
  [315, "Roselia", ["grass", "poison"], [50, 60, 45, 100, 80, 65]],
  [316, "Gulpin", ["poison"], [70, 43, 53, 43, 53, 40]],
  [317, "Swalot", ["poison"], [100, 73, 83, 73, 83, 55]],
  [318, "Carvanha", ["water", "dark"], [45, 90, 20, 65, 20, 65]],
  [319, "Sharpedo", ["water", "dark"], [70, 120, 40, 95, 40, 95]],
  [320, "Wailmer", ["water"], [130, 70, 35, 70, 35, 60]],
  [321, "Wailord", ["water"], [170, 90, 45, 90, 45, 60]],
  [322, "Numel", ["fire", "ground"], [60, 60, 40, 65, 45, 35]],
  [323, "Camerupt", ["fire", "ground"], [70, 100, 70, 105, 75, 40]],
  [324, "Torkoal", ["fire"], [70, 85, 140, 85, 70, 20]],
  [325, "Spoink", ["psychic"], [60, 25, 35, 70, 80, 60]],
  [326, "Grumpig", ["psychic"], [80, 45, 65, 90, 110, 80]],
  [327, "Spinda", ["normal"], [60, 60, 60, 60, 60, 60]],
  [328, "Trapinch", ["ground"], [45, 100, 45, 45, 45, 10]],
  [329, "Vibrava", ["ground", "dragon"], [50, 70, 50, 50, 50, 70]],
  [330, "Flygon", ["ground", "dragon"], [80, 100, 80, 80, 80, 100]],
  [331, "Cacnea", ["grass"], [50, 85, 40, 85, 40, 35]],
  [332, "Cacturne", ["grass", "dark"], [70, 115, 60, 115, 60, 55]],
  [333, "Swablu", ["normal", "flying"], [45, 40, 60, 40, 75, 50]],
  [334, "Altaria", ["dragon", "flying"], [75, 70, 90, 70, 105, 80]],
  [335, "Zangoose", ["normal"], [73, 115, 60, 60, 60, 90]],
  [336, "Seviper", ["poison"], [73, 100, 60, 100, 60, 65]],
  [337, "Lunatone", ["rock", "psychic"], [90, 55, 65, 95, 85, 70]],
  [338, "Solrock", ["rock", "psychic"], [90, 95, 85, 55, 65, 70]],
  [339, "Barboach", ["water", "ground"], [50, 48, 43, 46, 41, 60]],
  [340, "Whiscash", ["water", "ground"], [110, 78, 73, 76, 71, 60]],
  [341, "Corphish", ["water"], [43, 80, 65, 50, 35, 35]],
  [342, "Crawdaunt", ["water", "dark"], [63, 120, 85, 90, 55, 55]],
  [343, "Baltoy", ["ground", "psychic"], [40, 40, 55, 40, 70, 55]],
  [344, "Claydol", ["ground", "psychic"], [60, 70, 105, 70, 120, 75]],
  [345, "Lileep", ["rock", "grass"], [66, 41, 77, 61, 87, 23]],
  [346, "Cradily", ["rock", "grass"], [86, 81, 97, 81, 107, 43]],
  [347, "Anorith", ["rock", "bug"], [45, 95, 50, 40, 50, 75]],
  [348, "Armaldo", ["rock", "bug"], [75, 125, 100, 70, 80, 45]],
  [349, "Feebas", ["water"], [20, 15, 20, 10, 55, 80]],
  [350, "Milotic", ["water"], [95, 60, 79, 100, 125, 81]],
  [351, "Castform", ["normal"], [70, 70, 70, 70, 70, 70]],
  [352, "Kecleon", ["normal"], [60, 90, 70, 60, 120, 40]],
  [353, "Shuppet", ["ghost"], [44, 75, 35, 63, 33, 45]],
  [354, "Banette", ["ghost"], [64, 115, 65, 83, 63, 65]],
  [355, "Duskull", ["ghost"], [20, 40, 90, 30, 90, 25]],
  [356, "Dusclops", ["ghost"], [40, 70, 130, 60, 130, 25]],
  [357, "Tropius", ["grass", "flying"], [99, 68, 83, 72, 87, 51]],
  [358, "Chimecho", ["psychic"], [75, 50, 80, 95, 90, 65]],
  [359, "Absol", ["dark"], [65, 130, 60, 75, 60, 75]],
  [360, "Wynaut", ["psychic"], [95, 23, 48, 23, 48, 23]],
  [361, "Snorunt", ["ice"], [50, 50, 50, 50, 50, 50]],
  [362, "Glalie", ["ice"], [80, 80, 80, 80, 80, 80]],
  [363, "Spheal", ["ice", "water"], [70, 40, 50, 55, 50, 25]],
  [364, "Sealeo", ["ice", "water"], [90, 60, 70, 75, 70, 45]],
  [365, "Walrein", ["ice", "water"], [110, 80, 90, 95, 90, 65]],
  [366, "Clamperl", ["water"], [35, 64, 85, 74, 55, 32]],
  [367, "Huntail", ["water"], [55, 104, 105, 94, 75, 52]],
  [368, "Gorebyss", ["water"], [55, 84, 105, 114, 75, 52]],
  [369, "Relicanth", ["water", "rock"], [100, 90, 130, 45, 65, 55]],
  [370, "Luvdisc", ["water"], [43, 30, 55, 40, 65, 97]],
  [371, "Bagon", ["dragon"], [45, 75, 60, 40, 30, 50]],
  [372, "Shelgon", ["dragon"], [65, 95, 100, 60, 50, 50]],
  [373, "Salamence", ["dragon", "flying"], [95, 135, 80, 110, 80, 100]],
  [374, "Beldum", ["steel", "psychic"], [40, 55, 80, 35, 60, 30]],
  [375, "Metang", ["steel", "psychic"], [60, 75, 100, 55, 80, 50]],
  [376, "Metagross", ["steel", "psychic"], [80, 135, 130, 95, 90, 70]],
  [377, "Regirock", ["rock"], [80, 100, 200, 50, 100, 50]],
  [378, "Regice", ["ice"], [80, 50, 100, 100, 200, 50]],
  [379, "Registeel", ["steel"], [80, 75, 150, 75, 150, 50]],
  [380, "Latias", ["dragon", "psychic"], [80, 80, 90, 110, 130, 110]],
  [381, "Latios", ["dragon", "psychic"], [80, 90, 80, 130, 110, 110]],
  [382, "Kyogre", ["water"], [100, 100, 90, 150, 140, 90]],
  [383, "Groudon", ["ground"], [100, 150, 140, 100, 90, 90]],
  [384, "Rayquaza", ["dragon", "flying"], [105, 150, 90, 150, 90, 95]],
  [385, "Jirachi", ["steel", "psychic"], [100, 100, 100, 100, 100, 100]],
  [386, "Deoxys", ["psychic"], [50, 150, 50, 150, 50, 150]],
  [387, "Turtwig", ["grass"], [55, 68, 64, 45, 55, 31]],
  [388, "Grotle", ["grass"], [75, 89, 85, 55, 65, 36]],
  [389, "Torterra", ["grass", "ground"], [95, 109, 105, 75, 85, 56]],
  [390, "Chimchar", ["fire"], [44, 58, 44, 58, 44, 61]],
  [391, "Monferno", ["fire", "fighting"], [64, 78, 52, 78, 52, 81]],
  [392, "Infernape", ["fire", "fighting"], [76, 104, 71, 104, 71, 108]],
  [393, "Piplup", ["water"], [53, 51, 53, 61, 56, 40]],
  [394, "Prinplup", ["water"], [64, 66, 68, 81, 76, 50]],
  [395, "Empoleon", ["water", "steel"], [84, 86, 88, 111, 101, 60]],
  [396, "Starly", ["normal", "flying"], [40, 55, 30, 30, 30, 60]],
  [397, "Staravia", ["normal", "flying"], [55, 75, 50, 40, 40, 80]],
  [398, "Staraptor", ["normal", "flying"], [85, 120, 70, 50, 60, 100]],
  [399, "Bidoof", ["normal"], [59, 45, 40, 35, 40, 31]],
  [400, "Bibarel", ["normal", "water"], [79, 85, 60, 55, 60, 71]],
  [401, "Kricketot", ["bug"], [37, 25, 41, 25, 41, 25]],
  [402, "Kricketune", ["bug"], [77, 85, 51, 55, 51, 65]],
  [403, "Shinx", ["electric"], [45, 65, 34, 40, 34, 45]],
  [404, "Luxio", ["electric"], [60, 85, 49, 60, 49, 60]],
  [405, "Luxray", ["electric"], [80, 120, 79, 95, 79, 70]],
  [406, "Budew", ["grass", "poison"], [40, 30, 35, 50, 70, 55]],
  [407, "Roserade", ["grass", "poison"], [60, 70, 65, 125, 105, 90]],
  [408, "Cranidos", ["rock"], [67, 125, 40, 30, 30, 58]],
  [409, "Rampardos", ["rock"], [97, 165, 60, 65, 50, 58]],
  [410, "Shieldon", ["rock", "steel"], [30, 42, 118, 42, 88, 30]],
  [411, "Bastiodon", ["rock", "steel"], [60, 52, 168, 47, 138, 30]],
  [412, "Burmy", ["bug"], [40, 29, 45, 29, 45, 36]],
  [413, "Wormadam", ["bug", "grass"], [60, 59, 85, 79, 105, 36]],
  [414, "Mothim", ["bug", "flying"], [70, 94, 50, 94, 50, 66]],
  [415, "Combee", ["bug", "flying"], [30, 30, 42, 30, 42, 70]],
  [416, "Vespiquen", ["bug", "flying"], [70, 80, 102, 80, 102, 40]],
  [417, "Pachirisu", ["electric"], [60, 45, 70, 45, 90, 95]],
  [418, "Buizel", ["water"], [55, 65, 35, 60, 30, 85]],
  [419, "Floatzel", ["water"], [85, 105, 55, 85, 50, 115]],
  [420, "Cherubi", ["grass"], [45, 35, 45, 62, 53, 35]],
  [421, "Cherrim", ["grass"], [70, 60, 70, 87, 78, 85]],
  [422, "Shellos", ["water"], [76, 48, 48, 57, 62, 34]],
  [423, "Gastrodon", ["water", "ground"], [111, 83, 68, 92, 82, 39]],
  [424, "Ambipom", ["normal"], [75, 100, 66, 60, 66, 115]],
  [425, "Drifloon", ["ghost", "flying"], [90, 50, 34, 60, 44, 70]],
  [426, "Drifblim", ["ghost", "flying"], [150, 80, 44, 90, 54, 80]],
  [427, "Buneary", ["normal"], [55, 66, 44, 44, 56, 85]],
  [428, "Lopunny", ["normal"], [65, 76, 84, 54, 96, 105]],
  [429, "Mismagius", ["ghost"], [60, 60, 60, 105, 105, 105]],
  [430, "Honchkrow", ["dark", "flying"], [100, 125, 52, 105, 52, 71]],
  [431, "Glameow", ["normal"], [49, 55, 42, 42, 37, 85]],
  [432, "Purugly", ["normal"], [71, 82, 64, 64, 59, 112]],
  [433, "Chingling", ["psychic"], [45, 30, 50, 65, 50, 45]],
  [434, "Stunky", ["poison", "dark"], [63, 63, 47, 41, 41, 74]],
  [435, "Skuntank", ["poison", "dark"], [103, 93, 67, 71, 61, 84]],
  [436, "Bronzor", ["steel", "psychic"], [57, 24, 86, 24, 86, 23]],
  [437, "Bronzong", ["steel", "psychic"], [67, 89, 116, 79, 116, 33]],
  [438, "Bonsly", ["rock"], [50, 80, 95, 10, 45, 10]],
  [439, "Mime Jr.", ["psychic", "fairy"], [20, 25, 45, 70, 90, 60]],
  [440, "Happiny", ["normal"], [100, 5, 5, 15, 65, 30]],
  [441, "Chatot", ["normal", "flying"], [76, 65, 45, 92, 42, 91]],
  [442, "Spiritomb", ["ghost", "dark"], [50, 92, 108, 92, 108, 35]],
  [443, "Gible", ["dragon", "ground"], [58, 70, 45, 40, 45, 42]],
  [444, "Gabite", ["dragon", "ground"], [68, 90, 65, 50, 55, 82]],
  [445, "Garchomp", ["dragon", "ground"], [108, 130, 95, 80, 85, 102]],
  [446, "Munchlax", ["normal"], [135, 85, 40, 40, 85, 5]],
  [447, "Riolu", ["fighting"], [40, 70, 40, 35, 40, 60]],
  [448, "Lucario", ["fighting", "steel"], [70, 110, 70, 115, 70, 90]],
  [449, "Hippopotas", ["ground"], [68, 72, 78, 38, 42, 32]],
  [450, "Hippowdon", ["ground"], [108, 112, 118, 68, 72, 47]],
  [451, "Skorupi", ["poison", "bug"], [40, 50, 90, 30, 55, 65]],
  [452, "Drapion", ["poison", "dark"], [70, 90, 110, 60, 75, 95]],
  [453, "Croagunk", ["poison", "fighting"], [48, 61, 40, 61, 40, 50]],
  [454, "Toxicroak", ["poison", "fighting"], [83, 106, 65, 86, 65, 85]],
  [455, "Carnivine", ["grass"], [74, 100, 72, 90, 72, 46]],
  [456, "Finneon", ["water"], [49, 49, 56, 49, 61, 66]],
  [457, "Lumineon", ["water"], [69, 69, 76, 69, 86, 91]],
  [458, "Mantyke", ["water", "flying"], [45, 20, 50, 60, 120, 50]],
  [459, "Snover", ["grass", "ice"], [60, 62, 50, 62, 60, 40]],
  [460, "Abomasnow", ["grass", "ice"], [90, 92, 75, 92, 85, 60]],
  [461, "Weavile", ["dark", "ice"], [70, 120, 65, 45, 85, 125]],
  [462, "Magnezone", ["electric", "steel"], [70, 70, 115, 130, 90, 60]],
  [463, "Lickilicky", ["normal"], [110, 85, 95, 80, 95, 50]],
  [464, "Rhyperior", ["ground", "rock"], [115, 140, 130, 55, 55, 40]],
  [465, "Tangrowth", ["grass"], [100, 100, 125, 110, 50, 50]],
  [466, "Electivire", ["electric"], [75, 123, 67, 95, 85, 95]],
  [467, "Magmortar", ["fire"], [75, 95, 67, 125, 95, 83]],
  [468, "Togekiss", ["fairy", "flying"], [85, 50, 95, 120, 115, 80]],
  [469, "Yanmega", ["bug", "flying"], [86, 76, 86, 116, 56, 95]],
  [470, "Leafeon", ["grass"], [65, 110, 130, 60, 65, 95]],
  [471, "Glaceon", ["ice"], [65, 60, 110, 130, 95, 65]],
  [472, "Gliscor", ["ground", "flying"], [75, 95, 125, 45, 75, 95]],
  [473, "Mamoswine", ["ice", "ground"], [110, 130, 80, 70, 60, 80]],
  [474, "Porygon-Z", ["normal"], [85, 80, 70, 135, 75, 90]],
  [475, "Gallade", ["psychic", "fighting"], [68, 125, 65, 65, 115, 80]],
  [476, "Probopass", ["rock", "steel"], [60, 55, 145, 75, 150, 40]],
  [477, "Dusknoir", ["ghost"], [45, 100, 135, 65, 135, 45]],
  [478, "Froslass", ["ice", "ghost"], [70, 80, 70, 80, 70, 110]],
  [479, "Rotom", ["electric", "ghost"], [50, 50, 77, 95, 77, 91]],
  [480, "Uxie", ["psychic"], [75, 75, 130, 75, 130, 95]],
  [481, "Mesprit", ["psychic"], [80, 105, 105, 105, 105, 80]],
  [482, "Azelf", ["psychic"], [75, 125, 70, 125, 70, 115]],
  [483, "Dialga", ["steel", "dragon"], [100, 120, 120, 150, 100, 90]],
  [484, "Palkia", ["water", "dragon"], [90, 120, 100, 150, 120, 100]],
  [485, "Heatran", ["fire", "steel"], [91, 90, 106, 130, 106, 77]],
  [486, "Regigigas", ["normal"], [110, 160, 110, 80, 110, 100]],
  [487, "Giratina", ["ghost", "dragon"], [150, 100, 120, 100, 120, 90]],
  [488, "Cresselia", ["psychic"], [120, 70, 120, 75, 130, 85]],
  [489, "Phione", ["water"], [80, 80, 80, 80, 80, 80]],
  [490, "Manaphy", ["water"], [100, 100, 100, 100, 100, 100]],
  [491, "Darkrai", ["dark"], [70, 90, 90, 135, 90, 125]],
  [492, "Shaymin", ["grass"], [100, 100, 100, 100, 100, 100]],
  [493, "Arceus", ["normal"], [120, 120, 120, 120, 120, 120]]
];

const $=id=>document.getElementById(id);
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const lerp=(a,b,t)=>a+(b-a)*t;

/* =====================================================================
   1. DADOS (493 Pokémon, 18 Tipos, Lendários — sem evolução na luta)
   ===================================================================== */
const TYPES={normal:['Normal','#9ca3af'],fire:['Fogo','#f97316'],water:['Água','#3b82f6'],electric:['Elétrico','#eab308'],grass:['Planta','#22c55e'],ice:['Gelo','#38bdf8'],fighting:['Lutador','#dc2626'],poison:['Veneno','#a855f7'],ground:['Terra','#d97706'],flying:['Voador','#818cf8'],psychic:['Psíquico','#ec4899'],bug:['Inseto','#84cc16'],rock:['Pedra','#a8a29e'],ghost:['Fantasma','#6366f1'],dragon:['Dragão','#7c3aed'],dark:['Sombrio','#475569'],steel:['Aço','#94a3b8'],fairy:['Fada','#f472b6']};
const tName=t=>TYPES[t][0],tCol=t=>TYPES[t][1];

const CHART={
normal:{rock:.5,ghost:0,steel:.5},
fire:{fire:.5,water:.5,grass:2,ice:2,bug:2,rock:.5,dragon:.5,steel:2},
water:{fire:2,water:.5,grass:.5,ground:2,rock:2,dragon:.5},
electric:{water:2,electric:.5,grass:.5,ground:0,flying:2,dragon:.5},
grass:{fire:.5,water:2,grass:.5,poison:.5,ground:2,flying:.5,bug:.5,rock:2,dragon:.5,steel:.5},
ice:{fire:.5,water:.5,grass:2,ice:.5,ground:2,flying:2,dragon:2,steel:.5},
fighting:{normal:2,ice:2,poison:.5,flying:.5,psychic:.5,bug:.5,rock:2,ghost:0,dark:2,steel:2,fairy:.5},
poison:{grass:2,poison:.5,ground:.5,rock:.5,ghost:.5,steel:0,fairy:2},
ground:{fire:2,electric:2,grass:.5,poison:2,flying:0,bug:.5,rock:2,steel:2},
flying:{electric:.5,grass:2,fighting:2,bug:2,rock:.5,steel:.5},
psychic:{fighting:2,poison:2,psychic:.5,dark:0,steel:.5},
bug:{fire:.5,grass:2,fighting:.5,poison:.5,flying:.5,psychic:2,ghost:.5,dark:2,steel:.5,fairy:.5},
rock:{fire:2,ice:2,fighting:.5,ground:.5,flying:2,bug:2,steel:.5},
ghost:{normal:0,psychic:2,ghost:2,dark:.5},
dragon:{dragon:2,steel:.5,fairy:0},
dark:{fighting:.5,psychic:2,ghost:2,dark:.5,fairy:.5},
steel:{fire:.5,water:.5,electric:.5,ice:2,rock:2,steel:.5,fairy:2},
fairy:{fire:.5,fighting:2,poison:.5,dragon:2,dark:2,steel:.5}};

const rawMult=(mt,dts)=>dts.reduce((m,t)=>m*(CHART[mt]?.[t]??1),1);
const combatMult=(mt,dts)=>{const r=rawMult(mt,dts);return r===0?0:r>=4?2.0:r===2?1.55:r===.5?.65:r<=.25?.45:1};

const LEGENDARY_IDS=new Set([
  144,145,146,150,151,
  243,244,245,249,250,251,
  377,378,379,380,381,382,383,384,385,386,
  480,481,482,483,484,485,486,487,488,489,490,491,492,493
]);

/* =====================================================================
   2. GOLPES COM ALCANCE REALISTA & BALANCEAMENTO REFINADO
   ===================================================================== */
const M=(name,cat,pwr,cd,st,kind,range,status,chance=0)=>({name,cat,pwr,cd,st,kind,range,status,chance});
const S=(type,...a)=>({...M(...a),type,sig:true});

const POOL={
normal:[M("Quick Attack","phy",48,.85,11,"dash",155),M("Hyper Beam","spe",96,2.85,30,"beam",820),M("Recover","sta",0,8.0,34,"heal",0)],
fire:[M("Flame Wheel","phy",48,.95,12,"dash",155),M("Flamethrower","spe",88,2.35,26,"proj",540,"BRN",.10),M("Will-O-Wisp","sta",38,4.3,22,"aoe",145,"BRN",.75)],
water:[M("Aqua Jet","phy",48,.9,12,"dash",155),M("Hydro Pump","spe",90,2.45,27,"proj",570),M("Aqua Ring","sta",0,8.0,34,"heal",0)],
electric:[M("Spark","phy",48,.9,12,"dash",155),M("Thunderbolt","spe",86,2.4,27,"proj",560,"PAR",.10),M("Thunder Wave","sta",32,4.4,22,"aoe",145,"PAR",.80)],
grass:[M("Leaf Blade","phy",50,.95,12,"proj",490),M("Solar Beam","spe",92,2.6,28,"beam",820),M("Synthesis","sta",0,8.0,34,"heal",0)],
ice:[M("Ice Shard","phy",48,.9,12,"proj",510),M("Ice Beam","spe",86,2.45,27,"beam",800,"FRZ",.10),M("Blizzard Aura","sta",46,4.2,24,"aoe",145,"FRZ",.16)],
fighting:[M("Mach Punch","phy",50,.85,11,"dash",150),M("Close Combat","phy",92,2.45,27,"dash",170),M("Bulk Up","sta",0,6.2,26,"buff",0)],
poison:[M("Poison Jab","phy",48,.95,12,"dash",150),M("Sludge Bomb","spe",86,2.3,26,"proj",520,"PSN",.30),M("Toxic Cloud","sta",36,4.2,22,"aoe",145,"PSN",.75)],
ground:[M("Bulldoze","phy",48,1.0,13,"aoe",140),M("Earthquake","phy",92,2.55,28,"aoe",165),M("Sand Armor","sta",0,6.2,26,"buff",0)],
flying:[M("Aerial Ace","phy",48,.9,12,"dash",165),M("Hurricane","spe",90,2.45,27,"proj",570,"CNF",.25),M("Roost","sta",0,8.0,34,"heal",0)],
psychic:[M("Psybeam","spe",48,.95,12,"proj",540,"CNF",.15),M("Psychic","spe",90,2.4,27,"beam",790),M("Calm Mind","sta",0,6.2,26,"buff",0)],
bug:[M("X-Scissor","phy",50,.9,12,"dash",155),M("Megahorn","phy",92,2.45,27,"dash",170),M("Quiver Dance","sta",0,6.2,26,"buff",0)],
rock:[M("Rock Slide","phy",50,1.0,13,"proj",510),M("Stone Edge","phy",92,2.55,28,"proj",560),M("Rock Polish","sta",0,6.2,26,"buff",0)],
ghost:[M("Shadow Sneak","phy",48,.9,12,"dash",165),M("Shadow Ball","spe",88,2.35,26,"proj",560),M("Night Shade","sta",48,4.0,24,"aoe",145,"CNF",.20)],
dragon:[M("Dragon Claw","phy",50,.95,12,"dash",160),M("Outrage","phy",94,2.65,29,"beam",780),M("Dragon Dance","sta",0,6.2,26,"buff",0)],
dark:[M("Bite","phy",48,.95,12,"dash",150),M("Dark Pulse","spe",88,2.35,26,"aoe",155),M("Nasty Plot","sta",0,6.2,26,"buff",0)],
steel:[M("Bullet Punch","phy",48,.85,11,"dash",155),M("Iron Tail","phy",90,2.45,27,"dash",170),M("Iron Defense","sta",0,6.2,26,"buff",0)],
fairy:[M("Disarming Voice","spe",48,.95,12,"proj",500,"CNF",.15),M("Moonblast","spe",90,2.35,26,"proj",570),M("Moonlight","sta",0,8.0,34,"heal",0)]};

const SIGNATURE={
150:S("psychic","Psystrike","spe",102,2.5,28,"beam",840),249:S("flying","Aeroblast","spe",100,2.5,28,"beam",840),
250:S("fire","Sacred Fire","phy",100,2.5,28,"proj",620,"BRN",.50),144:S("ice","Sheer Cold","spe",96,2.5,28,"beam",820,"FRZ",.25),
145:S("electric","Zap Cannon","spe",98,2.5,28,"beam",820,"PAR",.65),146:S("flying","Sky Attack","phy",98,2.5,28,"dash",180,"BRN",.25),
243:S("electric","Thunder Fang","spe",96,2.4,27,"proj",610,"PAR",.15),244:S("fire","Eruption","phy",98,2.5,28,"aoe",175,"BRN",.25),
245:S("water","Aurora Beam","spe",96,2.4,27,"beam",820,"FRZ",.15),151:S("psychic","Genesis Nova","spe",96,2.4,27,"aoe",175),
251:S("grass","Leaf Storm","spe",96,2.4,27,"aoe",175),
380:S("psychic","Mist Ball","spe",96,2.4,27,"proj",610,"CNF",.25),381:S("psychic","Luster Purge","spe",96,2.4,27,"beam",820),
382:S("water","Origin Pulse","spe",102,2.5,28,"beam",840),383:S("ground","Precipice Blades","phy",102,2.5,28,"aoe",180),
384:S("flying","Dragon Ascent","phy",103,2.5,28,"dash",185),385:S("steel","Doom Desire","spe",98,2.5,28,"beam",820),
386:S("psychic","Psycho Boost","spe",101,2.4,27,"beam",820),
448:S("fighting","Aura Sphere","spe",94,2.3,26,"proj",630),
483:S("dragon","Roar of Time","spe",103,2.6,29,"beam",840),484:S("dragon","Spacial Rend","spe",103,2.5,28,"beam",840),
485:S("fire","Magma Storm","spe",98,2.5,28,"aoe",175,"BRN",.30),486:S("normal","Crush Grip","phy",101,2.6,29,"dash",175),
487:S("ghost","Shadow Force","phy",102,2.5,28,"dash",185),488:S("psychic","Lunar Dance","sta",0,7.5,32,"heal",0),
491:S("dark","Dark Void","spe",98,2.5,28,"aoe",175,"CNF",.60),492:S("grass","Seed Flare","spe",98,2.4,27,"aoe",175),
493:S("normal","Judgment","spe",104,2.5,28,"beam",850)
};

const getGen=id=>id<=151?1:id<=251?2:id<=386?3:4;

const POKEDEX=RAW_DEX.map(([id,name,types,s])=>({id,name,gen:getGen(id),isLegendary:LEGENDARY_IDS.has(id),types,
  baseStats:{hp:s[0],atk:s[1],def:s[2],spa:s[3],spd:s[4],spe:s[5]},
  sprite:`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${id}.png`,
  artwork:`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`,
  homeSprite:`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/home/${id}.png`}));
const DEX_BY_ID=new Map(POKEDEX.map(p=>[p.id,p]));

/* =====================================================================
   2.5 POKEAPI OFICIAL: GOLPES REAIS & PASSIVAS COM CACHE EM LOCALSTORAGE
   ===================================================================== */
const KIT_CACHE=new Map();
const MOVE_CACHE=new Map();
const KIT_INFLIGHT=new Map();
const MOVE_INFLIGHT=new Map();
const AILMENT_MAP={burn:'BRN',paralysis:'PAR',poison:'PSN',freeze:'FRZ',confusion:'CNF'};
const PROJ_PHYS_RE=/rock-slide|stone-edge|ice-shard|leaf-blade|gunk-shot|seed-bomb|pin-missile|bone-club|bonemerang|razor-leaf/;

function lsGet(k){try{const v=localStorage.getItem(k);return v?JSON.parse(v):null}catch(e){return null}}
function lsSet(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
function fmtApiName(s){return String(s||'').replace(/-/g,' ').replace(/\b\w/g,c=>c.toUpperCase())}

async function fetchJsonTimeout(url,ms=3500){
  const ctrl=typeof AbortController!=='undefined'?new AbortController():null;
  const tm=ctrl?setTimeout(()=>ctrl.abort(),ms):0;
  try{
    const res=await fetch(url,ctrl?{signal:ctrl.signal}:undefined);
    if(!res.ok)return null;
    return await res.json();
  }catch(e){return null}
  finally{if(tm)clearTimeout(tm)}
}

async function fetchMoveMeta(slug){
  if(MOVE_CACHE.has(slug))return MOVE_CACHE.get(slug);
  const saved=lsGet('pkm_mv_v1_'+slug);
  if(saved){MOVE_CACHE.set(slug,saved);return saved}
  if(MOVE_INFLIGHT.has(slug))return MOVE_INFLIGHT.get(slug);
  const p=(async()=>{
    const d=await fetchJsonTimeout(`https://pokeapi.co/api/v2/move/${slug}`,3500);
    if(!d||!d.type||!d.damage_class)return null;
    const enName=d.names?.find(n=>n.language?.name==='en')?.name||fmtApiName(d.name);
    const cat=d.damage_class.name==='physical'?'phy':d.damage_class.name==='special'?'spe':'sta';
    const ailment=AILMENT_MAP[d.meta?.ailment?.name]||null;
    let chance=(d.meta?.ailment_chance||0)/100;
    if(cat==='sta'&&ailment&&chance===0)chance=0.75;
    const meta={
      slug,
      name:enName,
      type:d.type.name,
      cat,
      power:d.power||0,
      ailment,
      chance,
      healing:d.meta?.healing||0,
      statChanges:(d.stat_changes||[]).length>0
    };
    MOVE_CACHE.set(slug,meta);
    lsSet('pkm_mv_v1_'+slug,meta);
    return meta;
  })().finally(()=>MOVE_INFLIGHT.delete(slug));
  MOVE_INFLIGHT.set(slug,p);
  return p;
}

const HEIGHT_CACHE=new Map(),HEIGHT_INFLIGHT=new Map();
function getCachedHeightMeters(pokeId){
  if(HEIGHT_CACHE.has(pokeId))return HEIGHT_CACHE.get(pokeId);
  const s=lsGet('pkm_h_v1_'+pokeId);
  if(typeof s==='number'&&s>0){HEIGHT_CACHE.set(pokeId,s);return s}
  const k=KIT_CACHE.get(pokeId);
  if(k&&typeof k.heightMeters==='number'&&k.heightMeters>0){HEIGHT_CACHE.set(pokeId,k.heightMeters);return k.heightMeters}
  return null;
}
function getArenaTargetHeight(heightMeters){
  const h=Math.max(0.3,Math.min(14.5,heightMeters||1.5));
  return 1.2+Math.pow(h,0.55)*1.35;
}
async function fetchOfficialHeightMeters(pokeId){
  const cached=getCachedHeightMeters(pokeId);
  if(cached!==null)return cached;
  if(HEIGHT_INFLIGHT.has(pokeId))return HEIGHT_INFLIGHT.get(pokeId);
  const p=(async()=>{
    const d=await fetchJsonTimeout(`https://pokeapi.co/api/v2/pokemon/${pokeId}`,4000);
    const poke=DEX_BY_ID.get(pokeId);
    const hm=d&&d.height>0?d.height/10:(poke?.isLegendary?2.2:1.5);
    HEIGHT_CACHE.set(pokeId,hm);
    lsSet('pkm_h_v1_'+pokeId,hm);
    return hm;
  })().finally(()=>HEIGHT_INFLIGHT.delete(pokeId));
  HEIGHT_INFLIGHT.set(pokeId,p);
  return p;
}

async function fetchOfficialPokemonKit(pokeId){
  if(KIT_CACHE.has(pokeId))return KIT_CACHE.get(pokeId);
  const saved=lsGet('pkm_kit_v1_'+pokeId);
  if(saved&&Array.isArray(saved.moves)&&saved.moves.length){
    KIT_CACHE.set(pokeId,saved);
    if(saved.heightMeters)HEIGHT_CACHE.set(pokeId,saved.heightMeters);
    return saved;
  }
  if(KIT_INFLIGHT.has(pokeId))return KIT_INFLIGHT.get(pokeId);
  const p=(async()=>{
    const d=await fetchJsonTimeout(`https://pokeapi.co/api/v2/pokemon/${pokeId}`,4000);
    if(!d||!d.moves)return null;
    const heightMeters=d.height>0?d.height/10:1.2;
    HEIGHT_CACHE.set(pokeId,heightMeters);
    lsSet('pkm_h_v1_'+pokeId,heightMeters);
    const abObj=d.abilities?.find(a=>!a.is_hidden)||d.abilities?.[0];
    const ability=abObj?fmtApiName(abObj.ability?.name):null;

    const lvlMoves=[],otherMoves=[];
    for(const m of d.moves){
      const slug=m.move?.name;if(!slug)continue;
      let maxLvl=-1;
      for(const vg of m.version_group_details||[]){
        if(vg.move_learn_method?.name==='level-up'&&vg.level_learned_at>maxLvl){
          maxLvl=vg.level_learned_at;
        }
      }
      if(maxLvl>=0)lvlMoves.push({slug,lvl:maxLvl});
      else otherMoves.push(slug);
    }
    lvlMoves.sort((a,b)=>b.lvl-a.lvl);
    const candSlugs=[...new Set([...lvlMoves.map(x=>x.slug),...otherMoves])].slice(0,18);
    const metas=(await Promise.all(candSlugs.map(fetchMoveMeta))).filter(Boolean);
    if(!metas.length)return null;
    const kit={ability,heightMeters,moves:metas};
    KIT_CACHE.set(pokeId,kit);
    lsSet('pkm_kit_v1_'+pokeId,kit);
    return kit;
  })().finally(()=>KIT_INFLIGHT.delete(pokeId));
  KIT_INFLIGHT.set(pokeId,p);
  return p;
}

function mapOfficialMove(mv,role){
  const slug=mv.slug||mv.name.toLowerCase().replace(/\s+/g,'-');
  const lc=slug.toLowerCase();
  if(mv.cat==='sta'){
    if(mv.healing>0)return{name:mv.name,type:mv.type,cat:'sta',pwr:0,cd:7.6,st:32,kind:'heal',range:0,status:null,chance:0};
    if(mv.ailment)return{name:mv.name,type:mv.type,cat:'sta',pwr:34,cd:4.2,st:22,kind:'aoe',range:145,status:mv.ailment,chance:mv.chance||.75};
    return{name:mv.name,type:mv.type,cat:'sta',pwr:0,cd:6.2,st:26,kind:'buff',range:0,status:null,chance:0};
  }
  let kind='proj',range=550;
  if(/beam|cannon|ray|pulse|hyper|roar|rend|judgment|aeroblast/.test(lc)){kind='beam';range=800}
  else if(/quake|wave|storm|surf|discharge|blizzard|nova|eruption|void|flare|explosion|sludge/.test(lc)){kind='aoe';range=155}
  else if(mv.cat==='phy'&&!PROJ_PHYS_RE.test(lc)){kind='dash';range=165}

  let pwr=mv.power||55,cd=1.8,st=20;
  if(role==='fast'){
    pwr=clamp(mv.power||50,45,74);
    cd=+(lerp(.9,1.2,(pwr-40)/35)).toFixed(2);
    st=Math.round(lerp(12,15,(pwr-40)/35));
  }else if(role==='main'){
    pwr=clamp(mv.power||90,82,106);
    cd=+(lerp(2.2,2.8,(pwr-80)/40)).toFixed(2);
    st=Math.round(lerp(25,30,(pwr-80)/40));
  }else if(role==='cover'){
    pwr=clamp(mv.power||76,65,86);
    cd=2.1;st=23;
  }
  return{name:mv.name,type:mv.type,cat:mv.cat,pwr,cd,st,kind,range,status:mv.ailment||null,chance:mv.chance||0};
}

function buildOfficialMoveset(poke,officialMoves){
  const fb=generateMoveset(poke);
  if(!officialMoves||!officialMoves.length)return fb;
  const off=officialMoves.filter(m=>m.cat!=='sta'&&m.power>0);
  const sta=officialMoves.filter(m=>m.cat==='sta');
  const stab=off.filter(m=>poke.types.includes(m.type));

  // 1. Golpe Rápido STAB (power 40..75)
  const fastCand=stab.filter(m=>m.power>=40&&m.power<=75).sort((a,b)=>b.power-a.power)[0]
    ||stab.slice().sort((a,b)=>a.power-b.power)[0];
  const m1=fastCand?mapOfficialMove(fastCand,'fast'):fb[0];

  // 2. Golpe Principal / Assinatura (power >= 80, mantendo SIGNATURE[poke.id] se existir)
  let m2=fb[1];
  if(!SIGNATURE[poke.id]){
    const mainCand=stab.filter(m=>m.power>=80&&m.slug!==fastCand?.slug).sort((a,b)=>b.power-a.power)[0]
      ||off.filter(m=>m.power>=80&&m.slug!==fastCand?.slug).sort((a,b)=>b.power-a.power)[0]
      ||stab.filter(m=>m.slug!==fastCand?.slug).sort((a,b)=>b.power-a.power)[0];
    if(mainCand)m2=mapOfficialMove(mainCand,'main');
  }

  // 3. Golpe de Cobertura Oficial (tipo diferente dos tipos do Pokémon)
  const allTypes=Object.keys(CHART);let worst='normal',wm=1;
  for(const a of allTypes){const mult=rawMult(a,poke.types);if(mult>wm){wm=mult;worst=a}}
  const nonStab=off.filter(m=>!poke.types.includes(m.type)&&m.slug!==fastCand?.slug&&m.name!==m2.name);
  const coverCand=nonStab.filter(m=>(CHART[m.type]?.[worst]||1)>=2).sort((a,b)=>b.power-a.power)[0]
    ||nonStab.sort((a,b)=>b.power-a.power)[0];
  const m3=coverCand?mapOfficialMove(coverCand,'cover'):fb[2];

  // 4. Golpe Tático / Suporte Oficial (cura, buff ou status)
  const tacCand=sta.find(m=>m.healing>0)
    ||sta.find(m=>m.statChanges)
    ||sta.find(m=>m.ailment)
    ||sta[0];
  const m4=tacCand?mapOfficialMove(tacCand,'support'):fb[3];

  return[m1,m2,m3,m4];
}

