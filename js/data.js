/* =========================================================
   Jom Arab! — kosa kata asas Bahasa Arab (umur 8–12 tahun)
   kind: 'pic'  → jawapan bergambar (emoji / warna / nombor)
         'text' → jawapan teks sahaja (huruf, hari)
   ========================================================= */
const CATS = [
  { id:'huruf', name:'Huruf Hijaiyah', ar:'الحُرُوفُ', emoji:'✍️', icon:'أ', color:'grape', kind:'text', items:[
    {ar:'ا',say:'أَلِف',ms:'Alif'},{ar:'ب',say:'بَاء',ms:'Ba'},{ar:'ت',say:'تَاء',ms:'Ta'},
    {ar:'ث',say:'ثَاء',ms:'Tsa'},{ar:'ج',say:'جِيم',ms:'Jim'},{ar:'ح',say:'حَاء',ms:'Ḥa'},
    {ar:'خ',say:'خَاء',ms:'Kho'},{ar:'د',say:'دَال',ms:'Dal'},{ar:'ذ',say:'ذَال',ms:'Zal'},
    {ar:'ر',say:'رَاء',ms:'Ra'},{ar:'ز',say:'زَاي',ms:'Zai'},{ar:'س',say:'سِين',ms:'Sin'},
    {ar:'ش',say:'شِين',ms:'Syin'},{ar:'ص',say:'صَاد',ms:'Sod'},{ar:'ض',say:'ضَاد',ms:'Dhod'},
    {ar:'ط',say:'طَاء',ms:'To'},{ar:'ظ',say:'ظَاء',ms:'Zo'},{ar:'ع',say:'عَيْن',ms:'ʿAin'},
    {ar:'غ',say:'غَيْن',ms:'Ghain'},{ar:'ف',say:'فَاء',ms:'Fa'},{ar:'ق',say:'قَاف',ms:'Qof'},
    {ar:'ك',say:'كَاف',ms:'Kaf'},{ar:'ل',say:'لَام',ms:'Lam'},{ar:'م',say:'مِيم',ms:'Mim'},
    {ar:'ن',say:'نُون',ms:'Nun'},{ar:'و',say:'وَاو',ms:'Wau'},{ar:'ه',say:'هَاء',ms:'Ha'},
    {ar:'ي',say:'يَاء',ms:'Ya'}
  ]},
  { id:'nombor', name:'Nombor', ar:'الأَعْدَادُ', emoji:'🔢', color:'peach', kind:'pic', items:[
    {ar:'وَاحِد',ms:'Satu',num:'1'},{ar:'اِثْنَان',ms:'Dua',num:'2'},{ar:'ثَلَاثَة',ms:'Tiga',num:'3'},
    {ar:'أَرْبَعَة',ms:'Empat',num:'4'},{ar:'خَمْسَة',ms:'Lima',num:'5'},{ar:'سِتَّة',ms:'Enam',num:'6'},
    {ar:'سَبْعَة',ms:'Tujuh',num:'7'},{ar:'ثَمَانِيَة',ms:'Lapan',num:'8'},{ar:'تِسْعَة',ms:'Sembilan',num:'9'},
    {ar:'عَشَرَة',ms:'Sepuluh',num:'10'},{ar:'أَحَدَ عَشَرَ',ms:'Sebelas',num:'11'},{ar:'اِثْنَا عَشَرَ',ms:'Dua belas',num:'12'},
    {ar:'ثَلَاثَةَ عَشَرَ',ms:'Tiga belas',num:'13'},{ar:'أَرْبَعَةَ عَشَرَ',ms:'Empat belas',num:'14'},{ar:'خَمْسَةَ عَشَرَ',ms:'Lima belas',num:'15'},
    {ar:'سِتَّةَ عَشَرَ',ms:'Enam belas',num:'16'},{ar:'سَبْعَةَ عَشَرَ',ms:'Tujuh belas',num:'17'},{ar:'ثَمَانِيَةَ عَشَرَ',ms:'Lapan belas',num:'18'},
    {ar:'تِسْعَةَ عَشَرَ',ms:'Sembilan belas',num:'19'},{ar:'عِشْرُونَ',ms:'Dua puluh',num:'20'}
  ]},
  { id:'warna', name:'Warna', ar:'الأَلْوَانُ', emoji:'🎨', color:'pink', kind:'pic', items:[
    {ar:'أَحْمَر',ms:'Merah',sw:'#FF4D4D'},{ar:'أَزْرَق',ms:'Biru',sw:'#3B82F6'},{ar:'أَخْضَر',ms:'Hijau',sw:'#22C55E'},
    {ar:'أَصْفَر',ms:'Kuning',sw:'#FACC15'},{ar:'أَبْيَض',ms:'Putih',sw:'#FFFFFF'},{ar:'أَسْوَد',ms:'Hitam',sw:'#222222'},
    {ar:'بُرْتُقَالِيّ',ms:'Jingga',sw:'#FB923C'},{ar:'بُنِّيّ',ms:'Coklat',sw:'#8B5A2B'},{ar:'وَرْدِيّ',ms:'Merah jambu',sw:'#FF8FC7'},
    {ar:'رَمَادِيّ',ms:'Kelabu',sw:'#9CA3AF'},{ar:'بَنَفْسَجِيّ',ms:'Ungu',sw:'#8B5CF6'}
  ]},
  { id:'haiwan', name:'Haiwan', ar:'الحَيَوَانَاتُ', emoji:'🦁', color:'mint', kind:'pic', items:[
    {ar:'قِطَّة',ms:'Kucing',pic:'🐱'},{ar:'جَمَل',ms:'Unta',pic:'🐪'},{ar:'أَسَد',ms:'Singa',pic:'🦁'},
    {ar:'سَمَكَة',ms:'Ikan',pic:'🐟'},{ar:'فِيل',ms:'Gajah',pic:'🐘'},{ar:'أَرْنَب',ms:'Arnab',pic:'🐰'},
    {ar:'بَقَرَة',ms:'Lembu',pic:'🐄'},{ar:'طَائِر',ms:'Burung',pic:'🐦'},{ar:'حِصَان',ms:'Kuda',pic:'🐴'},
    {ar:'دَجَاجَة',ms:'Ayam',pic:'🐔'},{ar:'قِرْد',ms:'Monyet',pic:'🐒'},{ar:'نَمِر',ms:'Harimau',pic:'🐯'},
    {ar:'بَطَّة',ms:'Itik',pic:'🦆'},{ar:'ضِفْدَع',ms:'Katak',pic:'🐸'},{ar:'فَرَاشَة',ms:'Rama-rama',pic:'🦋'}
  ]},
  { id:'buah', name:'Buah-buahan', ar:'الفَوَاكِهُ', emoji:'🍎', color:'coral', kind:'pic', items:[
    {ar:'تُفَّاحَة',ms:'Epal',pic:'🍎'},{ar:'مَوْز',ms:'Pisang',pic:'🍌'},{ar:'عِنَب',ms:'Anggur',pic:'🍇'},
    {ar:'بُرْتُقَال',ms:'Oren',pic:'🍊'},{ar:'بِطِّيخ',ms:'Tembikai',pic:'🍉'},{ar:'فَرَاوِلَة',ms:'Strawberi',pic:'🍓'},
    {ar:'مَانْجُو',ms:'Mangga',pic:'🥭'},{ar:'أَنَانَاس',ms:'Nanas',pic:'🍍'},{ar:'لَيْمُون',ms:'Lemon',pic:'🍋'},
    {ar:'كُمَّثْرَى',ms:'Pear',pic:'🍐'},{ar:'كَرَز',ms:'Ceri',pic:'🍒'},{ar:'جَوْزُ الهِنْدِ',ms:'Kelapa',pic:'🥥'}
  ]},
  { id:'keluarga', name:'Keluarga', ar:'الأُسْرَةُ', emoji:'👨‍👩‍👧', color:'leaf', kind:'pic', items:[
    {ar:'أَب',ms:'Ayah',pic:'👨'},{ar:'أُمّ',ms:'Ibu',pic:'👩'},{ar:'أَخ',ms:'Saudara lelaki',pic:'👦'},
    {ar:'أُخْت',ms:'Saudara perempuan',pic:'👧'},{ar:'جَدّ',ms:'Datuk',pic:'👴'},{ar:'جَدَّة',ms:'Nenek',pic:'👵'},
    {ar:'طِفْل',ms:'Bayi',pic:'👶'},{ar:'عَمّ',ms:'Pak cik',pic:'🧔'},{ar:'عَمَّة',ms:'Mak cik',pic:'👩‍🦱'},
    {ar:'أُسْرَة',ms:'Keluarga',pic:'👨‍👩‍👧‍👦'}
  ]},
  { id:'badan', name:'Anggota Badan', ar:'أَعْضَاءُ الجِسْمِ', emoji:'🖐️', color:'sky', kind:'pic', items:[
    {ar:'عَيْن',ms:'Mata',pic:'👁️'},{ar:'أُذُن',ms:'Telinga',pic:'👂'},{ar:'أَنْف',ms:'Hidung',pic:'👃'},
    {ar:'فَم',ms:'Mulut',pic:'👄'},{ar:'يَد',ms:'Tangan',pic:'✋'},{ar:'رِجْل',ms:'Kaki',pic:'🦶'},
    {ar:'سِنّ',ms:'Gigi',pic:'🦷'},{ar:'لِسَان',ms:'Lidah',pic:'👅'},{ar:'شَعْر',ms:'Rambut',pic:'💇'},
    {ar:'وَجْه',ms:'Muka',pic:'🙂'},{ar:'رَأْس',ms:'Kepala',pic:'🧑'},{ar:'قَلْب',ms:'Jantung',pic:'🫀'}
  ]},
  { id:'sekolah', name:'Sekolah', ar:'المَدْرَسَةُ', emoji:'🎒', color:'sun', kind:'pic', items:[
    {ar:'كِتَاب',ms:'Buku',pic:'📕'},{ar:'قَلَم',ms:'Pensel',pic:'✏️'},{ar:'مِسْطَرَة',ms:'Pembaris',pic:'📏'},
    {ar:'حَقِيبَة',ms:'Beg',pic:'🎒'},{ar:'مِقَصّ',ms:'Gunting',pic:'✂️'},{ar:'مَدْرَسَة',ms:'Sekolah',pic:'🏫'},
    {ar:'مُعَلِّم',ms:'Guru',pic:'👨‍🏫'},{ar:'طَالِب',ms:'Murid',pic:'🧑‍🎓'},{ar:'كُرْسِيّ',ms:'Kerusi',pic:'🪑'},
    {ar:'دَفْتَر',ms:'Buku latihan',pic:'📓'},{ar:'سَاعَة',ms:'Jam',pic:'⏰'},{ar:'حَاسُوب',ms:'Komputer',pic:'💻'}
  ]},
  { id:'makanan', name:'Makanan', ar:'الطَّعَامُ', emoji:'🍞', color:'peach', kind:'pic', items:[
    {ar:'خُبْز',ms:'Roti',pic:'🍞'},{ar:'أَرُزّ',ms:'Nasi',pic:'🍚'},{ar:'مَاء',ms:'Air',pic:'💧'},
    {ar:'حَلِيب',ms:'Susu',pic:'🥛'},{ar:'بَيْض',ms:'Telur',pic:'🥚'},{ar:'لَحْم',ms:'Daging',pic:'🥩'},
    {ar:'دَجَاج',ms:'Ayam goreng',pic:'🍗'},{ar:'شَاي',ms:'Teh',pic:'🍵'},{ar:'عَصِير',ms:'Jus',pic:'🧃'},
    {ar:'كَعْك',ms:'Kek',pic:'🍰'},{ar:'عَسَل',ms:'Madu',pic:'🍯'},{ar:'جُبْن',ms:'Keju',pic:'🧀'}
  ]},
  { id:'alam', name:'Alam & Cuaca', ar:'الطَّبِيعَةُ', emoji:'🌈', color:'mint', kind:'pic', items:[
    {ar:'شَمْس',ms:'Matahari',pic:'☀️'},{ar:'قَمَر',ms:'Bulan',pic:'🌙'},{ar:'نَجْم',ms:'Bintang',pic:'⭐'},
    {ar:'مَطَر',ms:'Hujan',pic:'🌧️'},{ar:'سَحَاب',ms:'Awan',pic:'☁️'},{ar:'شَجَرَة',ms:'Pokok',pic:'🌳'},
    {ar:'زَهْرَة',ms:'Bunga',pic:'🌸'},{ar:'بَحْر',ms:'Laut',pic:'🌊'},{ar:'جَبَل',ms:'Gunung',pic:'⛰️'},
    {ar:'رِيح',ms:'Angin',pic:'🌬️'},{ar:'ثَلْج',ms:'Salji',pic:'❄️'},{ar:'قَوْسُ قُزَحَ',ms:'Pelangi',pic:'🌈'}
  ]},
  { id:'hari', name:'Hari', ar:'أَيَّامُ الأُسْبُوعِ', emoji:'📅', icon:'٧', color:'grape', kind:'text', items:[
    {ar:'الأَحَد',ms:'Ahad'},{ar:'الاِثْنَيْن',ms:'Isnin'},{ar:'الثُّلَاثَاء',ms:'Selasa'},
    {ar:'الأَرْبِعَاء',ms:'Rabu'},{ar:'الخَمِيس',ms:'Khamis'},{ar:'الجُمُعَة',ms:'Jumaat'},
    {ar:'السَّبْت',ms:'Sabtu'}
  ]},
  { id:'ucapan', name:'Ucapan Harian', ar:'التَّحِيَّاتُ', emoji:'👋', color:'coral', kind:'pic', items:[
    {ar:'السَّلَامُ عَلَيْكُمْ',ms:'Salam sejahtera',pic:'👋'},{ar:'صَبَاحُ الخَيْرِ',ms:'Selamat pagi',pic:'🌅'},
    {ar:'مَسَاءُ الخَيْرِ',ms:'Selamat petang',pic:'🌇'},{ar:'شُكْرًا',ms:'Terima kasih',pic:'🙏'},
    {ar:'عَفْوًا',ms:'Sama-sama',pic:'😊'},{ar:'مَعَ السَّلَامَةِ',ms:'Selamat jalan',pic:'🚶'},
    {ar:'كَيْفَ حَالُكَ؟',ms:'Apa khabar?',pic:'🤔'},{ar:'أَنَا بِخَيْرٍ',ms:'Saya sihat',pic:'💪'},
    {ar:'مَا اسْمُكَ؟',ms:'Siapa nama kamu?',pic:'❓'},{ar:'مِنْ فَضْلِكَ',ms:'Tolong',pic:'🤲'},
    {ar:'نَعَمْ',ms:'Ya',pic:'✅'},{ar:'لَا',ms:'Tidak',pic:'❌'}
  ]}
];

const AVATARS = ['🐪','🐱','🦁','🐰','🐼','🦊','🐸','🐧','🐯','🦄'];
const LEVELS_PER_CAT = 15;
const PRAISE = [
  ['أَحْسَنْتَ!','Bagus!'],['مُمْتَاز!','Cemerlang!'],['رَائِع!','Hebat!'],
  ['جَيِّد جِدًّا!','Bagus sangat!'],['مَا شَاءَ اللّٰه!','Masya-Allah!']
];

/* Tetapan setiap level (1–15) — makin tinggi makin mencabar */
function levelConfig(cat, L){
  const n = cat.items.length;
  const tier = L <= 5 ? 0 : L <= 10 ? 1 : 2;
  const boss = L === LEVELS_PER_CAT;
  const poolSize = Math.max(4, Math.min(n, Math.round(4 + (n - 4) * (L - 1) / 9)));
  const dirs =
    L <= 3  ? ['ar2pic'] :
    L <= 6  ? ['ar2pic','ar2pic','pic2ar'] :
    L <= 10 ? ['ar2pic','pic2ar'] :
              ['ar2pic','pic2ar','pic2ar'];
  return {
    L, tier, boss,
    pool: cat.items.slice(0, poolSize),
    options: L <= 3 ? 3 : 4,
    questions: boss ? 10 : tier === 0 ? 5 : tier === 1 ? 6 : 8,
    time: tier === 0 ? 0 : boss ? 12 : tier === 1 ? 20 : 15,
    dirs,
    tierName: boss ? 'Raja Pulau 👑' : ['Mudah','Sederhana','Mencabar'][tier],
    modeName: L <= 3 ? 'Lihat & Pilih' : L <= 6 ? 'Lihat & Terbalik' : L <= 10 ? 'Campur' : 'Campur Pantas'
  };
}
