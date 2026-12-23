/* Cercrete approximate quantity & cost model (US units)
 * ------------------------------------------------------------------
 * APPROXIMATE planning model. Final estimates are done per project.
 *
 * Anchor data (from CGS technical files):
 *  - NCSU Constructed Facilities Lab (2008): 25% Cercrete : 15% sand : 60% stone (by weight),
 *    water/cement ~0.31  ->  ~6,000-7,600 psi; unit weight of Cercrete concrete ~147 lb/ft3.
 *  - Leaner mix 18:17:65 -> roughly 5,000 psi class (same study).
 *  - Product line: C-20 core (aggregate up to 2:1), CC-30 spray, CC-40 precast/poured (>7,000 psi),
 *    CC-50 highest strength (>12,000 psi), CC-60 fire, CC-70 (4,000-5,000 psi), CC-80 marine/underwater.
 *  Intermediate strengths are interpolated; values above ~7,000 psi are extrapolated and must be
 *  confirmed by trial mixes. Edit the constants below to update every calculator on the site.
 */
(function (global) {
  var CC = {};

  /* Tiered planning price (US$ per short ton of Cercrete) by order size. Edit to update the whole site. */
  CC.TIERS = [
    { id: 'small',  name: 'Small project',  maxTons: 100,      price: 2500, label: 'under 100 tons' },
    { id: 'medium', name: 'Medium project', maxTons: 500,      price: 1800, label: '100–500 tons' },
    { id: 'large',  name: 'Large project',  maxTons: Infinity, price: 1500, label: 'over 500 tons' }
  ];
  CC.tierFor = function (tons) { for (var i = 0; i < CC.TIERS.length; i++) if (tons <= CC.TIERS[i].maxTons) return CC.TIERS[i]; return CC.TIERS[2]; };
  CC.DEFAULT_PRICE_PER_TON = CC.TIERS[0].price;
  CC.CONCRETE_UNIT_WT = 147;         // lb/ft3 (CFL 2008 average 147.3)
  CC.MORTAR_UNIT_WT = 135;           // lb/ft3 (sand mortar / spray, planning value)
  CC.WC_CONCRETE = 0.31;             // water / Cercrete by weight (CFL optimum 0.31-0.32)
  CC.WC_MORTAR = 0.20;               // water / Cercrete by weight (product data 15-20%)
  CC.PSI_LEVELS = [3500, 4000, 4500, 5000, 6000, 7000, 8000, 9000, 10000, 11000, 12000];

  /* Product line / strength classes */
  CC.CLASSES = [
    { id: 'A', min: 3500,  max: 5000,  name: 'Class A · 3,500–5,000 psi',  products: 'CC-70 · C-20 (lean mix)' },
    { id: 'B', min: 5000,  max: 7000,  name: 'Class B · 5,000–7,000 psi',  products: 'C-20 · CC-30 (spray)' },
    { id: 'C', min: 7000,  max: 10000, name: 'Class C · 7,000–10,000 psi', products: 'CC-40' },
    { id: 'D', min: 10000, max: 12000, name: 'Class D · 10,000–12,000 psi', products: 'CC-50' }
  ];
  CC.classFor = function (psi) {
    for (var i = 0; i < CC.CLASSES.length; i++) if (psi <= CC.CLASSES[i].max) return CC.CLASSES[i];
    return CC.CLASSES[CC.CLASSES.length - 1];
  };

  /* Cercrete share of the dry mix by weight: 25% (3,500 psi) rising linearly to 60% (12,000 psi) */
  CC.binderFraction = function (psi) {
    psi = Math.max(3500, Math.min(12000, psi));
    return 0.25 + (psi - 3500) / 8500 * 0.35;
  };

  /* Per cubic yard quantities */
  CC.perYard = function (psi, type) {
    type = type || 'concrete';
    var uw = (type === 'mortar' ? CC.MORTAR_UNIT_WT : CC.CONCRETE_UNIT_WT) * 27;  // lb per yd3 (wet/in place)
    var wc = type === 'mortar' ? CC.WC_MORTAR : CC.WC_CONCRETE;
    var f = CC.binderFraction(psi, type);
    var dry = uw / (1 + f * wc);
    var binder = dry * f;
    var agg = dry - binder;
    var sand, stone;
    if (type === 'mortar') { sand = agg; stone = 0; }
    else { sand = agg * 0.2; stone = agg * 0.8; }   // 15:60 sand:stone split from the 25:15:60 mix
    var water = binder * wc;
    return {
      fraction: f, binderLb: binder, binderTons: binder / 2000,
      sandLb: sand, stoneLb: stone, waterLb: water, waterGal: water / 8.34, unitWt: uw
    };
  };

  CC.cost = function (psi, type, pricePerTon) {
    var q = CC.perYard(psi, type);
    return q.binderTons * (pricePerTon || CC.DEFAULT_PRICE_PER_TON);
  };

  /* Applications — ordered: infrastructure repair, marine, residential/commercial, then others.
     type: 'concrete' (sand+stone) or 'mortar' (sand only: spray / thin overlay) */
  CC.GROUPS = [
    { id: 'infra', name: 'Infrastructure Repair', icon: 'fa-road' },
    { id: 'marine', name: 'Marine & Coastal', icon: 'fa-anchor' },
    { id: 'building', name: 'Residential & Commercial — Reinforcement & Weatherproofing', icon: 'fa-house-chimney' },
    { id: 'other', name: 'Resilient, Industrial & Defense', icon: 'fa-shield-halved' }
  ];
  CC.APPS = [
    { id: 'road',     g: 'infra',    name: 'Road & pavement patching',                 psi: 5000,  prod: 'C-20',            type: 'concrete', note: 'Fast reopening to traffic' },
    { id: 'deck',     g: 'infra',    name: 'Bridge deck & barrier-wall repair',        psi: 6000,  prod: 'C-20',            type: 'concrete', note: 'Bonds to aged concrete' },
    { id: 'viaduct',  g: 'infra',    name: 'Viaduct, column & beam structural repair', psi: 7000,  prod: 'CC-40',           type: 'concrete', note: 'Structural section repair' },
    { id: 'dam',      g: 'infra',    name: 'Dam, spillway & water-system repair',      psi: 6000,  prod: 'C-20 / CC-80',    type: 'concrete', note: 'Wet or leaking conditions' },
    { id: 'heavy',    g: 'infra',    name: 'Runway & heavy-load slab repair',          psi: 10000, prod: 'CC-50',           type: 'concrete', note: 'High-load, fast return to service' },
    { id: 'seawall',  g: 'marine',   name: 'Seawall repair (precast panel overlay)',   psi: 7000,  prod: 'CC-40',           type: 'concrete', note: 'Precast panels, epoxy-bonded' },
    { id: 'tidal',    g: 'marine',   name: 'Underwater & tidal-zone repair, pile jackets', psi: 6000, prod: 'CC-80',        type: 'concrete', note: 'Best underwater setting profile' },
    { id: 'marina',   g: 'marine',   name: 'Marina, pier & dock structures',           psi: 6000,  prod: 'CC-40',           type: 'concrete', note: 'Precast or cast-in-place' },
    { id: 'offshore', g: 'marine',   name: 'Offshore platform & heavy marine structures', psi: 10000, prod: 'CC-50',        type: 'concrete', note: 'High-strength marine sections' },
    { id: 'spray',    g: 'building', name: 'Spray-on weatherproofing / structural skin', psi: 3500, prod: 'CC-30',          type: 'mortar',   note: 'Thin layer — priced by area & thickness', thin: true },
    { id: 'found',    g: 'building', name: 'Foundation, slab & column / beam reinforcement', psi: 5000, prod: 'C-20',        type: 'concrete', note: 'Repair and strengthening' },
    { id: 'panels',   g: 'building', name: 'Prefab wall & roof panels',                psi: 6000,  prod: 'CC-40',           type: 'concrete', note: 'Precast panel systems' },
    { id: 'storm',    g: 'other',    name: 'Hurricane-resilient shells & safe rooms',  psi: 8000,  prod: 'CC-40',           type: 'concrete', note: 'Disaster-resilient construction' },
    { id: 'fire',     g: 'other',    name: 'Fireproofing & refractory linings',        psi: 3500,  prod: 'CC-60',           type: 'mortar',   note: 'Sprayed or poured, thin layer', thin: true },
    { id: 'indus',    g: 'other',    name: 'Industrial & chemical floors / containment', psi: 8000, prod: 'CC-40',          type: 'concrete', note: 'Chemical-resistant slabs' },
    { id: 'blast',    g: 'other',    name: 'Blast, ballistic & defense panels',        psi: 12000, prod: 'CC-50',           type: 'concrete', note: 'Project-specific engineering' }
  ];
  CC.appById = function (id) { for (var i = 0; i < CC.APPS.length; i++) if (CC.APPS[i].id === id) return CC.APPS[i]; return CC.APPS[0]; };

  /* Formatting helpers */
  CC.usd = function (n) { return '$' + Math.round(n).toLocaleString('en-US'); };
  CC.num = function (n, d) { return Number(n).toLocaleString('en-US', { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 }); };

  global.CercreteModel = CC;
})(window);
