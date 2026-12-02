# MovieBusin Scrum-tilanne 1.12.2026

GitHubin MovieVerse-projekti 4 ja MovieBus-repositorion issuet. Tarkistettu main-versio 378567a. Lähteet: [Backlog](https://github.com/users/naritsarkkinen/projects/4/views/1), [Weekly Sprints](https://github.com/users/naritsarkkinen/projects/4/views/8), [main-version koodi](https://github.com/naritsarkkinen/MovieBus/tree/378567a).

193 issuea, joista 134 avoinna ja 59 suljettu. Taululla on 189 tehtävää. Avoimista 115 on Todo, 13 In Progress, yksi katselmoinnissa, yksi ilman tilaa ja neljä taulun ulkopuolella.

Ryhmittely käyttää taulun Sprints-kenttää. Taulun ulkopuolella käytetään issuen Scheduled-merkintää. Sprint ja Scheduled näkyvät omissa sarakkeissaan, koska projektissa niissä voi olla eri numero. Vastuu näyttää kaikki nykyiset GitHub-assigneet. Koodihavainto on lähdekoodin tarkistus. Viiva tarkoittaa, ettei riville ole erillistä koodivarmistusta. Kokoukset, tuotantotestit ja esitykset edellyttävät muuta näyttöä.

## Avoimet tehtävät

### Sprintti 3 (16)

| Numero | GitHub-tehtävä | Vastuu | Taulun tila | Sprint-kenttä | Scheduled | Havainto mainista |
|---|---|---|---|---|---|---|
| [#338](https://github.com/naritsarkkinen/MovieBus/issues/338) | Create the movie details interface. | @naritsarkkinen | Todo | 7 | 4 | Elokuvan tietonäkymä löytyy (MovieVerseMovieModal.jsx). |
| [#342](https://github.com/naritsarkkinen/MovieBus/issues/342) | Implement user profile retrieval. | @h7mmxd | In Progress | 7 | 4 | GET /api/users/:id löytyy userRoutes.js-tiedostosta. |
| [#344](https://github.com/naritsarkkinen/MovieBus/issues/344) | Implement movie search and genre filtering. | @h7mmxd | Tila puuttuu | 7 | 4 | Haku ja genre ovat movieController.js- ja useMovieFilters.js-tiedostoissa. |
| [#355](https://github.com/naritsarkkinen/MovieBus/issues/355) | Create the user profile interface. | @Salah-0101 | Todo | 7 | 4 | Profiili-ikkuna löytyy (MovieVerseProfileModal.jsx). |
| [#356](https://github.com/naritsarkkinen/MovieBus/issues/356) | Implement basic avatar selection. | @Salah-0101 | Todo | 7 | 4 | Avatarin valinta löytyy profiili-ikkunasta. |
| [#357](https://github.com/naritsarkkinen/MovieBus/issues/357) | Create the community section interface. | @Salah-0101 | Todo | 7 | 4 | Yhteisökortit näkyvät MovieVersePlaceStack-komponentissa. |
| [#358](https://github.com/naritsarkkinen/MovieBus/issues/358) | Create the initial community listing. | @Salah-0101 | Todo | 7 | 4 | useMovieCatalogue lataa yhteisölistan. |
| [#359](https://github.com/naritsarkkinen/MovieBus/issues/359) | Connect the profile interface to the backend. | @Salah-0101 | Todo | 7 | 4 | Profiilin tallennus yhdistettiin PR:ssä #521. |
| [#360](https://github.com/naritsarkkinen/MovieBus/issues/360) | Integrate the initial virtual world with the main website. | @Salah-0101 | Todo | 7 | 4 | App näyttää MovieVersePage-sivun ja MovieVerseWorld-maailman. |
| [#361](https://github.com/naritsarkkinen/MovieBus/issues/361) | Test the basic website and report frontend integration issues. | @Salah-0101 | Todo | 7 | 4 | — |
| [#362](https://github.com/naritsarkkinen/MovieBus/issues/362) | Sprint planning. | @Salah-0101 | Todo | 7 | 4 | — |
| [#363](https://github.com/naritsarkkinen/MovieBus/issues/363) | Daily stand-ups on working days. | @Salah-0101 | Todo | 7 | 4 | — |
| [#364](https://github.com/naritsarkkinen/MovieBus/issues/364) | GitHub project board management. | @Salah-0101 | Todo | 7 | 4 | — |
| [#365](https://github.com/naritsarkkinen/MovieBus/issues/365) | Blocker and dependency tracking. | @Salah-0101 | Todo | 7 | 4 | — |
| [#366](https://github.com/naritsarkkinen/MovieBus/issues/366) | Pull request coordination. | @Salah-0101 | Todo | 7 | 4 | — |
| [#367](https://github.com/naritsarkkinen/MovieBus/issues/367) | Sprint review and retrospective. | @Salah-0101 | Todo | 7 | 4 | — |

### Sprintti 4 (24)

| Numero | GitHub-tehtävä | Vastuu | Taulun tila | Sprint-kenttä | Scheduled | Havainto mainista |
|---|---|---|---|---|---|---|
| [#368](https://github.com/naritsarkkinen/MovieBus/issues/368) | Improve the virtual world environment and visual design. | @naritsarkkinen | In Progress | 7 | 4 | — |
| [#370](https://github.com/naritsarkkinen/MovieBus/issues/370) | Add basic character movement animations. | @naritsarkkinen | Todo | 7 | 4 | MovieVerseWorld vaihtaa walking-luokkaa liikkeen mukaan. |
| [#374](https://github.com/naritsarkkinen/MovieBus/issues/374) | Implement keyboard interaction with movie objects. | @naritsarkkinen | Todo | 7 | 4 | Korttipinon ohjaus tukee E-, F- ja Enter-näppäimiä. |
| [#375](https://github.com/naritsarkkinen/MovieBus/issues/375) | Display movie information when interacting with a movie. | @naritsarkkinen | Todo | 7 | 4 | Elokuvan valinta avaa MovieVerseMovieModal-ikkunan. |
| [#376](https://github.com/naritsarkkinen/MovieBus/issues/376) | Add keyboard navigation between the main areas. | @naritsarkkinen | Todo | 7 | 4 | — |
| [#378](https://github.com/naritsarkkinen/MovieBus/issues/378) | Implement trending movie retrieval. | @h7mmxd | Todo | 7 | 4 | — |
| [#379](https://github.com/naritsarkkinen/MovieBus/issues/379) | Implement movie category retrieval. | @h7mmxd | Todo | 7 | 4 | — |
| [#380](https://github.com/naritsarkkinen/MovieBus/issues/380) | Implement movie rating submission. | @h7mmxd | Todo | 7 | 4 | Arvosanan tallennus sekä päivitys löytyvät ratingController.js-tiedostosta. |
| [#381](https://github.com/naritsarkkinen/MovieBus/issues/381) | Implement movie rating retrieval. | @h7mmxd | Todo | 7 | 4 | Elokuvan mukana palautetaan keskiarvo ja arvioiden määrä. Henkilökohtaisen arvosanan haku vaatii erillisen tarkistuksen. |
| [#382](https://github.com/naritsarkkinen/MovieBus/issues/382) | Implement user profile updates. | @h7mmxd | Todo | 7 | 4 | Profiilin PATCH-reitti ja updateProfile löytyvät. |
| [#383](https://github.com/naritsarkkinen/MovieBus/issues/383) | Protect user-specific API routes. | @h7mmxd | Todo | 7 | 4 | Käyttäjän omilla päivitys- ja arvostelureiteillä on requireAuth ja onlyOwnProfile. |
| [#393](https://github.com/naritsarkkinen/MovieBus/issues/393) | Implement keyboard interaction prompts. | @Salah-0101 | Todo | 7 | 4 | Maailma näyttää vuorovaikutusvihjeen (walk-prompt). |
| [#394](https://github.com/naritsarkkinen/MovieBus/issues/394) | Create keyboard shortcuts for opening and closing movie information. | @Salah-0101 | Todo | 7 | 4 | E/F/Enter avaavat kortin ja Escape sulkee elokuvaikkunan. |
| [#395](https://github.com/naritsarkkinen/MovieBus/issues/395) | Implement the in-world profile interaction. | @Salah-0101 | Todo | 7 | 4 | useWorldNavigation yhdistää studion profiilin avaukseen. |
| [#396](https://github.com/naritsarkkinen/MovieBus/issues/396) | Improve avatar selection. | @Salah-0101 | Todo | 7 | 4 | Avatarin valinta on käytössä. Pyydetyn parannuksen laajuus vaatii vahvistuksen. |
| [#397](https://github.com/naritsarkkinen/MovieBus/issues/397) | Connect the community section to the backend. | @Salah-0101 | Todo | 7 | 4 | Yhteisölista haetaan API:sta. Jäsenyys toimii paikallisena demona. |
| [#398](https://github.com/naritsarkkinen/MovieBus/issues/398) | Test the complete browsing experience using only a keyboard. | @Salah-0101 | Todo | 7 | 4 | — |
| [#399](https://github.com/naritsarkkinen/MovieBus/issues/399) | Test the deployed application and report usability issues. | @Salah-0101 | Todo | 7 | 4 | — |
| [#400](https://github.com/naritsarkkinen/MovieBus/issues/400) | Sprint planning. | @Salah-0101 | Todo | 7 | 4 | — |
| [#401](https://github.com/naritsarkkinen/MovieBus/issues/401) | Daily stand-ups on working days. | @Salah-0101 | Todo | 7 | 4 | — |
| [#402](https://github.com/naritsarkkinen/MovieBus/issues/402) | GitHub project board management. | @Salah-0101 | Todo | 7 | 4 | — |
| [#403](https://github.com/naritsarkkinen/MovieBus/issues/403) | Blocker and dependency tracking. | @Salah-0101 | Todo | 7 | 4 | — |
| [#404](https://github.com/naritsarkkinen/MovieBus/issues/404) | Pull request coordination. | @Salah-0101 | Todo | 7 | 4 | — |
| [#405](https://github.com/naritsarkkinen/MovieBus/issues/405) | Sprint review and retrospective. | @Salah-0101 | Todo | 7 | 4 | — |

### Sprintti 5 (21)

| Numero | GitHub-tehtävä | Vastuu | Taulun tila | Sprint-kenttä | Scheduled | Havainto mainista |
|---|---|---|---|---|---|---|
| [#406](https://github.com/naritsarkkinen/MovieBus/issues/406) | Create the in-world drawing board. | @naritsarkkinen | Todo | 5 | 5 | Piirtoalustan vastaavaa toteutusta ei löytynyt tarkistetusta frontendistä. |
| [#407](https://github.com/naritsarkkinen/MovieBus/issues/407) | Implement a drawing canvas. | @naritsarkkinen | Todo | 5 | 5 | Piirtoalustan vastaavaa toteutusta ei löytynyt tarkistetusta frontendistä. |
| [#408](https://github.com/naritsarkkinen/MovieBus/issues/408) | Add a keyboard-controlled drawing cursor. | @naritsarkkinen | Todo | 5 | 5 | Piirtoalustan vastaavaa toteutusta ei löytynyt tarkistetusta frontendistä. |
| [#409](https://github.com/naritsarkkinen/MovieBus/issues/409) | Implement keyboard controls for drawing and erasing. | @naritsarkkinen | Todo | 5 | 5 | Piirtoalustan vastaavaa toteutusta ei löytynyt tarkistetusta frontendistä. |
| [#410](https://github.com/naritsarkkinen/MovieBus/issues/410) | Add colour and brush-size selection. | @naritsarkkinen | Todo | 5 | 5 | Piirtoalustan vastaavaa toteutusta ei löytynyt tarkistetusta frontendistä. |
| [#411](https://github.com/naritsarkkinen/MovieBus/issues/411) | Implement undo and clear functions. | @naritsarkkinen | Todo | 5 | 5 | Piirtoalustan vastaavaa toteutusta ei löytynyt tarkistetusta frontendistä. |
| [#412](https://github.com/naritsarkkinen/MovieBus/issues/412) | Create the review submission interface. | @naritsarkkinen | Todo | 5 | 5 | — |
| [#413](https://github.com/naritsarkkinen/MovieBus/issues/413) | Create the friend party lobby interface. | @naritsarkkinen | Todo | 5 | 5 | Kaveripaneeli ja aulan käyttöliittymä löytyvät. Tarkista päällekkäisyys tehtävän #436 kanssa. |
| [#414](https://github.com/naritsarkkinen/MovieBus/issues/414) | Display party members in the shared room. | @naritsarkkinen | Todo | 5 | 5 | Aulan jäsenet näkyvät käyttöliittymässä. Jäsenyys toimii demona. |
| [#417](https://github.com/naritsarkkinen/MovieBus/issues/417) | Implement saving and retrieving drawing-based reviews. | @h7mmxd | Taulun ulkopuolella | — | 5 | — |
| [#419](https://github.com/naritsarkkinen/MovieBus/issues/419) | Implement friend invitation functionality. | @h7mmxd | In Progress | 5 | 5 | Kaveri- ja huonetoiminnoista löytyy selainpuolen demo. Vastaavaa party- tai kaverireittiä ei löytynyt palvelimen reitityksestä. |
| [#420](https://github.com/naritsarkkinen/MovieBus/issues/420) | Implement party creation. | @h7mmxd | In Progress | 5 | 5 | Kaveri- ja huonetoiminnoista löytyy selainpuolen demo. Vastaavaa party- tai kaverireittiä ei löytynyt palvelimen reitityksestä. |
| [#421](https://github.com/naritsarkkinen/MovieBus/issues/421) | Implement joining and leaving parties. | @h7mmxd | In Progress | 5 | 5 | Kaveri- ja huonetoiminnoista löytyy selainpuolen demo. Vastaavaa party- tai kaverireittiä ei löytynyt palvelimen reitityksestä. |
| [#422](https://github.com/naritsarkkinen/MovieBus/issues/422) | Implement party member retrieval. | @h7mmxd | In Progress | 5 | 5 | Kaveri- ja huonetoiminnoista löytyy selainpuolen demo. Vastaavaa party- tai kaverireittiä ei löytynyt palvelimen reitityksestä. |
| [#423](https://github.com/naritsarkkinen/MovieBus/issues/423) | Implement shared party movie selection. | @h7mmxd | In Progress | 5 | 5 | Kaveri- ja huonetoiminnoista löytyy selainpuolen demo. Vastaavaa party- tai kaverireittiä ei löytynyt palvelimen reitityksestä. |
| [#424](https://github.com/naritsarkkinen/MovieBus/issues/424) | Create the database structure for drawing reviews. | @erianl | Taulun ulkopuolella | — | 5 | — |
| [#429](https://github.com/naritsarkkinen/MovieBus/issues/429) | Configure persistent storage for drawing data. | @erianl | Taulun ulkopuolella | — | 5 | — |
| [#440](https://github.com/naritsarkkinen/MovieBus/issues/440) | Test the drawing review system using keyboard controls. | @Salah-0101 | Taulun ulkopuolella | — | 5 | — |
| [#444](https://github.com/naritsarkkinen/MovieBus/issues/444) | Blocker and dependency tracking. | @Salah-0101 | Todo | 5 | 5 | — |
| [#445](https://github.com/naritsarkkinen/MovieBus/issues/445) | Pull request coordination. | @Salah-0101 | In Progress | 5 | 5 | — |
| [#446](https://github.com/naritsarkkinen/MovieBus/issues/446) | Sprint review and retrospective. | @Salah-0101 | In Progress | 5 | 5 | — |

### Sprintti 6 (38)

| Numero | GitHub-tehtävä | Vastuu | Taulun tila | Sprint-kenttä | Scheduled | Havainto mainista |
|---|---|---|---|---|---|---|
| [#447](https://github.com/naritsarkkinen/MovieBus/issues/447) | Create the XP display. | @Salah-0101, @naritsarkkinen | In Progress | 5 | 5 | — |
| [#448](https://github.com/naritsarkkinen/MovieBus/issues/448) | Create the user level display. | @naritsarkkinen | Todo | 5 | 5 | — |
| [#449](https://github.com/naritsarkkinen/MovieBus/issues/449) | Display XP earned after submitting a rating or review. | @Salah-0101, @naritsarkkinen | In Progress | 5 | 5 | — |
| [#450](https://github.com/naritsarkkinen/MovieBus/issues/450) | Add a level-up animation. | @naritsarkkinen | Todo | 5 | 5 | — |
| [#451](https://github.com/naritsarkkinen/MovieBus/issues/451) | Create the user reputation section. | @naritsarkkinen | Todo | 5 | 5 | — |
| [#452](https://github.com/naritsarkkinen/MovieBus/issues/452) | Create the movie prediction interface. | @naritsarkkinen | Todo | 5 | 5 | — |
| [#453](https://github.com/naritsarkkinen/MovieBus/issues/453) | Display predictions on movie pages. | @naritsarkkinen | Todo | 5 | 5 | — |
| [#454](https://github.com/naritsarkkinen/MovieBus/issues/454) | Create the prediction history interface. | @naritsarkkinen | Todo | 5 | 5 | — |
| [#463](https://github.com/naritsarkkinen/MovieBus/issues/463) | Implement XP rewards for movie ratings. | @h7mmxd, @Salah-0101 | In Progress | 5 | 5 | Vastaavaa XP-, taso-, maine- tai ennustetoteutusta ei löytynyt main-haaran palvelinkoodista. |
| [#464](https://github.com/naritsarkkinen/MovieBus/issues/464) | Implement XP rewards for movie reviews. | @h7mmxd, @Salah-0101 | In Progress | 5 | 5 | Vastaavaa XP-, taso-, maine- tai ennustetoteutusta ei löytynyt main-haaran palvelinkoodista. |
| [#465](https://github.com/naritsarkkinen/MovieBus/issues/465) | Implement user level calculations. | @h7mmxd | Todo | 5 | 5 | Vastaavaa XP-, taso-, maine- tai ennustetoteutusta ei löytynyt main-haaran palvelinkoodista. |
| [#466](https://github.com/naritsarkkinen/MovieBus/issues/466) | Implement reputation calculations. | @h7mmxd | Todo | 5 | 5 | Vastaavaa XP-, taso-, maine- tai ennustetoteutusta ei löytynyt main-haaran palvelinkoodista. |
| [#467](https://github.com/naritsarkkinen/MovieBus/issues/467) | Implement the API for retrieving XP and levels. | @h7mmxd | Todo | 5 | 5 | Vastaavaa XP-, taso-, maine- tai ennustetoteutusta ei löytynyt main-haaran palvelinkoodista. |
| [#468](https://github.com/naritsarkkinen/MovieBus/issues/468) | Implement movie prediction submission. | @h7mmxd | Todo | 5 | 5 | Vastaavaa XP-, taso-, maine- tai ennustetoteutusta ei löytynyt main-haaran palvelinkoodista. |
| [#469](https://github.com/naritsarkkinen/MovieBus/issues/469) | Implement prediction retrieval. | @h7mmxd | Todo | 5 | 5 | Vastaavaa XP-, taso-, maine- tai ennustetoteutusta ei löytynyt main-haaran palvelinkoodista. |
| [#470](https://github.com/naritsarkkinen/MovieBus/issues/470) | Implement prediction accuracy calculations. | @h7mmxd | Todo | 5 | 5 | Vastaavaa XP-, taso-, maine- tai ennustetoteutusta ei löytynyt main-haaran palvelinkoodista. |
| [#479](https://github.com/naritsarkkinen/MovieBus/issues/479) | Create the XP data structure. | @erianl | Todo | 6 | 5 | — |
| [#480](https://github.com/naritsarkkinen/MovieBus/issues/480) | Create the user level data structure. | @erianl | Todo | 6 | 5 | — |
| [#481](https://github.com/naritsarkkinen/MovieBus/issues/481) | Create the prediction data structure. | @erianl | Todo | 6 | 5 | — |
| [#482](https://github.com/naritsarkkinen/MovieBus/issues/482) | Store XP transactions. | @erianl | Todo | 6 | 5 | — |
| [#483](https://github.com/naritsarkkinen/MovieBus/issues/483) | Connect predictions to users and movies. | @erianl | Todo | 6 | 5 | — |
| [#484](https://github.com/naritsarkkinen/MovieBus/issues/484) | Prepare database queries for user rankings. | @erianl | Todo | 6 | 5 | — |
| [#485](https://github.com/naritsarkkinen/MovieBus/issues/485) | Test XP and level persistence. | @erianl | Todo | 6 | 5 | — |
| [#486](https://github.com/naritsarkkinen/MovieBus/issues/486) | Test prediction data persistence. | @erianl | Todo | 6 | 5 | — |
| [#498](https://github.com/naritsarkkinen/MovieBus/issues/498) | Display user reputation on profiles. | @Salah-0101 | Todo | 6 | 5 | — |
| [#499](https://github.com/naritsarkkinen/MovieBus/issues/499) | Create the prediction leaderboard. | @Salah-0101 | Todo | 6 | 5 | — |
| [#500](https://github.com/naritsarkkinen/MovieBus/issues/500) | Display prediction accuracy on user profiles. | @Salah-0101 | Todo | 6 | 5 | — |
| [#501](https://github.com/naritsarkkinen/MovieBus/issues/501) | Integrate progression information into party rooms. | @Salah-0101 | Todo | 6 | 5 | — |
| [#502](https://github.com/naritsarkkinen/MovieBus/issues/502) | Create achievement indicators for users. | @Salah-0101 | Todo | 6 | 5 | — |
| [#503](https://github.com/naritsarkkinen/MovieBus/issues/503) | Test XP rewards and level progression. | @Salah-0101 | Todo | 6 | 5 | — |
| [#504](https://github.com/naritsarkkinen/MovieBus/issues/504) | Test movie prediction functionality. | @Salah-0101 | Todo | 6 | 5 | — |
| [#505](https://github.com/naritsarkkinen/MovieBus/issues/505) | Sprint planning. | @Salah-0101 | Todo | 6 | 5 | — |
| [#506](https://github.com/naritsarkkinen/MovieBus/issues/506) | Daily stand-ups on working days. | @Salah-0101 | Todo | 6 | 5 | — |
| [#507](https://github.com/naritsarkkinen/MovieBus/issues/507) | GitHub project board management. | @Salah-0101 | Todo | 6 | 5 | — |
| [#508](https://github.com/naritsarkkinen/MovieBus/issues/508) | Blocker and dependency tracking. | @Salah-0101 | Todo | 6 | 5 | — |
| [#509](https://github.com/naritsarkkinen/MovieBus/issues/509) | Pull request coordination. | @Salah-0101 | Todo | 6 | 5 | — |
| [#510](https://github.com/naritsarkkinen/MovieBus/issues/510) | Sprint review and retrospective. | @Salah-0101 | Todo | 6 | 5 | — |
| [#527](https://github.com/naritsarkkinen/MovieBus/issues/527) | Fix fetching movies from the database | Ei nimetty | To Be Reviewed | — | — | Tietokantahaun korjaus odottaa katselmointia. Tuotantohakua ei testattu tässä tarkistuksessa. |

### Sprintti 7 (35)

| Numero | GitHub-tehtävä | Vastuu | Taulun tila | Sprint-kenttä | Scheduled | Havainto mainista |
|---|---|---|---|---|---|---|
| [#455](https://github.com/naritsarkkinen/MovieBus/issues/455) | Improve the visual quality of the virtual world. | @naritsarkkinen | Todo | 5 | 6 | — |
| [#456](https://github.com/naritsarkkinen/MovieBus/issues/456) | Improve character movement and animations. | @naritsarkkinen | Todo | 5 | 6 | — |
| [#457](https://github.com/naritsarkkinen/MovieBus/issues/457) | Improve the movie interaction experience. | @naritsarkkinen | Todo | 5 | 6 | — |
| [#458](https://github.com/naritsarkkinen/MovieBus/issues/458) | Improve the drawing board interface. | @naritsarkkinen | Todo | 5 | 6 | — |
| [#459](https://github.com/naritsarkkinen/MovieBus/issues/459) | Improve the party lobby interface. | @naritsarkkinen | Todo | 5 | 6 | — |
| [#460](https://github.com/naritsarkkinen/MovieBus/issues/460) | Improve keyboard navigation across the website. | @naritsarkkinen | Todo | 5 | 6 | — |
| [#461](https://github.com/naritsarkkinen/MovieBus/issues/461) | Add an in-world keyboard controls guide. | @naritsarkkinen | Todo | 5 | 6 | — |
| [#462](https://github.com/naritsarkkinen/MovieBus/issues/462) | Fix frontend bugs. | @naritsarkkinen | Todo | 5 | 6 | — |
| [#471](https://github.com/naritsarkkinen/MovieBus/issues/471) | Test all backend API routes. | @h7mmxd | Todo | 6 | 6 | — |
| [#472](https://github.com/naritsarkkinen/MovieBus/issues/472) | Improve backend input validation. | @h7mmxd | Todo | 6 | 6 | — |
| [#473](https://github.com/naritsarkkinen/MovieBus/issues/473) | Improve authentication and authorization. | @h7mmxd | Todo | 6 | 6 | — |
| [#474](https://github.com/naritsarkkinen/MovieBus/issues/474) | Verify movie rating and review functionality. | @h7mmxd | Todo | 6 | 6 | — |
| [#475](https://github.com/naritsarkkinen/MovieBus/issues/475) | Verify XP and level calculations. | @h7mmxd | Todo | 6 | 6 | — |
| [#476](https://github.com/naritsarkkinen/MovieBus/issues/476) | Verify prediction accuracy calculations. | @h7mmxd | Todo | 6 | 6 | — |
| [#477](https://github.com/naritsarkkinen/MovieBus/issues/477) | Improve backend error handling. | @h7mmxd | Todo | 6 | 6 | — |
| [#478](https://github.com/naritsarkkinen/MovieBus/issues/478) | Fix backend bugs. | @h7mmxd | Todo | 6 | 6 | — |
| [#487](https://github.com/naritsarkkinen/MovieBus/issues/487) | Review the production database structure. | @erianl | Todo | 6 | 6 | — |
| [#488](https://github.com/naritsarkkinen/MovieBus/issues/488) | Optimize slow database queries. | @erianl | Todo | 6 | 6 | — |
| [#489](https://github.com/naritsarkkinen/MovieBus/issues/489) | Verify production environment configuration. | @erianl | Todo | 6 | 6 | — |
| [#490](https://github.com/naritsarkkinen/MovieBus/issues/490) | Test database persistence. | @erianl | Todo | 6 | 6 | — |
| [#491](https://github.com/naritsarkkinen/MovieBus/issues/491) | Test multiple simultaneous users. | @erianl | Todo | 6 | 6 | — |
| [#492](https://github.com/naritsarkkinen/MovieBus/issues/492) | Verify that reviews and drawings are saved correctly. | @erianl | Todo | 6 | 6 | — |
| [#493](https://github.com/naritsarkkinen/MovieBus/issues/493) | Verify XP and prediction data. | @erianl | Todo | 6 | 6 | — |
| [#494](https://github.com/naritsarkkinen/MovieBus/issues/494) | Monitor Azure application performance. | @erianl | Todo | 6 | 6 | — |
| [#495](https://github.com/naritsarkkinen/MovieBus/issues/495) | Fix deployment and database issues. | @erianl | Todo | 6 | 6 | — |
| [#511](https://github.com/naritsarkkinen/MovieBus/issues/511) | Test the complete user journey. | @Salah-0101 | Todo | 6 | 6 | — |
| [#512](https://github.com/naritsarkkinen/MovieBus/issues/512) | Test the application without using a mouse. | @Salah-0101 | Todo | 6 | 6 | — |
| [#513](https://github.com/naritsarkkinen/MovieBus/issues/513) | Test character movement and interactions. | @Salah-0101 | Todo | 6 | 6 | — |
| [#514](https://github.com/naritsarkkinen/MovieBus/issues/514) | Test drawing and submitting reviews. | @Salah-0101 | Todo | 6 | 6 | — |
| [#515](https://github.com/naritsarkkinen/MovieBus/issues/515) | Test inviting friends and creating parties. | @Salah-0101 | Todo | 6 | 6 | — |
| [#516](https://github.com/naritsarkkinen/MovieBus/issues/516) | Test multiple users reviewing the same movie. | @Salah-0101 | Todo | 6 | 6 | — |
| [#517](https://github.com/naritsarkkinen/MovieBus/issues/517) | Test XP, levels and reputation. | @Salah-0101 | Todo | 6 | 6 | — |
| [#518](https://github.com/naritsarkkinen/MovieBus/issues/518) | Test movie predictions. | @Salah-0101 | Todo | 6 | 6 | — |
| [#519](https://github.com/naritsarkkinen/MovieBus/issues/519) | Prepare the final presentation. | @Salah-0101 | Todo | 6 | 6 | — |
| [#520](https://github.com/naritsarkkinen/MovieBus/issues/520) | Prepare a demonstration scenario for the presentation. | @Salah-0101 | Todo | 6 | 6 | — |
## Suljetut tehtävät

### Sprintti 3 (20)

| Numero | GitHub-tehtävä | Vastuu | Taulun tila | Sprint-kenttä | Scheduled | Havainto mainista |
|---|---|---|---|---|---|---|
| [#332](https://github.com/naritsarkkinen/MovieBus/issues/332) | Organize the existing React frontend. | @naritsarkkinen | Done | 7 | 4 | — |
| [#333](https://github.com/naritsarkkinen/MovieBus/issues/333) | Create the main virtual world layout. | @naritsarkkinen | Done | 7 | 4 | — |
| [#334](https://github.com/naritsarkkinen/MovieBus/issues/334) | Create the initial 2d top-down environment. | @naritsarkkinen | Done | 7 | 4 | — |
| [#335](https://github.com/naritsarkkinen/MovieBus/issues/335) | Add the player character to the environment. | @naritsarkkinen | Done | 7 | 4 | — |
| [#336](https://github.com/naritsarkkinen/MovieBus/issues/336) | Implement basic WASD and arrow-key movement. | @naritsarkkinen | Done | 7 | 4 | — |
| [#337](https://github.com/naritsarkkinen/MovieBus/issues/337) | Create the movie browsing interface. | @naritsarkkinen | Done | 7 | 4 | — |
| [#339](https://github.com/naritsarkkinen/MovieBus/issues/339) | Organize the Express backend structure. | @h7mmxd | Done | 7 | 4 | — |
| [#340](https://github.com/naritsarkkinen/MovieBus/issues/340) | Connect the backend to PostgreSQL. | @h7mmxd | Done | 7 | 4 | — |
| [#341](https://github.com/naritsarkkinen/MovieBus/issues/341) | Implement user registration and login. | @h7mmxd | Done | 7 | 4 | — |
| [#343](https://github.com/naritsarkkinen/MovieBus/issues/343) | Implement movie listing and movie details APIs. | @h7mmxd | Done | 7 | 4 | — |
| [#345](https://github.com/naritsarkkinen/MovieBus/issues/345) | Implement basic movie rating functionality. | @h7mmxd | Done | 7 | 4 | — |
| [#346](https://github.com/naritsarkkinen/MovieBus/issues/346) | Organize the PostgreSQL database structure. | @erianl | Done | 7 | 4 | — |
| [#347](https://github.com/naritsarkkinen/MovieBus/issues/347) | Create the users table. | @erianl | Done | 7 | 4 | — |
| [#348](https://github.com/naritsarkkinen/MovieBus/issues/348) | Create the movies table. | @erianl | Done | 7 | 4 | — |
| [#349](https://github.com/naritsarkkinen/MovieBus/issues/349) | Create the ratings table. | @erianl | Done | 7 | 4 | — |
| [#350](https://github.com/naritsarkkinen/MovieBus/issues/350) | Create the reviews table. | @erianl | Done | 7 | 4 | — |
| [#351](https://github.com/naritsarkkinen/MovieBus/issues/351) | Establish relationships between users, movies and ratings. | @erianl | Done | 7 | 4 | — |
| [#352](https://github.com/naritsarkkinen/MovieBus/issues/352) | Prepare Azure deployment configuration. | @erianl | Done | 7 | 4 | — |
| [#353](https://github.com/naritsarkkinen/MovieBus/issues/353) | Configure production and development environment variables. | @erianl | Done | 7 | 4 | — |
| [#354](https://github.com/naritsarkkinen/MovieBus/issues/354) | Use the TMDB API to fetch movie data and store it in our own PostgreSQL database. | @erianl | Done | 7 | 4 | — |

### Sprintti 4 (14)

| Numero | GitHub-tehtävä | Vastuu | Taulun tila | Sprint-kenttä | Scheduled | Havainto mainista |
|---|---|---|---|---|---|---|
| [#369](https://github.com/naritsarkkinen/MovieBus/issues/369) | Implement character collision detection. | @naritsarkkinen | Done | 7 | 4 | — |
| [#371](https://github.com/naritsarkkinen/MovieBus/issues/371) | Create the Trending area. | @naritsarkkinen | Done | 7 | 4 | — |
| [#372](https://github.com/naritsarkkinen/MovieBus/issues/372) | Create the Discover area. | @naritsarkkinen | Done | 7 | 4 | — |
| [#373](https://github.com/naritsarkkinen/MovieBus/issues/373) | Add interactive movie objects and posters. | @naritsarkkinen | Done | 7 | 4 | — |
| [#377](https://github.com/naritsarkkinen/MovieBus/issues/377) | Connect the movie browsing interface to the movie APIs. | @h7mmxd | Done | 7 | 4 | — |
| [#384](https://github.com/naritsarkkinen/MovieBus/issues/384) | Integrate the frontend with the deployed backend API. | @h7mmxd | Done | 7 | 4 | — |
| [#385](https://github.com/naritsarkkinen/MovieBus/issues/385) | Deploy the backend to Azure. | @erianl | Done | 7 | 4 | — |
| [#386](https://github.com/naritsarkkinen/MovieBus/issues/386) | Deploy the frontend to Azure. | @erianl | Done | 7 | 4 | — |
| [#387](https://github.com/naritsarkkinen/MovieBus/issues/387) | Connect the deployed backend to Azure PostgreSQL. | @erianl | Done | 7 | 4 | — |
| [#388](https://github.com/naritsarkkinen/MovieBus/issues/388) | Configure production environment variables. | @erianl | Done | 7 | 4 | — |
| [#389](https://github.com/naritsarkkinen/MovieBus/issues/389) | Configure frontend and backend communication. | @erianl | Done | 7 | 4 | — |
| [#390](https://github.com/naritsarkkinen/MovieBus/issues/390) | Configure CORS and production API URLs. | @erianl | Done | 7 | 4 | — |
| [#391](https://github.com/naritsarkkinen/MovieBus/issues/391) | Test the production database connection. | @erianl | Done | 7 | 4 | — |
| [#392](https://github.com/naritsarkkinen/MovieBus/issues/392) | Verify that user registration, login and movie ratings work on the deployed application. | @erianl | Done | 7 | 4 | — |

### Sprintti 5 (23)

| Numero | GitHub-tehtävä | Vastuu | Taulun tila | Sprint-kenttä | Scheduled | Havainto mainista |
|---|---|---|---|---|---|---|
| [#415](https://github.com/naritsarkkinen/MovieBus/issues/415) | Implement movie review submission. | @h7mmxd | Done | 5 | 5 | — |
| [#416](https://github.com/naritsarkkinen/MovieBus/issues/416) | Implement movie review retrieval. | @h7mmxd | Done | 5 | 5 | — |
| [#418](https://github.com/naritsarkkinen/MovieBus/issues/418) | Connect reviews to users and movies. | @h7mmxd | Done | 5 | 5 | — |
| [#425](https://github.com/naritsarkkinen/MovieBus/issues/425) | Create the database structure for friendships. | @erianl | Done | 5 | 5 | — |
| [#426](https://github.com/naritsarkkinen/MovieBus/issues/426) | Create the database structure for parties. | @erianl | Done | 5 | 5 | — |
| [#427](https://github.com/naritsarkkinen/MovieBus/issues/427) | Create the database structure for party members. | @erianl | Done | 5 | 5 | — |
| [#428](https://github.com/naritsarkkinen/MovieBus/issues/428) | Connect reviews with users and movies. | @erianl | Done | 5 | 5 | — |
| [#430](https://github.com/naritsarkkinen/MovieBus/issues/430) | Create database relationships for friend invitations. | @erianl | Done | 5 | 5 | — |
| [#431](https://github.com/naritsarkkinen/MovieBus/issues/431) | Test party and review data persistence. | @erianl | Done | 5 | 5 | — |
| [#432](https://github.com/naritsarkkinen/MovieBus/issues/432) | Implement the friend list interface. | @Salah-0101 | Done | 5 | 5 | — |
| [#433](https://github.com/naritsarkkinen/MovieBus/issues/433) | Implement adding and removing friends. | @Salah-0101 | Done | 5 | 5 | — |
| [#434](https://github.com/naritsarkkinen/MovieBus/issues/434) | Create the party invitation interface. | @Salah-0101 | Done | 5 | 5 | — |
| [#435](https://github.com/naritsarkkinen/MovieBus/issues/435) | Implement accepting and rejecting invitations. | @Salah-0101 | Done | 5 | 5 | — |
| [#436](https://github.com/naritsarkkinen/MovieBus/issues/436) | Display party members in the lobby. | @Salah-0101 | Done | 5 | 5 | — |
| [#437](https://github.com/naritsarkkinen/MovieBus/issues/437) | Display reviews submitted by party members. | @Salah-0101 | Done | 5 | 5 | — |
| [#438](https://github.com/naritsarkkinen/MovieBus/issues/438) | Implement the shared movie reviewing interface. | @Salah-0101 | Done | 5 | 5 | — |
| [#439](https://github.com/naritsarkkinen/MovieBus/issues/439) | Test parties with multiple users. | @Salah-0101 | Done | 5 | 5 | Testimuutos 2806455 peruttiin commitilla b807ab2. Uusintavarmistus tarvitaan. |
| [#441](https://github.com/naritsarkkinen/MovieBus/issues/441) | Sprint planning. | @Salah-0101 | Done | 5 | 5 | — |
| [#442](https://github.com/naritsarkkinen/MovieBus/issues/442) | Daily stand-ups on working days. | @Salah-0101 | Done | 5 | 5 | — |
| [#443](https://github.com/naritsarkkinen/MovieBus/issues/443) | GitHub project board management. | @Salah-0101 | Done | 5 | 5 | — |
| [#522](https://github.com/naritsarkkinen/MovieBus/issues/522) | Refactor database for direct TMDB API usage | @erianl | Done | — | — | — |
| [#523](https://github.com/naritsarkkinen/MovieBus/issues/523) | Login feature is bugged | Ei nimetty | Done | — | — | — |
| [#526](https://github.com/naritsarkkinen/MovieBus/issues/526) | MovieBus – Admin Dashboard Implementation & Frontend Integration | @erianl | Done | — | — | — |

### Sprintti 6 (2)

| Numero | GitHub-tehtävä | Vastuu | Taulun tila | Sprint-kenttä | Scheduled | Havainto mainista |
|---|---|---|---|---|---|---|
| [#496](https://github.com/naritsarkkinen/MovieBus/issues/496) | Create the XP leaderboard. | @Salah-0101 | Done | 6 | 5 | XP-lista löytyy. Oletuslähteenä on demodata. |
| [#497](https://github.com/naritsarkkinen/MovieBus/issues/497) | Create the user ranking interface. | @Salah-0101 | Done | 6 | 5 | — |
