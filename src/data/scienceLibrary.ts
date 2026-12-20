import type { ModuleId } from '../types/simulation';

export type ScienceCategory = 'Fisika Dasar' | 'Astrofisika' | 'Matematika Astronomi';

export interface ScienceVariable {
  symbol: string;
  meaning: string;
  unit: string;
}

export interface ScienceArticle {
  id: string;
  category: ScienceCategory;
  title: string;
  simpleExplanation: string;
  scientificExplanation: string;
  formula: string;
  variables: ScienceVariable[];
  example: string;
  relatedModule: ModuleId;
  relatedModuleLabel: string;
}

export const SCIENCE_CATEGORIES: ScienceCategory[] = [
  'Fisika Dasar',
  'Astrofisika',
  'Matematika Astronomi',
];

export const SCIENCE_ARTICLES: ScienceArticle[] = [
  // KATEGORI A: Fisika Dasar
  {
    id: 'newtons-laws',
    category: 'Fisika Dasar',
    title: 'Hukum Gerak Newton',
    simpleExplanation:
      'Tiga aturan dasar yang menjelaskan mengapa benda diam, bergerak lurus beraturan, atau berubah arah saat ditarik gaya.',
    scientificExplanation:
      'Hukum I menyatakan benda mempertahankan keadaan geraknya tanpa gaya total. Hukum II menghubungkan percepatan dengan gaya neto dan massa. Hukum III menyatakan setiap gaya aksi memiliki gaya reaksi yang sama besar dan berlawanan arah, termasuk tarik-menarik antara bintang dan planet.',
    formula: 'F = m · a',
    variables: [
      { symbol: 'F', meaning: 'Gaya neto yang bekerja pada benda', unit: 'N' },
      { symbol: 'm', meaning: 'Massa inersia benda', unit: 'kg' },
      { symbol: 'a', meaning: 'Percepatan benda', unit: 'm/s²' },
    ],
    example:
      'Planet yang mengorbit Matahari terus berubah arah (mengalami percepatan sentripetal) karena adanya gaya gravitasi dari Matahari.',
    relatedModule: 'gravity',
    relatedModuleLabel: 'Lab Gravitasi',
  },
  {
    id: 'universal-gravitation',
    category: 'Fisika Dasar',
    title: 'Gravitasi Universal Newton',
    simpleExplanation:
      'Setiap benda bermassa saling tarik-menarik; semakin besar massanya semakin kuat tarikan, semakin jauh jaraknya semakin lemah.',
    scientificExplanation:
      'Hukum Gravitasi Universal Newton menyatakan besar gaya tarik gravitasi antara dua massa titik berbanding lurus dengan hasil kali kedua massa dan berbanding terbalik dengan kuadrat jarak di antara pusat massanya.',
    formula: 'F = G · (M · m) / r²',
    variables: [
      { symbol: 'F', meaning: 'Besar gaya gravitasi', unit: 'N' },
      { symbol: 'G', meaning: 'Konstanta gravitasi (6,6743 × 10⁻¹¹)', unit: 'm³ kg⁻¹ s⁻²' },
      { symbol: 'M, m', meaning: 'Massa dua benda', unit: 'kg' },
      { symbol: 'r', meaning: 'Jarak antar pusat massa', unit: 'm' },
    ],
    example:
      'Pada jarak 1 AU dari Matahari (1 M☉), percepatan gravitasi yang menahan Bumi dalam orbit sekitar 5,93 × 10⁻³ m/s².',
    relatedModule: 'gravity',
    relatedModuleLabel: 'Lab Gravitasi',
  },
  {
    id: 'energy-conservation',
    category: 'Fisika Dasar',
    title: 'Kekekalan Energi',
    simpleExplanation:
      'Energi tidak dapat diciptakan atau dimusnahkan, hanya berubah bentuk dari energi gerak menjadi energi potensial atau radiasi.',
    scientificExplanation:
      'Dalam sistem orbit tertutup tanpa gaya disipatif, jumlah energi kinetik dan energi potensial gravitasi tetap konstan. Ketika planet bergerak mendekati bintang di orbit elips, energi potensial turun dan energi kinetik meningkat sehingga planet melaju lebih cepat.',
    formula: 'E = ½mv² − G · (M · m) / r = konstan',
    variables: [
      { symbol: 'E', meaning: 'Energi mekanik total', unit: 'J' },
      { symbol: 'v', meaning: 'Kelajuan orbit benda', unit: 'm/s' },
      { symbol: 'r', meaning: 'Jarak dari massa pusat', unit: 'm' },
    ],
    example:
      'Pada orbit melingkar, jari-jari r konstan sehingga energi kinetik dan energi potensial masing-masing juga bernilai konstan sepanjang revolusi.',
    relatedModule: 'gravity',
    relatedModuleLabel: 'Lab Gravitasi',
  },
  {
    id: 'electromagnetic-radiation',
    category: 'Fisika Dasar',
    title: 'Radiasi Elektromagnetik',
    simpleExplanation:
      'Cahaya dari bintang merambat sebagai gelombang listrik dan magnet yang membawa informasi suhu, komposisi, dan kecerlangan.',
    scientificExplanation:
      'Radiasi elektromagnetik mencakup spektrum luas dari sinar gamma, sinar-X, ultraviolet, cahaya tampak, inframerah, gelombang mikro, hingga radio. Semua merambat di ruang hampa dengan kecepatan cahaya c dan membawa energi foton yang berbanding terbalik dengan panjang gelombangnya.',
    formula: 'E = h · c / λ',
    variables: [
      { symbol: 'E', meaning: 'Energi satu foton', unit: 'J' },
      { symbol: 'h', meaning: 'Konstanta Planck (6,626 × 10⁻³⁴)', unit: 'J·s' },
      { symbol: 'c', meaning: 'Kecepatan cahaya (2,998 × 10⁸)', unit: 'm/s' },
      { symbol: 'λ', meaning: 'Panjang gelombang', unit: 'm' },
    ],
    example:
      'Bintang yang sangat panas (10.000 K) memancarkan proporsi foton ultraviolet berpanjang gelombang pendek yang jauh lebih tinggi dibanding bintang dingin.',
    relatedModule: 'spectrum',
    relatedModuleLabel: 'Spektrum Bintang',
  },

  // KATEGORI B: Astrofisika
  {
    id: 'stellar-evolution',
    category: 'Astrofisika',
    title: 'Evolusi Bintang',
    simpleExplanation:
      'Perjalanan hidup bintang dari awan gas yang runtuh, bersinar karena fusi nuklir, hingga akhir hidupnya sebagai katai putih atau sisa supernova.',
    scientificExplanation:
      'Massa awal bintang menentukan laju fusi hidrogen menjadi helium di inti serta umur hidupnya. Bintang bermassa rendah berevolusi perlahan selama miliaran tahun, sedangkan bintang bermassa sangat besar cepat kehabisan bahan bakar dan mengakhiri hidupnya secara dramatis.',
    formula: 'L ∝ M^3.5  (pendekatan bintang deret utama)',
    variables: [
      { symbol: 'L', meaning: 'Luminositas atau daya pancar bintang', unit: 'L☉' },
      { symbol: 'M', meaning: 'Massa bintang', unit: 'M☉' },
    ],
    example:
      'Matahari (1 M☉, kelas G) diperkirakan bertahan di deret utama selama sekitar 10 miliar tahun, sedangkan bintang katai merah (kelas M) dapat bertahan ratusan miliar tahun.',
    relatedModule: 'spectrum',
    relatedModuleLabel: 'Spektrum Bintang',
  },
  {
    id: 'exoplanets',
    category: 'Astrofisika',
    title: 'Eksoplanet',
    simpleExplanation:
      'Planet-planet yang mengorbit bintang selain Matahari, dengan keragaman ukuran dan suhu dari planet batuan sejuk hingga gas raksasa panas.',
    scientificExplanation:
      'Astronom mengonfirmasi ribuan eksoplanet menggunakan berbagai metode seperti transit, kecepatan radial (efek Doppler), pencitraan langsung, dan mikrolensa gravitasi. Arsip NASA menghimpun parameter seperti radius, massa, periode orbit, jarak sistem, dan suhu kesetimbangan.',
    formula: 'T_eq ≈ T_* · √(R_* / (2a)) · (1 − A)^(1/4)',
    variables: [
      { symbol: 'T_eq', meaning: 'Suhu kesetimbangan radiatif planet', unit: 'K' },
      { symbol: 'T_*, R_*', meaning: 'Suhu efektif dan radius bintang induk', unit: 'K, m' },
      { symbol: 'a', meaning: 'Sumbu semi-mayor orbit', unit: 'm' },
      { symbol: 'A', meaning: 'Albedo Bond (fraksi cahaya yang dipantulkan)', unit: 'tak berdimensi' },
    ],
    example:
      'TRAPPIST-1 e memiliki suhu kesetimbangan sekitar 251 K dan radius 0,92 kali radius Bumi, menjadikannya salah satu planet batuan paling banyak dipelajari.',
    relatedModule: 'exoplanets',
    relatedModuleLabel: 'Penjelajah Eksoplanet',
  },
  {
    id: 'transit-photometry',
    category: 'Astrofisika',
    title: 'Fotometri Transit',
    simpleExplanation:
      'Teknik mencari eksoplanet dengan mengukur penurunan kecil kecerlangan bintang saat sebuah planet melintas tepat di depannya.',
    scientificExplanation:
      'Untuk cakram bintang seragam tanpa penggelapan tepi (limb darkening), kedalaman transit sebanding dengan rasio luas cakram planet terhadap luas cakram bintang. Geometri lintasan yang dinyatakan dengan parameter impak menentukan durasi transit dan apakah transit terjadi penuh atau menyerempet.',
    formula: 'ΔF / F ≈ (R_p / R_*)²',
    variables: [
      { symbol: 'ΔF / F', meaning: 'Kedalaman transit ternormalisasi', unit: 'fraksi / ppm' },
      { symbol: 'R_p', meaning: 'Radius planet', unit: 'm atau R☉' },
      { symbol: 'R_*', meaning: 'Radius bintang induk', unit: 'm atau R☉' },
    ],
    example:
      'Planet seukuran Bumi yang melintas di depan bintang seukuran Matahari (R_p/R_* ≈ 0,0092) hanya menurunkan cahaya bintang sekitar 0,0084% (84 ppm).',
    relatedModule: 'transit',
    relatedModuleLabel: 'Lab Transit',
  },
  {
    id: 'blackbody-radiation',
    category: 'Astrofisika',
    title: 'Radiasi Benda Hitam',
    simpleExplanation:
      'Model ideal benda yang menyerap seluruh cahaya lalu memancarkannya kembali dengan distribusi spektrum yang hanya bergantung pada suhunya.',
    scientificExplanation:
      'Fotosfer bintang sering didekati sebagai pemancar benda hitam pada orde pertama. Model ini menjelaskan warna keseluruhan dan panjang gelombang puncak emisi bintang, meskipun spektrum bintang nyata memiliki garis absorpsi dan emisi akibat unsur kimia di atmosfernya.',
    formula: 'I_total = σ · T⁴  (Hukum Stefan–Boltzmann)',
    variables: [
      { symbol: 'I_total', meaning: 'Fluks radiasi total per satuan luas', unit: 'W/m²' },
      { symbol: 'σ', meaning: 'Konstanta Stefan–Boltzmann (5,670 × 10⁻⁸)', unit: 'W m⁻² K⁻⁴' },
      { symbol: 'T', meaning: 'Suhu permukaan efektif', unit: 'K' },
    ],
    example:
      'Menggandakan suhu benda hitam meningkatkan total daya radiasi per satuan luas sebesar 2⁴ = 16 kali lipat.',
    relatedModule: 'spectrum',
    relatedModuleLabel: 'Spektrum Bintang',
  },
  {
    id: 'orbital-mechanics',
    category: 'Astrofisika',
    title: 'Mekanika Orbit',
    simpleExplanation:
      'Ilmu yang menggambarkan lintasan, kecepatan, dan periode gerak planet atau satelit akibat tarik-menarik gravitasi.',
    scientificExplanation:
      'Untuk pendekatan orbit melingkar dua benda dengan massa pengorbit jauh lebih kecil dari massa pusat, gaya sentripetal disuplai sepenuhnya oleh gaya gravitasi. Dari kesetimbangan ini diperoleh kecepatan orbit dan periode orbit melingkar Newtonian.',
    formula: 'v = √(G · M / r)',
    variables: [
      { symbol: 'v', meaning: 'Kecepatan orbit melingkar', unit: 'm/s' },
      { symbol: 'G', meaning: 'Konstanta gravitasi universal', unit: 'm³ kg⁻¹ s⁻²' },
      { symbol: 'M', meaning: 'Massa bintang pusat', unit: 'kg' },
      { symbol: 'r', meaning: 'Radius orbit melingkar', unit: 'm' },
    ],
    example:
      'Planet di orbit 0,25 AU mengelilingi bintang 1 M☉ bergerak dua kali lebih cepat daripada Bumi (~59,6 km/s) karena gaya gravitasi jauh lebih kuat di jarak dekat.',
    relatedModule: 'gravity',
    relatedModuleLabel: 'Lab Gravitasi',
  },

  // KATEGORI C: Matematika Astronomi
  {
    id: 'keplers-laws',
    category: 'Matematika Astronomi',
    title: 'Hukum Kepler',
    simpleExplanation:
      'Tiga hukum empiris yang menghubungkan bentuk orbit elips, kecepatan gerak planet, dan lamanya waktu revolusi terhadap jarak.',
    scientificExplanation:
      'Hukum I: orbit planet berbentuk elips dengan bintang di salah satu fokus. Hukum II: garis hubung bintang–planet menyapu luas sama dalam selang waktu sama. Hukum III: kuadrat periode orbit sebanding dengan pangkat tiga sumbu semi-mayor.',
    formula: 'T² = (4π² / (G · M)) · r³',
    variables: [
      { symbol: 'T', meaning: 'Periode satu kali revolusi orbit', unit: 's' },
      { symbol: 'r', meaning: 'Radius orbit melingkar / sumbu semi-mayor', unit: 'm' },
      { symbol: 'M', meaning: 'Massa bintang pusat', unit: 'kg' },
    ],
    example:
      'Planet yang berada 4 kali lebih jauh dari Matahari membutuhkan waktu 4^(3/2) = 8 tahun untuk menyelesaikan satu kali orbit.',
    relatedModule: 'gravity',
    relatedModuleLabel: 'Lab Gravitasi',
  },
  {
    id: 'inverse-square-law',
    category: 'Matematika Astronomi',
    title: 'Hukum Kuadrat Terbalik',
    simpleExplanation:
      'Intensitas cahaya maupun kuat gravitasi melemah cepat saat jarak bertambah karena energi atau medan menyebar ke permukaan bola.',
    scientificExplanation:
      'Sumber titik yang memancar merata ke segala arah memiliki luas muka gelombang bola 4πd². Oleh karena itu, fluks energi cahaya yang diterima pengamat turun sebanding dengan 1/d². Prinsip yang sama berlaku pada medan gravitasi Newtonian.',
    formula: 'F = L / (4π · d²)',
    variables: [
      { symbol: 'F', meaning: 'Fluks cahaya yang diterima pengamat', unit: 'W/m²' },
      { symbol: 'L', meaning: 'Luminositas intrinsik bintang', unit: 'W' },
      { symbol: 'd', meaning: 'Jarak dari sumber', unit: 'm' },
    ],
    example:
      'Jika jarak sebuah pengamat ke bintang menjadi 3 kali lebih jauh, kecerlangan tampak yang diterima turun menjadi 1/9 dari nilai semula.',
    relatedModule: 'exoplanets',
    relatedModuleLabel: 'Penjelajah Eksoplanet',
  },
  {
    id: 'wiens-law',
    category: 'Matematika Astronomi',
    title: 'Hukum Pergeseran Wien',
    simpleExplanation:
      'Semakin panas suhu permukaan suatu bintang, semakin pendek panjang gelombang tempat bintang itu memancarkan cahaya paling kuat.',
    scientificExplanation:
      'Dengan menurunkan fungsi radiansi spektral Planck terhadap panjang gelombang dan menyamakan turunannya dengan nol, diperoleh hubungan invers sederhana antara panjang gelombang puncak λ_max dan suhu mutlak T.',
    formula: 'λ_max = b / T',
    variables: [
      { symbol: 'λ_max', meaning: 'Panjang gelombang emisi puncak', unit: 'm (atau nm)' },
      { symbol: 'b', meaning: 'Konstanta pergeseran Wien (2,89777 × 10⁻³)', unit: 'm·K' },
      { symbol: 'T', meaning: 'Suhu benda hitam', unit: 'K' },
    ],
    example:
      'Pada suhu Matahari T = 5.778 K, panjang gelombang puncak sekitar 501,5 nm yang terletak tepat di wilayah hijau-kuning cahaya tampak.',
    relatedModule: 'spectrum',
    relatedModuleLabel: 'Spektrum Bintang',
  },
  {
    id: 'plancks-law',
    category: 'Matematika Astronomi',
    title: 'Hukum Radiasi Planck',
    simpleExplanation:
      'Persamaan kuantum yang memetakan seberapa terang cahaya benda hitam pada setiap panjang gelombang untuk suhu tertentu.',
    scientificExplanation:
      'Max Planck merumuskan distribusi radiansi spektral benda hitam dengan mengkuantisasi energi osilator elektromagnetik dalam paket foton. Persamaan ini menyelesaikan "bencana ultraviolet" dari fisika klasik dan menjadi fondasi spektroskopi bintang.',
    formula: 'B(λ, T) = (2hc² / λ⁵) · 1 / (exp(hc / (λk_BT)) − 1)',
    variables: [
      { symbol: 'B(λ, T)', meaning: 'Radiansi spektral per panjang gelombang', unit: 'W sr⁻¹ m⁻³' },
      { symbol: 'h', meaning: 'Konstanta Planck (6,62607 × 10⁻³⁴)', unit: 'J·s' },
      { symbol: 'c', meaning: 'Kecepatan cahaya (2,99792 × 10⁸)', unit: 'm/s' },
      { symbol: 'k_B', meaning: 'Konstanta Boltzmann (1,38065 × 10⁻²³)', unit: 'J/K' },
      { symbol: 'λ, T', meaning: 'Panjang gelombang dan suhu mutlak', unit: 'm, K' },
    ],
    example:
      'Kurva Planck selalu memiliki kenaikan curam di sisi panjang gelombang pendek dan penurunan melandai di sisi inframerah.',
    relatedModule: 'spectrum',
    relatedModuleLabel: 'Spektrum Bintang',
  },
];

export const FEATURED_CONCEPTS = [
  {
    id: 'kepler',
    title: 'Hukum Kepler',
    summary:
      'Kuadrat periode orbit planet berbanding lurus dengan pangkat tiga jaraknya dari bintang induk (T² ∝ r³).',
    formula: 'T² = (4π² / GM) · r³',
    module: 'gravity' as ModuleId,
    moduleLabel: 'Buka Lab Gravitasi',
  },
  {
    id: 'gravity',
    title: 'Gravitasi Newtonian',
    summary:
      'Gaya tarik gravitasi menahan planet pada lintasannya; semakin dekat atau semakin masif bintang pusat, semakin besar kelajuan orbit.',
    formula: 'v = √(GM / r)',
    module: 'gravity' as ModuleId,
    moduleLabel: 'Buka Lab Gravitasi',
  },
  {
    id: 'transit',
    title: 'Fotometri Transit',
    summary:
      'Saat eksoplanet melintas di depan bintangnya, kecerlangan bintang turun proporsional terhadap perbandingan luas cakram planet dan bintang.',
    formula: 'ΔF / F ≈ (R_p / R_*)²',
    module: 'transit' as ModuleId,
    moduleLabel: 'Buka Lab Transit',
  },
  {
    id: 'wien',
    title: 'Hukum Pergeseran Wien',
    summary:
      'Suhu bintang menentukan warna dan panjang gelombang puncak pancarannya. Bintang panas memuncak di biru/UV, bintang dingin di merah/IR.',
    formula: 'λ_max = b / T',
    module: 'spectrum' as ModuleId,
    moduleLabel: 'Buka Spektrum Bintang',
  },
];
