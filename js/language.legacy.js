var __assign = (this && this.__assign) || function () {
    __assign = Object.assign || function(t) {
        for (var s, i = 1, n = arguments.length; i < n; i++) {
            s = arguments[i];
            for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p))
                t[p] = s[p];
        }
        return t;
    };
    return __assign.apply(this, arguments);
};
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g = Object.create((typeof Iterator === "function" ? Iterator : Object).prototype);
    return g.next = verb(0), g["throw"] = verb(1), g["return"] = verb(2), typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (g && (g = 0, op[0] && (_ = 0)), _) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
var __read = (this && this.__read) || function (o, n) {
    var m = typeof Symbol === "function" && o[Symbol.iterator];
    if (!m) return o;
    var i = m.call(o), r, ar = [], e;
    try {
        while ((n === void 0 || n-- > 0) && !(r = i.next()).done) ar.push(r.value);
    }
    catch (error) { e = { error: error }; }
    finally {
        try {
            if (r && !r.done && (m = i["return"])) m.call(i);
        }
        finally { if (e) throw e.error; }
    }
    return ar;
};
var __values = (this && this.__values) || function(o) {
    var s = typeof Symbol === "function" && Symbol.iterator, m = s && o[s], i = 0;
    if (m) return m.call(o);
    if (o && typeof o.length === "number") return {
        next: function () {
            if (o && i >= o.length) o = void 0;
            return { value: o && o[i++], done: !o };
        }
    };
    throw new TypeError(s ? "Object is not iterable." : "Symbol.iterator is not defined.");
};
var __spreadArray = (this && this.__spreadArray) || function (to, from, pack) {
    if (pack || arguments.length === 2) for (var i = 0, l = from.length, ar; i < l; i++) {
        if (ar || !(i in from)) {
            if (!ar) ar = Array.prototype.slice.call(from, 0, i);
            ar[i] = from[i];
        }
    }
    return to.concat(ar || Array.prototype.slice.call(from));
};
/* Frnxup multilingual interface layer. Static interface text is translated locally;
   user-generated posts, names, messages and listing descriptions are left untouched. */
(function () {
    if (window.__FRNXUP_LANGUAGE_READY__)
        return;
    window.__FRNXUP_LANGUAGE_READY__ = true;
    var LANGUAGES = [
        ['en', 'English'], ['yo', 'Yorùbá'], ['ha', 'Hausa'], ['ig', 'Igbo'],
        ['pcm', 'Nigerian Pidgin'], ['fr', 'Français'], ['es', 'Español'], ['pt', 'Português'],
        ['sw', 'Kiswahili'], ['ar', 'العربية'], ['de', 'Deutsch'], ['it', 'Italiano'],
        ['nl', 'Nederlands'], ['tr', 'Türkçe'], ['hi', 'हिन्दी'], ['ur', 'اردو'],
        ['ja', '日本語'], ['ru', 'Русский'], ['ko', '한국어'], ['zh-CN', '中文（简体）'],
        ['zh-TW', '中文（繁體）'], ['bn', 'বাংলা'], ['ta', 'தமிழ்'], ['te', 'తెలుగు'],
        ['mr', 'मराठी'], ['gu', 'ગુજરાતી'], ['pa', 'ਪੰਜਾਬੀ'], ['kn', 'ಕನ್ನಡ'],
        ['ml', 'മലയാളം'], ['or', 'ଓଡ଼ିଆ'], ['as', 'অসমীয়া'], ['ne', 'नेपाली'],
        ['si', 'සිංහල'], ['id', 'Bahasa Indonesia'], ['ms', 'Bahasa Melayu'], ['tl', 'Filipino'],
        ['vi', 'Tiếng Việt'], ['th', 'ไทย'], ['km', 'ភាសាខ្មែរ'], ['lo', 'ລາວ'],
        ['my', 'မြန်မာ'], ['fa', 'فارسی'], ['he', 'עברית'], ['el', 'Ελληνικά'],
        ['pl', 'Polski'], ['uk', 'Українська'], ['cs', 'Čeština'], ['sk', 'Slovenčina'],
        ['hu', 'Magyar'], ['ro', 'Română'], ['bg', 'Български'], ['sr', 'Српски'],
        ['hr', 'Hrvatski'], ['sv', 'Svenska'], ['no', 'Norsk'], ['da', 'Dansk'],
        ['fi', 'Suomi'], ['af', 'Afrikaans'], ['zu', 'isiZulu'], ['am', 'አማርኛ']
    ];
    // English is the source language. Entries not yet translated remain in English.
    var D = {
        yo: {
            'Home': 'Ilé', 'Friends': 'Àwọn ọ̀rẹ́', 'Messages': 'Àwọn ìfiranṣẹ́', 'Rooms': 'Àwọn yàrá', 'Notifications': 'Àwọn ìfitónilétí', 'Marketplace': 'Ọjà', 'Dashboard': 'Dasibodu', 'Profile': 'Profaili', 'Settings': 'Ètò', 'Help': 'Ìrànlọ́wọ́',
            'Log in': 'Wọlé', 'Log out': 'Jáde', 'Log Out': 'Jáde', 'Sign in': 'Wọlé', 'Sign up': 'Forúkọ sílẹ̀', 'Create an account': 'Ṣẹ̀dá àkọọ́lẹ̀', 'Create account': 'Ṣẹ̀dá àkọọ́lẹ̀', 'Log in securely': 'Wọlé ní ààbò', 'Email or username': 'Ímeèlì tàbí orúkọ aṣàmúlò', 'Email address': 'Àdírẹ́sì ímeèlì', 'Username': 'Orúkọ aṣàmúlò', 'Password': 'Ọ̀rọ̀ aṣínà',
            'Search': 'Wá kiri', 'Cancel': 'Fagilé', 'Save': 'Fi pamọ́', 'Save changes': 'Fi àwọn àyípadà pamọ́', 'Submit': 'Fi ránṣẹ́', 'Send': 'Ránṣẹ́', 'Message': 'Ìfiranṣẹ́', 'Photo': 'Fọ́tò', 'Video': 'Fídíò', 'Latest': 'Tuntun jùlọ', 'All': 'Gbogbo', 'Public': 'Fún gbogbo ènìyàn', 'Private': 'Àdáni', 'Friends only': 'Àwọn ọ̀rẹ́ nìkan', 'Everyone': 'Gbogbo ènìyàn', 'Only me': 'Èmi nìkan',
            'Category': 'Ẹ̀ka', 'Description': 'Àpèjúwe', 'Location': 'Ibi', 'About': 'Nípa', 'Explore': 'Ṣàwárí', 'Back': 'Padà', 'See all': 'Wo gbogbo rẹ̀', 'View all': 'Wo gbogbo rẹ̀', 'Create a post': 'Ṣẹ̀dá ìtẹ̀jáde', 'Publish post': 'Tẹ ìtẹ̀jáde jáde', 'Share status': 'Pín ipò', 'Add status': 'Fi ipò kún un', 'Your feed': 'Àkójọpọ̀ ìròyìn rẹ', 'Friend requests': 'Àwọn ìbéèrè ọ̀rẹ́', 'Sent requests': 'Àwọn ìbéèrè tí a rán', 'My friends': 'Àwọn ọ̀rẹ́ mi', 'Your friends': 'Àwọn ọ̀rẹ́ rẹ', 'My listings': 'Àwọn ohun tí mo ta', 'Inbox': 'Àpótí ìfiranṣẹ́', 'Contact seller': 'Kàn sí olùtajà', 'Send message': 'Rán ìfiranṣẹ́', 'Join room': 'Darapọ̀ mọ́ yàrá', 'Create a room': 'Ṣẹ̀dá yàrá', 'Create room': 'Ṣẹ̀dá yàrá', 'Room members': 'Àwọn ọmọ ẹgbẹ́ yàrá', 'Join the room': 'Darapọ̀ mọ́ yàrá náà', 'Mark all as read': 'Fi gbogbo wọn àmì pé a ti kà', 'Profile picture': 'Fọ́tò profaili', 'Cover photo': 'Fọ́tò ìbòrí', 'Display name': 'Orúkọ ìfihàn', 'Bio': 'Ìtàn nípa ara rẹ', 'Edit profile': 'Ṣàtúnṣe profaili', 'Save profile': 'Fi profaili pamọ́', 'Forgot password?': 'Ṣé o gbàgbé ọ̀rọ̀ aṣínà?', 'Continue to sign in': 'Tẹ̀síwájú láti wọlé', 'Return to the homepage': 'Padà sí ojú-ìwé àkọ́kọ́', 'Loading…': 'Ó ń ṣiṣẹ́…', 'Loading...': 'Ó ń ṣiṣẹ́…', 'No one': 'Kò sí ẹnikẹ́ni', 'Nobody': 'Kò sí ẹnikẹ́ni'
        },
        ha: {
            'Home': 'Gida', 'Friends': 'Abokai', 'Messages': 'Saƙonni', 'Rooms': 'Dakuna', 'Notifications': 'Sanarwa', 'Marketplace': 'Kasuwa', 'Dashboard': 'Allon sarrafawa', 'Profile': 'Bayanan martaba', 'Settings': 'Saituna', 'Help': 'Taimako',
            'Log in': 'Shiga', 'Log out': 'Fita', 'Log Out': 'Fita', 'Sign in': 'Shiga', 'Sign up': 'Yi rajista', 'Create an account': 'Ƙirƙiri asusu', 'Create account': 'Ƙirƙiri asusu', 'Log in securely': 'Shiga cikin tsaro', 'Email or username': 'Imel ko sunan mai amfani', 'Email address': 'Adireshin imel', 'Username': 'Sunan mai amfani', 'Password': 'Kalmar sirri',
            'Search': 'Bincika', 'Cancel': 'Soke', 'Save': 'Ajiye', 'Save changes': 'Ajiye canje-canje', 'Submit': 'Aika', 'Send': 'Aika', 'Message': 'Saƙo', 'Photo': 'Hoto', 'Video': 'Bidiyo', 'Latest': 'Na baya-bayan nan', 'All': 'Duka', 'Public': 'Na jama’a', 'Private': 'Na sirri', 'Friends only': 'Abokai kaɗai', 'Everyone': 'Kowa', 'Only me': 'Ni kaɗai',
            'Category': 'Rukuni', 'Description': 'Bayani', 'Location': 'Wuri', 'About': 'Game da', 'Explore': 'Bincika', 'Back': 'Koma baya', 'See all': 'Duba duka', 'View all': 'Duba duka', 'Create a post': 'Ƙirƙiri rubutu', 'Publish post': 'Wallafa rubutu', 'Share status': 'Raba matsayi', 'Add status': 'Ƙara matsayi', 'Your feed': 'Abubuwan da kake bi', 'Friend requests': 'Buƙatun abokai', 'Sent requests': 'Buƙatun da aka aika', 'My friends': 'Abokaina', 'Your friends': 'Abokanka', 'My listings': 'Kayayyakin da na saka', 'Inbox': 'Akwatin saƙonni', 'Contact seller': 'Tuntuɓi mai sayarwa', 'Send message': 'Aika saƙo', 'Join room': 'Shiga ɗaki', 'Create a room': 'Ƙirƙiri ɗaki', 'Create room': 'Ƙirƙiri ɗaki', 'Room members': 'Mambobin ɗaki', 'Join the room': 'Shiga ɗakin', 'Mark all as read': 'Alama duka a matsayin an karanta', 'Profile picture': 'Hoton bayanin martaba', 'Cover photo': 'Hoton murfi', 'Display name': 'Sunan nunawa', 'Bio': 'Takaitaccen bayani', 'Edit profile': 'Gyara bayanin martaba', 'Save profile': 'Ajiye bayanin martaba', 'Forgot password?': 'Ka manta kalmar sirri?', 'Continue to sign in': 'Ci gaba zuwa shiga', 'Return to the homepage': 'Koma shafin farko', 'Loading…': 'Ana lodawa…', 'Loading...': 'Ana lodawa…', 'No one': 'Babu kowa', 'Nobody': 'Babu kowa'
        },
        ig: {
            'Home': 'Ụlọ', 'Friends': 'Ndị enyi', 'Messages': 'Ozi', 'Rooms': 'Ụlọ mkparịta ụka', 'Notifications': 'Ọkwa ozi', 'Marketplace': 'Ahịa', 'Dashboard': 'Dashboard', 'Profile': 'Profaịlụ', 'Settings': 'Ntọala', 'Help': 'Enyemaka',
            'Log in': 'Banye', 'Log out': 'Pụọ', 'Log Out': 'Pụọ', 'Sign in': 'Banye', 'Sign up': 'Debanye aha', 'Create an account': 'Mepụta akaụntụ', 'Create account': 'Mepụta akaụntụ', 'Log in securely': 'Banye n’ụzọ nchekwa', 'Email or username': 'Email ma ọ bụ aha njirimara', 'Email address': 'Adreesị email', 'Username': 'Aha njirimara', 'Password': 'Okwuntughe',
            'Search': 'Chọọ', 'Cancel': 'Kagbuo', 'Save': 'Chekwaa', 'Save changes': 'Chekwaa mgbanwe', 'Submit': 'Zipu', 'Send': 'Zipu', 'Message': 'Ozi', 'Photo': 'Foto', 'Video': 'Vidiyo', 'Latest': 'Ndị kacha ọhụrụ', 'All': 'Ha niile', 'Public': 'Nke ọha', 'Private': 'Nke onwe', 'Friends only': 'Ndị enyi naanị', 'Everyone': 'Onye ọ bụla', 'Only me': 'Mụ naanị',
            'Category': 'Ụdị', 'Description': 'Nkọwa', 'Location': 'Ebe', 'About': 'Maka', 'Explore': 'Chọpụta', 'Back': 'Laghachi', 'See all': 'Lee ha niile', 'View all': 'Lee ha niile', 'Create a post': 'Mepụta mbipụta', 'Publish post': 'Bipụta ozi', 'Share status': 'Kesaa ọnọdụ', 'Add status': 'Tinye ọnọdụ', 'Your feed': 'Ozi gị', 'Friend requests': 'Arịrịọ ndị enyi', 'Sent requests': 'Arịrịọ ezigara', 'My friends': 'Ndị enyi m', 'Your friends': 'Ndị enyi gị', 'My listings': 'Ihe m tinyere n’ahịa', 'Inbox': 'Igbe ozi', 'Contact seller': 'Kpọtụrụ onye na-ere', 'Send message': 'Zipu ozi', 'Join room': 'Banye n’ụlọ', 'Create a room': 'Mepụta ụlọ', 'Create room': 'Mepụta ụlọ', 'Room members': 'Ndị otu ụlọ', 'Join the room': 'Banye n’ụlọ ahụ', 'Mark all as read': 'Kaa ha niile dị ka agụọla', 'Profile picture': 'Foto profaịlụ', 'Cover photo': 'Foto mkpuchi', 'Display name': 'Aha ngosi', 'Bio': 'Nkọwa onwe', 'Edit profile': 'Dezie profaịlụ', 'Save profile': 'Chekwaa profaịlụ', 'Forgot password?': 'Chefuru okwuntughe?', 'Continue to sign in': 'Gaa n’ihu ịbanye', 'Return to the homepage': 'Laghachi na ibe mbụ', 'Loading…': 'Na-ebu…', 'Loading...': 'Na-ebu…', 'No one': 'Ọ dịghị onye', 'Nobody': 'Ọ dịghị onye'
        },
        fr: {
            'Home': 'Accueil', 'Friends': 'Amis', 'Messages': 'Messages', 'Rooms': 'Salons', 'Notifications': 'Notifications', 'Marketplace': 'Marché', 'Dashboard': 'Tableau de bord', 'Profile': 'Profil', 'Settings': 'Paramètres', 'Help': 'Aide',
            'Log in': 'Se connecter', 'Log out': 'Se déconnecter', 'Log Out': 'Se déconnecter', 'Sign in': 'Connexion', 'Sign up': 'S’inscrire', 'Create an account': 'Créer un compte', 'Create account': 'Créer un compte', 'Log in securely': 'Se connecter en toute sécurité', 'Email or username': 'E-mail ou nom d’utilisateur', 'Email address': 'Adresse e-mail', 'Username': 'Nom d’utilisateur', 'Password': 'Mot de passe',
            'Search': 'Rechercher', 'Cancel': 'Annuler', 'Save': 'Enregistrer', 'Save changes': 'Enregistrer les modifications', 'Submit': 'Soumettre', 'Send': 'Envoyer', 'Message': 'Message', 'Photo': 'Photo', 'Video': 'Vidéo', 'Latest': 'Les plus récents', 'All': 'Tout', 'Public': 'Public', 'Private': 'Privé', 'Friends only': 'Amis uniquement', 'Everyone': 'Tout le monde', 'Only me': 'Moi uniquement',
            'Category': 'Catégorie', 'Description': 'Description', 'Location': 'Emplacement', 'About': 'À propos', 'Explore': 'Explorer', 'Back': 'Retour', 'See all': 'Tout voir', 'View all': 'Tout afficher', 'Create a post': 'Créer une publication', 'Publish post': 'Publier', 'Share status': 'Partager un statut', 'Add status': 'Ajouter un statut', 'Your feed': 'Votre fil', 'Friend requests': 'Demandes d’amis', 'Sent requests': 'Demandes envoyées', 'My friends': 'Mes amis', 'Your friends': 'Vos amis', 'My listings': 'Mes annonces', 'Inbox': 'Boîte de réception', 'Contact seller': 'Contacter le vendeur', 'Send message': 'Envoyer un message', 'Join room': 'Rejoindre le salon', 'Create a room': 'Créer un salon', 'Create room': 'Créer un salon', 'Room members': 'Membres du salon', 'Join the room': 'Rejoindre le salon', 'Mark all as read': 'Tout marquer comme lu', 'Profile picture': 'Photo de profil', 'Cover photo': 'Photo de couverture', 'Display name': 'Nom affiché', 'Bio': 'Biographie', 'Edit profile': 'Modifier le profil', 'Save profile': 'Enregistrer le profil', 'Forgot password?': 'Mot de passe oublié ?', 'Continue to sign in': 'Continuer vers la connexion', 'Return to the homepage': 'Retour à la page d’accueil', 'Loading…': 'Chargement…', 'Loading...': 'Chargement…', 'No one': 'Personne', 'Nobody': 'Personne'
        },
        ar: {
            'Home': 'الرئيسية', 'Friends': 'الأصدقاء', 'Messages': 'الرسائل', 'Rooms': 'الغرف', 'Notifications': 'الإشعارات', 'Marketplace': 'السوق', 'Dashboard': 'لوحة التحكم', 'Profile': 'الملف الشخصي', 'Settings': 'الإعدادات', 'Help': 'المساعدة',
            'Log in': 'تسجيل الدخول', 'Log out': 'تسجيل الخروج', 'Log Out': 'تسجيل الخروج', 'Sign in': 'دخول', 'Sign up': 'إنشاء حساب', 'Create an account': 'إنشاء حساب', 'Create account': 'إنشاء حساب', 'Log in securely': 'تسجيل الدخول بأمان', 'Email or username': 'البريد الإلكتروني أو اسم المستخدم', 'Email address': 'عنوان البريد الإلكتروني', 'Username': 'اسم المستخدم', 'Password': 'كلمة المرور',
            'Search': 'بحث', 'Cancel': 'إلغاء', 'Save': 'حفظ', 'Save changes': 'حفظ التغييرات', 'Submit': 'إرسال', 'Send': 'إرسال', 'Message': 'رسالة', 'Photo': 'صورة', 'Video': 'فيديو', 'Latest': 'الأحدث', 'All': 'الكل', 'Public': 'عام', 'Private': 'خاص', 'Friends only': 'الأصدقاء فقط', 'Everyone': 'الجميع', 'Only me': 'أنا فقط',
            'Category': 'الفئة', 'Description': 'الوصف', 'Location': 'الموقع', 'About': 'حول', 'Explore': 'استكشف', 'Back': 'رجوع', 'See all': 'عرض الكل', 'View all': 'عرض الكل', 'Create a post': 'إنشاء منشور', 'Publish post': 'نشر المنشور', 'Share status': 'مشاركة الحالة', 'Add status': 'إضافة حالة', 'Your feed': 'آخر الأخبار لديك', 'Friend requests': 'طلبات الصداقة', 'Sent requests': 'الطلبات المرسلة', 'My friends': 'أصدقائي', 'Your friends': 'أصدقاؤك', 'My listings': 'إعلاناتي', 'Inbox': 'صندوق الوارد', 'Contact seller': 'اتصل بالبائع', 'Send message': 'إرسال رسالة', 'Join room': 'انضم إلى الغرفة', 'Create a room': 'إنشاء غرفة', 'Create room': 'إنشاء غرفة', 'Room members': 'أعضاء الغرفة', 'Join the room': 'انضم إلى الغرفة', 'Mark all as read': 'تحديد الكل كمقروء', 'Profile picture': 'الصورة الشخصية', 'Cover photo': 'صورة الغلاف', 'Display name': 'اسم العرض', 'Bio': 'نبذة', 'Edit profile': 'تعديل الملف الشخصي', 'Save profile': 'حفظ الملف الشخصي', 'Forgot password?': 'هل نسيت كلمة المرور؟', 'Continue to sign in': 'متابعة تسجيل الدخول', 'Return to the homepage': 'العودة إلى الصفحة الرئيسية', 'Loading…': 'جارٍ التحميل…', 'Loading...': 'جارٍ التحميل…', 'No one': 'لا أحد', 'Nobody': 'لا أحد'
        },
        pt: {
            'Home': 'Início', 'Friends': 'Amigos', 'Messages': 'Mensagens', 'Rooms': 'Salas', 'Notifications': 'Notificações', 'Marketplace': 'Marketplace', 'Dashboard': 'Painel', 'Profile': 'Perfil', 'Settings': 'Configurações', 'Help': 'Ajuda',
            'Log in': 'Entrar', 'Log out': 'Sair', 'Log Out': 'Sair', 'Sign in': 'Entrar', 'Sign up': 'Cadastrar-se', 'Create an account': 'Criar uma conta', 'Create account': 'Criar conta', 'Log in securely': 'Entrar com segurança', 'Email or username': 'E-mail ou nome de usuário', 'Email address': 'Endereço de e-mail', 'Username': 'Nome de usuário', 'Password': 'Senha',
            'Search': 'Pesquisar', 'Cancel': 'Cancelar', 'Save': 'Salvar', 'Save changes': 'Salvar alterações', 'Submit': 'Enviar', 'Send': 'Enviar', 'Message': 'Mensagem', 'Photo': 'Foto', 'Video': 'Vídeo', 'Latest': 'Mais recentes', 'All': 'Todos', 'Public': 'Público', 'Private': 'Privado', 'Friends only': 'Somente amigos', 'Everyone': 'Todos', 'Only me': 'Somente eu',
            'Category': 'Categoria', 'Description': 'Descrição', 'Location': 'Localização', 'About': 'Sobre', 'Explore': 'Explorar', 'Back': 'Voltar', 'See all': 'Ver tudo', 'View all': 'Ver tudo', 'Create a post': 'Criar publicação', 'Publish post': 'Publicar postagem', 'Share status': 'Compartilhar status', 'Add status': 'Adicionar status', 'Your feed': 'Seu feed', 'Friend requests': 'Solicitações de amizade', 'Sent requests': 'Solicitações enviadas', 'My friends': 'Meus amigos', 'Your friends': 'Seus amigos', 'My listings': 'Meus anúncios', 'Inbox': 'Caixa de entrada', 'Contact seller': 'Falar com vendedor', 'Send message': 'Enviar mensagem', 'Join room': 'Entrar na sala', 'Create a room': 'Criar uma sala', 'Create room': 'Criar sala', 'Room members': 'Membros da sala', 'Join the room': 'Entrar na sala', 'Mark all as read': 'Marcar tudo como lido', 'Profile picture': 'Foto do perfil', 'Cover photo': 'Foto de capa', 'Display name': 'Nome de exibição', 'Bio': 'Biografia', 'Edit profile': 'Editar perfil', 'Save profile': 'Salvar perfil', 'Forgot password?': 'Esqueceu a senha?', 'Continue to sign in': 'Continuar para entrar', 'Return to the homepage': 'Voltar à página inicial', 'Loading…': 'Carregando…', 'Loading...': 'Carregando…', 'No one': 'Ninguém', 'Nobody': 'Ninguém'
        },
        es: {
            'Home': 'Inicio', 'Friends': 'Amigos', 'Messages': 'Mensajes', 'Rooms': 'Salas', 'Notifications': 'Notificaciones', 'Marketplace': 'Mercado', 'Dashboard': 'Panel', 'Profile': 'Perfil', 'Settings': 'Configuración', 'Help': 'Ayuda',
            'Log in': 'Iniciar sesión', 'Log out': 'Cerrar sesión', 'Log Out': 'Cerrar sesión', 'Sign in': 'Iniciar sesión', 'Sign up': 'Registrarse', 'Create an account': 'Crear una cuenta', 'Create account': 'Crear cuenta', 'Log in securely': 'Iniciar sesión de forma segura', 'Email or username': 'Correo o nombre de usuario', 'Email address': 'Dirección de correo', 'Username': 'Nombre de usuario', 'Password': 'Contraseña',
            'Search': 'Buscar', 'Cancel': 'Cancelar', 'Save': 'Guardar', 'Save changes': 'Guardar cambios', 'Submit': 'Enviar', 'Send': 'Enviar', 'Message': 'Mensaje', 'Photo': 'Foto', 'Video': 'Vídeo', 'Latest': 'Más recientes', 'All': 'Todos', 'Public': 'Público', 'Private': 'Privado', 'Friends only': 'Solo amigos', 'Everyone': 'Todos', 'Only me': 'Solo yo',
            'Category': 'Categoría', 'Description': 'Descripción', 'Location': 'Ubicación', 'About': 'Acerca de', 'Explore': 'Explorar', 'Back': 'Volver', 'See all': 'Ver todo', 'View all': 'Ver todo', 'Create a post': 'Crear publicación', 'Publish post': 'Publicar', 'Share status': 'Compartir estado', 'Add status': 'Añadir estado', 'Your feed': 'Tu feed', 'Friend requests': 'Solicitudes de amistad', 'Sent requests': 'Solicitudes enviadas', 'My friends': 'Mis amigos', 'Your friends': 'Tus amigos', 'My listings': 'Mis anuncios', 'Inbox': 'Bandeja de entrada', 'Contact seller': 'Contactar al vendedor', 'Send message': 'Enviar mensaje', 'Join room': 'Unirse a la sala', 'Create a room': 'Crear una sala', 'Create room': 'Crear sala', 'Room members': 'Miembros de la sala', 'Join the room': 'Unirse a la sala', 'Mark all as read': 'Marcar todo como leído', 'Profile picture': 'Foto de perfil', 'Cover photo': 'Foto de portada', 'Display name': 'Nombre para mostrar', 'Bio': 'Biografía', 'Edit profile': 'Editar perfil', 'Save profile': 'Guardar perfil', 'Forgot password?': '¿Olvidaste tu contraseña?', 'Continue to sign in': 'Continuar para iniciar sesión', 'Return to the homepage': 'Volver a la página principal', 'Loading…': 'Cargando…', 'Loading...': 'Cargando…', 'No one': 'Nadie', 'Nobody': 'Nadie'
        },
        sw: {
            'Home': 'Nyumbani', 'Friends': 'Marafiki', 'Messages': 'Ujumbe', 'Rooms': 'Vyumba', 'Notifications': 'Arifa', 'Marketplace': 'Soko', 'Dashboard': 'Dashibodi', 'Profile': 'Wasifu', 'Settings': 'Mipangilio', 'Help': 'Msaada',
            'Log in': 'Ingia', 'Log out': 'Toka', 'Log Out': 'Toka', 'Sign in': 'Ingia', 'Sign up': 'Jisajili', 'Create an account': 'Fungua akaunti', 'Create account': 'Fungua akaunti', 'Log in securely': 'Ingia kwa usalama', 'Email or username': 'Barua pepe au jina la mtumiaji', 'Email address': 'Anwani ya barua pepe', 'Username': 'Jina la mtumiaji', 'Password': 'Nenosiri',
            'Search': 'Tafuta', 'Cancel': 'Ghairi', 'Save': 'Hifadhi', 'Save changes': 'Hifadhi mabadiliko', 'Submit': 'Wasilisha', 'Send': 'Tuma', 'Message': 'Ujumbe', 'Photo': 'Picha', 'Video': 'Video', 'Latest': 'Vipya zaidi', 'All': 'Zote', 'Public': 'Wazi kwa wote', 'Private': 'Faragha', 'Friends only': 'Marafiki pekee', 'Everyone': 'Kila mtu', 'Only me': 'Mimi pekee',
            'Category': 'Kategoria', 'Description': 'Maelezo', 'Location': 'Mahali', 'About': 'Kuhusu', 'Explore': 'Gundua', 'Back': 'Rudi', 'See all': 'Tazama zote', 'View all': 'Tazama zote', 'Create a post': 'Tengeneza chapisho', 'Publish post': 'Chapisha', 'Share status': 'Shiriki hali', 'Add status': 'Ongeza hali', 'Your feed': 'Mtiririko wako', 'Friend requests': 'Maombi ya urafiki', 'Sent requests': 'Maombi yaliyotumwa', 'My friends': 'Marafiki wangu', 'Your friends': 'Marafiki zako', 'My listings': 'Matangazo yangu', 'Inbox': 'Kikasha', 'Contact seller': 'Wasiliana na muuzaji', 'Send message': 'Tuma ujumbe', 'Join room': 'Jiunge na chumba', 'Create a room': 'Tengeneza chumba', 'Create room': 'Tengeneza chumba', 'Room members': 'Wanachama wa chumba', 'Join the room': 'Jiunge na chumba', 'Mark all as read': 'Weka zote kuwa zimesomwa', 'Profile picture': 'Picha ya wasifu', 'Cover photo': 'Picha ya jalada', 'Display name': 'Jina la kuonyesha', 'Bio': 'Wasifu mfupi', 'Edit profile': 'Hariri wasifu', 'Save profile': 'Hifadhi wasifu', 'Forgot password?': 'Umesahau nenosiri?', 'Continue to sign in': 'Endelea kuingia', 'Return to the homepage': 'Rudi ukurasa wa mwanzo', 'Loading…': 'Inapakia…', 'Loading...': 'Inapakia…', 'No one': 'Hakuna mtu', 'Nobody': 'Hakuna mtu'
        },
        pcm: {
            'Home': 'Home', 'Friends': 'Pipu wey be your padi', 'Messages': 'Messages', 'Rooms': 'Community rooms', 'Notifications': 'Notifications', 'Marketplace': 'Market', 'Dashboard': 'Dashboard', 'Profile': 'Profile', 'Settings': 'Settings', 'Help': 'Help',
            'Log in': 'Enter', 'Log out': 'Comot', 'Log Out': 'Comot', 'Sign in': 'Enter', 'Sign up': 'Register', 'Create an account': 'Create account', 'Create account': 'Create account', 'Log in securely': 'Enter safely', 'Email or username': 'Email or username', 'Email address': 'Email address', 'Username': 'Username', 'Password': 'Password',
            'Search': 'Find am', 'Cancel': 'Cancel am', 'Save': 'Save am', 'Save changes': 'Save changes', 'Submit': 'Send am', 'Send': 'Send am', 'Message': 'Message', 'Photo': 'Photo', 'Video': 'Video', 'Latest': 'Wetin new', 'All': 'All', 'Public': 'Everybody fit see am', 'Private': 'Private', 'Friends only': 'Na your padi dem only', 'Everyone': 'Everybody', 'Only me': 'Na me only',
            'Category': 'Category', 'Description': 'Description', 'Location': 'Location', 'About': 'About', 'Explore': 'Check am', 'Back': 'Go back', 'See all': 'See all', 'View all': 'View all', 'Create a post': 'Create post', 'Publish post': 'Post am', 'Share status': 'Share status', 'Add status': 'Add status', 'Your feed': 'Your feed', 'Friend requests': 'Friend requests', 'Sent requests': 'Requests wey you send', 'My friends': 'My friends', 'Your friends': 'Your friends', 'My listings': 'My things for sale', 'Inbox': 'Inbox', 'Contact seller': 'Contact seller', 'Send message': 'Send message', 'Join room': 'Join room', 'Create a room': 'Create room', 'Create room': 'Create room', 'Room members': 'Room members', 'Join the room': 'Join the room', 'Mark all as read': 'Mark everything as read', 'Profile picture': 'Profile picture', 'Cover photo': 'Cover photo', 'Display name': 'Display name', 'Bio': 'About you', 'Edit profile': 'Edit profile', 'Save profile': 'Save profile', 'Forgot password?': 'You don forget password?', 'Continue to sign in': 'Continue to enter', 'Return to the homepage': 'Go back to homepage', 'Loading…': 'E dey load…', 'Loading...': 'E dey load…', 'No one': 'Nobody', 'Nobody': 'Nobody'
        },
        ko: {
            'Home': '홈', 'Friends': '친구', 'Messages': '메시지', 'Rooms': '채팅방', 'Notifications': '알림', 'Marketplace': '마켓플레이스', 'Dashboard': '대시보드', 'Profile': '프로필', 'Settings': '설정', 'Help': '도움말',
            'Log in': '로그인', 'Log out': '로그아웃', 'Log Out': '로그아웃', 'Sign in': '로그인', 'Sign up': '가입하기', 'Create an account': '계정 만들기', 'Create account': '계정 만들기', 'Log in securely': '안전하게 로그인', 'Email or username': '이메일 또는 사용자 이름', 'Email address': '이메일 주소', 'Username': '사용자 이름', 'Password': '비밀번호',
            'Search': '검색', 'Cancel': '취소', 'Save': '저장', 'Save changes': '변경 사항 저장', 'Submit': '제출', 'Send': '보내기', 'Message': '메시지', 'Photo': '사진', 'Video': '동영상', 'Latest': '최신', 'All': '전체', 'Public': '공개', 'Private': '비공개', 'Friends only': '친구만', 'Everyone': '모두', 'Only me': '나만',
            'Category': '카테고리', 'Description': '설명', 'Location': '위치', 'About': '소개', 'Explore': '탐색', 'Back': '뒤로', 'See all': '모두 보기', 'View all': '모두 보기', 'Create a post': '게시물 만들기', 'Publish post': '게시물 게시', 'Share status': '상태 공유', 'Add status': '상태 추가', 'Your feed': '내 피드', 'Friend requests': '친구 요청', 'Sent requests': '보낸 요청', 'My friends': '내 친구', 'Your friends': '내 친구', 'My listings': '내 등록 상품', 'Inbox': '받은 편지함', 'Contact seller': '판매자에게 연락', 'Send message': '메시지 보내기', 'Join room': '채팅방 참여', 'Create a room': '채팅방 만들기', 'Create room': '채팅방 만들기', 'Room members': '채팅방 회원', 'Join the room': '채팅방 참여', 'Mark all as read': '모두 읽음으로 표시', 'Profile picture': '프로필 사진', 'Cover photo': '커버 사진', 'Display name': '표시 이름', 'Bio': '소개', 'Edit profile': '프로필 수정', 'Save profile': '프로필 저장', 'Forgot password?': '비밀번호를 잊으셨나요?', 'Continue to sign in': '로그인 계속하기', 'Return to the homepage': '홈페이지로 돌아가기', 'Loading…': '불러오는 중…', 'Loading...': '불러오는 중…', 'No one': '없음', 'Nobody': '없음'
        },
        'zh-CN': {
            'Home': '首页', 'Friends': '好友', 'Messages': '消息', 'Rooms': '聊天室', 'Notifications': '通知', 'Marketplace': '市场', 'Dashboard': '控制面板', 'Profile': '个人资料', 'Settings': '设置', 'Help': '帮助',
            'Log in': '登录', 'Log out': '退出登录', 'Log Out': '退出登录', 'Sign in': '登录', 'Sign up': '注册', 'Create an account': '创建账号', 'Create account': '创建账号', 'Log in securely': '安全登录', 'Email or username': '邮箱或用户名', 'Email address': '电子邮箱地址', 'Username': '用户名', 'Password': '密码',
            'Search': '搜索', 'Cancel': '取消', 'Save': '保存', 'Save changes': '保存更改', 'Submit': '提交', 'Send': '发送', 'Message': '消息', 'Photo': '照片', 'Video': '视频', 'Latest': '最新', 'All': '全部', 'Public': '公开', 'Private': '私密', 'Friends only': '仅好友', 'Everyone': '所有人', 'Only me': '仅自己',
            'Category': '类别', 'Description': '描述', 'Location': '位置', 'About': '关于', 'Explore': '探索', 'Back': '返回', 'See all': '查看全部', 'View all': '查看全部', 'Create a post': '创建动态', 'Publish post': '发布动态', 'Share status': '分享状态', 'Add status': '添加状态', 'Your feed': '你的动态', 'Friend requests': '好友请求', 'Sent requests': '已发送请求', 'My friends': '我的好友', 'Your friends': '你的好友', 'My listings': '我的商品', 'Inbox': '收件箱', 'Contact seller': '联系卖家', 'Send message': '发送消息', 'Join room': '加入聊天室', 'Create a room': '创建聊天室', 'Create room': '创建聊天室', 'Room members': '聊天室成员', 'Join the room': '加入聊天室', 'Mark all as read': '全部标为已读', 'Profile picture': '头像', 'Cover photo': '封面照片', 'Display name': '显示名称', 'Bio': '个人简介', 'Edit profile': '编辑个人资料', 'Save profile': '保存个人资料', 'Forgot password?': '忘记密码？', 'Continue to sign in': '继续登录', 'Return to the homepage': '返回首页', 'Loading…': '正在加载…', 'Loading...': '正在加载…', 'No one': '没有人', 'Nobody': '没有人'
        }
    };
    Object.assign(D, {
        de: {
            'Home': 'Startseite', 'Friends': 'Freunde', 'Messages': 'Nachrichten', 'Reels': 'Reels', 'Notifications': 'Benachrichtigungen', 'Pages': 'Seiten', 'Home feed': 'Startseite', 'YOUR PEOPLE. YOUR PLACE.': 'DEINE MENSCHEN. DEIN ORT.', 'Catch up with friends and communities.': 'Bleib mit Freunden und Communities in Kontakt.', 'Explore rooms ↗': 'Räume entdecken ↗', 'What\'s on your mind?': 'Was geht dir durch den Kopf?', 'Add to your post': 'Zu deinem Beitrag hinzufügen', 'Photo': 'Foto', 'Video': 'Video', 'Camera': 'Kamera', 'Create Reel': 'Reel erstellen', 'Poll': 'Umfrage', 'Location': 'Standort', 'Stories & status': 'Stories & Status', 'Add status': 'Status hinzufügen', 'People you may know': 'Personen, die du kennen könntest', 'Discover people and grow your circle.': 'Entdecke Menschen und erweitere deinen Kreis.', 'See all': 'Alle anzeigen', 'Choose your preferred language': 'Wähle deine bevorzugte Sprache', 'Local date & time': 'Lokales Datum und Uhrzeit', 'Help & support': 'Hilfe und Support', 'Privacy & security': 'Datenschutz und Sicherheit', 'All feeds': 'Alle Beiträge', 'Latest': 'Neueste'
        },
        it: {
            'Home': 'Home', 'Friends': 'Amici', 'Messages': 'Messaggi', 'Reels': 'Reel', 'Notifications': 'Notifiche', 'Pages': 'Pagine', 'Home feed': 'Feed principale', 'YOUR PEOPLE. YOUR PLACE.': 'LA TUA GENTE. IL TUO POSTO.', 'Catch up with friends and communities.': 'Resta in contatto con amici e comunità.', 'Explore rooms ↗': 'Esplora le stanze ↗', 'What\'s on your mind?': 'A cosa stai pensando?', 'Add to your post': 'Aggiungi al tuo post', 'Photo': 'Foto', 'Video': 'Video', 'Camera': 'Fotocamera', 'Create Reel': 'Crea un Reel', 'Poll': 'Sondaggio', 'Location': 'Posizione', 'Stories & status': 'Storie e stati', 'Add status': 'Aggiungi stato', 'People you may know': 'Persone che potresti conoscere', 'Discover people and grow your circle.': 'Scopri persone e amplia la tua rete.', 'See all': 'Mostra tutto', 'Choose your preferred language': 'Scegli la tua lingua preferita', 'Local date & time': 'Data e ora locali', 'Help & support': 'Aiuto e supporto', 'Privacy & security': 'Privacy e sicurezza', 'All feeds': 'Tutti i feed', 'Latest': 'Più recenti'
        },
        nl: {
            'Home': 'Startpagina', 'Friends': 'Vrienden', 'Messages': 'Berichten', 'Reels': 'Reels', 'Notifications': 'Meldingen', 'Pages': 'Pagina’s', 'Home feed': 'Startoverzicht', 'YOUR PEOPLE. YOUR PLACE.': 'JOUW MENSEN. JOUW PLEK.', 'Catch up with friends and communities.': 'Blijf op de hoogte van vrienden en communities.', 'Explore rooms ↗': 'Ontdek kamers ↗', 'What\'s on your mind?': 'Wat houdt je bezig?', 'Add to your post': 'Toevoegen aan je bericht', 'Photo': 'Foto', 'Video': 'Video', 'Camera': 'Camera', 'Create Reel': 'Reel maken', 'Poll': 'Peiling', 'Location': 'Locatie', 'Stories & status': 'Verhalen en status', 'Add status': 'Status toevoegen', 'People you may know': 'Mensen die je misschien kent', 'Discover people and grow your circle.': 'Ontdek mensen en breid je netwerk uit.', 'See all': 'Alles bekijken', 'Choose your preferred language': 'Kies je voorkeurstaal', 'Local date & time': 'Lokale datum en tijd', 'Help & support': 'Hulp en ondersteuning', 'Privacy & security': 'Privacy en beveiliging', 'All feeds': 'Alle feeds', 'Latest': 'Nieuwste'
        },
        tr: {
            'Home': 'Ana sayfa', 'Friends': 'Arkadaşlar', 'Messages': 'Mesajlar', 'Reels': 'Reels', 'Notifications': 'Bildirimler', 'Pages': 'Sayfalar', 'Home feed': 'Ana akış', 'YOUR PEOPLE. YOUR PLACE.': 'İNSANLARIN. YERİN.', 'Catch up with friends and communities.': 'Arkadaşların ve topluluklarla bağlantıda kal.', 'Explore rooms ↗': 'Odaları keşfet ↗', 'What\'s on your mind?': 'Aklından neler geçiyor?', 'Add to your post': 'Gönderine ekle', 'Photo': 'Fotoğraf', 'Video': 'Video', 'Camera': 'Kamera', 'Create Reel': 'Reel oluştur', 'Poll': 'Anket', 'Location': 'Konum', 'Stories & status': 'Hikâyeler ve durum', 'Add status': 'Durum ekle', 'People you may know': 'Tanıyor olabileceğin kişiler', 'Discover people and grow your circle.': 'Yeni kişiler keşfet ve çevreni genişlet.', 'See all': 'Tümünü gör', 'Choose your preferred language': 'Tercih ettiğin dili seç', 'Local date & time': 'Yerel tarih ve saat', 'Help & support': 'Yardım ve destek', 'Privacy & security': 'Gizlilik ve güvenlik', 'All feeds': 'Tüm akışlar', 'Latest': 'En yeni'
        },
        hi: {
            'Home': 'होम', 'Friends': 'दोस्त', 'Messages': 'संदेश', 'Reels': 'रील्स', 'Notifications': 'सूचनाएँ', 'Pages': 'पेज', 'Home feed': 'होम फ़ीड', 'YOUR PEOPLE. YOUR PLACE.': 'आपके लोग। आपकी जगह।', 'Catch up with friends and communities.': 'दोस्तों और समुदायों से जुड़े रहें।', 'Explore rooms ↗': 'रूम देखें ↗', 'What\'s on your mind?': 'आपके मन में क्या है?', 'Add to your post': 'अपनी पोस्ट में जोड़ें', 'Photo': 'फ़ोटो', 'Video': 'वीडियो', 'Camera': 'कैमरा', 'Create Reel': 'रील बनाएँ', 'Poll': 'मतदान', 'Location': 'स्थान', 'Stories & status': 'स्टोरी और स्टेटस', 'Add status': 'स्टेटस जोड़ें', 'People you may know': 'वे लोग जिन्हें आप जान सकते हैं', 'Discover people and grow your circle.': 'नए लोगों से जुड़ें और अपना नेटवर्क बढ़ाएँ।', 'See all': 'सभी देखें', 'Choose your preferred language': 'अपनी पसंदीदा भाषा चुनें', 'Local date & time': 'स्थानीय दिनांक और समय', 'Help & support': 'सहायता और समर्थन', 'Privacy & security': 'गोपनीयता और सुरक्षा', 'All feeds': 'सभी फ़ीड', 'Latest': 'नवीनतम'
        },
        ur: {
            'Home': 'ہوم', 'Friends': 'دوست', 'Messages': 'پیغامات', 'Reels': 'ریلز', 'Notifications': 'اطلاعات', 'Pages': 'صفحات', 'Home feed': 'ہوم فیڈ', 'YOUR PEOPLE. YOUR PLACE.': 'آپ کے لوگ۔ آپ کی جگہ۔', 'Catch up with friends and communities.': 'دوستوں اور کمیونٹیز سے جڑے رہیں۔', 'Explore rooms ↗': 'رومز دیکھیں ↗', 'What\'s on your mind?': 'آپ کے ذہن میں کیا ہے؟', 'Add to your post': 'اپنی پوسٹ میں شامل کریں', 'Photo': 'تصویر', 'Video': 'ویڈیو', 'Camera': 'کیمرہ', 'Create Reel': 'ریل بنائیں', 'Poll': 'رائے شماری', 'Location': 'مقام', 'Stories & status': 'اسٹوریز اور اسٹیٹس', 'Add status': 'اسٹیٹس شامل کریں', 'People you may know': 'وہ لوگ جنہیں آپ جان سکتے ہیں', 'Discover people and grow your circle.': 'نئے لوگوں سے ملیں اور اپنا حلقہ بڑھائیں۔', 'See all': 'سب دیکھیں', 'Choose your preferred language': 'اپنی پسندیدہ زبان منتخب کریں', 'Local date & time': 'مقامی تاریخ اور وقت', 'Help & support': 'مدد اور معاونت', 'Privacy & security': 'رازداری اور تحفظ', 'All feeds': 'تمام فیڈز', 'Latest': 'تازہ ترین'
        },
        ja: {
            'Home': 'ホーム', 'Friends': '友達', 'Messages': 'メッセージ', 'Reels': 'リール', 'Notifications': '通知', 'Pages': 'ページ', 'Home feed': 'ホームフィード', 'YOUR PEOPLE. YOUR PLACE.': 'あなたの人々。あなたの場所。', 'Catch up with friends and communities.': '友達やコミュニティの最新情報をチェックしましょう。', 'Explore rooms ↗': 'ルームを見る ↗', 'What\'s on your mind?': '今、何を考えていますか？', 'Add to your post': '投稿に追加', 'Photo': '写真', 'Video': '動画', 'Camera': 'カメラ', 'Create Reel': 'リールを作成', 'Poll': '投票', 'Location': '場所', 'Stories & status': 'ストーリーとステータス', 'Add status': 'ステータスを追加', 'People you may know': '知り合いかもしれない人', 'Discover people and grow your circle.': '新しい人とつながり、輪を広げましょう。', 'See all': 'すべて表示', 'Choose your preferred language': '希望する言語を選択', 'Local date & time': '現地の日付と時刻', 'Help & support': 'ヘルプとサポート', 'Privacy & security': 'プライバシーとセキュリティ', 'All feeds': 'すべてのフィード', 'Latest': '最新'
        },
        ru: {
            'Home': 'Главная', 'Friends': 'Друзья', 'Messages': 'Сообщения', 'Reels': 'Клипы', 'Notifications': 'Уведомления', 'Pages': 'Страницы', 'Home feed': 'Лента', 'YOUR PEOPLE. YOUR PLACE.': 'ВАШИ ЛЮДИ. ВАШЕ МЕСТО.', 'Catch up with friends and communities.': 'Будьте в курсе новостей друзей и сообществ.', 'Explore rooms ↗': 'Найти комнаты ↗', 'What\'s on your mind?': 'О чём вы думаете?', 'Add to your post': 'Добавить к публикации', 'Photo': 'Фото', 'Video': 'Видео', 'Camera': 'Камера', 'Create Reel': 'Создать клип', 'Poll': 'Опрос', 'Location': 'Местоположение', 'Stories & status': 'Истории и статус', 'Add status': 'Добавить статус', 'People you may know': 'Возможно, вы знакомы', 'Discover people and grow your circle.': 'Знакомьтесь и расширяйте круг общения.', 'See all': 'Показать все', 'Choose your preferred language': 'Выберите предпочитаемый язык', 'Local date & time': 'Местные дата и время', 'Help & support': 'Помощь и поддержка', 'Privacy & security': 'Конфиденциальность и безопасность', 'All feeds': 'Все публикации', 'Latest': 'Сначала новые'
        }
    });
    var EXTRA = {
        yo: {
            'WELCOME BACK': 'Ẹ kú àbọ̀', 'JOIN THE COMMUNITY': 'DARAPỌ̀ MỌ́ ÀWỌN ÈNÌYÀN', 'Log in to Frnxup': 'Wọlé sí Frnxup', 'Create your account': 'Ṣẹ̀dá àkọọ́lẹ̀ rẹ', 'Sign in with your registered email address or username.': 'Wọlé pẹ̀lú ímeèlì tàbí orúkọ aṣàmúlò tí o fi forúkọ sílẹ̀.', 'Set up your Frnxup account to connect, express and rise.': 'Ṣètò àkọọ́lẹ̀ Frnxup rẹ láti bá ènìyàn sọ̀rọ̀, láti fi ara rẹ hàn àti láti gbèrú.', 'Don\'t have a Frnxup account?': 'Ṣé o kò ní àkọọ́lẹ̀ Frnxup?', 'Already have a Frnxup account?': 'Ṣé o ti ní àkọọ́lẹ̀ Frnxup tẹ́lẹ̀?', 'Only members with a valid sign-in session can enter Frnxup.': 'Àwọn ọmọ ẹgbẹ́ tí wọ́n bá ti wọlé ní ààbò nìkan ló lè wọ Frnxup.', 'Your account is protected by secure sign-in and session checks.': 'A ń dáàbò bo àkọọ́lẹ̀ rẹ pẹ̀lú ìwọlé ààbò àti àyẹ̀wò ìpàdé.', 'Use a unique password with at least 8 characters. Keep your login details private.': 'Lo ọ̀rọ̀ aṣínà pàtàkì tó ní ó kéré tán àmì mẹ́jọ. Pa àlàyé ìwọlé rẹ mọ́ fúnra rẹ.', 'letters, numbers and underscore': 'Àwọn lẹ́tà, nọ́ńbà àti àmì ìsàlẹ̀', 'At least 8 characters': 'Ó kéré tán àmì mẹ́jọ', 'Communities & rooms': 'Àwọn àwùjọ àti yàrá', 'Find people': 'Wá àwọn ènìyàn', 'Saved posts': 'Àwọn ìtẹ̀jáde tí a fi pamọ́', 'Privacy & security': 'Ìpamọ́ àti ààbò', 'Help and support': 'Ìrànlọ́wọ́ àti àtìlẹ́yìn', 'Switch appearance': 'Yí ìrísí padà'
        },
        ha: {
            'WELCOME BACK': 'BARKA DA ZUWA', 'JOIN THE COMMUNITY': 'SHIGA CIKIN AL’UMMA', 'Log in to Frnxup': 'Shiga Frnxup', 'Create your account': 'Ƙirƙiri asusunka', 'Sign in with your registered email address or username.': 'Shiga da adireshin imel ko sunan mai amfani da ka yi rajista da shi.', 'Set up your Frnxup account to connect, express and rise.': 'Kafa asusun Frnxup don haɗuwa da mutane, bayyana kanka da ci gaba.', 'Don\'t have a Frnxup account?': 'Ba ka da asusun Frnxup?', 'Already have a Frnxup account?': 'Kana da asusun Frnxup tuni?', 'Only members with a valid sign-in session can enter Frnxup.': 'Mambobi masu ingantaccen zaman shiga ne kawai za su iya shiga Frnxup.', 'Your account is protected by secure sign-in and session checks.': 'Ana kare asusunka ta hanyar shiga mai tsaro da tantance zaman shiga.', 'Use a unique password with at least 8 characters. Keep your login details private.': 'Yi amfani da kalmar sirri ta musamman mai aƙalla haruffa 8. Ka kiyaye bayanan shigarka.', 'letters, numbers and underscore': 'Haruffa, lambobi da alamar layin ƙasa', 'At least 8 characters': 'Aƙalla haruffa 8', 'Communities & rooms': 'Al’umma da dakuna', 'Find people': 'Nemo mutane', 'Saved posts': 'Rubuce-rubucen da aka adana', 'Privacy & security': 'Sirri da tsaro', 'Help and support': 'Taimako da tallafi', 'Switch appearance': 'Canza bayyanar shafi'
        },
        ig: {
            'WELCOME BACK': 'NDAA NỌỌ Ọ BỤGHACHI', 'JOIN THE COMMUNITY': 'SONYE NA ỌHA', 'Log in to Frnxup': 'Banye na Frnxup', 'Create your account': 'Mepụta akaụntụ gị', 'Sign in with your registered email address or username.': 'Jiri email ma ọ bụ aha njirimara i ji debanye aha banye.', 'Set up your Frnxup account to connect, express and rise.': 'Hazie akaụntụ Frnxup gị ka gị na ndị ọzọ jikọọ, gosipụta onwe gị ma tolite.', 'Don\'t have a Frnxup account?': 'Ị nweghị akaụntụ Frnxup?', 'Already have a Frnxup account?': 'Ị nwere akaụntụ Frnxup?', 'Only members with a valid sign-in session can enter Frnxup.': 'Ọ bụ naanị ndị otu batara n’ụzọ ziri ezi nwere ike ịbanye na Frnxup.', 'Your account is protected by secure sign-in and session checks.': 'A na-echekwa akaụntụ gị site na nbanye nchekwa na nyocha nnọkọ.', 'Use a unique password with at least 8 characters. Keep your login details private.': 'Jiri okwuntughe pụrụ iche nwere opekata mpe mkpụrụedemede 8. Debe ozi nbanye gị na nzuzo.', 'letters, numbers and underscore': 'Mkpụrụedemede, ọnụọgụ na akara n’okpuru', 'At least 8 characters': 'Opekata mpe mkpụrụedemede 8', 'Communities & rooms': 'Obodo na ụlọ mkparịta ụka', 'Find people': 'Chọọ ndị mmadụ', 'Saved posts': 'Mbipụta echekwara', 'Privacy & security': 'Nzuzo na nchekwa', 'Help and support': 'Enyemaka na nkwado', 'Switch appearance': 'Gbanwee ọdịdị'
        },
        fr: {
            'WELCOME BACK': 'BON RETOUR', 'JOIN THE COMMUNITY': 'REJOIGNEZ LA COMMUNAUTÉ', 'Log in to Frnxup': 'Se connecter à Frnxup', 'Create your account': 'Créez votre compte', 'Sign in with your registered email address or username.': 'Connectez-vous avec votre adresse e-mail ou votre nom d’utilisateur enregistré.', 'Set up your Frnxup account to connect, express and rise.': 'Configurez votre compte Frnxup pour échanger, vous exprimer et progresser.', 'Don\'t have a Frnxup account?': 'Vous n’avez pas de compte Frnxup ?', 'Already have a Frnxup account?': 'Vous avez déjà un compte Frnxup ?', 'Only members with a valid sign-in session can enter Frnxup.': 'Seuls les membres disposant d’une session valide peuvent accéder à Frnxup.', 'Your account is protected by secure sign-in and session checks.': 'Votre compte est protégé par une connexion sécurisée et des contrôles de session.', 'Use a unique password with at least 8 characters. Keep your login details private.': 'Utilisez un mot de passe unique d’au moins 8 caractères. Gardez vos identifiants confidentiels.', 'letters, numbers and underscore': 'Lettres, chiffres et trait de soulignement', 'At least 8 characters': 'Au moins 8 caractères', 'Communities & rooms': 'Communautés et salons', 'Find people': 'Trouver des personnes', 'Saved posts': 'Publications enregistrées', 'Privacy & security': 'Confidentialité et sécurité', 'Help and support': 'Aide et assistance', 'Switch appearance': 'Changer l’apparence'
        },
        ar: {
            'WELCOME BACK': 'مرحباً بعودتك', 'JOIN THE COMMUNITY': 'انضم إلى المجتمع', 'Log in to Frnxup': 'تسجيل الدخول إلى Frnxup', 'Create your account': 'أنشئ حسابك', 'Sign in with your registered email address or username.': 'سجّل الدخول باستخدام بريدك الإلكتروني المسجل أو اسم المستخدم.', 'Set up your Frnxup account to connect, express and rise.': 'أنشئ حساب Frnxup للتواصل والتعبير عن نفسك والتقدم.', 'Don\'t have a Frnxup account?': 'ليس لديك حساب Frnxup؟', 'Already have a Frnxup account?': 'هل لديك حساب Frnxup بالفعل؟', 'Only members with a valid sign-in session can enter Frnxup.': 'يمكن للأعضاء الذين لديهم جلسة دخول صالحة فقط الدخول إلى Frnxup.', 'Your account is protected by secure sign-in and session checks.': 'حسابك محمي بتسجيل دخول آمن وفحوصات الجلسة.', 'Use a unique password with at least 8 characters. Keep your login details private.': 'استخدم كلمة مرور فريدة لا تقل عن 8 أحرف. حافظ على سرية بيانات الدخول.', 'letters, numbers and underscore': 'حروف وأرقام وشرطة سفلية', 'At least 8 characters': '8 أحرف على الأقل', 'Communities & rooms': 'المجتمعات والغرف', 'Find people': 'البحث عن أشخاص', 'Saved posts': 'المنشورات المحفوظة', 'Privacy & security': 'الخصوصية والأمان', 'Help and support': 'المساعدة والدعم', 'Switch appearance': 'تغيير المظهر'
        },
        pt: {
            'WELCOME BACK': 'BEM-VINDO DE VOLTA', 'JOIN THE COMMUNITY': 'JUNTE-SE À COMUNIDADE', 'Log in to Frnxup': 'Entrar no Frnxup', 'Create your account': 'Crie sua conta', 'Sign in with your registered email address or username.': 'Entre com o endereço de e-mail ou nome de usuário cadastrado.', 'Set up your Frnxup account to connect, express and rise.': 'Configure sua conta Frnxup para se conectar, expressar e crescer.', 'Don\'t have a Frnxup account?': 'Ainda não tem uma conta Frnxup?', 'Already have a Frnxup account?': 'Já tem uma conta Frnxup?', 'Only members with a valid sign-in session can enter Frnxup.': 'Somente membros com uma sessão de login válida podem entrar no Frnxup.', 'Your account is protected by secure sign-in and session checks.': 'Sua conta é protegida por login seguro e verificações de sessão.', 'Use a unique password with at least 8 characters. Keep your login details private.': 'Use uma senha exclusiva com pelo menos 8 caracteres. Mantenha seus dados de acesso em sigilo.', 'letters, numbers and underscore': 'Letras, números e sublinhado', 'At least 8 characters': 'Pelo menos 8 caracteres', 'Communities & rooms': 'Comunidades e salas', 'Find people': 'Encontrar pessoas', 'Saved posts': 'Publicações salvas', 'Privacy & security': 'Privacidade e segurança', 'Help and support': 'Ajuda e suporte', 'Switch appearance': 'Alterar aparência'
        },
        es: {
            'WELCOME BACK': 'QUÉ BUENO TENERTE DE VUELTA', 'JOIN THE COMMUNITY': 'ÚNETE A LA COMUNIDAD', 'Log in to Frnxup': 'Iniciar sesión en Frnxup', 'Create your account': 'Crea tu cuenta', 'Sign in with your registered email address or username.': 'Inicia sesión con tu correo electrónico o nombre de usuario registrado.', 'Set up your Frnxup account to connect, express and rise.': 'Configura tu cuenta de Frnxup para conectar, expresarte y crecer.', 'Don\'t have a Frnxup account?': '¿No tienes una cuenta de Frnxup?', 'Already have a Frnxup account?': '¿Ya tienes una cuenta de Frnxup?', 'Only members with a valid sign-in session can enter Frnxup.': 'Solo los miembros con una sesión válida pueden entrar en Frnxup.', 'Your account is protected by secure sign-in and session checks.': 'Tu cuenta está protegida mediante inicio de sesión seguro y comprobaciones de sesión.', 'Use a unique password with at least 8 characters. Keep your login details private.': 'Usa una contraseña única de al menos 8 caracteres. Mantén tus datos de acceso en privado.', 'letters, numbers and underscore': 'Letras, números y guion bajo', 'At least 8 characters': 'Al menos 8 caracteres', 'Communities & rooms': 'Comunidades y salas', 'Find people': 'Buscar personas', 'Saved posts': 'Publicaciones guardadas', 'Privacy & security': 'Privacidad y seguridad', 'Help and support': 'Ayuda y soporte', 'Switch appearance': 'Cambiar apariencia'
        },
        sw: {
            'WELCOME BACK': 'KARIBU TENA', 'JOIN THE COMMUNITY': 'JIUNGE NA JAMII', 'Log in to Frnxup': 'Ingia Frnxup', 'Create your account': 'Fungua akaunti yako', 'Sign in with your registered email address or username.': 'Ingia kwa kutumia barua pepe au jina la mtumiaji ulilosajili.', 'Set up your Frnxup account to connect, express and rise.': 'Sanidi akaunti yako ya Frnxup ili kuungana, kujieleza na kukua.', 'Don\'t have a Frnxup account?': 'Huna akaunti ya Frnxup?', 'Already have a Frnxup account?': 'Tayari una akaunti ya Frnxup?', 'Only members with a valid sign-in session can enter Frnxup.': 'Wanachama walio na kipindi halali cha kuingia pekee wanaweza kuingia Frnxup.', 'Your account is protected by secure sign-in and session checks.': 'Akaunti yako inalindwa kwa kuingia salama na ukaguzi wa kipindi.', 'Use a unique password with at least 8 characters. Keep your login details private.': 'Tumia nenosiri la kipekee lenye angalau vibambo 8. Weka taarifa zako za kuingia kuwa siri.', 'letters, numbers and underscore': 'Herufi, nambari na mstari wa chini', 'At least 8 characters': 'Angalau vibambo 8', 'Communities & rooms': 'Jamii na vyumba', 'Find people': 'Tafuta watu', 'Saved posts': 'Machapisho yaliyohifadhiwa', 'Privacy & security': 'Faragha na usalama', 'Help and support': 'Msaada na usaidizi', 'Switch appearance': 'Badilisha mwonekano'
        },
        pcm: {
            'WELCOME BACK': 'YOU DON COME BACK', 'JOIN THE COMMUNITY': 'JOIN THE COMMUNITY', 'Log in to Frnxup': 'Enter Frnxup', 'Create your account': 'Create your account', 'Sign in with your registered email address or username.': 'Use the email or username wey you register with take enter.', 'Set up your Frnxup account to connect, express and rise.': 'Set your Frnxup account make you connect, express yourself and grow.', 'Don\'t have a Frnxup account?': 'You never get Frnxup account?', 'Already have a Frnxup account?': 'You don get Frnxup account before?', 'Only members with a valid sign-in session can enter Frnxup.': 'Na members wey don enter with correct session fit enter Frnxup.', 'Your account is protected by secure sign-in and session checks.': 'Secure login and session checks dey protect your account.', 'Use a unique password with at least 8 characters. Keep your login details private.': 'Use special password wey get at least 8 characters. No share your login details.', 'letters, numbers and underscore': 'Letters, numbers and underscore', 'At least 8 characters': 'At least 8 characters', 'Communities & rooms': 'Communities and rooms', 'Find people': 'Find people', 'Saved posts': 'Posts wey you save', 'Privacy & security': 'Privacy and security', 'Help and support': 'Help and support', 'Switch appearance': 'Change how e look'
        },
        ko: {
            'WELCOME BACK': '다시 오신 것을 환영합니다', 'JOIN THE COMMUNITY': '커뮤니티에 참여하세요', 'Log in to Frnxup': 'Frnxup 로그인', 'Create your account': '계정 만들기', 'Sign in with your registered email address or username.': '등록한 이메일 주소 또는 사용자 이름으로 로그인하세요.', 'Set up your Frnxup account to connect, express and rise.': 'Frnxup 계정을 설정하고 소통하며 자신을 표현하고 성장하세요.', 'Don\'t have a Frnxup account?': 'Frnxup 계정이 없으신가요?', 'Already have a Frnxup account?': '이미 Frnxup 계정이 있으신가요?', 'Only members with a valid sign-in session can enter Frnxup.': '유효한 로그인 세션이 있는 회원만 Frnxup에 접속할 수 있습니다.', 'Your account is protected by secure sign-in and session checks.': '안전한 로그인과 세션 확인으로 계정을 보호합니다.', 'Use a unique password with at least 8 characters. Keep your login details private.': '8자 이상의 고유한 비밀번호를 사용하고 로그인 정보를 안전하게 보관하세요.', 'letters, numbers and underscore': '영문자, 숫자 및 밑줄', 'At least 8 characters': '8자 이상', 'Communities & rooms': '커뮤니티 및 채팅방', 'Find people': '사람 찾기', 'Saved posts': '저장된 게시물', 'Privacy & security': '개인정보 및 보안', 'Help and support': '도움말 및 지원', 'Switch appearance': '화면 모드 변경'
        },
        'zh-CN': {
            'WELCOME BACK': '欢迎回来', 'JOIN THE COMMUNITY': '加入社区', 'Log in to Frnxup': '登录 Frnxup', 'Create your account': '创建你的账号', 'Sign in with your registered email address or username.': '使用你注册的电子邮箱或用户名登录。', 'Set up your Frnxup account to connect, express and rise.': '设置 Frnxup 账号，与他人联系、表达自己并不断成长。', 'Don\'t have a Frnxup account?': '还没有 Frnxup 账号？', 'Already have a Frnxup account?': '已经拥有 Frnxup 账号？', 'Only members with a valid sign-in session can enter Frnxup.': '只有拥有有效登录会话的会员才能进入 Frnxup。', 'Your account is protected by secure sign-in and session checks.': '你的账号受到安全登录和会话检查的保护。', 'Use a unique password with at least 8 characters. Keep your login details private.': '请使用至少 8 位的专属密码，并妥善保管登录信息。', 'letters, numbers and underscore': '字母、数字和下划线', 'At least 8 characters': '至少 8 个字符', 'Communities & rooms': '社区和聊天室', 'Find people': '寻找用户', 'Saved posts': '已保存的动态', 'Privacy & security': '隐私与安全', 'Help and support': '帮助与支持', 'Switch appearance': '切换外观'
        }
    };
    Object.assign(EXTRA.yo, {
        'Add to your post': 'Fi kún ìtẹ̀jáde rẹ', 'Camera': 'Kámẹ́rà', 'Create Reel': 'Ṣẹ̀dá Reel',
        'Stories & status': 'Ìtàn àti ipò', 'People you may know': 'Àwọn ènìyàn tí o lè mọ̀',
        'Discover people and grow your circle.': 'Ṣàwárí àwọn ènìyàn kí o sì mú àjọṣe rẹ gbòòrò.',
        'Choose your preferred language': 'Yan èdè tí o fẹ́', 'Local date & time': 'Ọjọ́ àti àkókò agbègbè',
        'Help & support': 'Ìrànlọ́wọ́ àti àtìlẹ́yìn', 'Pages': 'Àwọn ojú-ìwé'
    });
    Object.assign(EXTRA.ha, {
        'Add to your post': 'Ƙara wa ga rubutunka', 'Camera': 'Kyamara', 'Create Reel': 'Ƙirƙiri Reel',
        'Stories & status': 'Labari da matsayi', 'People you may know': 'Mutanen da za ka iya sani',
        'Discover people and grow your circle.': 'Nemo mutane kuma faɗaɗa abokanka.',
        'Choose your preferred language': 'Zaɓi harshen da ka fi so', 'Local date & time': 'Kwanan wata da lokacin yankinka',
        'Help & support': 'Taimako da tallafi', 'Pages': 'Shafuka'
    });
    Object.assign(EXTRA.ig, {
        'Add to your post': 'Tinye na mbipụta gị', 'Camera': 'Igwefoto', 'Create Reel': 'Mepụta Reel',
        'Stories & status': 'Akụkọ na ọnọdụ', 'People you may know': 'Ndị ị nwere ike ịma',
        'Discover people and grow your circle.': 'Chọpụta ndị mmadụ ma gbasaa ndị ị maara.',
        'Choose your preferred language': 'Họrọ asụsụ masịrị gị', 'Local date & time': 'Ụbọchị na oge mpaghara',
        'Help & support': 'Enyemaka na nkwado', 'Pages': 'Peeji'
    });
    Object.assign(EXTRA.pcm, {
        'Home': 'Home', 'Friends': 'Friends', 'Messages': 'Messages', 'Reels': 'Reels', 'Notifications': 'Notifications', 'Pages': 'Pages',
        'Add to your post': 'Add to your post', 'Camera': 'Camera', 'Create Reel': 'Create Reel',
        'Stories & status': 'Story and status', 'People you may know': 'People wey you fit sabi',
        'Discover people and grow your circle.': 'Meet people make your circle grow.',
        'Choose your preferred language': 'Choose the language wey you prefer', 'Local date & time': 'Your local date and time',
        'Help & support': 'Help and support', "What's on your mind?": 'Wetin dey your mind?',
        'Write a comment...': 'Write your comment...', 'Write a comment…': 'Write your comment…',
        'No posts yet': 'Nobody don post anything yet', 'No results found': 'We no find anything',
        'See all': 'See all', 'View all': 'View all', 'Load more': 'Show more', 'Show more': 'Show more',
        'Add photo': 'Add photo', 'Upload photo': 'Upload photo', 'Create post': 'Create post',
        'Publish post': 'Post am now', 'Comment': 'Comment', 'Share': 'Share', 'Send': 'Send',
        'Search': 'Search', 'Cancel': 'Cancel', 'Save': 'Save', 'Delete': 'Delete', 'Edit': 'Edit',
        'Poll': 'Poll', 'Location': 'Location', 'Video': 'Video', 'Photo': 'Photo', 'Post': 'Post',
        'Log in': 'Enter', 'Log out': 'Comot', 'Sign up': 'Register', 'Password': 'Password',
        'Email address': 'Email address', 'Username': 'Username', 'Your feed': 'Your feed',
        'Add status': 'Add status', 'Send message': 'Send message', 'Back': 'Go back'
    });
    Object.entries(EXTRA).forEach(function (_a) {
        var _b = __read(_a, 2), language = _b[0], entries = _b[1];
        return Object.assign(D[language], entries);
    });
    var byCode = Object.fromEntries(LANGUAGES.map(function (_a) {
        var _b = __read(_a, 2), code = _b[0], name = _b[1];
        return [code, name];
    }));
    var isAdmin = /^\/Admin(?:\/|$)/i.test(location.pathname);
    if (isAdmin || document.documentElement.hasAttribute('data-no-language'))
        return;
    // Keep the original English source separately from the displayed translation.
    // This makes switching languages reversible and prevents translated text from
    // becoming the source for the next language.
    var textBase = new WeakMap();
    var textLast = new WeakMap();
    var attrBase = new WeakMap();
    var attrLast = new WeakMap();
    var textSkipSelector = 'script,style,noscript,svg,code,pre,textarea,[contenteditable="true"],[data-no-translate],.fx-language-wrap,.chat-message,.message-bubble,.private-conversation,.conversation-message,.dm-message,.user-name,.member-name,.author-name,.profile-name,.username,[data-user-name],.message-author,.message-row-copy > b,.message-row-copy > span,.fx-room-message-body,.fx-room-message-author,.suggestion-name';
    var translatedAttributes = [
        'placeholder', 'title', 'aria-label', 'aria-description', 'aria-placeholder',
        'alt', 'label', 'aria-valuetext', 'aria-roledescription', 'data-tooltip', 'data-title', 'data-placeholder', 'data-bs-title',
        'data-original-title'
    ];
    var activeLanguage = 'en';
    var observer = null;
    var queue = new Map();
    var queueScheduled = false;
    var flushing = false;
    var translationCaches = new Map();
    var unavailableUntil = new Map();
    var cachePrefix = 'frnxup_translation_cache_v3_';
    var MAX_CACHE_ENTRIES = 700;
    var clean = function (value) { return String(value !== null && value !== void 0 ? value : '').replace(/\s+/g, ' ').trim(); };
    var byCodeName = function (code) { return byCode[code] || 'English'; };
    var hasLetters = function (value) { return /\p{L}/u.test(String(value || '')); };
    var preserveSpaces = function (source, translated) {
        var leading = (String(source).match(/^\s*/) || [''])[0];
        var trailing = (String(source).match(/\s*$/) || [''])[0];
        return "".concat(leading).concat(translated).concat(trailing);
    };
    function getCache(language) {
        if (translationCaches.has(language))
            return translationCaches.get(language);
        var cache = new Map();
        try {
            var raw = localStorage.getItem(cachePrefix + language);
            if (raw) {
                var parsed = JSON.parse(raw);
                if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
                    Object.entries(parsed).slice(-MAX_CACHE_ENTRIES).forEach(function (_a) {
                        var _b = __read(_a, 2), source = _b[0], translated = _b[1];
                        if (typeof translated === 'string')
                            cache.set(source, translated);
                    });
                }
            }
        }
        catch (_) { }
        translationCaches.set(language, cache);
        return cache;
    }
    function saveCache(language) {
        try {
            var cache = getCache(language);
            var entries = Array.from(cache.entries()).slice(-MAX_CACHE_ENTRIES);
            localStorage.setItem(cachePrefix + language, JSON.stringify(Object.fromEntries(entries)));
        }
        catch (_) { /* Cache is optional; translation still works for this visit. */ }
    }
    function canMachineTranslate(source, language) {
        var value = clean(source);
        if (!value || language === 'en' || language === 'pcm' || !hasLetters(value))
            return false;
        if (value.length < 2 || value.length > 1800)
            return false;
        if (/^(https?:\/\/|www\.)/i.test(value) || /^[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}$/.test(value))
            return false;
        if (/^[\d\s.,:/+()#%-]+$/.test(value))
            return false;
        return true;
    }
    function applyMachineText(node, source, language, translated, fallback) {
        if (!node || activeLanguage !== language)
            return;
        if ((node.nodeValue || '') !== fallback)
            return;
        var value = preserveSpaces(source, translated || clean(source));
        if (node.nodeValue !== value)
            node.nodeValue = value;
        textLast.set(node, value);
    }
    function applyMachineAttribute(element, name, source, language, translated, fallback) {
        if (!element || activeLanguage !== language)
            return;
        if ((element.getAttribute(name) || '') !== fallback)
            return;
        var value = translated || clean(source);
        if (element.getAttribute(name) !== value)
            element.setAttribute(name, value);
        var lastState = attrLast.get(element);
        if (!lastState) {
            lastState = {};
            attrLast.set(element, lastState);
        }
        lastState[name] = value;
    }
    function enqueueMachineTranslation(language, source, apply) {
        var value = clean(source);
        if (!canMachineTranslate(value, language))
            return;
        var cached = getCache(language).get(value);
        if (cached !== undefined) {
            apply(cached);
            return;
        }
        var unavailable = unavailableUntil.get(language) || 0;
        if (Date.now() < unavailable)
            return;
        var key = "".concat(language, "\0").concat(value);
        var item = queue.get(key);
        if (!item) {
            item = { language: language, source: value, applications: [] };
            queue.set(key, item);
        }
        item.applications.push(apply);
        if (!queueScheduled) {
            queueScheduled = true;
            window.setTimeout(function () {
                queueScheduled = false;
                flushTranslationQueue().catch(function () { });
            }, 110);
        }
    }
    function flattenStrings(value, out) {
        if (out === void 0) { out = []; }
        if (typeof value === 'string')
            out.push(value);
        else if (Array.isArray(value))
            value.forEach(function (part) { return flattenStrings(part, out); });
        return out;
    }
    function parseGoogleBatch(payload, count) {
        var flat = flattenStrings(payload).filter(function (value) { return value !== ''; });
        if (flat.length === count)
            return flat;
        // The dictionary endpoint can return a translation/source pair for each q.
        var even = flat.filter(function (_, index) { return index % 2 === 0; });
        if (even.length === count)
            return even;
        var odd = flat.filter(function (_, index) { return index % 2 === 1; });
        if (odd.length === count)
            return odd;
        return null;
    }
    function fetchWithTimeout(url) {
        return __awaiter(this, void 0, void 0, function () {
            var controller, timeout;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        controller = new AbortController();
                        timeout = window.setTimeout(function () { return controller.abort(); }, 10000);
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, , 3, 4]);
                        return [4 /*yield*/, fetch(url, {
                                method: 'GET', mode: 'cors', credentials: 'omit',
                                headers: { Accept: 'application/json,text/plain,*/*' },
                                signal: controller.signal
                            })];
                    case 2: return [2 /*return*/, _a.sent()];
                    case 3:
                        window.clearTimeout(timeout);
                        return [7 /*endfinally*/];
                    case 4: return [2 /*return*/];
                }
            });
        });
    }
    function requestGoogleBatch(language, phrases) {
        return __awaiter(this, void 0, void 0, function () {
            var lastError, _loop_1, _a, _b, host, state_1, e_1_1;
            var e_1, _c;
            return __generator(this, function (_d) {
                switch (_d.label) {
                    case 0:
                        lastError = null;
                        _loop_1 = function (host) {
                            var url_1, response, payload, results, error_1;
                            return __generator(this, function (_e) {
                                switch (_e.label) {
                                    case 0:
                                        _e.trys.push([0, 3, , 4]);
                                        url_1 = new URL('/translate_a/t', host);
                                        url_1.searchParams.set('client', 'dict-chrome-ex');
                                        url_1.searchParams.set('sl', 'en');
                                        url_1.searchParams.set('tl', language);
                                        phrases.forEach(function (phrase) { return url_1.searchParams.append('q', phrase); });
                                        return [4 /*yield*/, fetchWithTimeout(url_1.toString())];
                                    case 1:
                                        response = _e.sent();
                                        if (!response.ok)
                                            throw new Error("Translation service returned ".concat(response.status));
                                        return [4 /*yield*/, response.json()];
                                    case 2:
                                        payload = _e.sent();
                                        results = parseGoogleBatch(payload, phrases.length);
                                        if (!results || results.length !== phrases.length)
                                            throw new Error('Unexpected translation response');
                                        return [2 /*return*/, { value: results.map(function (value, index) { return clean(value) || phrases[index]; }) }];
                                    case 3:
                                        error_1 = _e.sent();
                                        lastError = error_1;
                                        return [3 /*break*/, 4];
                                    case 4: return [2 /*return*/];
                                }
                            });
                        };
                        _d.label = 1;
                    case 1:
                        _d.trys.push([1, 6, 7, 8]);
                        _a = __values(['https://translate.googleapis.com', 'https://clients5.google.com']), _b = _a.next();
                        _d.label = 2;
                    case 2:
                        if (!!_b.done) return [3 /*break*/, 5];
                        host = _b.value;
                        return [5 /*yield**/, _loop_1(host)];
                    case 3:
                        state_1 = _d.sent();
                        if (typeof state_1 === "object")
                            return [2 /*return*/, state_1.value];
                        _d.label = 4;
                    case 4:
                        _b = _a.next();
                        return [3 /*break*/, 2];
                    case 5: return [3 /*break*/, 8];
                    case 6:
                        e_1_1 = _d.sent();
                        e_1 = { error: e_1_1 };
                        return [3 /*break*/, 8];
                    case 7:
                        try {
                            if (_b && !_b.done && (_c = _a.return)) _c.call(_a);
                        }
                        finally { if (e_1) throw e_1.error; }
                        return [7 /*endfinally*/];
                    case 8: throw lastError || new Error('Translation service unavailable');
                }
            });
        });
    }
    function requestGoogleSingle(language, phrase) {
        return __awaiter(this, void 0, void 0, function () {
            var url, response, payload, segments, result;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        url = new URL('https://translate.googleapis.com/translate_a/single');
                        url.searchParams.set('client', 'gtx');
                        url.searchParams.set('sl', 'en');
                        url.searchParams.set('tl', language);
                        url.searchParams.append('dt', 't');
                        url.searchParams.set('q', phrase);
                        return [4 /*yield*/, fetchWithTimeout(url.toString())];
                    case 1:
                        response = _a.sent();
                        if (!response.ok)
                            throw new Error("Translation service returned ".concat(response.status));
                        return [4 /*yield*/, response.json()];
                    case 2:
                        payload = _a.sent();
                        segments = Array.isArray(payload === null || payload === void 0 ? void 0 : payload[0]) ? payload[0] : [];
                        result = segments.map(function (segment) { return Array.isArray(segment) ? String(segment[0] || '') : ''; }).join('');
                        if (!result.trim())
                            throw new Error('Empty translation');
                        return [2 /*return*/, clean(result)];
                }
            });
        });
    }
    function translateBatch(language, phrases) {
        return __awaiter(this, void 0, void 0, function () {
            var _1;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        _a.trys.push([0, 2, , 4]);
                        return [4 /*yield*/, requestGoogleBatch(language, phrases)];
                    case 1: return [2 /*return*/, _a.sent()];
                    case 2:
                        _1 = _a.sent();
                        return [4 /*yield*/, Promise.all(phrases.map(function (phrase) { return requestGoogleSingle(language, phrase); }))];
                    case 3: 
                    // Older browser builds and some language pairs return only one item per
                    // request; retry individually before marking the provider unavailable.
                    return [2 /*return*/, _a.sent()];
                    case 4: return [2 /*return*/];
                }
            });
        });
    }
    function flushTranslationQueue() {
        return __awaiter(this, void 0, void 0, function () {
            var _loop_2, state_2;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (flushing)
                            return [2 /*return*/];
                        flushing = true;
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, , 5, 6]);
                        _loop_2 = function () {
                            var first, language, batch, chars, _b, _c, _d, key, item, translated_1, cache_1, error_2;
                            var e_2, _e;
                            return __generator(this, function (_f) {
                                switch (_f.label) {
                                    case 0:
                                        first = queue.values().next().value;
                                        language = first.language;
                                        batch = [];
                                        chars = 0;
                                        try {
                                            for (_b = (e_2 = void 0, __values(queue.entries())), _c = _b.next(); !_c.done; _c = _b.next()) {
                                                _d = __read(_c.value, 2), key = _d[0], item = _d[1];
                                                if (item.language !== language)
                                                    continue;
                                                if (batch.length >= 24 || (batch.length && chars + item.source.length > 3200))
                                                    break;
                                                batch.push([key, item]);
                                                chars += item.source.length;
                                            }
                                        }
                                        catch (e_2_1) { e_2 = { error: e_2_1 }; }
                                        finally {
                                            try {
                                                if (_c && !_c.done && (_e = _b.return)) _e.call(_b);
                                            }
                                            finally { if (e_2) throw e_2.error; }
                                        }
                                        if (!batch.length)
                                            return [2 /*return*/, "break"];
                                        batch.forEach(function (_a) {
                                            var _b = __read(_a, 1), key = _b[0];
                                            return queue.delete(key);
                                        });
                                        _f.label = 1;
                                    case 1:
                                        _f.trys.push([1, 3, , 4]);
                                        return [4 /*yield*/, translateBatch(language, batch.map(function (_a) {
                                                var _b = __read(_a, 2), item = _b[1];
                                                return item.source;
                                            }))];
                                    case 2:
                                        translated_1 = _f.sent();
                                        cache_1 = getCache(language);
                                        batch.forEach(function (_a, index) {
                                            var _b = __read(_a, 2), item = _b[1];
                                            var result = clean(translated_1[index] || item.source);
                                            cache_1.set(item.source, result);
                                            item.applications.forEach(function (apply) {
                                                try {
                                                    apply(result);
                                                }
                                                catch (_) { }
                                            });
                                        });
                                        saveCache(language);
                                        return [3 /*break*/, 4];
                                    case 3:
                                        error_2 = _f.sent();
                                        // A provider outage must not break page controls or navigation.
                                        unavailableUntil.set(language, Date.now() + 3 * 60 * 1000);
                                        console.warn('[Frnxup translation] Automatic translation is temporarily unavailable for', language, error_2);
                                        return [3 /*break*/, 4];
                                    case 4: return [2 /*return*/];
                                }
                            });
                        };
                        _a.label = 2;
                    case 2:
                        if (!queue.size) return [3 /*break*/, 4];
                        return [5 /*yield**/, _loop_2()];
                    case 3:
                        state_2 = _a.sent();
                        if (state_2 === "break")
                            return [3 /*break*/, 4];
                        return [3 /*break*/, 2];
                    case 4: return [3 /*break*/, 6];
                    case 5:
                        flushing = false;
                        if (queue.size && !queueScheduled) {
                            queueScheduled = true;
                            window.setTimeout(function () {
                                queueScheduled = false;
                                flushTranslationQueue().catch(function () { });
                            }, 250);
                        }
                        return [7 /*endfinally*/];
                    case 6: return [2 /*return*/];
                }
            });
        });
    }
    function translateTextNode(node) {
        var _a, _b;
        if (!node || node.nodeType !== Node.TEXT_NODE || ((_a = node.parentElement) === null || _a === void 0 ? void 0 : _a.closest(textSkipSelector)))
            return;
        var current = node.nodeValue || '';
        var last = textLast.get(node);
        var base = textBase.get(node);
        if (base === undefined || current !== last) {
            base = current;
            textBase.set(node, base);
        }
        var key = clean(base);
        if (!key)
            return;
        var dictionaryValue = (_b = D[activeLanguage]) === null || _b === void 0 ? void 0 : _b[key];
        var cachedValue = dictionaryValue ? undefined : getCache(activeLanguage).get(key);
        var fallback = dictionaryValue ? preserveSpaces(base, dictionaryValue) : (cachedValue !== undefined ? preserveSpaces(base, cachedValue) : base);
        if (current !== fallback)
            node.nodeValue = fallback;
        textLast.set(node, fallback);
        if (!dictionaryValue && cachedValue === undefined) {
            var language_1 = activeLanguage;
            enqueueMachineTranslation(language_1, key, function (result) { return applyMachineText(node, base, language_1, result, fallback); });
        }
    }
    function translateAttributes(element) {
        var e_3, _a;
        var _b;
        if (!(element instanceof Element))
            return;
        if (element.matches('script,style,noscript,svg,code,pre') || element.closest('[data-no-translate],.fx-language-wrap,.chat-message,.message-bubble,.private-conversation,.conversation-message,.dm-message'))
            return;
        var names = __spreadArray([], __read(translatedAttributes), false);
        if (element instanceof HTMLInputElement && ['button', 'submit', 'reset'].includes(element.type))
            names.push('value');
        var _loop_3 = function (name) {
            if (!element.hasAttribute(name))
                return "continue";
            var current = element.getAttribute(name) || '';
            var state = attrBase.get(element);
            if (!state) {
                state = {};
                attrBase.set(element, state);
            }
            var lastState = attrLast.get(element);
            if (!lastState) {
                lastState = {};
                attrLast.set(element, lastState);
            }
            if (state[name] === undefined || current !== lastState[name])
                state[name] = current;
            var base = state[name];
            var key = clean(base);
            if (!key)
                return "continue";
            var dictionaryValue = (_b = D[activeLanguage]) === null || _b === void 0 ? void 0 : _b[key];
            var cachedValue = dictionaryValue ? undefined : getCache(activeLanguage).get(key);
            var fallback = dictionaryValue || (cachedValue !== undefined ? cachedValue : base);
            if (current !== fallback)
                element.setAttribute(name, fallback);
            lastState[name] = fallback;
            if (!dictionaryValue && cachedValue === undefined) {
                var language_2 = activeLanguage;
                enqueueMachineTranslation(language_2, key, function (result) { return applyMachineAttribute(element, name, base, language_2, result, fallback); });
            }
        };
        try {
            for (var names_1 = __values(names), names_1_1 = names_1.next(); !names_1_1.done; names_1_1 = names_1.next()) {
                var name = names_1_1.value;
                _loop_3(name);
            }
        }
        catch (e_3_1) { e_3 = { error: e_3_1 }; }
        finally {
            try {
                if (names_1_1 && !names_1_1.done && (_a = names_1.return)) _a.call(names_1);
            }
            finally { if (e_3) throw e_3.error; }
        }
    }
    function translateSubtree(root) {
        if (root === void 0) { root = document.documentElement; }
        if (!root)
            return;
        if (root.nodeType === Node.ELEMENT_NODE)
            translateAttributes(root);
        if (root.nodeType === Node.TEXT_NODE) {
            translateTextNode(root);
            return;
        }
        var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
        var node;
        while ((node = walker.nextNode()))
            translateTextNode(node);
        if (root.querySelectorAll)
            root.querySelectorAll('*').forEach(translateAttributes);
    }
    function setLanguage(code, persist) {
        var _this = this;
        var _a;
        if (persist === void 0) { persist = true; }
        activeLanguage = LANGUAGES.some(function (_a) {
            var _b = __read(_a, 1), id = _b[0];
            return id === code;
        }) ? code : 'en';
        document.documentElement.lang = activeLanguage;
        document.documentElement.dir = ['ar', 'ur', 'fa', 'he'].includes(activeLanguage) ? 'rtl' : 'ltr';
        try {
            localStorage.setItem('frnxup_language', activeLanguage);
        }
        catch (_) { }
        document.querySelectorAll('.fx-language-select').forEach(function (select) { select.value = activeLanguage; });
        translateSubtree(document.documentElement);
        document.dispatchEvent(new CustomEvent('frnxup:languagechange', {
            detail: { language: activeLanguage, languageName: byCodeName(activeLanguage), machineTranslation: activeLanguage !== 'en' }
        }));
        if (persist && ((_a = window.FX) === null || _a === void 0 ? void 0 : _a.client)) {
            (function () { return __awaiter(_this, void 0, void 0, function () {
                var data, user, _2;
                var _a;
                return __generator(this, function (_b) {
                    switch (_b.label) {
                        case 0:
                            _b.trys.push([0, 4, , 5]);
                            return [4 /*yield*/, FX.client.auth.getSession()];
                        case 1:
                            data = (_b.sent()).data;
                            user = (_a = data === null || data === void 0 ? void 0 : data.session) === null || _a === void 0 ? void 0 : _a.user;
                            if (!user) return [3 /*break*/, 3];
                            return [4 /*yield*/, FX.client.auth.updateUser({ data: __assign(__assign({}, (user.user_metadata || {})), { preferred_language: activeLanguage }) })];
                        case 2:
                            _b.sent();
                            _b.label = 3;
                        case 3: return [3 /*break*/, 5];
                        case 4:
                            _2 = _b.sent();
                            return [3 /*break*/, 5];
                        case 5: return [2 /*return*/];
                    }
                });
            }); })();
        }
    }
    function createSelector() {
        // The selector exists only on the dedicated language page. Other pages
        // apply the member's saved preference without inserting controls in headers.
        if (!document.body.classList.contains('fx-language-page'))
            return;
        var footerSlot = document.querySelector('[data-frnxup-language-slot]');
        if (!footerSlot || document.querySelector('.fx-language-wrap'))
            return;
        var wrap = document.createElement('div');
        wrap.className = 'fx-language-wrap';
        wrap.setAttribute('data-no-translate', '');
        var label = document.createElement('label');
        label.className = 'fx-language-label';
        label.textContent = '🌐';
        label.setAttribute('for', 'fx-language-select');
        label.setAttribute('aria-label', 'Language');
        var select = document.createElement('select');
        select.id = 'fx-language-select';
        select.className = 'fx-language-select';
        select.setAttribute('aria-label', 'Choose your preferred language');
        LANGUAGES.forEach(function (_a) {
            var _b = __read(_a, 2), languageCode = _b[0], name = _b[1];
            var option = document.createElement('option');
            option.value = languageCode;
            option.textContent = name;
            select.append(option);
        });
        select.value = activeLanguage;
        select.addEventListener('change', function () { return setLanguage(select.value, true); });
        wrap.append(label, select);
        footerSlot.append(wrap);
    }
    function addStyles() {
        if (document.getElementById('fx-language-styles'))
            return;
        var style = document.createElement('style');
        style.id = 'fx-language-styles';
        style.textContent = "\n      .fx-language-wrap{display:flex;align-items:center;gap:10px;min-width:0;color:var(--text,#301A40);font:600 13px system-ui,sans-serif}\n      .fx-language-label{font-size:18px;line-height:1;cursor:pointer}\n      .fx-language-select{display:block;width:100%;min-width:0;min-height:48px;padding:0 42px 0 14px;border:1px solid var(--line,#E5DCEB);border-radius:12px;background:var(--surface-2,#FCFBFD);color:var(--text,#301A40);font:650 14px system-ui,sans-serif;outline:none;cursor:pointer}\n      .fx-language-select:focus{border-color:var(--frnxup-purple,#A98BCB);box-shadow:0 0 0 3px #A98BCB26}\n      html[dir=\"rtl\"] .fx-language-wrap{direction:rtl}\n      @media(max-width:520px){.fx-language-wrap{gap:8px}.fx-language-select{min-height:46px;font-size:13px}}\n    ";
        document.head.append(style);
    }
    function chooseInitialLanguage() {
        return __awaiter(this, void 0, void 0, function () {
            var stored, session, preferred, _3;
            var _a, _b, _c, _d, _e, _f, _g;
            return __generator(this, function (_h) {
                switch (_h.label) {
                    case 0:
                        stored = null;
                        try {
                            stored = localStorage.getItem('frnxup_language');
                        }
                        catch (_) { }
                        if (stored && byCode[stored])
                            return [2 /*return*/, stored];
                        _h.label = 1;
                    case 1:
                        _h.trys.push([1, 3, , 4]);
                        return [4 /*yield*/, ((_c = (_b = (_a = window.FX) === null || _a === void 0 ? void 0 : _a.client) === null || _b === void 0 ? void 0 : _b.auth) === null || _c === void 0 ? void 0 : _c.getSession())];
                    case 2:
                        session = _h.sent();
                        preferred = (_g = (_f = (_e = (_d = session === null || session === void 0 ? void 0 : session.data) === null || _d === void 0 ? void 0 : _d.session) === null || _e === void 0 ? void 0 : _e.user) === null || _f === void 0 ? void 0 : _f.user_metadata) === null || _g === void 0 ? void 0 : _g.preferred_language;
                        if (preferred && byCode[preferred])
                            return [2 /*return*/, preferred];
                        return [3 /*break*/, 4];
                    case 3:
                        _3 = _h.sent();
                        return [3 /*break*/, 4];
                    case 4: return [2 /*return*/, 'en'];
                }
            });
        });
    }
    function startObserver() {
        if (observer || !document.documentElement)
            return;
        observer = new MutationObserver(function (records) {
            var e_4, _a;
            var _b;
            try {
                for (var records_1 = __values(records), records_1_1 = records_1.next(); !records_1_1.done; records_1_1 = records_1.next()) {
                    var record = records_1_1.value;
                    if (record.type === 'characterData')
                        translateTextNode(record.target);
                    if (record.type === 'attributes')
                        translateAttributes(record.target);
                    (_b = record.addedNodes) === null || _b === void 0 ? void 0 : _b.forEach(function (node) {
                        if (node.nodeType === Node.ELEMENT_NODE || node.nodeType === Node.DOCUMENT_FRAGMENT_NODE)
                            translateSubtree(node);
                        else if (node.nodeType === Node.TEXT_NODE)
                            translateTextNode(node);
                    });
                }
            }
            catch (e_4_1) { e_4 = { error: e_4_1 }; }
            finally {
                try {
                    if (records_1_1 && !records_1_1.done && (_a = records_1.return)) _a.call(records_1);
                }
                finally { if (e_4) throw e_4.error; }
            }
        });
        observer.observe(document.documentElement, {
            childList: true, subtree: true, characterData: true, attributes: true,
            attributeFilter: __spreadArray(__spreadArray([], __read(translatedAttributes), false), ['value'], false)
        });
    }
    function start() {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        addStyles();
                        return [4 /*yield*/, chooseInitialLanguage()];
                    case 1:
                        activeLanguage = _a.sent();
                        createSelector();
                        setLanguage(activeLanguage, false);
                        startObserver();
                        return [2 /*return*/];
                }
            });
        });
    }
    if (document.readyState === 'loading')
        document.addEventListener('DOMContentLoaded', start, { once: true });
    else
        start();
})();
