// Keywords for each category, by title language and without accents.
// Syntax: "headphone*" = start of a word, "*lampe" = end of a word (German compounds),
// "engine_oil" = several words.

export const it = {
  electronics: `cuffi* auricolar* headphone* earbuds smartphone cellular* telefon* iphone samsung_galaxy xiaomi_redmi
    custodia cover pellicol* vetro_temperato caricator* caricabatteri* charger powerbank power_bank cavo cavetto cavi cable
    adattator* smartwatch smart_watch fitness_tracker televisor* tv smart_tv soundbar altoparlant* speaker cassa_bluetooth
    casse fotocamer* videocamer* telecamer* webcam obiettivo treppied* tripod drone gopro kindle echo_dot echo_show echo_pop
    amazon_echo alexa fire_tv chromecast telecomand* proiettor* microfon* bluetooth batteri* pile batteries hdmi
    presa_smart ciabatta_elettrica multipresa airtag garmin radio giradischi amplificator*`,
  computers: `notebook laptop computer pc tablet ipad macbook monitor tastier* keyboard mouse tappetino_mouse stampant*
    toner cartucc* ssd hard_disk disco_rigido hdd nvme chiavetta pendrive usb_stick micro_sd microsd scheda_di_memoria
    memory_card ram ddr4 ddr5 scheda_video scheda_madre processore cpu router modem switch_ethernet ethernet ripetitore
    wifi wi-fi nas docking hub_usb usb_hub dissipator* case_pc alimentatore_pc raspberry arduino software antivirus
    supporto_pc supporto_laptop`,
  home: `pentol* padell* casseruol* coltell* posat* piatt* bicchier* tazz* bottigli* borracci* bottle contenitor*
    container* barattol* tagliere tovagli* canovacc* grembiul* friggitric* frullator* mixer robot_da_cucina tostapan*
    bollitor* macchina_caffe macchina_da_caffe caffettier* moka microonde forno bilancia_da_cucina teglia teglie stamp*_dolci
    aspirapolver* scopa scope mop lavapaviment* ferro_da_stiro asse_da_stiro stendi* lenzuol* copripiumin* piumon* piumin*
    federa federe cuscin* materass* coperta coperte plaid tend* tappet* asciugaman* accappatoi* lampad* lamp lampadin*
    plafonier* abat-jour applique striscia_led mobile mobiletto scaffal* mensol* sedia sedie poltron* divan* tavol* scrivani* comodin* armadi*
    scarpier* appendiabiti grucc* cesto cesta cestino portabiancher* specchi* orologio_da_parete sveglia cornic* quadr* vaso vasi candel*
    diffusor* umidificator* deumidificator* ventilator* condizionator* stuf* termoventilator* purificator* termometro_ambiente
    detersiv* detergente ammorbident* sapone_piatti pastiglie_lavastoviglie sgrassator* candeggina spugn* sacchetti sacchi
    carta_igienica rotol* fazzolett* tovagliol* scatol* organizer organizzator*`,
  clothing: `magli* t-shirt tshirt camici* pantalon* jeans felp* giacc* giubbott* cappott* piumino_uomo piumino_donna
    vestit* abito gonn* calz* collant mutand* boxer slip reggisen* intimo pigiam* costume_da_bagno cappell* berrett*
    sciarp* guant* cintur* scarp* sneaker* stival* sandal* ciabatt* pantofol* infradito borsa borse borsett* zain* valig* trolley
    portafogl* occhiali_da_sole orologio collan* braccial* orecchin* anell* leggings polo bermuda shorts ombrell*`,
  beauty: `shampoo balsamo bagnoschium* docciaschium* sapone crema creme siero trucc* mascara rossett* fondotinta
    smalt* profum* eau_de deodorant* rasoi* lamett* epilator* tagliacapell* regolabarba asciugacapell* phon piastra_capelli
    spazzol* pettin* dentifric* spazzolin* collutor* filo_interdentale oral-b idropulsor* struccant* cotone_idrofilo dischetti
    maschera_viso solare_spf protezione_solare gel_capelli assorbent*`,
  health: `integrator* vitamin* magnesio omega_3 probiotic* melatonina collagene mascherin* cerott* garz* disinfettant* amuchina
    termometr* misuratore_di_pressione sfigmomanometr* saturimetr* ossimetr* aerosol bilancia_pesapersone bilancia ortopedic*
    tutore ginocchier* plantar* lenti_a_contatto soluzione_lenti tampon* preservativ* farmac* repellente antizanzare`,
  food: `caffe coffee capsul* cialde tisan* tea cioccolat* biscott* pasta riso olio_extravergine olio_di_oliva
    olio_d'oliva passata tonno miele marmellat* snack caramell* cereali muesli latte acqua birra vino whisky gin rum bevand*
    energy_drink red_bull coca-cola farina zucchero sale spezi* frutta_secca mandorl* noci arachidi burro_di_arachidi
    proteine_in_polvere whey barrett*_proteic* barrett*_energetic*`,
  books: `libro libri romanzo manuale fumett* manga guida_turistica dizionari* copertina_flessibile copertina_rigida quadern*
    penn* matit* evidenziator* pennarell* agenda agende diario calendari* taccuin* bloc* post-it carta_a4 risma raccoglitor* cartellin*
    astucci* colla nastro_adesivo graffett* spillatric* etichett* busta buste calcolatric* temperin* libro_da_colorare`,
  toys: `gioco giochi giocattol* lego playmobil puzzle bambol* barbie peluche carte_pokemon pokemon carte_da_gioco monopoly
    funko nerf hot_wheels modellin* action_figure playstation ps4 ps5 xbox nintendo switch controller joystick joypad videogioc*
    pannolin* passeggin* seggiolin* biberon ciucc* salviett* culla lettino omogeneizzat* bavaglin* neonat* baby triciclo`,
  sports: `manubri* pesi kettlebell tapis_roulant cyclette elastici_fitness tappetino_yoga tappetino_fitness yoga pallon*
    racchett* padel tennis calcetto biciclett* bici bike casco_bici borraccia_bici ciclismo running trekking tenda_campeggio tenda_da_campeggio campeggio
    sacco_a_pelo torcia_frontale pesca canna_da_pesca sci snowboard nuoto occhialini piscin* skateboard monopattin* golf
    chitarr* corde_chitarra ukulele pianoforte`,
  diy: `trapan* avvitator* cacciavit* martell* pinz* chiav*_inglese chiavi_a_brugola brugol* set_chiavi sega seghetto
    smerigliatric* levigatric* punte_trapano vite viti bullon* tassell* chiod* metro_a_nastro livella silicon* vernic* pennell* stucco
    rubinett* miscelator* doccetta soffione guarnizion* interruttor* presa_elettrica lucchett* serratur* cassetta_attrezzi torcia
    tubo_giardino irrigazion* innaffiatoi* tosaerba decespugliator* tagliasiep* forbici_da_potatura terriccio concim* semi_di
    vas*_da_giardino barbecue bbq ombrellone zanzarier* saldator* fascette compressor* filament* idropulitric*`,
  pets: `cane cani dog gatto gatti cucciol* crocchett* lettiera tiragraffi guinzagli* pettorin* collare_cane collare_gatto
    cibo_per_cani cibo_per_gatti acquari* mangime pesci_tropicali conigli* criceti antiparassitari* frontline`,
  auto: `auto automobil* moto motociclett* scooter olio_motore tergicristall* pneumatic* catene_da_neve batteria_auto dash_cam dashcam
    portacellulare_auto supporto_auto lampadine_auto tappetini_auto coprisedil* casco autoradio liquido_radiatore additivo
    compressore_auto avviatore obd obd2 portabici portapacchi candela_accensione filtro_abitacolo`,
};

export const en = {
  electronics: `earphone* headset* phone* smartphone* case cases screen_protector* tempered_glass battery charger* cable* adapter* television*
    speaker* camera* microphone* projector* remote_control smart_plug extension_lead power_strip e-reader turntable amplifier*`,
  computers: `printer* ink_cartridge* hard_drive* external_drive flash_drive usb_drive memory_card* graphics_card motherboard processor*
    keyboards mice mouse_pad laptops tablets monitors wifi_extender network_switch docking_station laptop_stand laptop_sleeve laptop_bag`,
  home: `pan pans saucepan* pot pots knife knives cutlery plate* bowl* glasses mug mugs cup cups water_bottle* food_container* jar jars chopping_board
    apron* fryer air_fryer blender* food_processor toaster* kettle* coffee_machine* coffee_maker* microwave* oven kitchen* baking_tray*
    vacuum* broom ironing_board iron sheet_set bed_sheet* duvet* pillow* cushion* mattress* blanket* curtain* rug rugs towel* bathrobe* light_bulb*
    ceiling_light desk_lamp shelf shelves shelving chair* armchair* sofa* table desk bedside_table wardrobe* shoe_rack hanger* basket* bin
    mirror* wall_clock alarm_clock picture_frame* vase* candle* diffuser* humidifier* dehumidifier* fan heater* air_purifier detergent*
    fabric_softener dishwasher* sponge* bin_bags trash_bag* trash_can* toilet_paper kitchen_roll tissue* napkin* storage_box*`,
  clothing: `shirt shirts sweatshirt* hoodie* sweater* jumper* jacket* coat coats trousers pants sneakers dress dresses skirt* sock socks tights underwear bra bras
    pyjama* pajama* swimsuit* hat hats cap beanie* scarf scarves glove* belt shoe shoes trainers boots slippers flip_flops bag handbag* backpack*
    suitcase* luggage wallet* sunglasses watch watches necklace* bracelet* earring* ring umbrella*`,
  beauty: `conditioner shower_gel body_wash soap cream face_cream serum makeup make-up lipstick foundation nail_polish perfume* deodorant
    razor* razor_blade* epilator* hair_clipper* beard_trimmer hair_dryer* hair_straightener* hairbrush* comb toothpaste toothbrush*
    mouthwash dental_floss cotton_pads face_mask sunscreen sun_cream sanitary_pads`,
  health: `supplement* vitamin* magnesium omega-3 probiotic* melatonin collagen plaster* gauze disinfectant* hand_sanitiser hand_sanitizer thermometer*
    blood_pressure pulse_oximeter* nebuliser bathroom_scale* body_scale orthopaedic knee_brace knee_support insole* contact_lens* contact_lenses
    condom* insect_repellent mosquito_repellent`,
  food: `coffee_beans coffee_capsule* coffee_pods ground_coffee tea_bags herbal_tea chocolate* biscuit* cookies spaghetti rice olive_oil tuna honey jam
    sweets candy milk beer wine flour sugar spice* nuts almond* walnuts peanut_butter whey_protein protein_powder protein_bar*`,
  books: `book books novel* paperback hardcover comic* travel_guide dictionary notebook_a4 notebook_a5 pen pens pencil* highlighter* marker* diary planner
    calendar* notepad* sticky_notes a4_paper printer_paper ring_binder* pencil_case* glue adhesive_tape stapler* label labels envelope*
    calculator* sharpener* colouring_book coloring_book`,
  toys: `game games toy toys doll* plush playing_cards board_game* card_game* trading_cards model_kit video_game* gamepad nappies diaper* sippy_cup*
    pushchair* stroller* car_seat baby_bottle* dummy dummies baby_wipes cot bib bibs tricycle`,
  sports: `dumbbell* weights treadmill exercise_bike resistance_band* yoga_mat exercise_mat football basketball racket* tennis_ball* bicycle*
    bike_helmet cycling hiking tent tents camping sleeping_bag head_torch fishing* ski skis swimming goggles pool skateboards
    guitar* piano`,
  diy: `drill* screwdriver* hammer* plier* wrench* spanner* allen_key* hex_key* tool_set saw saws sander* drill_bit* screw screws bolts wall_plugs nails
    tape_measure spirit_level sealant paint paintbrush* filler tap taps faucet* mixer_tap shower_head gasket* light_switch wall_socket padlock* door_lock
    toolbox tool_box torch flashlight garden* hose watering_can lawn_mower grass_trimmer hedge_trimmer pruning_shears potting_soil
    fertiliser fertilizer seeds parasol mosquito_net soldering_iron cable_ties pressure_washer`,
  pets: `dog dogs cat cats puppy kitten* pet pets litter scratching_post leash harness aquarium fish_food rabbit* hamster* flea_treatment`,
  auto: `car cars motorcycle* motorbike* engine_oil motor_oil wiper_blade* tyre* tire tires snow_chains jump_starter phone_holder_car seat_cover* helmet
    coolant tyre_inflator roof_rack bike_rack spark_plug* cabin_filter`,
};

// Brands and words that are the same everywhere.
export const common = {
  electronics: `iphone samsung_galaxy xiaomi_redmi smartphone* smartwatch smart_watch powerbank power_bank usb-c hdmi bluetooth soundbar gopro kindle echo_dot echo_show
    echo_pop amazon_echo alexa fire_tv chromecast airtag garmin webcam tv smart_tv airpods earbuds`,
  computers: `notebook laptop* pc tablet* ipad macbook ssd hdd nvme micro_sd microsd ram ddr4 ddr5 cpu router modem nas raspberry arduino usb_stick toner mouse antivirus`,
  home: `nespresso_machine ikea tupperware`,
  clothing: `jeans t-shirt* tshirt* leggings polo bermuda* sneaker*`,
  beauty: `shampoo* make-up oral-b mascara`,
  health: `omega_3 omega-3 durex`,
  food: `red_bull coca-cola nespresso whisky gin rum haribo`,
  books: `post-it manga`,
  toys: `lego playmobil puzzle* barbie pokemon monopoly funko nerf hot_wheels playstation ps4 ps5 xbox nintendo joystick*`,
  sports: `yoga padel tennis golf kettlebell* snowboard* skateboard* trekking fitness`,
  diy: `bosch_professional silicon* wd-40`,
  pets: `whiskas pedigree royal_canin frontline`,
  auto: `5w30 5w40 10w40 obd obd2 dash_cam dashcam adblue`,
};

export const de = {
  electronics: `*kopfhorer* *lautsprecher* *handy* *hulle *hullen panzerglas* schutzfolie* displayschutz* *ladegerat* *ladekabel* *kabel netzteil* adapter* *fernseher*
    *kamera* objektiv* stativ* *fernbedienung* mikrofon* beamer batterie* akku akkus *steckdosenleiste* *steckdose* mehrfachsteckdose* verlangerungskabel* radio* plattenspieler* verstarker*`,
  computers: `*tastatur* mauspad* *drucker* *druckerpatrone* tintenpatrone* patronen *festplatte* speicherkarte* grafikkarte* mainboard* prozessor* *bildschirm* *monitor*
    netzwerkkabel* wlan* switch_ethernet laptoptasche* laptopstander* *dockingstation*`,
  home: `*pfanne* *topf topfset* kochtopf* *messer* besteck* teller glaser *tasse* *becher* trinkflasche* *dose *dosen schneidebrett* geschirrtuch* schurze* *fritteuse* mixer
    standmixer* *toaster* wasserkocher* *kaffeemaschine* *kaffeevollautomat* mikrowelle* backofen* kuchenwaage* backblech* backform* *staubsauger* besen wischmopp*
    *bugeleisen* bugelbrett* waschestander* *bettwasche* *bettlaken* spannbettlaken* *bettdecke* *kissen* matratze* *decke *decken *vorhang* gardine* *teppich* handtuch*
    badetuch* bademantel* *lampe* *leuchte* gluhbirne* lichterkette* led-streifen *regal* *stuhl* sessel sofa* *tisch *tische schreibtisch* nachttisch* *schrank* *kommode*
    kleiderbugel* *korb *korbe mulleimer* *spiegel* wanduhr* wecker bilderrahmen* vase vasen *kerze* *diffuser* luftbefeuchter* luftentfeuchter* *ventilator* *heizung* heizlufter*
    luftreiniger* *waschmittel* weichspuler* spulmittel* spulmaschinentabs* schwamm* mullbeutel* toilettenpapier* kuchenrolle* taschentucher* servietten aufbewahrungsbox*`,
  clothing: `*hemd *hemden *shirt *shirts *pullover* *hoodie* *jacke *jacken mantel *hose *hosen *kleid *kleider *socken* strumpfhose* unterwasche* boxershorts *bh schlafanzug* pyjama*
    badeanzug* badehose* mutze* schal *handschuhe* *gurtel* *schuhe* *stiefel* sandalen hausschuhe* *tasche *taschen handtasche* *rucksack* *koffer* geldborse* portemonnaie* *sonnenbrille*
    armbanduhr* halskette* armband* ohrringe* regenschirm*`,
  beauty: `duschgel* *seife* *creme* *serum* *lippenstift* *nagellack* parfum* eau_de deo deodorant* *rasierer* rasierklingen* epilierer* haarschneidemaschine* bartschneider*
    haartrockner* fohn glatteisen* haarburste* kamm *zahnpasta* *zahnburste* aufsteckbursten mundspulung* zahnseide* wattepads* gesichtsmaske* sonnencreme* tampons damenbinden`,
  health: `nahrungserganzung* *vitamin* magnesium *kapseln_hochdosiert probiotika* melatonin kollagen* *pflaster* desinfektion* *thermometer* blutdruckmessgerat* pulsoximeter*
    inhalator* personenwaage* korperwaage* bandage* kniebandage* einlegesohlen kontaktlinsen* kondome* muckenspray* insektenschutzmittel* ffp2* mundschutz*`,
  food: `*kaffee kaffeebohnen* kaffeekapseln* kaffeepads* *tee teebeutel* *schokolade* kekse nudeln reis olivenol* thunfisch honig marmelade* bonbons musli milch wasser bier wein
    mehl zucker *salz gewurz* nusse mandeln walnusse erdnussbutter* *proteinpulver* eiweisspulver* *whey* proteinriegel* gummibarchen*`,
  books: `*buch *bucher roman romane taschenbuch* gebundene_ausgabe comic* reisefuhrer* worterbuch* notizbuch* *stift *stifte bleistift* kugelschreiber* textmarker* *kalender*
    terminplaner* notizblock* haftnotizen druckerpapier* kopierpapier* ordner federmappchen* kleber klebestift* klebeband* tacker* etiketten briefumschlage* taschenrechner* anspitzer* malbuch*`,
  toys: `*spiel *spiele *spielzeug* *puppe *puppen plusch* *kuscheltier* spielkarten* brettspiel* kartenspiel* modellbausatz* videospiel* windeln kinderwagen* kindersitz* babyflasche* schnuller* feuchttucher* babybett* latzchen* dreirad*`,
  sports: `hantel* *hanteln* laufband* heimtrainer* fitnessband* fitnessbander* yogamatte* sportmatte* fussball* basketball* *schlager* *fahrrad* fahrradhelm* laufen wander* *zelt campingzelt* camping*
    schlafsack* stirnlampe* angel* angelrute* ski schwimmbrille* pool gitarre* gitarrensaiten* klavier* ukulele*`,
  diy: `*bohrmaschine* akkuschrauber* *bohrer* schraubendreher* *hammer *zange *zangen schraubenschlussel* inbus* *werkzeug* *sage stichsage* kreissage* schleifmaschine* *schrauben *dubel* nagel
    massband* wasserwaage* wandfarbe* *lack pinsel* spachtelmasse* *wasserhahn* *armatur *armaturen duschkopf* *dichtung* lichtschalter* vorhangeschloss* turschloss* taschenlampe*
    *garten* gartenschlauch* giesskanne* rasenmaher* rasentrimmer* heckenschere* blumenerde* dunger* samen saatgut* grill holzkohle* sonnenschirm* fliegengitter* insektenschutz lotkolben* kabelbinder* kompressor* hochdruckreiniger*`,
  pets: `*hund *hunde hunde* *katze *katzen katzen* *welpe* *futter *trockenfutter* *nassfutter* katzenstreu* kratzbaum* *leine hundegeschirr* halsband aquarium* kaninchen* hamster* zeckenschutz* flohmittel*`,
  auto: `auto autos kfz* pkw motorrad* roller motorol* scheibenwischer* *reifen schneeketten* autobatterie* starthilfe* handyhalterung_auto sitzbezuge* motorradhelm* kuhlmittel* kuhlerfrostschutz* dachtrager* fahrradtrager* zundkerze* innenraumfilter* autoradio*`,
};

export const es = {
  electronics: `auricular* cascos_bluetooth movil moviles telefono* funda fundas protector_pantalla cristal_templado cargador* cable cables adaptador* reloj_inteligente televisor* altavoz altavoces
    camara* objetivo tripode* mando_a_distancia proyector* microfono* pila pilas bateria_externa baterias enchufe_inteligente regleta* alargador* radio tocadiscos amplificador*`,
  computers: `portatil ordenador* teclado* raton alfombrilla_raton impresora* cartucho* tinta_impresora disco_duro disco_externo memoria_usb pendrive* tarjeta_de_memoria tarjeta_grafica placa_base procesador*
    monitor* repetidor_wifi wifi switch_ethernet cable_ethernet base_refrigeradora soporte_portatil funda_portatil software`,
  home: `sarten* olla ollas cazuela* cacerola* cuchillo* cubierto* plato platos vaso vasos taza tazas botella* termo fiambrera* tupper* tarro* tabla_de_cortar delantal* freidora* batidora* licuadora*
    robot_de_cocina tostadora* hervidor* cafetera* microondas horno bascula_de_cocina bandeja* molde* aspiradora* aspirador* escoba* fregona* mopa* plancha tabla_de_planchar tendedero* sabana* funda_nordica
    edredon* nordico almohada* cojin cojines colchon* manta mantas cortina* alfombra* toalla* albornoz* lampara* bombilla* tira_led estanteria* estante* silla sillas sillon* sofa* mesa mesas mesita*
    escritorio* armario* zapatero* percha* cesta* cubo_de_basura espejo* reloj_de_pared despertador* marco_de_fotos jarron* vela velas difusor* humidificador* deshumidificador* ventilador* calefactor*
    purificador* detergente* suavizante* lavavajillas estropajo* bolsas_de_basura papel_higienico papel_de_cocina panuelos servilletas caja_de_almacenamiento organizador*`,
  clothing: `camisa* camiseta* sudadera* jersey* chaqueta* abrigo* pantalon* vestido* falda* calcetin* medias ropa_interior calzoncillo* bragas sujetador* pijama* banador* bikini* gorro* gorra* bufanda* guante*
    cinturon* zapato* zapatilla* botas sandalia* chanclas pantuflas bolso* mochila* maleta* cartera* monedero* gafas_de_sol reloj_hombre reloj_mujer reloj collar collares pulsera* pendientes anillo* paraguas`,
  beauty: `champu* acondicionador* gel_de_ducha jabon* crema* serum pintalabios maquillaje* base_de_maquillaje esmalte* perfume* colonia* eau_de desodorante* maquinilla* afeitadora* cuchillas depiladora* cortapelos
    barbero* secador* plancha_de_pelo cepillo* peine* dentifrico* pasta_de_dientes enjuague* hilo_dental algodon mascarilla_facial protector_solar crema_solar compresas`,
  health: `suplemento* complemento_alimenticio vitamina* magnesio probiotico* melatonina colageno mascarilla* tirita* gasas desinfectante* gel_hidroalcoholico termometro* tensiometro* pulsioximetro* nebulizador*
    bascula* rodillera* plantilla* lentillas liquido_lentillas preservativo* repelente* antimosquitos`,
  food: `cafe capsulas_de_cafe capsulas te_verde te_negro infusion* chocolate* galleta* pasta arroz aceite_de_oliva atun miel mermelada* caramelo* cereales avena leche agua cerveza* vino* harina azucar sal especias nueces almendras
    crema_de_cacahuete mantequilla_de_cacahuete proteina* barrita* snack* jamon`,
  books: `libro libros novela* tapa_blanda tapa_dura comic* guia_de_viaje diccionario* cuaderno* libreta* boligrafo* lapiz lapices rotulador* subrayador* agenda* calendario* bloc_de_notas notas_adhesivas papel_a4 folios
    archivador* carpeta* estuche* pegamento* cinta_adhesiva grapadora* etiqueta* sobre sobres calculadora* sacapuntas libro_para_colorear`,
  toys: `juego juegos juguete* muneca* muneco* peluche* cartas_pokemon baraja* maqueta* videojuego* mando_ps5 panal panales cochecito* silla_de_coche sillita* biberon* chupete* toallitas cuna babero* bebe triciclo*`,
  sports: `mancuerna* pesas cinta_de_correr bicicleta_estatica banda_elastica bandas_elasticas esterilla* balon* baloncesto raqueta* pala_padel bicicleta* casco_bicicleta ciclismo running senderismo tienda_de_campana
    camping saco_de_dormir linterna_frontal pesca cana_de_pescar esqui natacion gafas_de_natacion piscina* patinete* guitarra* ukelele piano`,
  diy: `taladro* atornillador* destornillador* martillo* alicate* llave_inglesa llaves_allen juego_de_llaves herramienta* sierra* lijadora* broca* tornillo* tuerca* taco tacos clavo* cinta_metrica nivel_laser nivel
    pintura* brocha* masilla* grifo* alcachofa_ducha cabezal_ducha junta* interruptor* candado* cerradura* linterna* manguera* jardin riego regadera* cortacesped* desbrozadora* cortasetos tijeras_de_podar sustrato*
    abono* fertilizante* semillas barbacoa* sombrilla* mosquitera* soldador* bridas compresor* hidrolimpiadora*`,
  pets: `perro* gato* cachorro* mascota* pienso* arena_para_gatos arena_gatos rascador* correa_perro arnes* collar_perro collar_antiparasitario acuario* conejo* hamster* antiparasitario*`,
  auto: `coche* moto motos motocicleta* aceite_motor aceite_de_motor limpiaparabrisas neumatico* cadenas_de_nieve bateria_coche arrancador* soporte_movil_coche funda_asiento casco_moto refrigerante* anticongelante* baca
    portabicicletas bujia* filtro_habitaculo autorradio*`,
};

export const fr = {
  electronics: `ecouteur* casque_audio casque_bluetooth telephone* coque* etui verre_trempe protection_ecran chargeur* cable cables adaptateur* montre_connectee televiseur* television* enceinte* haut-parleur*
    camera* appareil_photo objectif trepied* telecommande* videoprojecteur* projecteur* microphone* micro pile piles batterie_externe batterie prise_connectee multiprise* rallonge* radio tourne-disque platine_vinyle amplificateur*`,
  computers: `ordinateur* clavier* souris tapis_de_souris imprimante* cartouche* disque_dur cle_usb carte_memoire carte_graphique carte_mere processeur* ecran_pc ecran_ordinateur moniteur* repeteur_wifi wifi
    cable_ethernet station_d'accueil support_ordinateur sacoche_ordinateur logiciel*`,
  home: `poele* casserole* marmite* cocotte* couteau* couverts assiette* verre verres tasse* mug* gourde* bouteille* boite boites bocal bocaux planche_a_decouper tablier* friteuse* mixeur* blender* robot_de_cuisine
    robot_cuiseur grille-pain bouilloire* cafetiere* machine_a_cafe micro-ondes four balance_de_cuisine moule* plaque_de_cuisson aspirateur* balai* serpilliere* fer_a_repasser table_a_repasser etendoir*
    drap* housse_de_couette couette* taie* oreiller* coussin* matelas couverture* plaid* rideau* tapis serviette* peignoir* lampe* ampoule* luminaire* guirlande* ruban_led etagere* chaise* fauteuil* canape*
    table tables bureau armoire* commode* cintre* panier* poubelle* miroir* horloge* reveil cadre* vase vases bougie* diffuseur* humidificateur* deshumidificateur* ventilateur* radiateur* chauffage*
    purificateur* lessive* adoucissant* liquide_vaisselle tablettes_lave-vaisselle eponge* sacs_poubelle papier_toilette essuie-tout mouchoirs rangement*`,
  clothing: `chemise* tee-shirt* pull pulls sweat* veste* manteau* blouson* pantalon* robe robes jupe* chaussette* collant* sous-vetement* boxer* culotte* soutien-gorge pyjama* maillot_de_bain bonnet* casquette* echarpe*
    gant gants ceinture* chaussure* basket baskets botte* bottines sandale* tongs chausson* pantoufle* sac_a_main sac_a_dos sac valise* bagage* portefeuille* lunettes_de_soleil montre montres collier_femme bracelet*
    boucles_d'oreilles bague* parapluie*`,
  beauty: `apres-shampoing shampoing* gel_douche savon* creme* serum* rouge_a_levres maquillage* fond_de_teint vernis_a_ongles parfum* eau_de deodorant* rasoir* lames_de_rasoir epilateur* tondeuse_cheveux tondeuse_barbe
    seche-cheveux lisseur* brosse* peigne* dentifrice* brossettes bain_de_bouche fil_dentaire coton* masque_visage creme_solaire serviettes_hygieniques`,
  health: `complement_alimentaire vitamine* magnesium probiotique* melatonine collagene masque_chirurgical masques_chirurgicaux masque_ffp2 pansement* compresse* desinfectant* gel_hydroalcoolique thermometre* tensiometre*
    oxymetre* nebuliseur* pese-personne genouillere* semelle* lentilles_de_contact preservatif* repulsif* anti-moustique*`,
  food: `cafe capsules_cafe dosettes* the_vert the_noir sachets_de_the tisane* infusion* chocolat* biscuit* pates riz huile_d'olive thon miel confiture* bonbon* cereales lait eau_minerale biere* vin vins farine sucre sel epice* noix amandes
    beurre_de_cacahuete proteine* barre_proteinee barres_proteinees`,
  books: `livre* roman romans broche relie bande_dessinee bd guide_de_voyage dictionnaire* cahier* carnet* stylo* crayon* surligneur* feutre* agenda* calendrier* bloc-notes notes_adhesives papier_a4 ramette*
    classeur* trousse* colle ruban_adhesif agrafeuse* etiquette* enveloppe* calculatrice* taille-crayon* livre_de_coloriage`,
  toys: `jeu jeux jouet* poupee* peluche* cartes_pokemon cartes_a_jouer maquette* jeu_video manette* couche couches poussette* siege_auto biberon* tetine* lingettes lit_bebe bavoir* bebe tricycle*`,
  sports: `haltere* poids tapis_de_course velo_d'appartement bande_elastique bandes_elastiques tapis_de_yoga tapis_de_sport ballon* raquette* velo velos casque_velo cyclisme course_a_pied randonnee* tente* camping
    sac_de_couchage lampe_frontale peche canne_a_peche ski natation lunettes_de_natation piscine* trottinette* guitare* ukulele piano`,
  diy: `perceuse* visseuse* tournevis marteau* pince pinces cle_a_molette cles_allen outil* scie scies ponceuse* foret forets vis cheville_murale chevilles clou clous metre_ruban niveau_a_bulle niveau_laser peinture* pinceau*
    enduit* mastic* robinet* mitigeur* pommeau_de_douche joint joints interrupteur* cadenas serrure* lampe_torche tuyau* jardin* arrosage arrosoir* tondeuse_a_gazon coupe-bordure* taille-haie* secateur* terreau* engrais
    graines barbecue* parasol* moustiquaire* fer_a_souder serre-cable* compresseur* nettoyeur_haute_pression`,
  pets: `chien* chat chats chiot* chaton* croquettes litiere* griffoir* arbre_a_chat laisse* harnais_chien collier_chien collier_antiparasitaire aquarium* lapin* hamster* antiparasitaire*`,
  auto: `voiture* auto moto motos scooter* huile_moteur essuie-glace* pneu pneus chaines_neige batterie_voiture booster_batterie support_telephone_voiture housse_siege casque_moto liquide_de_refroidissement
    barres_de_toit porte-velo* bougie_d'allumage filtre_habitacle autoradio*`,
};
