// Category worked out from the product title. The keyword that appears first wins:
// "Case for iPhone" is about a case, not a phone.
// Syntax: "headphone*" = start of a word, "engine_oil" = several words.
import { t } from './i18n.js';

export const FALLBACK = 'other';

const KEYWORDS = {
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

// Used only when the extension is in English: amazon.it then usually shows English
// titles, and in Italian titles words such as "case" or "light" mean other things.
const ENGLISH = {
  electronics: `earphone* headset* phone* smartphone* case cases screen_protector* tempered_glass battery charger* cable* adapter* television*
    speaker* camera* microphone* projector* remote_control smart_plug extension_lead power_strip e-reader turntable amplifier*`,
  computers: `printer* ink_cartridge* hard_drive* external_drive flash_drive usb_drive memory_card* graphics_card motherboard processor*
    keyboards mice mouse_pad laptops tablets monitors wifi_extender network_switch docking_station laptop_stand laptop_sleeve laptop_bag`,
  home: `pan pans saucepan* pot pots knife knives cutlery plate* bowl* glasses mug mugs cup cups water_bottle* food_container* jar jars chopping_board
    apron* fryer air_fryer blender* food_processor toaster* kettle* coffee_machine* coffee_maker* microwave* oven kitchen* baking_tray*
    vacuum* broom ironing_board iron sheet_set bed_sheet* duvet* pillow* cushion* mattress* blanket* curtain* rug rugs towel* bathrobe* light_bulb*
    ceiling_light desk_lamp shelf shelves shelving chair* armchair* sofa* table desk bedside_table wardrobe* shoe_rack hanger* basket* bin
    mirror* wall_clock alarm_clock picture_frame* vase* candle* diffuser* humidifier* dehumidifier* fan heater* air_purifier detergent*
    fabric_softener dishwasher* sponge* bin_bags toilet_paper kitchen_roll tissue* napkin* storage_box*`,
  clothing: `shirt shirts sweatshirt* hoodie* sweater* jumper* jacket* coat coats trousers dress dresses skirt* sock socks tights underwear bra bras
    pyjama* pajama* swimsuit* hat hats cap beanie* scarf scarves glove* belt shoe shoes trainers boots slippers flip_flops bag handbag* backpack*
    suitcase* luggage wallet* sunglasses watch watches necklace* bracelet* earring* ring umbrella*`,
  beauty: `conditioner shower_gel body_wash soap cream face_cream serum makeup make-up lipstick foundation nail_polish perfume* deodorant
    razor* razor_blade* epilator* hair_clipper* beard_trimmer hair_dryer* hair_straightener* hairbrush* comb toothpaste toothbrush*
    mouthwash dental_floss cotton_pads face_mask sunscreen sun_cream sanitary_pads`,
  health: `supplement* vitamin* magnesium omega-3 probiotic* melatonin collagen plaster* gauze disinfectant* hand_sanitiser thermometer*
    blood_pressure pulse_oximeter* nebuliser bathroom_scale* body_scale orthopaedic knee_brace knee_support insole* contact_lens* contact_lenses
    condom* insect_repellent mosquito_repellent`,
  food: `coffee_beans coffee_capsule* coffee_pods ground_coffee tea_bags herbal_tea chocolate* biscuit* cookies spaghetti rice olive_oil tuna honey jam
    sweets candy milk beer wine flour sugar spice* nuts almond* walnuts peanut_butter whey_protein protein_powder protein_bar*`,
  books: `book books novel* paperback hardcover comic* travel_guide dictionary notebook_a4 notebook_a5 pen pens pencil* highlighter* marker* diary planner
    calendar* notepad* sticky_notes a4_paper printer_paper ring_binder* pencil_case* glue adhesive_tape stapler* label labels envelope*
    calculator* sharpener* colouring_book`,
  toys: `game games toy toys doll* plush playing_cards board_game* card_game* trading_cards model_kit video_game* gamepad nappies diaper*
    pushchair* stroller* car_seat baby_bottle* dummy dummies baby_wipes cot bib bibs tricycle`,
  sports: `dumbbell* weights treadmill exercise_bike resistance_band* yoga_mat exercise_mat football basketball racket* tennis_ball* bicycle*
    bike_helmet cycling hiking tent tents camping sleeping_bag head_torch fishing* ski skis swimming goggles pool skateboards
    guitar* piano`,
  diy: `drill* screwdriver* hammer* plier* wrench* spanner* allen_key* hex_key* tool_set saw saws sander* drill_bit* screw screws bolts wall_plugs nails
    tape_measure spirit_level sealant paint paintbrush* filler tap taps mixer_tap shower_head gasket* light_switch wall_socket padlock* door_lock
    toolbox tool_box torch flashlight garden* hose watering_can lawn_mower grass_trimmer hedge_trimmer pruning_shears potting_soil
    fertiliser seeds parasol mosquito_net soldering_iron cable_ties pressure_washer`,
  pets: `dog dogs cat cats puppy kitten* pet pets litter scratching_post leash harness aquarium fish_food rabbit* hamster* flea_treatment`,
  auto: `car cars motorcycle* motorbike* engine_oil motor_oil wiper_blade* tyre* snow_chains jump_starter phone_holder_car seat_cover* helmet
    coolant tyre_inflator roof_rack bike_rack spark_plug* cabin_filter`,
};

export const CATEGORIES = [...Object.keys(KEYWORDS), FALLBACK];

// Up to version 0.2 corrections were saved with the Italian names.
const OLD_NAMES = {
  Elettronica: 'electronics', Informatica: 'computers', 'Casa e cucina': 'home', 'Abbigliamento e accessori': 'clothing',
  'Bellezza e igiene': 'beauty', Salute: 'health', 'Alimentari e bevande': 'food', 'Libri e cartoleria': 'books',
  'Giochi e infanzia': 'toys', 'Sport e tempo libero': 'sports', 'Fai da te e giardino': 'diy', Animali: 'pets', 'Auto e moto': 'auto', Altro: 'other',
};

const normalize = (s) => (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’`]/g, "'");
const escape = (s) => s.replace(/[.+?^${}()|[\]\\]/g, '\\$&');

const compile = (english) => Object.entries(KEYWORDS).map(([category, italian]) => {
  const words = english ? `${italian} ${ENGLISH[category]}` : italian;
  const parts = normalize(words).split(/\s+/).filter(Boolean)
    .map((w) => escape(w).replace(/_/g, '[\\s-]+').replace(/\*/g, '[a-z]*'))
    .sort((a, b) => b.length - a.length);
  return { category, regex: new RegExp(`(?<![a-z0-9])(?:${parts.join('|')})(?![a-z0-9])`) };
});
let rules = null;

export function classify(title, asin) {
  // Printed books use the ISBN-10 as their code, which starts with a digit.
  if (/^\d{9}[\dX]$/.test(asin || '')) return 'books';
  rules ??= compile(!t('locale').startsWith('it'));
  const name = normalize(title);
  let best = null;
  for (const { category, regex } of rules) {
    const m = regex.exec(name);
    if (!m) continue;
    if (!best || m.index < best.index || (m.index === best.index && m[0].length > best.length)) {
      best = { category, index: m.index, length: m[0].length };
    }
  }
  return best ? best.category : FALLBACK;
}

/** Key used to remember a correction: it applies to every purchase of the same product. */
export const productKey = (item) => item.asin || `t:${normalize(item.title)}`;

export function categoryOf(item, overrides = {}) {
  const saved = overrides[productKey(item)];
  const manual = OLD_NAMES[saved] || saved;
  if (manual && CATEGORIES.includes(manual)) return { category: manual, manual: true };
  return { category: classify(item.title, item.asin), manual: false };
}
