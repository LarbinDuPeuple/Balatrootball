// ===== Données et règles (aucun accès au DOM) =====
import { CLASSICS } from "./classics.js";
const LINES = { GAR: 0, DEF: 1, MIL: 2, ATT: 3 };

const NATIONS = {
  'France': { t: 'v', c: ['#2b4fa8', '#f4f4f4', '#d8232a'] },
  'Italie': { t: 'v', c: ['#1d8a43', '#f4f4f4', '#d8232a'] },
  'Allemagne': { t: 'h', c: ['#111111', '#d8232a', '#f2c14e'] },
  'Espagne': { t: 'h', c: ['#c8102e', '#f2c14e', '#f2c14e', '#c8102e'] },
  'Brésil': { t: 'd', c: ['#1d8a43', '#f2d22e', '#2b4fa8'] },
  'Argentine': { t: 'h', c: ['#7cc0ea', '#f4f4f4', '#7cc0ea'] },
  'Pays-Bas': { t: 'h', c: ['#c8102e', '#f4f4f4', '#2b4fa8'] },
  'Angleterre': { t: 'x', c: ['#f4f4f4', '#c8102e'] },
  'Portugal': { t: 'v', c: ['#1d7a3a', '#c8102e', '#c8102e'] },
  'URSS': { t: 'h', c: ['#c8102e'] },
  'Croatie': { t: 'h', c: ['#c8102e', '#f4f4f4', '#2b4fa8'] },
  'Belgique': { t: 'v', c: ['#111111', '#f2d22e', '#d8232a'] },
  'Colombie': { t: 'h', c: ['#f2d22e', '#f2d22e', '#2b4fa8', '#c8102e'] },
  'Danemark': { t: 'x', c: ['#c8102e', '#f4f4f4'] },
  'Suède': { t: 'x', c: ['#2b6cb0', '#f2d22e'] },
  'Norvège': { t: 'x', c: ['#c8102e', '#f4f4f4'] },
  'Cameroun': { t: 'v', c: ['#1d7a3a', '#c8102e', '#f2d22e'] },
  "Côte d'Ivoire": { t: 'v', c: ['#f08a24', '#f4f4f4', '#1d8a43'] },
  'Libéria': { t: 'h', c: ['#c8102e', '#f4f4f4', '#c8102e', '#f4f4f4'] },
  'Pologne': { t: 'h', c: ['#f4f4f4', '#d8232a'] },
  'Égypte': { t: 'h', c: ['#c8102e', '#f4f4f4', '#111111'] },
  'Sénégal': { t: 'v', c: ['#1d8a43', '#f2d22e', '#c8102e'] },
  'Maroc': { t: 'h', c: ['#c1272d'] },
  'Mexique': { t: 'v', c: ['#1d7a3a', '#f4f4f4', '#c8102e'] },
  'Nigéria': { t: 'v', c: ['#1d8a43', '#f4f4f4', '#1d8a43'] },
  'Mali': { t: 'v', c: ['#1d8a43', '#f2d22e', '#c8102e'] },
  'Ukraine': { t: 'h', c: ['#2b6cb0', '#f2d22e'] },
  'Hongrie': { t: 'h', c: ['#c8102e', '#f4f4f4', '#1d7a3a'] },
  'Irlande du Nord': { t: 'x', c: ['#f4f4f4', '#c8102e'] },
  'Uruguay': { t: 'h', c: ['#f4f4f4', '#5aa0dc', '#f4f4f4', '#5aa0dc'] },
  'Serbie': { t: 'h', c: ['#c8102e', '#1b4f9c', '#f4f4f4'] },
  'Écosse': { t: 'x', c: ['#1b4f9c', '#f4f4f4'] },
  'Irlande': { t: 'v', c: ['#1d8a43', '#f4f4f4', '#f08a24'] },
  'Turquie': { t: 'd', c: ['#c8102e', '#f4f4f4', '#c8102e'] },
  'Tchéquie': { t: 'h', c: ['#f4f4f4', '#c8102e'] },
  'Suisse': { t: 'x', c: ['#c8102e', '#f4f4f4'] },
  'États-Unis': { t: 'h', c: ['#c8102e', '#f4f4f4', '#c8102e', '#f4f4f4', '#1b2a4a'] },
  'Ghana': { t: 'h', c: ['#c8102e', '#f2c14e', '#1d8a43'] },
  'Algérie': { t: 'v', c: ['#1d8a43', '#f4f4f4'] },
  'Japon': { t: 'd', c: ['#f4f4f4', '#c8102e', '#c8102e'] },
  'Corée du Sud': { t: 'd', c: ['#f4f4f4', '#c8102e', '#1b4f9c'] },
  'Grèce': { t: 'h', c: ['#1b6fc0', '#f4f4f4', '#1b6fc0', '#f4f4f4'] },
};

// maillot, liseré
const CLUBS = {
  'Juventus': ['#f4f4f4', '#111111'], 'AC Milan': ['#c8102e', '#111111'],
  'Real Madrid': ['#f4f4f4', '#d4af37'], 'FC Barcelone': ['#a50044', '#004d98'],
  'Bayern Munich': ['#dc052d', '#f4f4f4'], 'Manchester United': ['#da291c', '#111111'],
  'Liverpool': ['#c8102e', '#f6eb61'], 'Chelsea': ['#034694', '#f4f4f4'],
  'Arsenal': ['#ef0107', '#f4f4f4'], 'Inter Milan': ['#0068a8', '#111111'],
  'Naples': ['#12a0d7', '#f4f4f4'], 'Santos': ['#f4f4f4', '#111111'],
  'Ajax': ['#f4f4f4', '#d2122e'], 'PSG': ['#1b2a4a', '#da291c'],
  'Manchester City': ['#6cabdd', '#f4f4f4'], 'Marseille': ['#f4f4f4', '#2faee0'],
  'AS Roma': ['#8e1f2f', '#f0bc42'], 'Dynamo Moscou': ['#1b4f9c', '#f4f4f4'],
  'Montpellier': ['#f47b20', '#1b2a4a'], 'Newcastle': ['#111111', '#f4f4f4'],
  'Dortmund': ['#fde100', '#111111'], 'Atlético Madrid': ['#cb3524', '#f4f4f4'],
  'Olympique': ['#5a8fd0', '#f4f4f4'],
  'Nantes': ['#f2d22e', '#1d8a43'], 'Lyon': ['#f4f4f4', '#1b4f9c'], 'Bordeaux': ['#1b2a4a', '#f4f4f4'],
  'Lille': ['#c8102e', '#1b2a4a'], 'Auxerre': ['#f4f4f4', '#2b6cb0'], 'Sochaux': ['#f2c14e', '#1b4f9c'],
  'Porto': ['#1b4f9c', '#f4f4f4'], 'Ajaccio': ['#c8102e', '#f4f4f4'], 'Atlético Nacional': ['#1d8a43', '#f4f4f4'],
  'Pumas': ['#1b2a4a', '#d4af37'], 'Benfica': ['#c8102e', '#f4f4f4'],
  'Tottenham': ['#f4f4f4', '#132257'], 'Lazio': ['#87ceeb', '#f4f4f4'], 'Aston Villa': ['#670e36', '#95bfe5'],
  'Valence': ['#f4f4f4', '#f08a24'], 'Monaco': ['#e5202c', '#f4f4f4'], 'Galatasaray': ['#a90432', '#fdb912'],
  'Celtic': ['#1d8a43', '#f4f4f4'], 'Botafogo': ['#111111', '#f4f4f4'], 'Anderlecht': ['#5b2c83', '#f4f4f4'],
  'Al Ahly': ['#c8102e', '#f4f4f4'], 'West Ham': ['#7a263a', '#1bb1e7'], 'Rangers': ['#1b4f9c', '#f4f4f4'],
  'Fenerbahçe': ['#1b2a4a', '#f2d22e'], 'Everton': ['#274488', '#f4f4f4'], 'Villarreal': ['#f2d22e', '#1b4f9c'],
  'Séville': ['#f4f4f4', '#d8232a'], 'Spartak Moscou': ['#c8102e', '#f4f4f4'], 'Schalke': ['#1b4f9c', '#f4f4f4'],
  'River Plate': ['#f4f4f4', '#c8102e'], 'Real Sociedad': ['#1b4f9c', '#f4f4f4'], 'Parme': ['#f2d22e', '#1b4f9c'],
  'Mönchengladbach': ['#f4f4f4', '#111111'], 'Leicester': ['#1b4f9c', '#f4f4f4'], 'Leeds': ['#f4f4f4', '#f2d22e'],
  'Dynamo Kiev': ['#f4f4f4', '#1b4f9c'], 'Dukla Prague': ['#a50021', '#f2d22e'], 'CSKA Moscou': ['#a50021', '#1b4f9c'],
  'Betis': ['#1d8a43', '#f4f4f4'], 'Wolverhampton': ['#f2a900', '#111111'], 'Udinese': ['#f4f4f4', '#111111'],
  'Swansea': ['#f4f4f4', '#111111'], 'Sporting': ['#1d8a43', '#f4f4f4'], 'Reims': ['#c8102e', '#f4f4f4'],
  'RB Leipzig': ['#f4f4f4', '#dd0741'], 'Peñarol': ['#f2d22e', '#111111'], 'Nottingham Forest': ['#c8102e', '#f4f4f4'],
  'Leverkusen': ['#e32221', '#111111'], 'La Corogne': ['#1b4f9c', '#f4f4f4'], 'Fulham': ['#f4f4f4', '#111111'],
  'Fiorentina': ['#5b2c83', '#f4f4f4'], 'Corinthians': ['#f4f4f4', '#111111'], 'Celta Vigo': ['#8ac3ee', '#f4f4f4'],
  'Brighton': ['#0057b8', '#f4f4f4'], 'Bologne': ['#a50021', '#1b2a4a'], 'Boca Juniors': ['#1b4f9c', '#f2c14e'],
  'Atalanta': ['#1b2a4a', '#111111'], 'Hambourg': ['#f4f4f4', '#c8102e'], 'Flamengo': ['#c8102e', '#111111'],
  'Cruzeiro': ['#1b4f9c', '#f4f4f4'], 'Cagliari': ['#a50021', '#1b2a4a'], 'Feyenoord': ['#c8102e', '#f4f4f4'],
  'Stoke City': ['#f4f4f4', '#d7172f'], 'Sampdoria': ['#1b5fb0', '#f4f4f4'], 'Club Bruges': ['#1b4f9c', '#111111'], 'PSV': ['#e0212c', '#f4f4f4'],
  'Standard de Liège': ['#d3122a', '#f4f4f4'], 'Shakhtar Donetsk': ['#f58220', '#111111'], 'Derby County': ['#f4f4f4', '#111111'], 'Hajduk Split': ['#f4f4f4', '#1b4f9c'],
  'Étoile rouge': ['#d3122a', '#f4f4f4'], 'Stal Mielec': ['#f4f4f4', '#1b5fb0'], 'Legia Varsovie': ['#f4f4f4', '#1d7a3a'], 'Górnik Zabrze': ['#f4f4f4', '#1b4f9c'],
  'ŁKS Łódź': ['#f4f4f4', '#d3122a'], 'Panathinaïkos': ['#1d7a3a', '#f4f4f4'], 'IFK Göteborg': ['#1b5fb0', '#f4f4f4'], 'Vérone': ['#1b2f7a', '#f2d22e'],
  'Blackburn': ['#1b5fb0', '#f4f4f4'], 'Torpedo Moscou': ['#f4f4f4', '#111111'], 'Real Oviedo': ['#1b4fae', '#f4f4f4'], 'Zenit': ['#2a8fd6', '#f4f4f4'],
  'Bohemians Prague': ['#1d8a43', '#f4f4f4'], 'FC Zurich': ['#f4f4f4', '#1b4f9c'], 'Stuttgart': ['#f4f4f4', '#d3122a'], 'Club América': ['#f5e04a', '#1b2a4a'],
  'León': ['#1d8a43', '#f4f4f4'], 'Pachuca': ['#1b3f86', '#f4f4f4'], 'LA Galaxy': ['#f4f4f4', '#1b2a4a'], 'Watford': ['#f7dc2e', '#111111'],
  'Wigan': ['#1b5fb0', '#f4f4f4'], 'Metz': ['#7a1f33', '#f4f4f4'], 'Espanyol': ['#1b6fc0', '#f4f4f4'], 'Brentford': ['#d3122a', '#f4f4f4'],
  'Laval': ['#f08a24', '#111111'], 'Rennes': ['#d3122a', '#111111'], 'Crystal Palace': ['#1b4fae', '#c8202f'], 'ASEC Mimosas': ['#f2d22e', '#111111'],
  'Vitória Setúbal': ['#1d8a43', '#f4f4f4'], 'Sunderland': ['#d7172f', '#f4f4f4'], 'Coventry': ['#7cc0ea', '#f4f4f4'], 'Majorque': ['#d3122a', '#111111'],
  'FAR Rabat': ['#c1272d', '#1d7a3a'], 'GC Mascara': ['#1d8a43', '#f4f4f4'], 'Saint-Étienne': ['#1d8a43', '#f4f4f4'], 'Mulhouse': ['#c8102e', '#f4f4f4'],
  'Kaiserslautern': ['#c8102e', '#f4f4f4'], 'Gamba Osaka': ['#1b4fae', '#111111'], 'Wolfsburg': ['#65b32e', '#f4f4f4'], 'Francfort': ['#d3122a', '#111111'],
  'Pohang': ['#c8102e', '#111111'], 'Pérouse': ['#d3122a', '#f4f4f4'],
};

const STARS = [
  // GARDIENS
  ['Lev Yachine', 'GAR', 89, 'Dynamo Moscou', 'URSS', 1960, ['Leader', 'Spécialiste'], 0],
  ['Gianluigi Buffon', 'GAR', 91, 'Juventus', 'Italie', 2000, ['Leader'], 0],
  ['Manuel Neuer', 'GAR', 90, 'Bayern Munich', 'Allemagne', 2010, ['Technique'], 0],
  ['Iker Casillas', 'GAR', 88, 'Real Madrid', 'Espagne', 2000, ['Leader'], 0],
  ['Fabien Barthez', 'GAR', 84, 'Manchester United', 'France', 1990, ['Technique'], 0],
  ['Peter Schmeichel', 'GAR', 87, 'Manchester United', 'Danemark', 1990, ['Leader', 'Physique'], 0],
  // DÉFENSEURS
  ['Franz Beckenbauer', 'DEF', 93, 'Bayern Munich', 'Allemagne', 1970, ['Leader', 'Technique'], 1],
  ['Paolo Maldini', 'DEF', 92, 'AC Milan', 'Italie', 1990, ['Leader', 'Vitesse'], 1],
  ['Franco Baresi', 'DEF', 89, 'AC Milan', 'Italie', 1980, ['Leader', 'Pressing'], 0],
  ['Cafu', 'DEF', 87, 'AS Roma', 'Brésil', 2000, ['Vitesse', 'Pressing'], 0],
  ['Roberto Carlos', 'DEF', 87, 'Real Madrid', 'Brésil', 2000, ['Vitesse', 'Spécialiste'], 0],
  ['Sergio Ramos', 'DEF', 88, 'Real Madrid', 'Espagne', 2010, ['Leader', 'Physique'], 0],
  ['Lilian Thuram', 'DEF', 86, 'Juventus', 'France', 1990, ['Physique', 'Vitesse'], 0],
  ['Marcel Desailly', 'DEF', 86, 'Chelsea', 'France', 1990, ['Physique', 'Leader'], 0],
  ['Virgil van Dijk', 'DEF', 89, 'Liverpool', 'Pays-Bas', 2020, ['Physique', 'Leader'], 0],
  ['Carles Puyol', 'DEF', 87, 'FC Barcelone', 'Espagne', 2000, ['Pressing', 'Leader'], 0],
  ['Alessandro Nesta', 'DEF', 87, 'AC Milan', 'Italie', 2000, ['Technique'], 0],
  ['Philipp Lahm', 'DEF', 86, 'Bayern Munich', 'Allemagne', 2010, ['Technique', 'Pressing'], 0],
  ['Kalidou Koulibaly', 'DEF', 85, 'Naples', 'Sénégal', 2010, ['Physique'], 0],
  // MILIEUX
  ['Zinédine Zidane', 'MIL', 94, 'Real Madrid', 'France', 2000, ['Technique', 'Leader'], 1],
  ['Michel Platini', 'MIL', 91, 'Juventus', 'France', 1980, ['Technique', 'Spécialiste'], 1],
  ['Xavi', 'MIL', 90, 'FC Barcelone', 'Espagne', 2010, ['Technique'], 0],
  ['Andrés Iniesta', 'MIL', 91, 'FC Barcelone', 'Espagne', 2010, ['Technique', 'Vitesse'], 0],
  ['Andrea Pirlo', 'MIL', 89, 'Juventus', 'Italie', 2010, ['Technique', 'Spécialiste'], 0],
  ['Steven Gerrard', 'MIL', 88, 'Liverpool', 'Angleterre', 2000, ['Leader', 'Physique'], 0],
  ['Frank Lampard', 'MIL', 87, 'Chelsea', 'Angleterre', 2000, ['Spécialiste', 'Physique'], 0],
  ['Luka Modrić', 'MIL', 90, 'Real Madrid', 'Croatie', 2010, ['Technique', 'Pressing'], 0],
  ['Patrick Vieira', 'MIL', 87, 'Arsenal', 'France', 2000, ['Physique', 'Pressing'], 0],
  ["N'Golo Kanté", 'MIL', 86, 'Chelsea', 'France', 2010, ['Pressing', 'Vitesse'], 0],
  ['Carlos Valderrama', 'MIL', 85, 'Montpellier', 'Colombie', 1990, ['Technique'], 0],
  ['Gennaro Gattuso', 'MIL', 84, 'AC Milan', 'Italie', 2000, ['Pressing', 'Physique'], 0],
  ['Kevin De Bruyne', 'MIL', 90, 'Manchester City', 'Belgique', 2020, ['Technique', 'Spécialiste'], 0],
  ['Lothar Matthäus', 'MIL', 89, 'Bayern Munich', 'Allemagne', 1990, ['Leader', 'Physique'], 0],
  ['Clarence Seedorf', 'MIL', 86, 'AC Milan', 'Pays-Bas', 2000, ['Physique', 'Technique'], 0],
  // ATTAQUANTS
  ['Pelé', 'ATT', 96, 'Santos', 'Brésil', 1960, ['Technique', 'Vitesse'], 1],
  ['Diego Maradona', 'ATT', 96, 'Naples', 'Argentine', 1980, ['Technique', 'Spécialiste'], 1],
  ['Johan Cruyff', 'ATT', 94, 'Ajax', 'Pays-Bas', 1970, ['Technique', 'Vitesse'], 1],
  ['Ronaldo', 'ATT', 94, 'Inter Milan', 'Brésil', 1990, ['Vitesse', 'Technique'], 1],
  ['Lionel Messi', 'ATT', 96, 'FC Barcelone', 'Argentine', 2010, ['Technique', 'Vitesse'], 1],
  ['Cristiano Ronaldo', 'ATT', 95, 'Real Madrid', 'Portugal', 2010, ['Physique', 'Vitesse'], 1],
  ['Thierry Henry', 'ATT', 91, 'Arsenal', 'France', 2000, ['Vitesse', 'Technique'], 0],
  ['Marco van Basten', 'ATT', 91, 'AC Milan', 'Pays-Bas', 1980, ['Technique', 'Physique'], 0],
  ['Roberto Baggio', 'ATT', 90, 'Juventus', 'Italie', 1990, ['Technique', 'Spécialiste'], 0],
  ['Ronaldinho', 'ATT', 92, 'FC Barcelone', 'Brésil', 2000, ['Technique'], 1],
  ['Kylian Mbappé', 'ATT', 92, 'PSG', 'France', 2020, ['Vitesse'], 1],
  ['Erling Haaland', 'ATT', 91, 'Manchester City', 'Norvège', 2020, ['Physique'], 0],
  ['Karim Benzema', 'ATT', 90, 'Real Madrid', 'France', 2020, ['Technique'], 0],
  ['Zlatan Ibrahimović', 'ATT', 89, 'AC Milan', 'Suède', 2010, ['Physique', 'Technique'], 1],
  ['Jean-Pierre Papin', 'ATT', 87, 'Marseille', 'France', 1990, ['Spécialiste', 'Physique'], 0],
  ['Didier Drogba', 'ATT', 88, 'Chelsea', "Côte d'Ivoire", 2000, ['Physique', 'Leader'], 0],
  ["Samuel Eto'o", 'ATT', 88, 'FC Barcelone', 'Cameroun', 2000, ['Vitesse'], 0],
  ['George Weah', 'ATT', 88, 'AC Milan', 'Libéria', 1990, ['Vitesse', 'Physique'], 0],
  ['Eric Cantona', 'ATT', 88, 'Manchester United', 'France', 1990, ['Leader', 'Technique'], 1],
  ['Robert Lewandowski', 'ATT', 90, 'Bayern Munich', 'Pologne', 2020, ['Physique', 'Spécialiste'], 0],
  ['Alan Shearer', 'ATT', 87, 'Newcastle', 'Angleterre', 1990, ['Physique'], 0],
  ['Mohamed Salah', 'ATT', 89, 'Liverpool', 'Égypte', 2020, ['Vitesse'], 0],
  ['Antoine Griezmann', 'ATT', 88, 'Atlético Madrid', 'France', 2010, ['Technique', 'Pressing'], 0],
  ['Achraf Hakimi', 'DEF', 86, 'PSG', 'Maroc', 2020, ['Vitesse'], 0],
  ['Kaká', 'MIL', 91, 'AC Milan', 'Brésil', 2000, ['Vitesse', 'Technique'], 1],
  ['Andriy Shevchenko', 'ATT', 91, 'AC Milan', 'Ukraine', 2000, ['Vitesse', 'Physique'], 1],
  ['Luís Figo', 'MIL', 90, 'Real Madrid', 'Portugal', 2000, ['Technique', 'Vitesse'], 1],
  ['Rivaldo', 'ATT', 91, 'FC Barcelone', 'Brésil', 1990, ['Technique', 'Spécialiste'], 1],
  ['Romário', 'ATT', 91, 'FC Barcelone', 'Brésil', 1990, ['Vitesse'], 1],
  ['Eusébio', 'ATT', 92, 'Benfica', 'Portugal', 1960, ['Vitesse', 'Physique'], 1],
  ['Gerd Müller', 'ATT', 92, 'Bayern Munich', 'Allemagne', 1970, ['Spécialiste'], 1],
  ['George Best', 'ATT', 90, 'Manchester United', 'Irlande du Nord', 1960, ['Vitesse', 'Technique'], 1],
  ['Raúl', 'ATT', 89, 'Real Madrid', 'Espagne', 2000, ['Leader', 'Technique'], 1],
  ['Francesco Totti', 'ATT', 91, 'AS Roma', 'Italie', 2000, ['Technique', 'Leader'], 1],
  ['Alessandro Del Piero', 'ATT', 90, 'Juventus', 'Italie', 2000, ['Technique', 'Spécialiste'], 1],
  ['Ferenc Puskás', 'ATT', 93, 'Real Madrid', 'Hongrie', 1960, ['Spécialiste', 'Technique'], 1],
  ['Alfredo Di Stéfano', 'ATT', 94, 'Real Madrid', 'Argentine', 1960, ['Leader', 'Technique'], 1],
  ['Neymar', 'ATT', 90, 'PSG', 'Brésil', 2020, ['Technique', 'Vitesse'], 1],
].filter(p => p[2] > 0);

// Indice de force : courbe qui accélère avec la note FIFA (62 → 10, 72 → 20, 85 → 47, 96 → 100).
function force(r) { return Math.max(5, Math.round(10 * Math.pow(10, (r - 62) / 34))); }

// ===== Pouvoirs de stars : un effet par star (symbole étoile sur la carte) =====
// Chaque pouvoir est une fiche simple, lue par evaluate() :
//   score(c, p)  : effet à chaque fois que la star compte ({ chips }, { prec } ou { x })
//   each(c, q)   : effet pour chaque joueur q qui compte, tant que la star est dans l'action
//   retrig(c, q) : déclenchements en plus pour le joueur q (la star elle-même comprise)
//   fmul / fadd  : force de la star multipliée / augmentée
//   wildNat, wildPos, always : compte pour toutes les nations, tous les postes, ou compte toujours
//   wall, wear, changes, money, red, tired : mur, usure, changements, argent, exclusion
// c : { m, G, ps (joueurs de l'action), sc (joueurs qui comptent), move, n, first, last, goals, wins }
const POWERS = {
  'Pelé': ['Le Roi', 'Précision x2 quand il compte', { score: () => ({ x: 2 }) }],
  'Diego Maradona': ['Main de Dieu', 'Compte pour toutes les nations', { wildNat: true, score: () => ({ prec: 5 }) }],
  'Lionel Messi': ['La Pulga', 'Précision x2 quand il compte', { score: () => ({ x: 2 }) }],
  'Cristiano Ronaldo': ['Siuuu', '+1 précision par but de ton équipe cette saison', { score: c => c.goals ? { prec: c.goals } : null }],
  'Zinédine Zidane': ['Roulette', 'Se déclenche 2 fois', { retrig: (c, q, p) => q === p ? 1 : 0 }],
  'Johan Cruyff': ['Football total', 'Compte pour tous les postes', { wildPos: true, score: () => ({ prec: 5 }) }],
  'Ronaldo': ['Phénomène', 'Sa force est triplée', { fmul: 3 }],
  'Franz Beckenbauer': ['Kaiser', 'Les DEF qui comptent se déclenchent 2 fois', { retrig: (c, q) => q.pos === 'DEF' ? 1 : 0 }],
  'Michel Platini': ['Coup franc', 'Précision x3 s\'il joue seul', { score: c => c.n === 1 ? { x: 3 } : null }],
  'Ronaldinho': ['Sourire', 'Compte toujours, même hors combinaison', { always: true, score: () => ({ prec: 6 }) }],
  'Kylian Mbappé': ['Turbo', '1re action du match : précision x3', { score: c => c.first ? { x: 3 } : null }],
  'Eric Cantona': ['Kung-fu', 'Précision x2,5, mais 1 chance sur 8 d\'être exclu', { score: () => ({ x: 2.5 }), red: true }],
  'Zlatan Ibrahimović': ['Ibracadabra', 'Précision x2, et x4 s\'il joue seul', { score: c => ({ x: c.n === 1 ? 4 : 2 }) }],
  'Paolo Maldini': ['Il Capitano', 'Les joueurs de l\'AC Milan qui comptent se déclenchent 2 fois', { retrig: (c, q) => q.club === 'AC Milan' ? 1 : 0 }],
  'Thierry Henry': ['Va-va-voom', 'Chaque joueur Vitesse qui compte : +5 précision', { each: (c, q) => q.styles.includes('Vitesse') ? { prec: 5 } : null }],
  'Andrea Pirlo': ['Maestro', 'Chaque MIL qui compte : +5 précision', { each: (c, q) => q.pos === 'MIL' ? { prec: 5 } : null }],
  'Lev Yachine': ['Araignée noire', 'Mur -25 %', { wall: 0.75 }],
  'Gianluigi Buffon': ['Gigi', 'Compte toujours ; +8 précision quand il compte', { always: true, score: () => ({ prec: 8 }) }],
  'Manuel Neuer': ['Libéro', 'Compte pour tous les postes', { wildPos: true }],
  'Steven Gerrard': ['Istanbul', 'Précision x3 si tu n\'as pas encore marqué dans le match', { score: c => !c.m.goals ? { x: 3 } : null }],
  'Xavi': ['Métronome', 'Chaque joueur Technique qui compte : +4 précision', { each: (c, q) => q.styles.includes('Technique') ? { prec: 4 } : null }],
  'Andrés Iniesta': ['Iniestazo', 'Se déclenche 2 fois ; +1 changement après l\'action', { retrig: (c, q, p) => q === p ? 1 : 0, changes: 1 }],
  'Luka Modrić': ['Trivela', '+30 force par joueur qui compte', { score: c => ({ chips: 30 * c.sc.length }) }],
  'Roberto Baggio': ['Divin codino', 'Dernière possession : précision x4', { score: c => c.last ? { x: 4 } : null }],
  'Erling Haaland': ['Cyborg', '+10 force par but qu\'il a marqué cette saison', { fadd: (c, p) => 10 * (c.G.goals[p.id] || 0) }],
  'Gerd Müller': ['Der Bomber', '+5 force par but de ton équipe cette saison', { fadd: c => 5 * c.goals }],
  'Karim Benzema': ['Nueve', '+15 précision si 2 ATT ou plus comptent', { score: c => c.sc.filter(q => q.pos === 'ATT').length >= 2 ? { prec: 15 } : null }],
  "N'Golo Kanté": ['Partout', 'Compte pour tous les postes ; se déclenche 2 fois', { wildPos: true, retrig: (c, q, p) => q === p ? 1 : 0 }],
  'Virgil van Dijk': ['Tour de contrôle', 'Mur -20 %', { wall: 0.8 }],
  'Kevin De Bruyne': ['Caviar', 'Chaque ATT qui compte : précision x1,3', { each: (c, q) => q.pos === 'ATT' ? { x: 1.3 } : null }],
  'Mohamed Salah': ['Pharaon', '+3 M€ par but marqué avec lui', { money: 3, score: () => ({ prec: 6 }) }],
  'Robert Lewandowski': ['Lewy', 'Chaque ATT qui compte : +40 force', { each: (c, q) => q.pos === 'ATT' ? { chips: 40 } : null }],
  'Lothar Matthäus': ['Panzer', 'Chaque Allemand qui compte : précision x1,3', { each: (c, q) => q.nat === 'Allemagne' ? { x: 1.3 } : null }],
  'Marco van Basten': ['Volée de 88', 'Chaque Néerlandais qui compte : +8 précision', { each: (c, q) => q.nat === 'Pays-Bas' ? { prec: 8 } : null }],
  'Kaká': ['Contre éclair', 'Se déclenche 2 fois', { retrig: (c, q, p) => q === p ? 1 : 0 }],
  'Andriy Shevchenko': ['Sheva', 'Chaque joueur de l\'AC Milan qui compte : +6 précision', { each: (c, q) => q.club === 'AC Milan' ? { prec: 6 } : null }],
  'Luís Figo': ['Transfert du siècle', 'Précision x(1 + budget / 20), jusqu\'à x3', { score: c => ({ x: Math.min(3, 1 + Math.max(0, c.G.budget) / 20) }) }],
  'Rivaldo': ['Ciseau', 'Frappe : précision x5', { score: c => c.move === 'frappe' ? { x: 5 } : null }],
  'Romário': ['Baixinho', 'Précision x3 si l\'action a 2 joueurs ou moins', { score: c => c.n <= 2 ? { x: 3 } : null }],
  'Eusébio': ['Panthère noire', 'Chaque joueur des années 60 ou 70 qui compte : +40 force', { each: (c, q) => q.dec <= 1970 ? { chips: 40 } : null }],
  'George Best': ['Cinquième Beatle', 'Précision x3, mais il sort après l\'action', { score: () => ({ x: 3 }), tired: true }],
  'Raúl': ['Ange de Madrid', 'Chaque joueur du Real Madrid qui compte : précision x1,3', { each: (c, q) => q.club === 'Real Madrid' ? { x: 1.3 } : null }],
  'Francesco Totti': ['Il Pupone', 'Précision x3 si toute l\'action est italienne', { score: c => c.ps.every(q => q.nat === 'Italie') ? { x: 3 } : null }],
  'Alessandro Del Piero': ['Zona Del Piero', 'Compatriotes : précision x3', { score: c => c.move === 'paire' ? { x: 3 } : null }],
  'Ferenc Puskás': ['Major galopant', 'Chaque Spécialiste qui compte : +6 précision', { each: (c, q) => q.styles.includes('Spécialiste') ? { prec: 6 } : null }],
  'Alfredo Di Stéfano': ['Flèche blonde', '+3 précision par victoire de la saison', { score: c => c.wins ? { prec: 3 * c.wins } : null }],
  'Iker Casillas': ['San Iker', 'Les tirs arrêtés avec lui usent le mur 2 fois plus', { wear: 2, score: () => ({ prec: 4 }) }],
  'Fabien Barthez': ['Bisou sur le crâne', 'Chaque Français qui compte : +5 précision', { each: (c, q) => q.nat === 'France' ? { prec: 5 } : null }],
  'Peter Schmeichel': ['Étoile de mer', 'Compte toujours ; mur -10 %', { always: true, wall: 0.9 }],
  'Franco Baresi': ['Libero', 'Chaque DEF qui compte : +5 précision', { each: (c, q) => q.pos === 'DEF' ? { prec: 5 } : null }],
  'Cafu': ['Pendolino', 'Se déclenche 2 fois', { retrig: (c, q, p) => q === p ? 1 : 0 }],
  'Roberto Carlos': ['Coup franc impossible', 'Sa force est quadruplée', { fmul: 4 }],
  'Sergio Ramos': ['Minute 93', 'Dernière possession : précision x3', { score: c => c.last ? { x: 3 } : null }],
  'Lilian Thuram': ['Doublé de 98', 'Compte pour tous les postes ; +6 précision', { wildPos: true, score: () => ({ prec: 6 }) }],
  'Marcel Desailly': ['Le Roc', 'Chaque DEF qui compte : +30 force', { each: (c, q) => q.pos === 'DEF' ? { chips: 30 } : null }],
  'Carles Puyol': ['Capitaine', 'Chaque joueur du FC Barcelone qui compte : précision x1,3', { each: (c, q) => q.club === 'FC Barcelone' ? { x: 1.3 } : null }],
  'Alessandro Nesta': ['Tacle parfait', 'Mur -15 %', { wall: 0.85 }],
  'Philipp Lahm': ['Polyvalent', 'Compte toujours ; +5 précision', { always: true, score: () => ({ prec: 5 }) }],
  'Kalidou Koulibaly': ['Mur de Naples', 'Se déclenche 2 fois', { retrig: (c, q, p) => q === p ? 1 : 0 }],
  'Frank Lampard': ['Super Frank', '+10 précision si un MIL et un ATT comptent', { score: c => c.sc.some(q => q.pos === 'MIL') && c.sc.some(q => q.pos === 'ATT') ? { prec: 10 } : null }],
  'Patrick Vieira': ['Invincibles', 'Chaque joueur d\'Arsenal qui compte : précision x1,4', { each: (c, q) => q.club === 'Arsenal' ? { x: 1.4 } : null }],
  'Carlos Valderrama': ['El Pibe', 'Précision x2 si 5 joueurs comptent', { score: c => c.sc.length >= 5 ? { x: 2 } : null }],
  'Gennaro Gattuso': ['Ringhio', 'Chaque joueur Pressing qui compte : +4 précision', { each: (c, q) => q.styles.includes('Pressing') ? { prec: 4 } : null }],
  'Clarence Seedorf': ['Quatre étoiles', '+4 précision par club différent parmi ceux qui comptent', { score: c => ({ prec: 4 * new Set(c.sc.map(q => q.club)).size }) }],
  'Jean-Pierre Papin': ['Papinade', 'Ligne : précision x2,5', { score: c => c.move === 'ligne' ? { x: 2.5 } : null }],
  'Didier Drogba': ['Munich 2012', 'Dernière possession : se déclenche 3 fois', { retrig: (c, q, p) => q === p && c.last ? 2 : 0 }],
  "Samuel Eto'o": ['Triplé', '+10 force par victoire de la saison', { fadd: c => 10 * c.wins }],
  'George Weah': ['Mister George', 'Compte pour toutes les nations', { wildNat: true, score: () => ({ prec: 4 }) }],
  'Alan Shearer': ['Bras levé', 'Chaque Anglais qui compte : +6 précision', { each: (c, q) => q.nat === 'Angleterre' ? { prec: 6 } : null }],
  'Antoine Griezmann': ['Célébration', 'Chaque Français ou joueur de l\'Atlético qui compte : +4 précision', { each: (c, q) => q.nat === 'France' || q.club === 'Atlético Madrid' ? { prec: 4 } : null }],
  'Achraf Hakimi': ['Fusée', '1re action du match : sa force x5', { fmul: (c) => c.first ? 5 : 1 }],
  'Neymar': ['Simulation', 'Mur -10 % et +1 changement après l\'action', { wall: 0.9, changes: 1 }],
};

function slug(s) { return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }
function price(r) { return Math.max(1, Math.round(((r - 55) ** 2) / 60 * 2) / 2); }
function salary(r) { return Math.max(0.2, Math.round(price(r) * 0.035 * 10) / 10); }

const PLAYERS = {}, POWER_FX = {};
// Stars : force de 100 à 60 selon leur note, rares et puissantes grâce à leur pouvoir.
const starRank = STARS.map(x => x[2]).map((r, i) => [r, i]).sort((a, b) => b[0] - a[0] || a[1] - b[1]).map(x => x[1]);
STARS.forEach(([name, pos, r, club, nat, dec, styles], i) => {
  const id = slug(name);
  const pw = POWERS[name];
  const f = Math.round(100 - starRank.indexOf(i) * 40 / (STARS.length - 1));
  PLAYERS[id] = { id, name, pos, r, f, club, nat, dec, styles, star: !!pw, price: price(r), salary: salary(r), power: pw ? { name: pw[0], desc: pw[1] } : null };
  if (pw) POWER_FX[id] = pw[2];
});
// Joueurs classiques : force de 10 à 90, répartie à parts à peu près égales.
const rOf = f => Math.round(62 + 34 * Math.log10(f / 10));
CLASSICS.forEach(([name, pos, club, nat, dec, f, styles]) => {
  let id = slug(name);
  if (PLAYERS[id]) id += '-' + slug(nat);
  const pr = Math.max(1, Math.round(f / 4) / 1);
  PLAYERS[id] = { id, name, pos, r: rOf(f), f, club, nat, dec, styles, star: false, classic: true, price: pr, salary: f <= 30 ? 0.1 : Math.round(pr * 0.035 * 10) / 10 };
});

// ===== Paliers de nations (nombre de joueurs connus) =====
const NATION_TIER = {};
['France', 'Angleterre', 'Espagne', 'Italie', 'Brésil'].forEach(n => NATION_TIER[n] = 'top');
['Allemagne', 'Pays-Bas', 'Portugal', 'Argentine', 'Belgique', 'Croatie', 'Uruguay', 'URSS', 'Pologne'].forEach(n => NATION_TIER[n] = 't20');
['Suède', 'Danemark', 'Turquie', 'Tchéquie', 'Colombie', 'Mexique', 'Sénégal', 'Cameroun', "Côte d'Ivoire", 'Nigéria'].forEach(n => NATION_TIER[n] = 't15');
['Serbie', 'Écosse', 'Irlande', 'Suisse', 'États-Unis', 'Ghana', 'Maroc', 'Algérie', 'Égypte', 'Japon', 'Corée du Sud',
  'Norvège', 'Hongrie', 'Libéria', 'Ukraine', 'Irlande du Nord', 'Mali'].forEach(n => NATION_TIER[n] = 't10');
const TOP_NATIONS = Object.keys(NATION_TIER).filter(n => NATION_TIER[n] === 'top');
const CONTINENTS = {
  afrique: { name: 'Afrique', nats: ['Sénégal', 'Cameroun', "Côte d'Ivoire", 'Nigéria', 'Ghana', 'Maroc', 'Algérie', 'Égypte', 'Libéria', 'Mali'] },
  amsud: { name: 'Amérique du Sud', nats: ['Brésil', 'Argentine', 'Uruguay', 'Colombie'] },
  est: { name: 'Europe de l\'Est', nats: ['URSS', 'Ukraine', 'Pologne', 'Tchéquie', 'Serbie', 'Croatie', 'Hongrie'] },
  asie: { name: 'Asie', nats: ['Japon', 'Corée du Sud', 'Turquie'] },
  amnord: { name: 'Amérique du Nord', nats: ['États-Unis', 'Mexique'] },
};


// ===== Combinaisons : comme les mains du poker, la nation fait la couleur et le poste la valeur =====
// Toutes sont connues dès le départ et montent de niveau. On demande toujours « au moins », jamais « exactement ».
// up : ce que chaque niveau ajoute (base, précision).
const POSTES = ['GAR', 'DEF', 'MIL', 'ATT'];
const MOVES = {
  frappe: { tier: 'base', name: 'Frappe', rank: 0, base: 10, prec: 1, up: [10, 1], desc: 'Seul ton joueur le plus fort compte', ex: 'N\'importe quel joueur' },
  paire: { tier: 'base', name: 'Compatriotes', rank: 1, base: 20, prec: 2, up: [15, 1], desc: 'Au moins 2 joueurs du même pays', ex: '2 Français' },
  deuxp: { tier: 'commun', name: 'Deux paires', rank: 2, base: 40, prec: 2, up: [20, 1], desc: '2 joueurs d\'un pays et 2 d\'un autre', ex: '2 Français et 2 Italiens' },
  ligne: { tier: 'commun', name: 'Ligne', rank: 3, base: 50, prec: 3, up: [20, 2], desc: 'Au moins 3 joueurs du même poste', ex: '3 défenseurs, de n\'importe quel pays' },
  trio: { tier: 'commun', name: 'Sélection', rank: 4, base: 70, prec: 3, up: [25, 2], desc: 'Au moins 3 joueurs du même pays', ex: '3 Brésiliens' },
  montee: { tier: 'rare', name: 'Montée', rank: 5, base: 80, prec: 4, up: [30, 3], desc: 'Un GAR, un DEF, un MIL et un ATT', ex: 'Les 4 postes, tous les joueurs comptent' },
  full: { tier: 'rare', name: 'Ossature', rank: 6, base: 100, prec: 4, up: [30, 2], desc: '3 joueurs d\'un pays et 2 d\'un autre', ex: '3 Espagnols et 2 Anglais' },
  carre: { tier: 'epique', name: 'Bloc national', rank: 7, base: 150, prec: 7, up: [40, 3], desc: 'Au moins 4 joueurs du même pays', ex: '4 Italiens' },
  equipe: { tier: 'epique', name: 'Équipe nationale', rank: 8, base: 200, prec: 8, up: [40, 3], desc: '5 joueurs du même pays', ex: '5 Français' },
  royale: { tier: 'legende', name: 'Montée nationale', rank: 9, base: 300, prec: 12, up: [50, 4], desc: 'Les 4 postes, tous du même pays', ex: 'GAR, DEF, MIL et ATT argentins' },
};
const MOVE_KEYS = Object.keys(MOVES);
const MOVE_SLOTS = MOVE_KEYS.length;
const moveBase = (k, lv) => MOVES[k].base + MOVES[k].up[0] * lv;
const movePrec = (k, lv) => MOVES[k].prec + MOVES[k].up[1] * lv;
/** Prix d'une séance d'entraînement (un niveau de plus) au mercato. */
function movePrice(k) { return 3 + Math.floor(MOVES[k].rank / 2); }

/**
 * Meilleure combinaison d'un groupe de joueurs. opt : { wildNat, wildPos (ensembles d'id), three (Montée à 3 postes) }.
 * Retourne { move, idx } : idx = indices des joueurs qui comptent.
 */
function detect(ps, opt = {}) {
  const wn = opt.wildNat || new Set(), wp = opt.wildPos || new Set(), need = opt.three ? 3 : 4, n = ps.length;
  if (!n) return null;
  const natsOf = p => wn.has(p.id) ? [...new Set(ps.filter(q => !wn.has(q.id)).map(q => q.nat).concat(p.nat))] : [p.nat];
  const posOf = p => wp.has(p.id) ? POSTES : [p.pos];
  const choices = ps.map(p => natsOf(p).flatMap(nat => posOf(p).map(pos => [nat, pos])));
  let best = null;
  const test = asg => {
    const byNat = {}, byPos = {};
    asg.forEach(([nat, pos], i) => { (byNat[nat] = byNat[nat] || []).push(i); (byPos[pos] = byPos[pos] || []).push(i); });
    const g = Object.values(byNat).sort((a, b) => b.length - a.length), l = Object.values(byPos).sort((a, b) => b.length - a.length);
    const postes = idx => new Set(idx.map(i => asg[i][1])).size;
    const all = ps.map((_, i) => i);
    const royal = g.find(x => postes(x) >= need);
    if (royal) return ['royale', royal];
    if (n === 5 && g[0].length === 5) return ['equipe', all];
    if (g[0].length >= 4) return ['carre', g[0]];
    if (g[0].length >= 3 && g[1] && g[1].length >= 2) return ['full', g[0].concat(g[1])];
    if (Object.keys(byPos).length >= need) return ['montee', all];
    if (g[0].length >= 3) return ['trio', g[0]];
    if (l[0].length >= 3) return ['ligne', l[0]];
    if (g[0].length >= 2 && g[1] && g[1].length >= 2) return ['deuxp', g[0].concat(g[1])];
    if (g[0].length >= 2) return ['paire', g[0]];
    let top = 0; ps.forEach((p, i) => { if (p.f > ps[top].f) top = i; });
    return ['frappe', [top]];
  };
  const rec = (i, asg) => {
    if (i === n) { const [k, idx] = test(asg); if (!best || MOVES[k].rank > MOVES[best.move].rank) best = { move: k, idx: idx.slice().sort((a, b) => a - b) }; return; }
    choices[i].forEach(ch => { asg.push(ch); rec(i + 1, asg); asg.pop(); });
  };
  rec(0, []);
  return best;
}

// ===== Tirage de départ : 14 classiques modestes venus de 4 pays =====
const STARTER = { GAR: 2, DEF: 4, MIL: 4, ATT: 4 };
const isStarterPick = p => p.classic && p.f <= 40;
/** Effectif de départ : 4 pays tirés au sort, pour que les combinaisons de nation soient jouables tout de suite. */
function drawStarters(unlocked = []) {
  const pool = Object.values(PLAYERS).filter(isStarterPick);
  const count = {}; pool.forEach(p => count[p.nat] = (count[p.nat] || 0) + 1);
  const nats = shuffle(Object.keys(count).filter(n => count[n] >= 5)).slice(0, 4);
  const out = [];
  Object.entries(STARTER).forEach(([pos, k]) => {
    const mine = shuffle(pool.filter(p => nats.includes(p.nat) && p.pos === pos)).map(p => p.id);
    const more = shuffle(Object.values(PLAYERS).filter(p => p.classic && p.f <= 50 && nats.includes(p.nat) && p.pos === pos && !mine.includes(p.id))).map(p => p.id);
    const rest = shuffle(pool.filter(p => p.pos === pos && !nats.includes(p.nat))).map(p => p.id);
    out.push(...mine.concat(more, rest).slice(0, k));
  });
  const mine = shuffle(unlocked.filter(id => PLAYERS[id] && !out.includes(id)));
  if (mine.length && rng() < 0.5) {
    const p = PLAYERS[mine[0]], same = out.filter(id => PLAYERS[id].pos === p.pos);
    out[out.indexOf(pick(same))] = p.id;
  }
  return out;
}
function autoStarter() { return drawStarters(); }

// ===== Entraîneurs célèbres (jokers) =====
// card(c, q) : effet pour chaque joueur q qui compte (à chaque déclenchement) ; retrig(c, q) : déclenchements en plus ;
// after(c) : effet une fois les joueurs comptés. Les entraîneurs agissent de gauche à droite.
// unlock : null = disponible dès le début ; 'boss:<règle>' = battre ce club ; 'feat:<exploit>'
const has = (q, s) => q.styles.includes(s);
const mate = (c, q, key) => c.ps.filter(o => o !== q && o[key] === q[key]).length > 0;
const STAFF = {
  prepa: { tier: 'commun', name: 'Felix Magath', role: 'Préparateur physique', desc: '+1 joueur en main', cost: 5 },
  kine: { tier: 'commun', name: 'Claudio Ranieri', role: 'Le Tinkerman', desc: '+1 changement par match', cost: 4 },
  comm: { tier: 'commun', name: 'Guy Roux', role: 'Le gestionnaire', desc: '+4 M€ à chaque victoire', cost: 5 },
  adjoint: { tier: 'commun', name: 'Diego Simeone', role: 'Le Cholo', desc: 'Chaque DEF qui compte : +4 précision', cost: 5, card: (c, q) => q.pos === 'DEF' ? { prec: 4 } : null },
  gk: { tier: 'commun', name: 'Fabio Capello', role: 'Don Fabio', desc: 'Les GAR qui comptent se déclenchent 2 fois', cost: 5, retrig: (c, q) => q.pos === 'GAR' ? 1 : 0 },
  coachatt: { tier: 'commun', name: 'Zdeněk Zeman', role: 'Le 4-3-3 fou', desc: 'Chaque ATT qui compte : +30 force', cost: 5, card: (c, q) => q.pos === 'ATT' ? { chips: 30 } : null },
  video: { tier: 'commun', name: 'Marcelo Bielsa', role: 'El Loco', desc: 'Le mur adverse baisse de 15 %', cost: 6 },
  psy: { tier: 'commun', name: 'Bill Shankly', role: 'Le meneur d\'hommes', desc: 'Chaque star qui compte : +6 précision', cost: 5, card: (c, q) => q.star ? { prec: 6 } : null },
  scout: { tier: 'commun', name: 'Harry Redknapp', role: 'Le roi du mercato', desc: '+2 précision par joueur recruté cette saison', cost: 5, after: c => c.G.signed ? { prec: 2 * c.G.signed } : null },
  domenech: { tier: 'commun', name: 'Raymond Domenech', role: 'L\'astrologue', desc: 'À chaque match, un poste tiré au sort : ses joueurs qui comptent donnent +6 précision', cost: 4, card: (c, q) => q.pos === c.m.astro ? { prec: 6 } : null },
  houllier: { tier: 'commun', name: 'Gérard Houllier', role: 'Le professeur', desc: 'Chaque joueur qui compte avec un coéquipier de club dans l\'action : +6 précision', cost: 5, card: (c, q) => mate(c, q, 'club') ? { prec: 6 } : null },
  rehhagel: { tier: 'commun', name: 'Otto Rehhagel', role: 'Rehhakles', desc: 'Chaque joueur hors des 5 grandes nations qui compte : +5 précision', cost: 5, unlock: 'boss:grece04', card: (c, q) => !TOP_NATIONS.includes(q.nat) ? { prec: 5 } : null },
  hodgson: { tier: 'commun', name: 'Roy Hodgson', role: 'Le vieux sage', desc: 'Chaque joueur qui compte avec un joueur de la même décennie dans l\'action : +5 précision', cost: 4, card: (c, q) => mate(c, q, 'dec') ? { prec: 5 } : null },
  aragones: { tier: 'commun', name: 'Luis Aragonés', role: 'Le sage d\'Hortaleza', desc: 'Chaque joueur Technique qui compte : +5 précision', cost: 5, unlock: 'boss:espagne08', card: (c, q) => has(q, 'Technique') ? { prec: 5 } : null },
  bora: { tier: 'commun', name: 'Bora Milutinović', role: 'Le globe-trotter', desc: 'Les sélectionneurs et fédérations coûtent 3 M€ de moins', cost: 4 },
  eriksson: { tier: 'commun', name: 'Sven-Göran Eriksson', role: 'Le diplomate', desc: 'Booster Consignes : tu gardes 2 cartes au lieu d\'une', cost: 4 },
  deschamps: { tier: 'commun', name: 'Didier Deschamps', role: 'Le capitaine', desc: 'Chaque Leader qui compte : +8 précision', cost: 5, card: (c, q) => has(q, 'Leader') ? { prec: 8 } : null },
  herrera: { tier: 'commun', name: 'Helenio Herrera', role: 'Le Mage', desc: 'Chaque joueur Physique qui compte : +40 force', cost: 5, unlock: 'boss:inter65', card: (c, q) => has(q, 'Physique') ? { chips: 40 } : null },
  mental: { tier: 'rare', name: 'Carlo Ancelotti', role: 'Le calme', desc: '+1 possession par match', cost: 8, unlock: 'feat:campagne' },
  cf: { tier: 'rare', name: 'Ronald Koeman', role: 'Le canonnier', desc: 'Les Spécialistes qui comptent se déclenchent 2 fois', cost: 8, unlock: 'feat:cpa', retrig: (c, q) => has(q, 'Spécialiste') ? 1 : 0 },
  jeunes: { tier: 'rare', name: 'Louis van Gaal', role: 'Le formateur', desc: 'Les joueurs de ton tirage de départ ont force x3', cost: 7, unlock: 'boss:ajax95' },
  kop: { tier: 'rare', name: 'Jürgen Klopp', role: 'Heavy metal', desc: '+3 précision par victoire cette saison', cost: 7, unlock: 'boss:klopp', after: c => c.wins ? { prec: 3 * c.wins } : null },
  stat: { tier: 'rare', name: 'Thomas Tuchel', role: 'Le data-coach', desc: '+10 force par but marqué cette saison', cost: 8, unlock: 'feat:buts', after: c => c.goals ? { chips: 10 * c.goals } : null },
  tacticien: { tier: 'rare', name: 'Arrigo Sacchi', role: 'Le révolutionnaire', desc: 'Montée et Montée nationale : précision x3', cost: 8, unlock: 'boss:sacchi', after: c => c.move === 'montee' || c.move === 'royale' ? { x: 3 } : null },
  hitzfeld: { tier: 'rare', name: 'Ottmar Hitzfeld', role: 'Le général', desc: 'Entraînements : la combinaison monte de 2 niveaux', cost: 8, unlock: 'boss:bayern01' },
  lippi: { tier: 'rare', name: 'Marcello Lippi', role: 'Le cigare', desc: 'Deux paires et Ossature : précision x3', cost: 8, unlock: 'boss:juve96', after: c => c.move === 'deuxp' || c.move === 'full' ? { x: 3 } : null },
  benitez: { tier: 'rare', name: 'Rafael Benítez', role: 'Istanbul', desc: 'Si tu n\'as pas marqué à la mi-match : +2 possessions', cost: 8, unlock: 'boss:liverpool05' },
  heynckes: { tier: 'rare', name: 'Jupp Heynckes', role: 'Osram', desc: 'Précision x(1 + 0,2 par entraîneur dans ton staff)', cost: 9, unlock: 'boss:bayern13', after: c => ({ x: 1 + 0.2 * c.G.staff.length }) },
  conte: { tier: 'rare', name: 'Antonio Conte', role: 'L\'intensité', desc: 'Chaque joueur Pressing qui compte : précision x1,3', cost: 8, unlock: 'boss:chelsea17', card: (c, q) => has(q, 'Pressing') ? { x: 1.3 } : null },
  luisenrique: { tier: 'rare', name: 'Luis Enrique', role: 'Le MSN', desc: 'Chaque joueur Vitesse qui compte : précision x1,3', cost: 9, unlock: 'boss:barca15', card: (c, q) => has(q, 'Vitesse') ? { x: 1.3 } : null },
  emery: { tier: 'rare', name: 'Unai Emery', role: 'Roi de la coupe', desc: 'Matchs de coupe (match 4 et après) : précision x2', cost: 8, unlock: 'boss:seville16', after: c => c.G.stage >= 3 ? { x: 2 } : null },
  selection: { tier: 'epique', name: 'Aimé Jacquet', role: 'Champion 98', desc: 'Si au moins 2 joueurs comptent et qu\'ils sont tous du même pays : précision x2,5', cost: 12, unlock: 'boss:france98', after: c => c.sc.length >= 2 && new Set(c.sc.map(q => q.nat)).size === 1 ? { x: 2.5 } : null },
  mecene: { tier: 'epique', name: 'José Mourinho', role: 'The Special One', desc: 'Précision x(1 + budget / 20), jusqu\'à x3', cost: 13, unlock: 'boss:mourinho', after: c => c.G.budget > 0 ? { x: Math.min(3, 1 + c.G.budget / 20) } : null },
  ultras: { tier: 'epique', name: 'Alex Ferguson', role: 'Fergie time', desc: 'Dernière possession : précision x4', cost: 11, unlock: 'boss:ferguson', after: c => c.last ? { x: 4 } : null },
  ds: { tier: 'epique', name: 'Vicente del Bosque', role: 'Le marquis', desc: 'Les stars qui comptent se déclenchent 2 fois', cost: 13, unlock: 'boss:ancelotti', retrig: (c, q) => q.star ? 1 : 0 },
  michels: { tier: 'epique', name: 'Rinus Michels', role: 'Football total', desc: 'Montée et Montée nationale : 3 postes différents suffisent', cost: 12, unlock: 'boss:ajax71' },
  trapattoni: { tier: 'epique', name: 'Giovanni Trapattoni', role: 'Il Trap', desc: 'Chaque DEF qui compte : précision x1,5', cost: 12, unlock: 'boss:juve85', card: (c, q) => q.pos === 'DEF' ? { x: 1.5 } : null },
  paisley: { tier: 'epique', name: 'Bob Paisley', role: 'Le grand-père', desc: 'Chaque joueur qui compte avec un coéquipier de club dans l\'action : précision x1,5', cost: 13, unlock: 'boss:liverpool81', card: (c, q) => mate(c, q, 'club') ? { x: 1.5 } : null },
  happel: { tier: 'epique', name: 'Ernst Happel', role: 'Le taciturne', desc: 'Première action de chaque match : précision x4', cost: 11, unlock: 'boss:hambourg83', after: c => c.first ? { x: 4 } : null },
  mister: { tier: 'legende', name: 'Pep Guardiola', role: 'Le philosophe', desc: 'Précision x(1 + 0,1 par but de la saison)', cost: 18, unlock: 'boss:guardiola', after: c => ({ x: 1 + 0.1 * c.goals }) },
  monde: { tier: 'legende', name: 'Arsène Wenger', role: 'Le professeur', desc: 'Précision multipliée par le nombre de pays dans l\'action', cost: 16, unlock: 'boss:arsenal04', after: c => ({ x: new Set(c.ps.map(q => q.nat)).size }) },
  lobanovski: { tier: 'legende', name: 'Valeri Lobanovski', role: 'Le scientifique', desc: 'Tous les joueurs qui comptent se déclenchent 2 fois', cost: 17, unlock: 'boss:kiev86', retrig: () => 1 },
  poucet: { tier: 'epique', name: 'Petit poucet', role: 'Sélectionneur outsider', desc: 'Chaque joueur hors des 5 grandes nations qui compte : précision x1,5', cost: 12, group: 'special', card: (c, q) => !TOP_NATIONS.includes(q.nat) ? { x: 1.5 } : null },
};
// Sélectionneurs et fédérations : un par nation, plus rares et plus forts pour les petites nations.
const SEL_TIER = { top: ['commun', 1.2, 6, 3], t20: ['commun', 1.3, 6, 4], t15: ['rare', 1.5, 8, 5], t10: ['epique', 2, 10, 6] };
Object.entries(NATION_TIER).forEach(([nat, t]) => {
  const [tier, mult, cost, plus] = SEL_TIER[t], s = slug(nat);
  STAFF['sel-' + s] = { tier, name: 'Sélectionneur ' + nat, role: 'Sélectionneur', desc: `Chaque joueur de nationalité ${nat} qui compte : précision x${String(mult).replace('.', ',')}`, cost, group: 'sel', nat, mult, card: (c, q) => q.nat === nat ? { x: mult } : null };
  STAFF['fed-' + s] = { tier: 'commun', name: 'Fédération ' + nat, role: 'Fédération', desc: `Chaque joueur de nationalité ${nat} qui compte : +${plus} précision`, cost: 4, group: 'fed', nat, card: (c, q) => q.nat === nat ? { prec: plus } : null };
});
Object.entries(CONTINENTS).forEach(([k, c0]) => {
  STAFF['cont-' + k] = { tier: 'commun', name: 'Sélectionneur ' + c0.name, role: 'Sélectionneur continental', desc: `Chaque joueur de la zone ${c0.name} qui compte : +30 force`, cost: 5, group: 'cont', nats: c0.nats, card: (c, q) => c0.nats.includes(q.nat) ? { chips: 30 } : null };
});
Object.values(STAFF).forEach(s => { if (s.unlock === undefined) s.unlock = null; });
const STAFF_SLOTS = 5;
/** Comment débloquer un entraîneur, en clair. */
function unlockText(k) {
  const u = STAFF[k].unlock;
  if (!u) return 'Disponible dès le début';
  if (u.startsWith('boss:')) return 'Battre ' + RULES[u.slice(5)].club;
  return { 'feat:campagne': 'Gagner une campagne', 'feat:cpa': 'Marquer 10 buts sur une Frappe', 'feat:buts': 'Marquer 30 buts en une saison' }[u];
}
function staffCost(G, k) { const s = STAFF[k]; return s.cost - (hasStaff(G, 'bora') && (s.group === 'sel' || s.group === 'fed') ? 3 : 0); }

// ===== Consignes à usage unique (30) =====
const ITEMS = {
  pressing: { name: 'Pressing haut', desc: 'Mur -20 % pour la prochaine action', cost: 3 },
  blocbas: { name: 'Bloc bas', desc: 'L\'adversaire marque 1 but de moins, tu perds 2 possessions', cost: 4 },
  coaching: { name: 'Coaching gagnant', desc: '+1 possession', cost: 4 },
  tactique: { name: 'Changement tactique', desc: '+1 changement', cost: 2 },
  remontada: { name: 'Remontada', desc: 'Précision x2 pour la prochaine action', cost: 5 },
  recup: { name: 'Séance vidéo', desc: 'La prochaine combinaison jouée gagne 1 niveau, pour toute la partie', cost: 4 },
  ballonlong: { name: 'Ballon long', desc: '+100 force pour la prochaine action', cost: 2 },
  profondeur: { name: 'Appel en profondeur', desc: 'Les ATT de la prochaine action ont force x2', cost: 3 },
  defhaute: { name: 'Défense haute', desc: 'Les DEF de la prochaine action ont force x2', cost: 3 },
  losange: { name: 'Milieu en losange', desc: 'Les MIL de la prochaine action ont force x2', cost: 3 },
  volant: { name: 'Gardien volant', desc: 'Le GAR de la prochaine action a force x3', cost: 3 },
  capitaine: { name: 'Capitaine courage', desc: 'Le joueur le plus fort de la prochaine action a force x3', cost: 3 },
  chapeau: { name: 'Coup du chapeau', desc: 'Si la prochaine action marque, elle compte 1 but de plus', cost: 4 },
  causerie: { name: 'Causerie', desc: '+5 précision pour toutes les actions du match', cost: 3 },
  vestiaire: { name: 'Vestiaire soudé', desc: '+3 précision par joueur qui compte, pour la prochaine action', cost: 4 },
  pluie: { name: 'Pluie battante', desc: 'Mur -30 % pour la prochaine action, mais précision x0,8', cost: 3 },
  additionnel: { name: 'Temps additionnel', desc: '+2 possessions', cost: 5 },
  horsjeu: { name: 'Hors-jeu bien joué', desc: 'L\'adversaire annonce 1 but de moins', cost: 5 },
  faute: { name: 'Faute tactique', desc: 'L\'adversaire annonce 1 but de moins, mais mur +15 % jusqu\'à la fin du match', cost: 2 },
  express: { name: 'Recrutement express', desc: 'Pioche 2 cartes de plus', cost: 2 },
  rotation: { name: 'Rotation', desc: 'Remets ta main dans le paquet et pioche une nouvelle main', cost: 2 },
  derby: { name: 'Jour de derby', desc: 'Les joueurs qui comptent se déclenchent 2 fois, pour la prochaine action', cost: 5 },
  hymne: { name: 'Hymne national', desc: 'Tous les joueurs de la prochaine action comptent', cost: 3 },
  prime: { name: 'Prime de match', desc: 'Si tu gagnes ce match, +6 M€', cost: 1 },
  videoadv: { name: 'Vidéo de l\'adversaire', desc: 'Le mur s\'use deux fois plus jusqu\'à la fin du match', cost: 4 },
  tab: { name: 'Tir au but', desc: 'Si la prochaine action n\'a qu\'un joueur, précision x5', cost: 4 },
  presstout: { name: 'Pressing tout terrain', desc: 'Mur -10 % jusqu\'à la fin du match', cost: 4 },
  double: { name: 'Doublé', desc: 'Précision x1,5 pour les 2 prochaines actions', cost: 6 },
  sangfroid: { name: 'Sang-froid', desc: 'Les joueurs de la prochaine action reviennent dans ta main', cost: 3 },
  douzieme: { name: 'Le 12e homme', desc: 'Dernière possession du match : précision x3', cost: 5 },
};

// ===== Améliorations de joueurs (booster Préparation) : comme les cartes améliorées de Balatro =====
// Une fois par joueur, sauf Musculation qui se cumule. tag : l'étiquette affichée sur la carte.
const UPGRADES = {
  muscu: { name: 'Musculation', tag: '+25', desc: '+25 force, cumulable', f: 25, stack: true },
  vision: { name: 'Vision du jeu', tag: '+5', desc: '+5 précision quand il compte', prec: 5 },
  brassard: { name: 'Brassard', tag: 'x1,5', desc: 'Précision x1,5 quand il compte', x: 1.5 },
  binat: { name: 'Double nationalité', tag: 'PAYS', desc: 'Compte pour toutes les nations', wildNat: true },
  poly: { name: 'Polyvalence', tag: 'POSTE', desc: 'Compte pour tous les postes', wildPos: true },
  titu: { name: 'Titulaire', tag: 'TITU', desc: 'Compte toujours, même hors combinaison', always: true },
  bis: { name: 'Régularité', tag: 'BIS', desc: 'Se déclenche 2 fois', retrig: 1 },
};
/** Améliorations d'un joueur dans la partie : { muscu: 2, brassard: 1, ... }. */
const upsOf = (G, id) => (G && G.up && G.up[id]) || {};
function canUpgrade(G, id, k) { return !!PLAYERS[id] && G.squad.includes(id) && (UPGRADES[k].stack || !upsOf(G, id)[k]); }
function upgrade(G, id, k) {
  if (!canUpgrade(G, id, k)) return false;
  G.up = G.up || {}; const u = G.up[id] = G.up[id] || {}; u[k] = (u[k] || 0) + 1; return true;
}

// ===== Règles de match et clubs légendaires à battre =====
const RULES = {
  catenaccio: { name: 'Catenaccio', desc: 'Les attaquants ne comptent que la moitié de leur force' },
  gelee: { name: 'Pelouse gelée', desc: 'Les stars perdent leur pouvoir' },
  arbitre: { name: 'Arbitre tatillon', desc: 'Une action à 5 joueurs : le plus fort est exclu du match' },
  derby: { name: 'Derby bouillant', desc: 'Mur +20 %' },
  grace: { name: 'Gardien en état de grâce', desc: 'Ton premier but est annulé' },
  // clubs légendaires (boss des campagnes) : les battre débloque leur entraîneur
  ferguson: { club: 'Manchester United 1999', kit: 'Manchester United', unlock: 'ultras', name: 'Fergie time', desc: 'L\'adversaire annonce 1 but de plus' },
  ancelotti: { club: 'Real Madrid 2002', kit: 'Real Madrid', unlock: 'ds', name: 'Galactiques', desc: 'Les niveaux de tes combinaisons ne comptent pas' },
  sacchi: { club: 'AC Milan 1989', kit: 'AC Milan', unlock: 'tacticien', name: 'Pressing tout terrain', desc: 'Le mur ne s\'use qu\'à moitié' },
  klopp: { club: 'Liverpool 2019', kit: 'Liverpool', unlock: 'kop', name: 'Gegenpressing', desc: '1 joueur de moins en main et 1 changement de moins' },
  guardiola: { club: 'FC Barcelone 2011', kit: 'FC Barcelone', unlock: 'mister', name: 'Confiscation du ballon', desc: 'Tu as 2 possessions de moins' },
  mourinho: { club: 'Inter 2010', kit: 'Inter Milan', unlock: 'mecene', name: 'Bus garé', desc: 'Mur +50 %, mais il n\'annonce que 2 buts' },
  simeone: { club: 'Atlético Madrid 2014', kit: 'Atlético Madrid', unlock: 'adjoint', name: 'Cholismo', desc: 'Les attaquants ne comptent que la moitié de leur force' },
  inter65: { club: 'Inter 1965', kit: 'Inter Milan', unlock: 'herrera', name: 'Verrou', desc: 'Ta première action ne peut pas marquer' },
  ajax71: { club: 'Ajax 1971', kit: 'Ajax', unlock: 'michels', name: 'Football total', desc: 'Ligne et Montée : précision divisée par 2' },
  liverpool81: { club: 'Liverpool 1981', kit: 'Liverpool', unlock: 'paisley', name: 'Anfield', desc: 'Le mur ne s\'use pas tant que tu n\'as pas marqué' },
  hambourg83: { club: 'Hambourg 1983', kit: 'Hambourg', unlock: 'happel', name: 'Pressing autrichien', desc: 'Les GAR et DEF ne comptent jamais' },
  juve85: { club: 'Juventus 1985', kit: 'Juventus', unlock: 'trapattoni', name: 'Le Trap', desc: 'Sans DEF dans l\'action : précision divisée par 2' },
  kiev86: { club: 'Dynamo Kiev 1986', kit: 'Dynamo Kiev', unlock: 'lobanovski', name: 'Football scientifique', desc: 'Une combinaison déjà jouée dans le match ne marque plus' },
  ajax95: { club: 'Ajax 1995', kit: 'Ajax', unlock: 'jeunes', name: 'Les gamins', desc: 'Les stars ont force divisée par deux' },
  juve96: { club: 'Juventus 1996', kit: 'Juventus', unlock: 'lippi', name: 'Rigueur', desc: 'Aucun changement autorisé' },
  bayern01: { club: 'Bayern 2001', kit: 'Bayern Munich', unlock: 'hitzfeld', name: 'Kahn dans les cages', desc: 'Un tir qui dépasse le mur de moins de 20 % est arrêté' },
  liverpool05: { club: 'Liverpool 2005', kit: 'Liverpool', unlock: 'benitez', name: 'Istanbul', desc: 'Tu dois mener de 2 buts pour gagner' },
  bayern13: { club: 'Bayern 2013', kit: 'Bayern Munich', unlock: 'heynckes', name: 'Triplette', desc: 'Le mur remonte de 50 % après chacun de tes buts' },
  barca15: { club: 'FC Barcelone 2015', kit: 'FC Barcelone', unlock: 'luisenrique', name: 'MSN', desc: 'L\'adversaire annonce 3 buts, mais le mur baisse de 20 %' },
  seville16: { club: 'Séville 2016', kit: 'Séville', unlock: 'emery', name: 'Roi de la coupe', desc: 'Les consignes sont interdites pendant ce match' },
  chelsea17: { club: 'Chelsea 2017', kit: 'Chelsea', unlock: 'conte', name: 'Défense à trois', desc: 'Actions de moins de 3 joueurs : précision divisée par 2' },
  arsenal04: { club: 'Arsenal 2004', kit: 'Arsenal', unlock: 'monde', name: 'Invincibles', desc: 'Le mur ne s\'use pas du tout' },
  grece04: { club: 'Grèce 2004', nation: 'Grèce', unlock: 'rehhagel', name: 'Miracle', desc: 'Mur divisé par deux, mais tu n\'as que 3 possessions' },
  espagne08: { club: 'Espagne 2008', nation: 'Espagne', unlock: 'aragones', name: 'Tiki-taka', desc: 'Les actions de 1 ou 2 joueurs ne marquent pas' },
  france98: { club: 'France 1998', nation: 'France', unlock: 'selection', name: 'Stade de France', desc: 'Tes joueurs français ne peuvent pas jouer ce match' },
};
const BASE_RULES = ['catenaccio', 'gelee', 'arbitre', 'derby', 'grace'];

const OPP_CLUBS = Object.keys(CLUBS).filter(c => c !== 'Olympique');

// Murs : ils explosent comme les scores. Un but de plus chaque fois que le danger fait 10 fois le mur.
const SEASON = [
  { comp: 'Championnat', label: 'Journée 1', wall: 800, opp: 1, prime: 6 },
  { comp: 'Championnat', label: 'Journée 2', wall: 1400, opp: 1, prime: 7 },
  { comp: 'Championnat', label: 'Grande affiche', wall: 2200, opp: 2, prime: 10, boss: true },
  { comp: 'Coupe nationale', label: 'Huitième', wall: 4000, opp: 2, prime: 10 },
  { comp: 'Coupe nationale', label: 'Demi-finale', wall: 6500, opp: 2, prime: 12 },
  { comp: 'Coupe nationale', label: 'Finale', wall: 10000, opp: 2, prime: 15, boss: true },
  { comp: 'Coupe d\'Europe', label: 'Quart de finale', wall: 15000, opp: 2, prime: 16 },
  { comp: 'Coupe d\'Europe', label: 'Demi-finale', wall: 24000, opp: 3, prime: 18 },
  { comp: 'Coupe d\'Europe', label: 'Finale', wall: 40000, opp: 3, prime: 25, boss: true },
];
const roundWall = w => { const p = Math.pow(10, Math.max(1, Math.floor(Math.log10(w)) - 1)); return Math.round(w / p) * p; };
// Campagnes : comme les paquets de Balatro, de plus en plus dures, avec des clubs légendaires en boss.
// La finale garde le mur de base : la règle du boss final suffit à la corser.
function stagesFrom(mult, bosses, comps) {
  return SEASON.map((st, i) => {
    const b = i === 2 ? 0 : i === 5 ? 1 : i === 8 ? 2 : -1;
    return { ...st, comp: comps ? comps[Math.floor(i / 3)] : st.comp, wall: roundWall(st.wall * (i === 8 ? 1 : mult)), coach: b >= 0 && bosses ? bosses[b] : null };
  });
}
const CAMPAIGNS = [
  { id: 'saison', name: 'Saison classique', desc: 'Championnat, coupe nationale puis coupe d\'Europe. Règles surprises aux matchs spéciaux.', budget: 12, req: null, stages: stagesFrom(1, null) },
  { id: 'c1', name: 'Coupe des clubs champions', desc: 'Manchester United 1999, le Real des Galactiques puis le Milan de 1989. Murs +20 %.', budget: 10, req: 'saison',
    stages: stagesFrom(1.2, ['ferguson', 'ancelotti', 'sacchi'], ['Phase de groupes', 'Huitièmes et quarts', 'Dernier carré']) },
  { id: 'ldc', name: 'Ligue des champions mythique', desc: 'Liverpool 2019, le Barça 2011 puis l\'Inter 2010 en finale. Murs +30 %.', budget: 8, req: 'c1',
    stages: stagesFrom(1.3, ['klopp', 'guardiola', 'mourinho'], ['Phase de ligue', 'Huitièmes et quarts', 'Dernier carré']) },
  { id: 'pionniers', name: 'Les pionniers', desc: 'Années 60 à 80 : la Grande Inter, l\'Ajax du football total et le Liverpool de Paisley.', budget: 8, req: 'ldc',
    stages: stagesFrom(1.35, ['inter65', 'ajax71', 'liverpool81'], ['Coupe des champions 1965', 'Coupe des champions 1971', 'Coupe des champions 1981']) },
  { id: 'rideau', name: 'Le rideau de fer et la Serie A', desc: 'Années 80 : Hambourg, la Juve du Trap et le Dynamo Kiev de Lobanovski.', budget: 8, req: 'pionniers',
    stages: stagesFrom(1.4, ['hambourg83', 'juve85', 'kiev86'], ['Coupe des champions 1983', 'Coupe des champions 1985', 'Coupe des coupes 1986']) },
  { id: 'siecle', name: 'Le tournant du siècle', desc: 'Les gamins de l\'Ajax, la Juve de Lippi et le Bayern de Kahn.', budget: 8, req: 'rideau',
    stages: stagesFrom(1.45, ['ajax95', 'juve96', 'bayern01'], ['Ligue des champions 1995', 'Ligue des champions 1996', 'Ligue des champions 2001']) },
  { id: 'moderne', name: 'L\'Europe moderne', desc: 'Istanbul 2005, la triplette du Bayern et le Barça de la MSN.', budget: 8, req: 'siecle',
    stages: stagesFrom(1.5, ['liverpool05', 'bayern13', 'barca15'], ['Ligue des champions 2005', 'Ligue des champions 2013', 'Ligue des champions 2015']) },
  { id: 'outsiders', name: 'Les outsiders', desc: 'Séville, le Chelsea de Conte et les Invincibles d\'Arsenal.', budget: 8, req: 'moderne',
    stages: stagesFrom(1.55, ['seville16', 'chelsea17', 'arsenal04'], ['Ligue Europa', 'Premier League', 'Saison invaincue']) },
  { id: 'selections', name: 'Sélections légendaires', desc: 'La Grèce 2004, l\'Espagne 2008 et la France 1998, sans tes Français.', budget: 8, req: 'outsiders',
    stages: stagesFrom(1.6, ['grece04', 'espagne08', 'france98'], ['Euro 2004', 'Euro 2008', 'Coupe du monde 1998']) },
];
function campaignOf(G) { return CAMPAIGNS.find(c => c.id === (G.campaign || 'saison')) || CAMPAIGNS[0]; }
function stageOf(G, i = G.stage) { return campaignOf(G).stages[i]; }
function seasonLength(G) { return campaignOf(G).stages.length; }

// ===== Aléatoire =====
let rng = Math.random;
function setRng(f) { rng = f; }
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function pick(a) { return a[Math.floor(rng() * a.length)]; }

// ===== Partie =====
/** Nouvelle partie. opts.coaches : entraîneurs débloqués (tous si absent) ; opts.unlocked : collection de joueurs. */
function newGame(campaign = 'saison', opts = {}) {
  const G = {
    campaign, signed: 0, budget: (CAMPAIGNS.find(c => c.id === campaign) || CAMPAIGNS[0]).budget, squad: autoStarter(),
    goals: {}, staff: [], items: [], levels: {}, moves: MOVE_KEYS.slice(), stage: 0, rerolls: 0, offer: null, history: [],
    coaches: opts.coaches || null, starters: [], cpaGoals: 0, best: 0, handsPlayed: {}, up: {}, sales: 0,
  };
  G.starters = G.squad.slice();
  MOVE_KEYS.forEach(k => G.levels[k] = 0);
  return G;
}
function hasStaff(G, k) { return G.staff.includes(k); }
/** Entraîneurs que ce joueur peut croiser au mercato. */
function coachAvailable(G, k) { return !STAFF[k].unlock || !G.coaches || G.coaches.includes(k); }
const isCup = G => G.stage >= 3;
const seasonGoals = G => Object.values(G.goals).reduce((a, b) => a + b, 0);
const seasonWins = G => G.history.filter(h => h.won).length;

function handSize(G, m) { return 8 + (hasStaff(G, 'prepa') ? 1 : 0) - (m && m.rule === 'klopp' ? 1 : 0); }

function newMatch(G) {
  const s = stageOf(G);
  const natCount = {};
  G.squad.forEach(id => { const n = PLAYERS[id].nat; natCount[n] = (natCount[n] || 0) + 1; });
  const ossature = Object.entries(natCount).sort((a, b) => b[1] - a[1]).find(([, c]) => c >= 7);
  const rule = s.coach || (s.boss ? pick(BASE_RULES) : null);
  let poss = 5 + (hasStaff(G, 'mental') ? 1 : 0) + (ossature ? 1 : 0) - (rule === 'guardiola' ? 2 : 0);
  if (rule === 'grece04') poss = 3;
  const oppGoals = rule === 'mourinho' ? 2 : rule === 'barca15' ? 3 : s.opp + (rule === 'ferguson' ? 1 : 0);
  const R = rule ? RULES[rule] : null;
  const opp = R && R.club ? R.club : pick(OPP_CLUBS);
  const kit = R && R.nation ? NATIONS[R.nation].c[0] : (CLUBS[R && R.kit ? R.kit : opp] || ['#c8102e'])[0];
  let deck = shuffle(G.squad.slice());
  const out = [];
  if (rule === 'france98') { deck.filter(id => PLAYERS[id].nat === 'France').forEach(id => out.push(id)); deck = deck.filter(id => PLAYERS[id].nat !== 'France'); }
  const m = {
    stage: G.stage, prime: s.prime, opp, kit, wall: s.wall, wear: 0, oppGoals, goals: 0,
    poss, possStart: poss, changes: rule === 'juve96' ? 0 : 3 + (hasStaff(G, 'kine') ? 1 : 0) - (rule === 'klopp' ? 1 : 0),
    deck, hand: [], discard: [], out, banned: out.slice(),
    rule, nextWall: 1, nextPrec: 1,
    nx: {}, precAll: 0, wallAll: 1, wearMult: 1, doubleLeft: 0, lastPoss: 1, primeBonus: 0,
    astro: pick(POSTES), movesPlayed: [], benitezUsed: false,
    graceUsed: false, played: 0, over: null, ossature: ossature ? ossature[0] : null, log: [], best: 0,
  };
  draw(m, G);
  checkEnd(m);
  return m;
}

function draw(m, G, extra = 0) {
  const limit = (G ? handSize(G, m) : 8) + extra;
  while (m.hand.length < limit) {
    if (!m.deck.length) { if (!m.discard.length) break; m.deck = shuffle(m.discard); m.discard = []; }
    m.hand.push(m.deck.pop());
  }
  sortHand(m);
}
function sortHand(m) { m.hand.sort((a, b) => LINES[PLAYERS[a].pos] - LINES[PLAYERS[b].pos] || PLAYERS[a].nat.localeCompare(PLAYERS[b].nat) || PLAYERS[b].f - PLAYERS[a].f); }

// Le dernier mot ne suffit pas toujours : surnoms, noms composés, homonymes.
const SHORT = {
  'Cristiano Ronaldo': 'C. Ronaldo', 'Vinícius Júnior': 'Vinícius Jr', 'Juninho Pernambucano': 'Juninho', 'Lucas Leiva': 'Lucas Leiva', 'Mahmoud Trezeguet': 'M. Trezeguet',
  'Eric Maxim Choupo-Moting': 'Choupo-Moting', 'El Hadji Diouf': 'Diouf', 'Papa Bouba Diop': 'Bouba Diop', 'Pape Matar Sarr': 'P. M. Sarr', 'Juan Sebastián Verón': 'Verón',
  'Juan Román Riquelme': 'Riquelme', 'Juan Alberto Schiaffino': 'Schiaffino', 'Jon Dahl Tomasson': 'Tomasson', 'Michael Laudrup': 'M. Laudrup', 'Brian Laudrup': 'B. Laudrup',
  'Peter Schmeichel': 'Schmeichel', 'Kasper Schmeichel': 'K. Schmeichel', 'Robert Kovač': 'R. Kovač', 'Niko Kovač': 'N. Kovač', 'Kolo Touré': 'K. Touré', 'Yaya Touré': 'Y. Touré',
};
const FULL = new Set(['Roberto Carlos', 'Carlos Alberto', 'Bernardo Silva', 'Thiago Silva', 'David Silva', 'Gilberto Silva', 'Nilton Santos', 'Dani Alves', 'Bruno Alves', 'Luis Enrique', 'Rui Costa',
  'Nuno Gomes', 'Abédi Pelé', 'Luis García', 'Alex Song', 'Rigobert Song', 'Aliou Cissé', 'Papiss Cissé', 'Emiliano Martínez', 'Lautaro Martínez', 'Jackson Martínez']);
function shortName(p) {
  if (SHORT[p.name]) return SHORT[p.name];
  const parts = p.name.split(' ');
  if (parts.length === 1 || p.nat === 'Corée du Sud' || FULL.has(p.name)) return p.name;
  const last = parts.slice(1).join(' ');
  if (!homonyms) { homonyms = {}; Object.values(PLAYERS).forEach(q => { const l = q.name.split(' ').slice(1).join(' '); homonyms[l] = (homonyms[l] || 0) + 1; }); }
  return homonyms[last] > 1 ? `${parts[0][0]}. ${last}` : last;
}
let homonyms = null;
function dec1(x) { return String(Math.round(x * 100) / 100).replace('.', ','); }

function ruleWall(m) { return m.rule === 'derby' ? 1.2 : m.rule === 'mourinho' ? 1.5 : 1; }
/** Mur du moment, sans les cartes choisies. */
function wallNow(m, G) {
  let w = m.wall * ruleWall(m) * m.wallAll * (hasStaff(G, 'video') ? 0.85 : 1) * m.nextWall;
  if (m.rule === 'barca15') w *= 0.8;
  if (m.rule === 'grece04') w *= 0.5;
  if (m.rule === 'bayern13' && m.goals) w *= Math.pow(1.5, m.goals);
  return Math.max(1, Math.round(w));
}
/** Buts d'une action : 1 si le danger passe le mur, puis 1 de plus à chaque fois qu'il fait 10 fois le mur entier. */
function goalsFor(danger, need, wall) {
  if (danger < need) return 0;
  return 1 + (danger >= wall ? Math.floor(Math.log10(danger / wall) + 1e-9) : 0);
}
const fxLabel = e => e.x !== undefined ? 'précision x' + dec1(e.x) : e.prec !== undefined ? (e.prec >= 0 ? '+' : '') + dec1(e.prec) + ' précision' : '+' + Math.round(e.chips) + ' force';

/**
 * Calcul d'une action, étape par étape (pour le décompte à l'écran).
 * Retourne { move, lv, chips, prec, danger, wall, need, goals, scoring, ordered, steps, syn, fx... }.
 */
function evaluate(ids, m, G) {
  if (!ids.length) return null;
  const ps = ids.map(id => PLAYERS[id]).sort((a, b) => LINES[a.pos] - LINES[b.pos] || a.nat.localeCompare(b.nat));
  const n = ps.length, nx = m.nx || {};
  const powersOn = m.rule !== 'gelee';
  const pow = p => powersOn && POWER_FX[p.id] ? POWER_FX[p.id] : null;
  const stars = ps.filter(p => pow(p));
  const up = p => upsOf(G, p.id);
  const wildNat = new Set(ps.filter(p => (pow(p) && pow(p).wildNat) || up(p).binat).map(p => p.id));
  const wildPos = new Set(ps.filter(p => (pow(p) && pow(p).wildPos) || up(p).poly).map(p => p.id));
  const det = detect(ps, { wildNat, wildPos, three: hasStaff(G, 'michels') });
  const move = det.move;
  let sc = det.idx.map(i => ps[i]);
  // joueurs qui comptent toujours (pouvoirs, Hymne national)
  ps.forEach(p => { if (!sc.includes(p) && (nx.all || (pow(p) && pow(p).always) || up(p).titu)) sc.push(p); });
  if (m.rule === 'hambourg83') sc = sc.filter(p => p.pos !== 'GAR' && p.pos !== 'DEF');
  sc.sort((a, b) => ps.indexOf(a) - ps.indexOf(b));
  const c = { m, G, ps, sc, move, n, first: m.played === 0, last: m.poss === 1, goals: seasonGoals(G), wins: seasonWins(G) };
  const lv = m.rule === 'ancelotti' ? 0 : (G.levels[move] || 0);
  let chips = moveBase(move, lv), prec = movePrec(move, lv);
  const steps = [{ src: 'move', k: move, label: MOVES[move].name + (lv ? ` niv. ${lv + 1}` : ''), chips, prec }];
  const syn = [];
  const apply = (e, src, extra = {}) => {
    if (!e) return;
    if (e.chips) chips += e.chips;
    if (e.prec) prec += e.prec;
    if (e.x !== undefined) prec *= e.x;
    const label = extra.label || fxLabel(e);
    steps.push({ src, ...extra, label, chips, prec });
  };
  // force de chaque joueur (règles, consignes, pouvoirs)
  const forces = {};
  ps.forEach(p => {
    let f = p.f + 25 * (up(p).muscu || 0);
    if ((m.rule === 'catenaccio' || m.rule === 'simeone') && p.pos === 'ATT') f = Math.floor(f / 2);
    if (m.rule === 'ajax95' && p.star) f = Math.floor(f / 2);
    if (hasStaff(G, 'jeunes') && (G.starters || []).includes(p.id)) f *= 3;
    const pw = pow(p);
    if (pw && pw.fmul) f *= typeof pw.fmul === 'function' ? pw.fmul(c, p) : pw.fmul;
    if (pw && pw.fadd) f += pw.fadd(c, p);
    if (nx.line && nx.line[p.pos]) f *= nx.line[p.pos];
    forces[p.id] = Math.round(f);
  });
  if (nx.captain) { const top = ps.slice().sort((a, b) => forces[b.id] - forces[a.id])[0]; forces[top.id] *= nx.captain; syn.push(`Capitaine courage : ${shortName(top)} x${nx.captain}`); }
  if (nx.base) apply({ chips: nx.base }, 'item', { label: 'Ballon long : +' + nx.base + ' force' });
  // les joueurs qui comptent, un par un, de gauche à droite
  sc.forEach(p => {
    let trig = 1 + (nx.retrig ? 1 : 0) + (up(p).bis ? 1 : 0);
    stars.forEach(s => { if (pow(s).retrig) trig += pow(s).retrig(c, p, s); });
    G.staff.forEach(k => { const st = STAFF[k]; if (st && st.retrig) trig += st.retrig(c, p); });
    for (let t = 0; t < trig; t++) {
      apply({ chips: forces[p.id] }, 'card', { id: p.id, again: t > 0, label: (t ? 'Encore ! ' : '') + '+' + forces[p.id] });
      const pw = pow(p);
      if (pw && pw.score) apply(pw.score(c, p), 'card', { id: p.id, power: true });
      if (up(p).vision) apply({ prec: 5 }, 'card', { id: p.id, upg: true, label: 'Vision du jeu : +5 précision' });
      if (up(p).brassard) apply({ x: 1.5 }, 'card', { id: p.id, upg: true, label: 'Brassard : précision x1,5' });
      stars.forEach(s => { if (pow(s).each) apply(pow(s).each(c, p), 'card', { id: p.id, star: s.id }); });
      G.staff.forEach(k => { const st = STAFF[k]; if (st && st.card) apply(st.card(c, p), 'staff', { k, id: p.id }); });
      if (nx.perCard) apply({ prec: nx.perCard }, 'item', { id: p.id, label: 'Vestiaire soudé : +' + nx.perCard + ' précision' });
    }
  });
  // entraîneurs, de gauche à droite
  G.staff.forEach(k => { const st = STAFF[k]; if (st && st.after) apply(st.after(c), 'staff', { k }); });
  // consignes
  if (m.precAll) apply({ prec: m.precAll }, 'item', { label: 'Causerie : +' + m.precAll + ' précision' });
  if (nx.solo && n === 1) apply({ x: nx.solo }, 'item', { label: 'Tir au but : précision x' + nx.solo });
  if (nx.rain) apply({ x: 0.8 }, 'item', { label: 'Pluie battante : précision x0,8' });
  if (m.nextPrec !== 1) apply({ x: m.nextPrec }, 'item', { label: 'Remontada : précision x' + dec1(m.nextPrec) });
  if (m.doubleLeft > 0) apply({ x: 1.5 }, 'item', { label: 'Doublé : précision x1,5' });
  if (m.lastPoss !== 1 && m.poss === 1) apply({ x: m.lastPoss }, 'item', { label: '12e homme : précision x' + m.lastPoss });
  // règles des clubs à battre
  if (m.rule === 'juve85' && !ps.some(p => p.pos === 'DEF')) apply({ x: 0.5 }, 'rule', { label: 'Le Trap : précision divisée par 2 sans DEF' });
  if (m.rule === 'chelsea17' && n < 3) apply({ x: 0.5 }, 'rule', { label: 'Défense à trois : précision divisée par 2' });
  if (m.rule === 'ajax71' && (move === 'ligne' || move === 'montee')) apply({ x: 0.5 }, 'rule', { label: 'Football total : précision divisée par 2' });
  prec = Math.max(0.5, prec);
  const danger = Math.round(chips * prec);
  // mur
  let wallMult = 1;
  const fx = { changes: 0, money: 0, red: [], tired: new Set(), wear: 1 };
  stars.forEach(s => {
    const pw = pow(s);
    if (pw.wall) { wallMult *= pw.wall; syn.push(`★ ${s.power.name} : mur x${dec1(pw.wall)}`); }
    if (pw.changes) fx.changes += pw.changes;
    if (pw.money) fx.money += pw.money;
    if (pw.red) fx.red.push(s.id);
    if (pw.tired) fx.tired.add(s.id);
    if (pw.wear) fx.wear *= pw.wear;
  });
  const wall = Math.max(1, Math.round(wallNow(m, G) * wallMult));
  const need = Math.max(1, wall - (m.wear || 0));
  let goals = goalsFor(danger, need, wall);
  let blocked = null;
  if (goals && m.rule === 'inter65' && m.played === 0) blocked = 'Verrou : la première action ne marque pas';
  if (goals && m.rule === 'espagne08' && n <= 2) blocked = 'Tiki-taka : il faut 3 joueurs pour marquer';
  if (goals && m.rule === 'bayern01' && danger < need * 1.2) blocked = 'Kahn arrête le tir : dépasse le mur de 20 %';
  if (goals && m.rule === 'kiev86' && m.movesPlayed.includes(move)) blocked = 'Football scientifique : combinaison déjà jouée';
  if (blocked) { goals = 0; syn.push(blocked); }
  if (goals && nx.hat) syn.push('Coup du chapeau : +1 but');
  steps.forEach(s => { if (s.src !== 'move' && s.src !== 'card') syn.push(s.label.includes(':') ? s.label : `${s.k ? STAFF[s.k].name : 'Bonus'} : ${s.label}`); });
  return {
    move, lv, base: moveBase(move, lv), chips: Math.round(chips), prec: Math.round(prec * 100) / 100, danger, wall, need, goals, blocked, syn, steps,
    scoring: sc.map(p => p.id), ordered: ps.map(p => p.id), forces, fx, powers: stars.map(p => p.id),
  };
}

function playAction(ids, m, G) {
  const ev = evaluate(ids, m, G);
  const res = { ...ev, cancelled: false, sentOff: null, scorer: null };
  let goals = ev.goals + (ev.goals && m.nx.hat ? 1 : 0);
  if (goals > 0 && m.rule === 'grace' && !m.graceUsed) { m.graceUsed = true; goals -= 1; res.cancelled = true; }
  res.scored = goals;
  if (goals > 0) {
    const scorer = ev.scoring.length ? ev.scoring[ev.scoring.length - 1] : ev.ordered[ev.ordered.length - 1];
    res.scorer = scorer;
    G.goals[scorer] = (G.goals[scorer] || 0) + goals;
    if (ev.move === 'frappe') G.cpaGoals = (G.cpaGoals || 0) + goals;
  }
  m.goals += goals;
  m.best = Math.max(m.best || 0, ev.danger); G.best = Math.max(G.best || 0, ev.danger);
  G.handsPlayed = G.handsPlayed || {}; G.handsPlayed[ev.move] = (G.handsPlayed[ev.move] || 0) + 1;
  const noWear = m.rule === 'arsenal04' || (m.rule === 'liverpool81' && m.goals === 0);
  if (goals > 0 || res.cancelled) m.wear = 0;
  else if (!noWear) m.wear = (m.wear || 0) + Math.round(ev.danger * ev.fx.wear * m.wearMult * (m.rule === 'sacchi' ? 0.5 : 1));
  if (!m.movesPlayed.includes(ev.move)) m.movesPlayed.push(ev.move);
  if (m.nx.levelUp) { G.levels[ev.move] = (G.levels[ev.move] || 0) + 1; res.extra = `Séance vidéo : ${MOVES[ev.move].name} niveau ${G.levels[ev.move] + 1}`; }
  const keep = !!m.nx.keep;
  m.nextWall = 1; m.nextPrec = 1; m.nx = {};
  if (m.doubleLeft > 0) m.doubleLeft--;
  let sentOff = null;
  if (m.rule === 'arbitre' && ids.length === 5) sentOff = ids.slice().sort((a, b) => PLAYERS[b].f - PLAYERS[a].f)[0];
  ev.fx.red.forEach(id => { if (!sentOff && rng() < 0.125) sentOff = id; });
  res.sentOff = sentOff;
  if (m.rule !== 'juve96') m.changes += ev.fx.changes;
  if (goals > 0 && ev.fx.money) { res.money = ev.fx.money * goals; G.budget = money(G.budget + res.money); }
  ids.forEach(id => {
    if (keep && id !== sentOff && !ev.fx.tired.has(id)) return;
    m.hand.splice(m.hand.indexOf(id), 1);
    if (id === sentOff || ev.fx.tired.has(id)) m.out.push(id); else m.discard.push(id);
  });
  m.poss--; m.played++;
  // Benítez : pas de but à la mi-match, deux possessions de plus
  if (hasStaff(G, 'benitez') && !m.benitezUsed && m.played >= Math.floor(m.possStart / 2) && m.goals === 0) { m.benitezUsed = true; m.poss += 2; res.extra = 'Benítez : +2 possessions'; }
  draw(m, G);
  m.log.push(res);
  checkEnd(m);
  return res;
}

function changeCards(ids, m, G) {
  if (m.changes <= 0 || !ids.length || ids.length > 5) return false;
  ids.forEach(id => { m.hand.splice(m.hand.indexOf(id), 1); m.discard.push(id); });
  m.changes--;
  draw(m, G);
  return true;
}

function winMargin(m) { return m.rule === 'liverpool05' ? 2 : 1; }
function checkEnd(m) {
  if (m.goals - m.oppGoals >= winMargin(m)) m.over = 'win';
  else if (m.poss <= 0 || !m.hand.length) m.over = 'loss';
}

function itemsAllowed(m) { return m.rule !== 'seville16'; }
function useItem(k, m, G) {
  const i = G.items.indexOf(k);
  if (i < 0 || !itemsAllowed(m)) return false;
  const nx = m.nx;
  switch (k) {
    case 'pressing': m.nextWall *= 0.8; break;
    case 'blocbas': if (m.poss <= 2) return false; m.oppGoals = Math.max(0, m.oppGoals - 1); m.poss -= 2; break;
    case 'coaching': m.poss++; break;
    case 'tactique': m.changes++; break;
    case 'remontada': m.nextPrec *= 2; break;
    case 'recup': nx.levelUp = true; break;
    case 'ballonlong': nx.base = (nx.base || 0) + 100; break;
    case 'profondeur': nx.line = { ...(nx.line || {}), ATT: 2 }; break;
    case 'defhaute': nx.line = { ...(nx.line || {}), DEF: 2 }; break;
    case 'losange': nx.line = { ...(nx.line || {}), MIL: 2 }; break;
    case 'volant': nx.line = { ...(nx.line || {}), GAR: 3 }; break;
    case 'capitaine': nx.captain = 3; break;
    case 'chapeau': nx.hat = 1; break;
    case 'causerie': m.precAll += 5; break;
    case 'vestiaire': nx.perCard = (nx.perCard || 0) + 3; break;
    case 'pluie': m.nextWall *= 0.7; nx.rain = true; break;
    case 'additionnel': m.poss += 2; break;
    case 'horsjeu': if (m.oppGoals <= 0) return false; m.oppGoals--; break;
    case 'faute': if (m.oppGoals <= 0) return false; m.oppGoals--; m.wallAll *= 1.15; break;
    case 'express': draw(m, G, 2); break;
    case 'rotation': m.discard.push(...m.hand); m.hand = []; draw(m, G); break;
    case 'derby': nx.retrig = true; break;
    case 'hymne': nx.all = true; break;
    case 'prime': m.primeBonus += 6; break;
    case 'videoadv': m.wearMult *= 2; break;
    case 'tab': nx.solo = 5; break;
    case 'presstout': m.wallAll *= 0.9; break;
    case 'double': m.doubleLeft = 2; break;
    case 'sangfroid': nx.keep = true; break;
    case 'douzieme': m.lastPoss = 3; break;
  }
  G.items.splice(i, 1);
  checkEnd(m);
  return true;
}

function settle(m, G) {
  const wage = wageTotal(G);
  const r = { wage, prime: 0, diff: 0, ticket: 0, comm: 0 };
  if (m.over === 'win') {
    r.prime = m.prime + (m.primeBonus || 0); r.diff = Math.min(10, 2 * (m.goals - m.oppGoals)); r.ticket = m.poss; r.comm = hasStaff(G, 'comm') ? 4 : 0;
  }
  r.total = money(r.prime + r.diff + r.ticket + r.comm - wage);
  G.budget = money(G.budget + r.total);
  return r;
}

/** Fin de campagne gagnée : jusqu'à 3 joueurs (meilleurs buteurs, pas encore collectionnés) entrent dans la collection. */
function campaignUnlocks(G, unlocked = []) {
  const pool = G.squad.filter(id => !unlocked.includes(id));
  return pool.sort((a, b) => (G.goals[b] || 0) - (G.goals[a] || 0) || PLAYERS[b].f - PLAYERS[a].f).slice(0, 3);
}

/** Entraîneurs débloqués à la fin d'un match. prof : { coaches, stats } (modifié sur place). Retourne les nouvelles clés. */
function coachUnlocks(G, m, prof, campaignWon) {
  prof.coaches = prof.coaches || []; prof.stats = prof.stats || {};
  const out = [];
  const add = k => { if (STAFF[k] && STAFF[k].unlock && !prof.coaches.includes(k)) { prof.coaches.push(k); out.push(k); } };
  if (m.over === 'win' && m.rule && RULES[m.rule].unlock) add(RULES[m.rule].unlock);
  prof.stats.cpa = (prof.stats.cpa || 0) + (G.cpaGoals || 0) - (G.cpaCounted || 0);
  G.cpaCounted = G.cpaGoals || 0;
  if (prof.stats.cpa >= 10) add('cf');
  if (seasonGoals(G) >= 30) add('stat');
  if (campaignWon) add('mental');
  return out;
}

function sellValue(G, id) { return Math.round((PLAYERS[id].price * 0.5 + Math.min(5, G.goals[id] || 0)) * 2) / 2; }
function rerollCost(G) { return 2 + G.rerolls; }

// Boutique du mercato : 2 entraîneurs et 2 séances d'entraînement (relançables), plus 3 boosters (un achat chacun).
const STAFF_WEIGHT = { commun: 60, rare: 28, epique: 10, legende: 3 };
function staffWeight(G, k) {
  const s = STAFF[k];
  let w = STAFF_WEIGHT[s.tier] * (s.tier === 'commun' ? 1 : 1 + G.stage * 0.15);
  // sélectionneurs et fédérations : une nation présente dans l'effectif sort bien plus souvent
  if (s.group === 'sel' || s.group === 'fed') {
    const here = G.squad.filter(id => PLAYERS[id].nat === s.nat).length;
    w *= (here ? 1 + here : 0.2) / 12;
  }
  if (s.group === 'cont') w /= 3;
  return w;
}
function pickStaff(G, n) {
  const out = [];
  for (let i = 0; i < n; i++) {
    const pool = Object.keys(STAFF).filter(k => !G.staff.includes(k) && !out.includes(k) && coachAvailable(G, k));
    if (!pool.length) break;
    const w = pool.map(k => staffWeight(G, k));
    let r = rng() * w.reduce((a, b) => a + b, 0), j = 0;
    while (r > w[j]) { r -= w[j]; j++; }
    out.push(pool[Math.min(j, pool.length - 1)]);
  }
  return out;
}
/** Deux séances d'entraînement au hasard (les combinaisons que tu joues sortent plus souvent). */
function offerMoves(G) {
  const hp = G.handsPlayed || {}, out = [];
  for (let i = 0; i < 2; i++) {
    const pool = MOVE_KEYS.filter(k => !out.some(o => o.k === k)), w = pool.map(k => 1 + (hp[k] || 0));
    let r = rng() * w.reduce((a, b) => a + b, 0), j = 0;
    while (r > w[j]) { r -= w[j]; j++; }
    out.push({ k: pool[Math.min(j, pool.length - 1)], lv: 0 });
  }
  return out;
}
function makeOffer(G, keepPacks = false) {
  const packs = keepPacks && G.offer ? G.offer.packs : { joueurs: false, entrainement: false, consignes: false, prepa: false };
  G.offer = { staff: pickStaff(G, 2), moves: offerMoves(G), packs };
}
/** Une séance d'entraînement : la combinaison gagne 1 niveau (2 avec Hitzfeld). */
function train(G, k) { G.levels[k] = (G.levels[k] || 0) + (hasStaff(G, 'hitzfeld') ? 2 : 1); }
const PACKS = {
  joueurs: { name: 'Joueurs', desc: 'Choisis 1 joueur parmi 3 (une star de temps en temps)', price: G => 6 + G.stage },
  entrainement: { name: 'Entraînement', desc: 'Choisis 1 combinaison à faire monter de niveau parmi 3', price: () => 4 },
  consignes: { name: 'Consignes', desc: 'Choisis 1 consigne à usage unique parmi 3', price: () => 3 },
  prepa: { name: 'Préparation', desc: 'Choisis 1 amélioration parmi 3 pour un de tes joueurs', price: () => 5 },
};
/** Fourchette de force des classiques du booster selon l'avancée de la campagne. */
function classicRange(stage) { return stage < 3 ? [20, 50] : stage < 6 ? [40, 75] : [55, 90]; }
const STAR_CHANCE = 0.08;
function packContent(G, kind) {
  if (kind === 'joueurs') {
    const [lo, hi] = classicRange(G.stage);
    const starCap = 72 + G.stage * 4;
    // un joueur sur deux vient d'un pays déjà présent dans l'effectif : les combinaisons de nation se construisent
    const mine = [...new Set(G.squad.map(id => PLAYERS[id].nat))];
    const out = [];
    for (let i = 0; i < 3; i++) {
      const star = rng() < STAR_CHANCE, home = rng() < 0.5;
      const ok = p => !G.squad.includes(p.id) && !out.includes(p.id) && (star ? p.star && p.f <= starCap + (rng() < 0.1 ? 20 : 0) : p.classic && p.f >= lo && p.f <= hi);
      let pool = Object.values(PLAYERS).filter(p => ok(p) && (!home || mine.includes(p.nat)));
      if (!pool.length) pool = Object.values(PLAYERS).filter(ok);
      if (pool.length) out.push(pick(pool).id);
    }
    return out;
  }
  if (kind === 'entrainement') return shuffle(MOVE_KEYS.slice()).slice(0, 3);
  if (kind === 'prepa') return shuffle(Object.keys(UPGRADES)).slice(0, 3);
  return shuffle(Object.keys(ITEMS)).slice(0, 3);
}
/** Vend un joueur une seule fois ; ne fait rien s'il n'est plus dans l'effectif. */
// Une vente par joueur recruté, comme un vrai mercato : on ne peut pas dégraisser l'effectif à volonté.
// Exception : avec un budget négatif, on peut toujours vendre pour se renflouer.
function canSell(G) { return G.squad.length > MIN_SQUAD && ((G.sales || 0) > 0 || G.budget < 0); }
function sellPlayer(G, id) {
  const i = G.squad.indexOf(id); if (i < 0 || !canSell(G)) return false;
  if ((G.sales || 0) > 0) G.sales--;
  G.budget = money(G.budget + sellValue(G, id)); G.squad.splice(i, 1); if (G.up) delete G.up[id]; return true;
}
/** Recrute un joueur : une vente de plus devient possible. */
function recruit(G, id) { if (G.squad.includes(id) || G.squad.length >= MAX_SQUAD) return false; G.squad.push(id); G.signed = (G.signed || 0) + 1; G.sales = (G.sales || 0) + 1; return true; }
function sellStaff(G, k) { const i = G.staff.indexOf(k); if (i < 0) return false; G.budget = money(G.budget + sellStaffValue(k)); G.staff.splice(i, 1); return true; }
const MIN_SQUAD = 8, MAX_SQUAD = 18, money = x => Math.round(x * 10) / 10;
function sellStaffValue(k) { return Math.floor(STAFF[k].cost / 2); }
function wageTotal(G) { return money(G.squad.reduce((a, id) => a + PLAYERS[id].salary, 0)); }

export {
  LINES, POSTES, NATIONS, CLUBS, PLAYERS, force, MOVES, MOVE_KEYS, moveBase, movePrec, detect, STARTER, MOVE_SLOTS, STAFF, STAFF_SLOTS, ITEMS, RULES, SEASON, CAMPAIGNS, campaignOf, stageOf, seasonLength, campaignUnlocks,
  setRng, shuffle, shortName, sellPlayer, sellStaff, MIN_SQUAD, MAX_SQUAD, money, newGame, newMatch, evaluate, playAction, changeCards, settle, makeOffer, useItem, itemsAllowed, winMargin,
  sellValue, rerollCost, PACKS, packContent, sellStaffValue, price, movePrice, train, hasStaff, handSize, wageTotal, wallNow, goalsFor,
  drawStarters, UPGRADES, upsOf, canUpgrade, upgrade, canSell, recruit, coachUnlocks, coachAvailable, unlockText, staffCost, NATION_TIER, TOP_NATIONS, STAR_CHANCE, classicRange, seasonGoals, seasonWins,
};
