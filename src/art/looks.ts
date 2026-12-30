// Fiches visuelles : une ligne par personne, « identifiant: mots-clés » (vocabulaire dans portrait.ts).
// p0 à p6 : teint, puis couleur de cheveux, coupe, barbe, forme du visage et signes distinctifs.
// scripts/check-looks.mjs vérifie que tout le monde a sa fiche et que chaque mot existe.

const STARS = `
lev-yachine: p1 noir court casquette allonge longnez age
gianluigi-buffon: p1 noir milong barbe3 allonge sourcils yeuxclairs
manuel-neuer: p0 blond cote carre yeuxclairs joues
iker-casillas: p1 noir court barbe3 ovale sourcils
fabien-barthez: p1 brun chauve rond sourcils sourire bouc
peter-schmeichel: p0 platine cote carre joues grosnez machoire
franz-beckenbauer: p0 brun boucle allonge longnez favoris
paolo-maldini: p1 brun milong carre yeuxclairs
franco-baresi: p1 chatain degarni barbe3 allonge moue age
cafu: p4 noir ras rond sourire levres
roberto-carlos: p4 noir chauve rond sourire machoire
sergio-ramos: p2 brun banane barbe carre tatouage
lilian-thuram: p5 noir ras ovale lunettes
marcel-desailly: p5 noir chauve carre levres
virgil-van-dijk: p4 noir chignon barbe allonge
carles-puyol: p1 brun bouclelong carre moue
alessandro-nesta: p1 noir long barbe3 allonge
philipp-lahm: p0 chatain court ovale sourire finssourcils
kalidou-koulibaly: p5 noir ras barbe ovale
zinedine-zidane: p2 noir couronne barbe3 allonge yeuxverts sourcils
michel-platini: p1 brun boucle rond grosnez sourire
xavi: p1 noir court barbe3 carre sourcils
andres-iniesta: p0 brun degarni ovale cernes finssourcils
andrea-pirlo: p1 brun long barbe allonge tombants
steven-gerrard: p0 brun court allonge age severe
frank-lampard: p0 brun court carre sourire yeuxclairs
luka-modric: p0 blond milong allonge longnez bandeau:f4f1e6
patrick-vieira: p5 noir ras allonge oreilles
n-golo-kante: p6 noir ras rond sourire
carlos-valderrama: p3 blond afro xl gauloise ovale poil:brun sourcil:brun
gennaro-gattuso: p1 noir court barbe carre severe sourcils
kevin-de-bruyne: p0 roux cote rond joues yeuxclairs taches
lothar-matthaus: p0 brun court carre severe
clarence-seedorf: p5 noir dreadlong carre bouc
pele: p5 noir plaque rond sourire
diego-maradona: p2 noir bouclelong rond sourcils boucles
johan-cruyff: p0 chatain milong fin longnez
ronaldo: p3 noir toupet rond dents
lionel-messi: p1 chatain cote barbe ovale poil:roux longnez
cristiano-ronaldo: p2 noir banane carre sourcils machoire boucles
thierry-henry: p4 noir chauve allonge mouche
marco-van-basten: p0 brun court allonge oreilles
roberto-baggio: p1 noir divin bouc fin yeuxverts
ronaldinho: p4 noir bouclelong bandeau:f4f4f4 dents allonge grosnez
kylian-mbappe: p4 noir ras ovale sourire oreilles
erling-haaland: p0 platine chignon allonge yeuxclairs moue machoire
karim-benzema: p2 noir ras barbe ovale
zlatan-ibrahimovic: p2 noir chignon bouc allonge longnez machoire
jean-pierre-papin: p1 brun court carre sourcils sourire
didier-drogba: p5 noir tresses xl carre bouc
samuel-eto-o: p5 noir ras ovale levres
george-weah: p5 noir ras carre moustache
eric-cantona: p1 brun court monosourcil barbe3 carre severe
robert-lewandowski: p0 brun cote carre yeuxclairs
alan-shearer: p0 miel degarni rond sourire
mohamed-salah: p3 noir afro barbe ovale sourire
antoine-griezmann: p0 blond milong fin yeuxclairs sourire
achraf-hakimi: p3 noir fade barbe3 fin
kaka: p1 brun cote ovale sourire
andriy-shevchenko: p0 blond court fin yeuxclairs
luis-figo: p2 noir arriere allonge sourcils barbe3
rivaldo: p3 noir ras fin cernes moue
romario: p4 noir ras rond grosnez
eusebio: p5 noir plaque rond grosnez
gerd-muller: p1 noir court carre favoris sourcils
george-best: p1 noir milong barbe ovale yeuxclairs
raul: p1 noir boucle fin longnez
francesco-totti: p1 miel court bandeau:26262c barbe3 carre yeuxclairs
alessandro-del-piero: p1 brun milong raie ovale mouche
ferenc-puskas: p1 noir arriere rond joues
alfredo-di-stefano: p0 blond degarni ovale age
neymar: p3 noir crete barbe3 fin sourire boucles
`;

const CLASSICS = `
# France
robert-pires: p1 brun milong bouc allonge sourcils
raymond-kopa: p0 blond court rond joues
franck-ribery: p1 brun ras ovale cicatrice moue barbe3
just-fontaine: p1 brun arriere rond sourire
bixente-lizarazu: p1 noir ras fin sourcils
laurent-blanc: p1 noir cote allonge sourcils
alain-giresse: p1 brun boucle rond grosnez
didier-deschamps: p1 chatain court rond dents
manuel-amoros: p1 brun boucle ovale sourcils
hugo-lloris: p1 brun court barbe3 allonge sourcils
raphael-varane: p4 noir fade bouc allonge
paul-pogba: p5 noir crete meche:platine bouc fin
emmanuel-petit: p0 blond queue allonge yeuxclairs
david-trezeguet: p2 noir ras allonge barbe3
claude-makelele: p5 noir ras rond grosnez
olivier-giroud: p1 noir banane barbe carre yeuxclairs
youri-djorkaeff: p1 noir court ovale grosnez
jean-tigana: p5 noir miniafro fin
william-gallas: p5 noir ras ovale bouc
nicolas-anelka: p5 noir chauve barbe allonge
florent-malouda: p5 noir tresses allonge
ludovic-giuly: p1 chatain court rond sourire
djibril-cisse: p5 platine crete bouc fin poil:platine
yoann-gourcuff: p1 brun court carre sourcils yeuxclairs
louis-saha: p5 noir ras allonge
mathieu-valbuena: p1 noir court rond barbe3
gregory-coupet: p1 brun court carre
christophe-dugarry: p1 brun court carre sourcils
christian-karembeu: p4 miel dreadlong allonge
stephane-guivarc-h: p0 chatain court carre
# Angleterre
david-beckham: p1 blond crete carre barbe3 boucles
wayne-rooney: p0 roux ras rond joues taches
jimmy-greaves: p0 brun court ovale
bobby-charlton: p0 blond couronne ovale age
kevin-keegan: p0 noir bouclelong rond favoris
bobby-moore: p0 blond cote carre
bryan-robson: p0 brun boucle carre
gary-lineker: p1 noir court ovale oreilles sourire
paul-scholes: p0 roux ras ovale taches finssourcils
jude-bellingham: p3 noir fade ovale mouche
harry-kane: p0 blond cote barbe3 allonge machoire
rio-ferdinand: p4 noir tresses allonge
peter-shilton: p0 brun boucle rond
john-terry: p0 brun brosse carre severe
glenn-hoddle: p0 brun mulet allonge
gordon-banks: p0 brun court ovale petitsyeux
paul-gascoigne: p0 platine ras rond joues sourire sourcil:miel
ashley-cole: p4 noir ras fin
tony-adams: p0 brun court allonge longnez
michael-owen: p0 brun ras rond sourire
sol-campbell: p5 noir ras carre
gary-neville: p0 brun court moustache allonge finssourcils
david-seaman: p0 brun queue moustache carre
jamie-carragher: p0 chatain ras allonge severe
stuart-pearce: p0 blond court carre severe
peter-crouch: p0 chatain court fin longnez allonge
joey-barton: p0 brun ras carre severe
teddy-sheringham: p0 brun cote ovale
emile-heskey: p5 noir ras carre
titus-bramble: p5 noir ras rond
# Espagne
sergio-busquets: p1 noir court allonge oreilles longnez
xabi-alonso: p1 roux cote barbe allonge
francisco-gento: p1 noir arriere allonge
david-villa: p1 noir court mouche fin
fernando-torres: p0 blond milong ovale taches bandeau:f4f4f4
pedri: p1 noir court fin sourcils
david-silva: p1 noir court ovale barbe3
lamine-yamal: p3 miel miniafro fin sourire sourcil:noir
gerard-pique: p1 chatain court barbe allonge yeuxclairs
fernando-hierro: p1 noir court carre moue
luis-arconada: p1 noir court ovale
rodri: p1 brun court carre sourcils
david-de-gea: p1 blond chignon barbe allonge poil:chatain
emilio-butragueno: p0 blond boucle ovale yeuxclairs
cesc-fabregas: p1 noir court ovale barbe3
jordi-alba: p1 noir court fin barbe3
dani-carvajal: p1 brun court barbe carre
luis-enrique: p1 noir court carre machoire
andoni-zubizarreta: p1 noir court allonge longnez
santillana: p1 noir milong ovale
fernando-morientes: p1 noir court allonge longnez
michel-salgado: p1 brun long barbe3 allonge
pedro: p1 noir court ovale oreilles
santi-cazorla: p1 brun court rond sourire
pepe-reina: p1 brun chauve barbe rond
juan-mata: p0 brun court barbe ovale yeuxclairs
joaquin: p2 noir court sourire ovale
gaizka-mendieta: p0 blond milong ovale
marcos-senna: p5 noir chauve bouc ovale
joan-capdevila: p1 brun milong carre
# Italie
giuseppe-meazza: p1 noir arriere ovale sourcils
fabio-cannavaro: p2 noir ras rond sourire yeuxclairs
dino-zoff: p1 brun court carre favoris moue
gaetano-scirea: p1 brun court ovale
giacinto-facchetti: p0 miel court allonge
paolo-rossi: p1 brun court fin
luigi-riva: p1 noir cote carre machoire
gianni-rivera: p1 brun cote fin
christian-vieri: p1 brun court carre barbe3 machoire
filippo-inzaghi: p1 noir milong fin mouille
sandro-mazzola: p1 noir arriere moustache fin
giorgio-chiellini: p1 brun ras allonge nezcrochu barbe3
gianluigi-donnarumma: p1 noir banane barbe carre
daniele-de-rossi: p0 blond court barbe carre severe
alessandro-costacurta: p1 noir court fin
gianluca-vialli: p1 brun chauve bouc rond
gianluca-zambrotta: p1 noir milong carre
roberto-mancini: p1 brun long ovale
walter-zenga: p1 brun boucle carre
leonardo-bonucci: p1 brun fade barbe allonge yeuxclairs
marco-verratti: p1 brun court barbe rond
salvatore-schillaci: p2 noir degarni rond grandsyeux
mauro-tassotti: p1 brun boucle moustache ovale
antonio-di-natale: p2 noir ras fin barbe3
marco-materazzi: p1 noir court allonge tatouage barbe3
roberto-donadoni: p1 brun bouclelong ovale
luca-toni: p1 noir milong allonge
ciro-immobile: p1 chatain cote ovale yeuxclairs
fabio-grosso: p1 noir court allonge
antonio-cassano: p2 noir court rond taches
# Allemagne
oliver-kahn: p0 blond court carre severe machoire
karl-heinz-rummenigge: p0 blond court carre joues
miroslav-klose: p0 brun court allonge
michael-ballack: p1 noir court carre
toni-kroos: p0 blond cote ovale yeuxclairs
bastian-schweinsteiger: p0 blond brosse carre
jurgen-klinsmann: p0 blond milong allonge sourire
thomas-muller: p0 brun court fin oreilles sourire
rudi-voller: p0 gris bouclelong moustache ovale
sepp-maier: p0 brun boucle allonge grosnez
paul-breitner: p1 noir afro xl barbelongue rond
andreas-brehme: p0 blond mulet ovale
mesut-ozil: p1 noir court fin grandsyeux
mats-hummels: p1 noir boucle barbe allonge
bernd-schuster: p0 blond long moustache allonge
uwe-seeler: p0 blond couronne rond
marco-reus: p0 blond fade fin
mario-gotze: p0 chatain cote rond
jens-lehmann: p0 brun boucle carre
dietmar-hamann: p0 chatain court allonge
# Pays-Bas
ruud-gullit: p4 noir dreadlong moustache carre
frank-rijkaard: p4 noir bouclelong moustache ovale
dennis-bergkamp: p0 blond court ovale
johan-neeskens: p1 brun milong favoris carre
arjen-robben: p0 blond couronne allonge
edwin-van-der-sar: p0 brun court allonge longnez
ruud-van-nistelrooy: p0 brun milong allonge longnez
robin-van-persie: p1 poivre court ovale
edgar-davids: p4 noir dreadlong goggles fin
ronald-koeman: p0 platine court rond joues
patrick-kluivert: p4 noir ras allonge
wesley-sneijder: p1 noir ras rond
jaap-stam: p0 brun chauve carre severe machoire
frenkie-de-jong: p0 blond cote ovale sourire
marc-overmars: p0 brun court rond
frank-de-boer: p0 brun court ovale oreilles
rob-rensenbrink: p0 brun milong allonge
giovanni-van-bronckhorst: p2 noir court ovale
mark-van-bommel: p0 brun court carre
dirk-kuyt: p0 blond boucle carre
# Portugal
rui-costa: p2 noir milong allonge sourcils
deco: p2 noir court fin
bernardo-silva: p1 noir court barbe fin
bruno-fernandes: p1 noir court barbe allonge
pepe: p3 noir chauve carre
ruben-dias: p1 noir fade barbe carre
ricardo-carvalho: p1 brun court ovale
paulo-futre: p2 noir long allonge
nuno-gomes: p1 brun long bandeau:26262c ovale
joao-moutinho: p1 noir court rond
simao: p2 noir court ovale
fernando-couto: p1 brun bouclelong allonge
pauleta: p2 noir court barbe3 rond
rui-patricio: p1 noir court barbe carre
vitor-baia: p2 noir arriere carre
nani: p4 noir tresses fin
ricardo-quaresma: p2 noir crete tatouage fin
maniche: p2 noir milong carre
bruno-alves: p2 noir court carre barbe3
helder-postiga: p1 noir milong allonge
# Belgique
eden-hazard: p1 noir court barbe rond
thibaut-courtois: p0 brun cote allonge longnez
jean-marie-pfaff: p0 blond bouclelong rond sourire
vincent-kompany: p4 noir chauve carre sourire
romelu-lukaku: p5 noir ras barbe carre
enzo-scifo: p1 brun boucle ovale
paul-van-himst: p0 noir cote ovale
jan-ceulemans: p0 blond court carre
jan-vertonghen: p0 brun court allonge barbe3
dries-mertens: p0 blond court barbe rond
toby-alderweireld: p0 brun cote barbe3 ovale
axel-witsel: p3 brun afro xl barbe ovale
eric-gerets: p0 brun boucle barbelongue carre
marc-wilmots: p0 blond court carre
michel-preud-homme: p0 brun boucle allonge
radja-nainggolan: p3 platine crete barbe tatouage carre poil:noir sourcil:noir
youri-tielemans: p3 noir court barbe ovale
marouane-fellaini: p2 brun afro xl allonge
daniel-van-buyten: p0 brun court allonge
emile-mpenza: p4 noir ras ovale
# Croatie
davor-suker: p1 brun court allonge longnez
ivan-rakitic: p0 blond cote barbe carre
zvonimir-boban: p1 brun milong allonge
robert-prosinecki: p0 platine court ovale
josko-gvardiol: p0 brun court barbe carre
mario-mandzukic: p1 noir court allonge longnez
ivan-perisic: p1 noir fade ovale
marcelo-brozovic: p1 blond court barbe allonge poil:brun sourcil:brun
mateo-kovacic: p0 blond court barbe3 carre
darijo-srna: p1 noir court fin
alen-boksic: p1 brun court carre
dejan-lovren: p1 noir fade barbe carre
slaven-bilic: p1 brun milong carre
ivica-olic: p0 chatain court fin
robert-kovac: p1 noir milong allonge
niko-kovac: p1 noir court allonge
danijel-subasic: p1 noir court barbe carre
igor-stimac: p1 brun court carre
dado-prso: p1 brun queue allonge
stipe-pletikosa: p1 noir court allonge
# Serbie
dragan-stojkovic: p1 brun bouclelong ovale
dejan-savicevic: p1 brun bouclelong allonge
sinisa-mihajlovic: p1 noir court carre severe
nemanja-vidic: p1 noir ras allonge nezcrochu
predrag-mijatovic: p1 noir milong ovale
dejan-stankovic: p1 noir court carre machoire
dragan-dzajic: p1 noir cote ovale
branislav-ivanovic: p1 noir ras carre
sergej-milinkovic-savic: p1 noir court allonge barbe3
dusan-vlahovic: p1 noir fade allonge
# Pologne
zbigniew-boniek: p0 roux court moustache allonge
grzegorz-lato: p0 blond couronne ovale
kazimierz-deyna: p0 brun milong ovale
jerzy-dudek: p0 brun court allonge
wojciech-szczesny: p0 blond court barbe3 carre
jakub-b-aszczykowski: p0 brun court barbe3 ovale
ukasz-piszczek: p0 blond court carre
piotr-zielinski: p0 blond court fin
w-odzimierz-lubanski: p0 blond cote ovale
kamil-glik: p0 brun ras carre severe
jan-tomaszewski: p0 brun milong allonge bandeau:f4f4f4
andrzej-szarmach: p0 blond milong gauloise ovale
arkadiusz-milik: p0 brun cote ovale
grzegorz-krychowiak: p0 brun chignon barbe carre
artur-boruc: p0 blond court barbe carre
ebi-smolarek: p0 blond court fin
jacek-krzynowek: p0 brun ras ovale
tomasz-hajto: p0 brun court carre
maciej-zurawski: p0 blond court ovale
emmanuel-olisadebe: p5 noir ras ovale
# Suède
henrik-larsson: p3 miel dreadlong moustache fin poil:brun sourcil:brun
gunnar-nordahl: p0 blond arriere carre machoire
nils-liedholm: p0 blond arriere allonge
freddie-ljungberg: p0 rouge crete carre sourcil:brun
tomas-brolin: p0 blond court rond joues
alexander-isak: p4 noir miniafro fin
thomas-ravelli: p0 brun couronne moustache ovale grandsyeux
dejan-kulusevski: p0 blond milong carre barbe3 bandeau:26262c
olof-mellberg: p0 brun milong barbelongue allonge
patrik-andersson: p0 blond court carre
kennet-andersson: p0 blond court allonge
victor-lindelof: p0 blond cote barbe allonge
glenn-stromberg: p0 blond long allonge
martin-dahlin: p4 noir ras ovale
emil-forsberg: p0 blond cote barbe3 fin
# Danemark
michael-laudrup: p0 brun court ovale
brian-laudrup: p0 blond court ovale
allan-simonsen: p0 brun milong rond
preben-elkj-r: p0 brun boucle barbe3 carre
christian-eriksen: p0 blond court ovale barbe3
jon-dahl-tomasson: p0 brun court fin
kasper-schmeichel: p0 platine cote carre joues
morten-olsen: p0 poivre boucle barbe allonge
simon-kj-r: p0 blond chignon barbe allonge
rasmus-h-jlund: p0 blond court carre yeuxclairs
daniel-agger: p0 blond fade tatouage carre
pierre-emile-h-jbjerg: p0 blond court barbe carre
thomas-helveg: p0 brun court allonge
martin-j-rgensen: p0 blond court ovale
ebbe-sand: p0 blond ras ovale
# Écosse
kenny-dalglish: p0 blond milong rond joues
denis-law: p0 blond court fin
graeme-souness: p0 noir boucle moustache carre
billy-bremner: p0 roux court rond taches
jimmy-johnstone: p0 roux boucle rond taches
alan-hansen: p0 brun court allonge
andy-robertson: p0 brun court barbe allonge
scott-mctominay: p0 brun court carre
ally-mccoist: p0 brun court ovale sourire
gordon-strachan: p0 roux court ovale
# Irlande
roy-keane: p0 noir ras barbe carre severe
paul-mcgrath: p4 noir miniafro moustache ovale
liam-brady: p0 brun court allonge
robbie-keane: p0 brun court ovale
denis-irwin: p0 brun court rond
john-giles: p0 brun cote ovale
damien-duff: p0 brun court ovale oreilles
shay-given: p0 noir court ovale
steve-staunton: p0 roux court carre
ray-houghton: p0 brun boucle rond
# Turquie
hakan-sukur: p1 noir court allonge
rustu-recber: p1 noir queue carre maquillage
hakan-calhanoglu: p1 noir fade barbe ovale
arda-guler: p1 brun cote fin
arda-turan: p2 noir milong barbelongue ovale
emre-belozoglu: p1 noir court rond
metin-oktay: p1 noir arriere ovale
nihat-kahveci: p1 noir court ovale
lefter-kucukandonyadis: p1 noir arriere rond
tugay-kerimoglu: p1 brun milong allonge
kenan-y-ld-z: p1 noir milong ovale
bulent-korkmaz: p1 noir court carre
hamit-alt-ntop: p1 noir court allonge barbe3
merih-demiral: p1 noir fade barbe carre
alpay-ozalan: p1 noir milong carre barbe3
# URSS
oleg-blokhine: p0 brun milong allonge
rinat-dasaev: p1 noir court fin
igor-belanov: p0 blond court carre
igor-netto: p0 blond arriere allonge
eduard-streltsov: p0 blond banane carre
andrei-archavine: p0 chatain court rond joues
alexandre-mostovoi: p0 blond milong allonge
oleg-protasov: p0 brun court ovale
igor-akinfeev: p0 brun court ovale
valeri-karpine: p0 blond long allonge
andrei-kanchelskis: p0 brun court rond
albert-chesternev: p0 brun court carre
aleksandr-golovine: p0 blond court fin
viktor-onopko: p0 blond court carre
alexandre-kerjakov: p0 brun court ovale
dmitri-alenitchev: p0 brun court ovale
serguei-ignachevitch: p0 blond court carre
youri-jirkov: p0 blond court fin
roman-pavlioutchenko: p0 blond milong allonge
vladimir-bechastnykh: p0 blond court rond
# Tchéquie
pavel-nedved: p0 blond long allonge
petr-cech: p0 brun ras casque allonge
josef-masopust: p0 brun arriere ovale
tomas-rosicky: p0 chatain milong fin
antonin-panenka: p0 brun milong gauloise ovale
jan-koller: p0 blond chauve carre machoire
karel-poborsky: p0 brun bouclelong allonge
milan-baros: p0 noir milong bandeau:26262c ovale
patrik-berger: p0 brun milong bandeau:f4f4f4 carre
ivo-viktor: p0 brun court ovale
vladimir-smicer: p0 blond court rond
marek-jankulovski: p0 brun court ovale
tomas-soucek: p0 blond court allonge
patrik-schick: p0 blond chignon allonge
zdenek-nehoda: p0 blond milong ovale
# Suisse
stephane-chapuisat: p0 blond mulet allonge
granit-xhaka: p1 noir fade barbe allonge
xherdan-shaqiri: p1 noir ras rond joues
yann-sommer: p0 blond cote barbe3 carre
manuel-akanji: p4 platine ras barbe ovale poil:noir sourcil:noir
alexander-frei: p0 blond court rond
stephan-lichtsteiner: p0 blond court carre
ciriaco-sforza: p1 brun court ovale
kobi-kuhn: p0 brun cote ovale
kubilay-turkyilmaz: p1 noir court rond
# Brésil
zico: p1 blond boucle ovale sourcil:chatain
garrincha: p3 noir arriere ovale
didi: p5 noir plaque fin
socrates: p2 noir bouclelong barbe allonge bandeau:f4f4f4
tostao: p1 brun court rond
rivelino: p1 noir cote gauloise ovale
falcao: p0 blond boucle allonge
jairzinho: p5 noir miniafro favoris ovale
carlos-alberto: p3 noir court favoris carre
nilton-santos: p2 noir arriere moustache ovale
vinicius-junior: p6 noir tresses fin sourire
bebeto: p2 brun court fin sourire
careca: p3 noir boucle allonge
thiago-silva: p4 noir ras ovale
marcelo: p3 noir afro xl sourire ovale
marquinhos: p3 noir ras fin
dani-alves: p3 noir ras barbe3 fin yeuxverts
alisson: p1 brun arriere barbelongue carre
leonardo: p1 brun cote ovale
casemiro: p3 noir court carre barbe3
juninho-pernambucano: p2 noir court ovale
ederson: p2 noir fade barbe tatouage ovale
lucio: p2 noir court allonge longnez
adriano: p3 noir ras carre
gilberto-silva: p4 noir milong allonge
dunga: p1 miel brosse carre severe
taffarel: p1 blond court ovale
robinho: p5 noir ras fin sourire
denilson: p3 noir court fin
lucas-leiva: p1 blond long barbe3 ovale
# Argentine
gabriel-batistuta: p1 miel long barbe allonge
mario-kempes: p1 brun long allonge favoris
javier-zanetti: p1 noir cote carre machoire
daniel-passarella: p1 brun court carre
juan-roman-riquelme: p2 noir court allonge moue
sergio-aguero: p2 noir court rond
angel-di-maria: p2 noir court fin oreilles
hernan-crespo: p1 brun long allonge
javier-mascherano: p1 noir ras barbe ovale
juan-sebastian-veron: p1 brun chauve bouc allonge boucles
carlos-tevez: p3 noir milong rond cicatrice:cou grosnez
lautaro-martinez: p2 noir fade carre
emiliano-martinez: p1 brun fade barbe carre
gonzalo-higuain: p1 noir ras barbe rond
julian-alvarez: p2 noir court fin
claudio-caniggia: p1 platine long bandeau:f4f4f4 fin sourcil:brun
pablo-aimar: p1 brun bouclelong fin
ubaldo-fillol: p1 brun milong carre
javier-saviola: p2 noir milong rond
gabriel-heinze: p1 brun court allonge
# Uruguay
luis-suarez: p1 noir court rond dents
enzo-francescoli: p1 noir bouclelong fin
juan-alberto-schiaffino: p1 noir arriere fin
obdulio-varela: p3 noir arriere carre
edinson-cavani: p2 noir long bandeau:26262c barbe3 allonge
diego-forlan: p0 blond long bandeau:f4f4f4 allonge
diego-godin: p1 noir milong allonge
federico-valverde: p0 chatain cote fin
ronald-araujo: p4 noir ras barbe3 carre
alvaro-recoba: p1 noir milong fin yeuxfins
paolo-montero: p1 noir long allonge severe
ladislao-mazurkiewicz: p0 brun court ovale
darwin-nunez: p2 noir queue barbe3 allonge
fernando-muslera: p1 brun court allonge
ruben-sosa: p1 noir boucle rond
rodrigo-bentancur: p1 blond milong barbe3 fin
diego-lugano: p1 blond milong carre machoire
daniel-fonseca: p1 noir milong ovale dents
martin-caceres: p2 noir queue allonge
sebastian-abreu: p1 noir long bandeau:26262c barbe3 allonge
# Colombie
james-rodriguez: p1 noir cote ovale sourire
radamel-falcao: p2 noir long barbe3 allonge
luis-diaz: p4 noir court fin
faustino-asprilla: p5 noir ras allonge sourire
freddy-rincon: p5 noir ras carre
rene-higuita: p3 noir bouclelong xl moustache allonge
juan-cuadrado: p5 noir dreads bouc fin
ivan-cordoba: p3 noir ras rond
mario-yepes: p2 noir long allonge
andres-escobar: p2 noir mulet ovale
leonel-alvarez: p3 noir bouclelong xl barbe allonge
oscar-cordoba: p3 noir court carre
jackson-martinez: p5 noir ras carre
david-ospina: p2 noir court ovale
davinson-sanchez: p5 noir ras ovale
# Mexique
hugo-sanchez: p2 noir boucle ovale sourire
rafael-marquez: p2 noir milong allonge
javier-hernandez: p2 noir court ovale sourire
cuauhtemoc-blanco: p3 noir court carre machoire
hirving-lozano: p2 noir fade fin
guillermo-ochoa: p2 brun bouclelong xl bandeau:26262c ovale
andres-guardado: p1 brun court ovale barbe3
carlos-vela: p2 noir court ovale barbe3
jorge-campos: p3 noir mulet rond sourire
raul-jimenez: p2 noir fade barbe allonge bandeau:26262c
antonio-carbajal: p2 noir arriere ovale moustache
luis-garcia: p2 noir mulet ovale
hector-herrera: p3 noir crete ovale oreilles
edson-alvarez: p2 noir fade barbe3 ovale
jared-borgetti: p2 noir court allonge
# États-Unis
christian-pulisic: p1 brun fade ovale
landon-donovan: p0 brun degarni ovale
clint-dempsey: p0 brun ras allonge barbe3
tim-howard: p3 noir chauve barbelongue carre tatouage
brad-friedel: p0 brun chauve allonge
claudio-reyna: p1 brun court ovale
weston-mckennie: p4 noir tresses rond
tyler-adams: p4 noir boucle fin
michael-bradley: p0 brun chauve ovale
kasey-keller: p0 brun ras carre
# Sénégal
sadio-mane: p6 noir ras fin meche:platine
edouard-mendy: p5 noir ras allonge
el-hadji-diouf: p5 platine crete bouc ovale poil:noir sourcil:noir
idrissa-gueye: p6 noir ras rond
papa-bouba-diop: p6 noir ras carre
khalilou-fadiga: p5 noir ras ovale
nicolas-jackson: p6 noir dreads fin
ismaila-sarr: p6 noir ras fin
henri-camara: p6 noir ras ovale
demba-ba: p5 noir chauve barbe carre
jules-bocande: p5 noir bouclelong moustache allonge
aliou-cisse: p5 noir dreadlong barbe3 allonge
pape-matar-sarr: p6 noir fade fin
mamadou-niang: p6 noir ras ovale
papiss-cisse: p6 noir ras allonge
# Cameroun
roger-milla: p5 noir ras moustache ovale sourire
thomas-n-kono: p5 noir miniafro ovale
andre-onana: p5 noir fade barbe ovale
patrick-mboma: p5 noir ras carre
rigobert-song: p5 noir dreadlong carre
geremi: p5 noir ras rond
marc-vivien-foe: p5 noir ras allonge
bryan-mbeumo: p4 noir tresses barbe ovale
lauren: p4 noir ras allonge
alex-song: p5 noir dreads ovale
joseph-antoine-bell: p5 noir ras moustache carre
vincent-aboubakar: p5 noir fade rond
eric-maxim-choupo-moting: p4 noir fade barbe3 allonge
francois-omam-biyik: p5 noir ras ovale
stephane-mbia: p5 noir ras allonge
# Côte d'Ivoire
yaya-toure: p6 noir ras allonge
kolo-toure: p6 noir ras ovale sourire
franck-kessie: p5 noir ras barbe carre
salomon-kalou: p5 noir tresses ovale
laurent-pokou: p5 noir miniafro ovale
gervinho: p6 noir tresses xl allonge bandeau:26262c
didier-zokora: p5 noir ras fin
sebastien-haller: p4 noir ras barbe carre
wilfried-zaha: p5 noir fade bouc ovale
wilfried-bony: p6 noir ras carre
emmanuel-eboue: p6 noir ras rond sourire
serge-aurier: p5 platine ras barbe rond poil:noir sourcil:noir
simon-adingra: p5 noir dreads fin
abdoulaye-traore: p5 noir ras moustache ovale
cheick-tiote: p6 noir ras rond
# Nigéria
jay-jay-okocha: p5 noir ras rond sourire
nwankwo-kanu: p5 noir ras allonge
victor-osimhen: p5 platine crete masque fin sourcil:noir
rashidi-yekini: p6 noir plaque carre
sunday-oliseh: p5 noir ras ovale
daniel-amokachi: p5 noir ras carre
finidi-george: p5 noir ras allonge
john-obi-mikel: p5 noir ras allonge
ademola-lookman: p5 noir ras barbe rond
vincent-enyeama: p6 noir ras ovale
taribo-west: p5 noir tresses meche:vert carre
emmanuel-amunike: p5 noir ras fin
wilfred-ndidi: p6 noir fade fin
obafemi-martins: p5 noir ras rond
joseph-yobo: p5 noir ras ovale
# Ghana
abedi-pele: p5 noir miniafro ovale
michael-essien: p6 noir ras barbe carre
tony-yeboah: p6 noir ras carre
samuel-kuffour: p5 platine ras rond sourcil:noir
asamoah-gyan: p5 noir ras ovale sourire
thomas-partey: p6 noir tresses carre
mohammed-kudus: p5 noir ras barbe ovale
sulley-muntari: p5 noir ras bouc carre
stephen-appiah: p5 noir ras ovale
kevin-prince-boateng: p4 noir crete tatouage barbe carre
# Maroc
hakim-ziyech: p2 noir court barbe fin
yassine-bounou: p1 noir court barbe allonge
noureddine-naybet: p2 noir court carre
mustapha-hadji: p2 noir bouclelong bouc allonge
sofyan-amrabat: p2 noir chauve barbelongue carre
youssef-en-nesyri: p3 noir fade allonge
mehdi-benatia: p2 noir ras barbe carre
badou-zaki: p2 noir boucle moustache carre
mohamed-timoumi: p2 noir boucle moustache fin
brahim-diaz: p2 noir court rond
# Algérie
rabah-madjer: p2 noir boucle moustache ovale
riyad-mahrez: p2 noir fade barbe fin
lakhdar-belloumi: p2 noir boucle ovale
rachid-mekhloufi: p2 noir arriere ovale
ismael-bennacer: p2 noir boucle barbe ovale
salah-assad: p2 noir boucle moustache fin
islam-slimani: p2 noir ras barbe allonge
mustapha-dahleb: p2 noir bouclelong moustache allonge
yacine-brahimi: p2 noir court barbe fin
sofiane-feghouli: p2 noir court barbe ovale
# Égypte
mohamed-aboutrika: p3 noir court barbe ovale sourire
mahmoud-el-khatib: p2 noir boucle ovale
hossam-hassan: p3 noir court moustache carre
omar-marmoush: p2 noir boucle barbe3 fin
ahmed-hassan: p3 noir court ovale
essam-el-hadary: p2 noir court carre age
mohamed-zidan: p3 noir court rond
hany-ramzy: p2 noir court allonge
wael-gomaa: p3 noir ras carre
mahmoud-trezeguet: p3 noir court barbe3 fin
# Japon
hidetoshi-nakata: p1 miel court carre yeuxfins sourcil:noir
kaoru-mitoma: p1 noir court ovale yeuxfins
shunsuke-nakamura: p1 brun milong fin yeuxfins
takefusa-kubo: p1 noir court rond yeuxfins
keisuke-honda: p1 platine court carre yeuxfins sourcil:noir
shinji-kagawa: p1 brun court ovale yeuxfins
wataru-endo: p1 noir court barbe3 carre yeuxfins
takehiro-tomiyasu: p1 noir court ovale yeuxfins
yasuhito-endo: p1 brun milong allonge yeuxfins
makoto-hasebe: p1 noir cote ovale yeuxfins
# Corée du Sud
son-heung-min: p1 noir frange ovale yeuxfins sourire
park-ji-sung: p1 noir court ovale yeuxfins
cha-bum-kun: p1 noir court carre yeuxfins
kim-min-jae: p1 noir court carre yeuxfins machoire
lee-kang-in: p1 noir frange rond yeuxfins
hwang-hee-chan: p1 noir fade carre yeuxfins
hong-myung-bo: p1 noir court allonge yeuxfins
ki-sung-yueng: p1 noir cote ovale yeuxfins
ahn-jung-hwan: p1 noir bouclelong fin yeuxfins
lee-young-pyo: p1 noir court ovale yeuxfins
`;

// Entraîneurs : même vocabulaire, plus la tenue (tenue:, couleur:, cravate:, echarpe:, lunettes:, casquette:).
const COACHES = `
prepa: p1 poivre court ovale age lunettes tenue:survet couleur:2f8f3a
kine: p1 gris cote allonge age lunettes sourire tenue:costume couleur:26304f cravate:2b6cb0
comm: p0 gris court casquette:1c3f8a carre age joues grosnez tenue:doudoune couleur:1c3f8a
adjoint: p1 noir arriere barbe3 ovale severe tenue:costume couleur:15151b cravate:15151b chemise:26262c
gk: p1 poivre cote carre age lunettes machoire severe tenue:costume couleur:2a2e3d cravate:8c1f2b
coachatt: p1 gris cote allonge age cernes cigare tenue:chemise couleur:6d7a9a cravate:none
video: p1 gris court rond age lunettes tenue:survet couleur:6c7078
psy: p0 gris ras carre age severe echarpe:c8102e tenue:costume couleur:5a5f6b cravate:c8102e
scout: p0 gris couronne rond age joues tombants tenue:doudoune couleur:1b2a4a
domenech: p1 poivre court ovale age sourcils lunettes tenue:costume couleur:1c2a5a cravate:1c3f8a
houllier: p0 poivre cote ovale age lunettes tenue:costume couleur:3a3f4d cravate:c8102e
rehhagel: p0 gris arriere carre age tenue:survet couleur:1d5fbf
hodgson: p0 blanc cote allonge age grosnez tenue:costume couleur:26304f cravate:1c3f8a
aragones: p1 gris couronne carre age lunettes:26262c grosnez tenue:survet couleur:c8102e
bora: p1 brun bol rond age sourire lunettes tenue:survet couleur:2f6f9f
eriksson: p0 blanc couronne allonge age lunettes:8a8f9c tenue:costume couleur:1c2a5a cravate:c8102e
deschamps: p1 poivre cote rond dents age tenue:costume couleur:1b2540 cravate:1b2540
herrera: p1 noir arriere allonge age sourcils tenue:costume couleur:2a2e3d cravate:0a1f5c
mental: p1 gris cote carre age sourcil:poivre chewing tenue:costume couleur:26304f cravate:5a5f6b levesourcil
cf: p0 blond court rond joues age tenue:costume couleur:1b2540 cravate:a50044
jeunes: p0 poivre cote carre age severe machoire grosnez tenue:costume couleur:2a2e3d cravate:c8102e
kop: p0 blond court casquette:26262c lunettes barbe carre dents tenue:survet couleur:c8102e
stat: p0 blond degarni barbe3 fin yeuxclairs casquette:3a3f4d tenue:doudoune couleur:26262c
tacticien: p1 brun chauve ovale age lunettes:26262c grandsyeux tenue:costume couleur:3a3f4d cravate:c8102e
hitzfeld: p0 poivre cote allonge age longnez tenue:costume couleur:8a8578 cravate:dc052d
lippi: p1 blanc cote carre age yeuxclairs cigare tenue:costume couleur:1b2540 cravate:15151b lunettes:8a8f9c
benitez: p1 poivre cote rond bouc age lunettes tenue:costume couleur:26262c cravate:c8102e
heynckes: p0 blanc cote carre age joues tenue:costume couleur:3a3f4d cravate:dc052d
conte: p1 brun cote carre yeuxclairs severe tenue:costume couleur:15151b cravate:034694
luisenrique: p1 poivre court barbe3 carre machoire tenue:polo couleur:26262c
emery: p1 noir arriere allonge longnez tenue:costume couleur:26262c cravate:c8102e
selection: p0 poivre couronne carre age lunettes tenue:survet couleur:1c3f8a
mecene: p1 gris court carre moue cernes barbe3 tenue:costume couleur:3a3f4d cravate:none
ultras: p0 gris cote rond age joues lunettes:8a8f9c chewing tenue:costume couleur:15151b cravate:c8102e
ds: p1 poivre couronne gauloise rond age tombants tenue:costume couleur:26304f cravate:5a5f6b
michels: p0 brun cote carre age grosnez moue tenue:costume couleur:4a4438 cravate:e8762c
trapattoni: p1 blanc cote allonge age yeuxclairs longnez tenue:costume couleur:26304f cravate:15151b
paisley: p0 blanc couronne casquette:6b6255 rond age joues tenue:costume couleur:5a5346 cravate:c8102e
happel: p0 gris arriere allonge age cernes grosnez cigare tenue:costume couleur:3a3f4d cravate:none
mister: p1 brun chauve barbe3 allonge poil:poivre sourcils tenue:colroule couleur:3a3f4d
monde: p0 gris cote allonge age longnez tenue:doudoune couleur:1b2030
lobanovski: p0 poivre cote rond age joues severe tenue:costume couleur:4a4f5d cravate:1b4f9c
`;

const table: Record<string, string> = {}, coachTable: Record<string, string> = {};
const read = (src: string, into: Record<string, string>) => src.split('\n').forEach(l => { const i = l.indexOf(': '); if (i > 0 && l[0] !== '#') into[l.slice(0, i)] = l.slice(i + 2).trim(); });
read(STARS, table); read(CLASSICS, table); read(COACHES, coachTable);

export const PLAYER_LOOKS = table, COACH_LOOKS = coachTable;
