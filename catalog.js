'use strict';
/* CATÁLOGO: ligas, equipos y mercados. Datos locales (sin red), ampliables. Sin DOM. */
const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\s+/g,' ').trim();
const slug=s=>norm(s).replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
/* Formato por línea:  ABR|Nombre oficial|Nombre corto|alias1,alias2 */
const TEAM_DATA=[
['Baloncesto','NBA',`ATL|Atlanta Hawks|Hawks
BOS|Boston Celtics|Celtics
BKN|Brooklyn Nets|Nets
CHA|Charlotte Hornets|Hornets
CHI|Chicago Bulls|Bulls
CLE|Cleveland Cavaliers|Cavaliers|Cavs
DAL|Dallas Mavericks|Mavericks|Mavs
DEN|Denver Nuggets|Nuggets
DET|Detroit Pistons|Pistons
GSW|Golden State Warriors|Warriors|GS Warriors,Golden State
HOU|Houston Rockets|Rockets
IND|Indiana Pacers|Pacers
LAC|Los Angeles Clippers|Clippers|LA Clippers
LAL|Los Angeles Lakers|Lakers|LA Lakers
MEM|Memphis Grizzlies|Grizzlies
MIA|Miami Heat|Heat
MIL|Milwaukee Bucks|Bucks
MIN|Minnesota Timberwolves|Timberwolves|Wolves
NOP|New Orleans Pelicans|Pelicans
NYK|New York Knicks|Knicks
OKC|Oklahoma City Thunder|Thunder
ORL|Orlando Magic|Magic
PHI|Philadelphia 76ers|76ers|Sixers
PHX|Phoenix Suns|Suns
POR|Portland Trail Blazers|Trail Blazers|Blazers
SAC|Sacramento Kings|Kings
SAS|San Antonio Spurs|Spurs|SA Spurs
TOR|Toronto Raptors|Raptors
UTA|Utah Jazz|Jazz
WAS|Washington Wizards|Wizards`],
['Fútbol americano','NFL',`ARI|Arizona Cardinals|Cardinals
ATL|Atlanta Falcons|Falcons
BAL|Baltimore Ravens|Ravens
BUF|Buffalo Bills|Bills
CAR|Carolina Panthers|Panthers
CHI|Chicago Bears|Bears
CIN|Cincinnati Bengals|Bengals
CLE|Cleveland Browns|Browns
DAL|Dallas Cowboys|Cowboys
DEN|Denver Broncos|Broncos
DET|Detroit Lions|Lions
GB|Green Bay Packers|Packers|GB Packers
HOU|Houston Texans|Texans
IND|Indianapolis Colts|Colts
JAX|Jacksonville Jaguars|Jaguars|Jags
KC|Kansas City Chiefs|Chiefs|KC Chiefs
LV|Las Vegas Raiders|Raiders
LAC|Los Angeles Chargers|Chargers|LA Chargers
LAR|Los Angeles Rams|Rams|LA Rams
MIA|Miami Dolphins|Dolphins
MIN|Minnesota Vikings|Vikings
NE|New England Patriots|Patriots|Pats
NO|New Orleans Saints|Saints
NYG|New York Giants|Giants
NYJ|New York Jets|Jets
PHI|Philadelphia Eagles|Eagles
PIT|Pittsburgh Steelers|Steelers
SF|San Francisco 49ers|49ers|Niners
SEA|Seattle Seahawks|Seahawks
TB|Tampa Bay Buccaneers|Buccaneers|Bucs
TEN|Tennessee Titans|Titans
WAS|Washington Commanders|Commanders`],
['Hockey','NHL',`ANA|Anaheim Ducks|Ducks
BOS|Boston Bruins|Bruins
BUF|Buffalo Sabres|Sabres
CGY|Calgary Flames|Flames
CAR|Carolina Hurricanes|Hurricanes|Canes
CHI|Chicago Blackhawks|Blackhawks
COL|Colorado Avalanche|Avalanche|Avs
CBJ|Columbus Blue Jackets|Blue Jackets
DAL|Dallas Stars|Stars
DET|Detroit Red Wings|Red Wings
EDM|Edmonton Oilers|Oilers
FLA|Florida Panthers|Panthers
LAK|Los Angeles Kings|Kings|LA Kings
MIN|Minnesota Wild|Wild
MTL|Montréal Canadiens|Canadiens|Habs,Montreal Canadiens
NSH|Nashville Predators|Predators|Preds
NJD|New Jersey Devils|Devils
NYI|New York Islanders|Islanders
NYR|New York Rangers|Rangers
OTT|Ottawa Senators|Senators|Sens
PHI|Philadelphia Flyers|Flyers
PIT|Pittsburgh Penguins|Penguins|Pens
SJS|San Jose Sharks|Sharks
SEA|Seattle Kraken|Kraken
STL|St. Louis Blues|Blues|St Louis Blues
TBL|Tampa Bay Lightning|Lightning|Bolts
TOR|Toronto Maple Leafs|Maple Leafs|Leafs
UTA|Utah Mammoth|Mammoth
VAN|Vancouver Canucks|Canucks
VGK|Vegas Golden Knights|Golden Knights|Knights
WSH|Washington Capitals|Capitals|Caps
WPG|Winnipeg Jets|Jets`],
['Béisbol','MLB',`ARI|Arizona Diamondbacks|Diamondbacks|D-backs
ATH|Athletics|Athletics|A's
ATL|Atlanta Braves|Braves
BAL|Baltimore Orioles|Orioles
BOS|Boston Red Sox|Red Sox
CHC|Chicago Cubs|Cubs
CWS|Chicago White Sox|White Sox
CIN|Cincinnati Reds|Reds
CLE|Cleveland Guardians|Guardians
COL|Colorado Rockies|Rockies
DET|Detroit Tigers|Tigers
HOU|Houston Astros|Astros
KC|Kansas City Royals|Royals
LAA|Los Angeles Angels|Angels|LA Angels
LAD|Los Angeles Dodgers|Dodgers|LA Dodgers
MIA|Miami Marlins|Marlins
MIL|Milwaukee Brewers|Brewers
MIN|Minnesota Twins|Twins
NYM|New York Mets|Mets
NYY|New York Yankees|Yankees
PHI|Philadelphia Phillies|Phillies
PIT|Pittsburgh Pirates|Pirates
SD|San Diego Padres|Padres
SF|San Francisco Giants|Giants
SEA|Seattle Mariners|Mariners
STL|St. Louis Cardinals|Cardinals|St Louis Cardinals
TB|Tampa Bay Rays|Rays
TEX|Texas Rangers|Rangers
TOR|Toronto Blue Jays|Blue Jays
WSH|Washington Nationals|Nationals`],
/* Fútbol: base de clubes grandes (no es la lista completa de cada liga; se amplía con equipos propios) */
['Fútbol','LaLiga',`RMA|Real Madrid|Real Madrid|Madrid
BAR|FC Barcelona|Barcelona|Barça,Barca
ATM|Atlético de Madrid|Atlético|Atletico Madrid,Atleti
SEV|Sevilla FC|Sevilla
RSO|Real Sociedad|Real Sociedad
ATB|Athletic Club|Athletic|Athletic Bilbao
BET|Real Betis|Betis
VIL|Villarreal CF|Villarreal
VAL|Valencia CF|Valencia
GIR|Girona FC|Girona`],
['Fútbol','Premier League',`ARS|Arsenal|Arsenal
MCI|Manchester City|Man City
LIV|Liverpool|Liverpool
CHE|Chelsea|Chelsea
MUN|Manchester United|Man United|Man Utd
TOT|Tottenham Hotspur|Tottenham|Spurs
NEW|Newcastle United|Newcastle
AVL|Aston Villa|Aston Villa
WHU|West Ham United|West Ham
BHA|Brighton & Hove Albion|Brighton`],
['Fútbol','Bundesliga',`BAY|Bayern Munich|Bayern|FC Bayern,Bayern München
BVB|Borussia Dortmund|Dortmund
B04|Bayer Leverkusen|Leverkusen
RBL|RB Leipzig|Leipzig
SGE|Eintracht Frankfurt|Frankfurt`],
['Fútbol','Serie A',`JUV|Juventus|Juventus|Juve
INT|Inter Milan|Inter|Internazionale
ACM|AC Milan|Milan
NAP|Napoli|Napoli
ROM|AS Roma|Roma
LAZ|Lazio|Lazio
ATA|Atalanta|Atalanta`],
['Fútbol','Ligue 1',`PSG|Paris Saint-Germain|PSG|Paris SG,Paris Saint Germain
MAR|Olympique de Marseille|Marseille|OM
LYO|Olympique Lyonnais|Lyon|OL
MON|AS Monaco|Monaco
LIL|Lille OSC|Lille`]];
const TEAMS=[],TEAM_BY_ID={};
for(const[sport,league,txt]of TEAM_DATA)for(const ln of txt.split('\n')){const[abbr,name,short,al]=ln.split('|');
  const t={id:slug(league+' '+name),name,short:short||name,abbr,sport,league,aliases:(al||'').split(',').filter(Boolean)};TEAMS.push(t);TEAM_BY_ID[t.id]=t}
const LEAGUES=s=>[...new Set(TEAMS.filter(t=>t.sport===s).map(t=>t.league))];
const teamsOf=s=>TEAMS.filter(t=>t.sport===s);
const teamById=id=>TEAM_BY_ID[id]||null;
/* Devuelve el equipo solo si la coincidencia es única; si es ambigua o no existe, null (se registra a mano). */
function findTeam(q,sport){const k=norm(q);if(!k)return null;
  const hits=TEAMS.filter(t=>(!sport||t.sport===sport)&&[t.name,t.short,t.abbr,...t.aliases].some(x=>norm(x)===k));
  return hits.length===1?hits[0]:null}
/* Mercados de Player Props: el sufijo "!" marca mercados sin línea (se liquidan a mano). */
const MARKETS={
'Baloncesto':'Points,Rebounds,Assists,3-Pointers Made,Steals,Blocks,Points + Rebounds,Points + Assists,Rebounds + Assists,Points + Rebounds + Assists (PRA),Double-Double!,Triple-Double!',
'Fútbol americano':'Passing Yards,Passing Touchdowns,Pass Completions,Passing Attempts,Rushing Yards,Receiving Yards,Receptions,Anytime Touchdown!,Interceptions,Longest Reception,Longest Rush,Sacks',
'Fútbol':'Shots,Shots on Target,Goals,Assists,Fouls Committed,Cards,Tackles,Passes Completed,Goal Contributions',
'Hockey':'Shots on Goal,Goals,Assists,Points,Saves,Blocked Shots',
'Béisbol':'Hits,Home Runs,RBIs,Total Bases,Strikeouts,Pitcher Outs Recorded,Runs Scored,Walks'};
function marketsOf(sport,custom=[]){const base=(MARKETS[sport]||'').split(',').filter(Boolean).map(m=>({name:m.replace(/!$/,''),special:m.endsWith('!')}));
  return[...base,...custom.filter(n=>!base.some(b=>b.name===n)).map(n=>({name:n,special:false}))]}
