(function () {
    'use strict';
    var CATEGORIES = [
        { id: 'smileys', label: 'Smileys', icon: '😀', items: [
                ['😀', 'grinning'], ['😃', 'smiley'], ['😄', 'smile'], ['😁', 'grin'], ['😆', 'laughing'], ['😅', 'sweat smile'], ['🤣', 'rofl'], ['😂', 'joy tears'], ['🙂', 'slight smile'], ['🙃', 'upside down'], ['😉', 'wink'], ['😊', 'blush'], ['😇', 'angel'], ['🥰', 'hearts'], ['😍', 'heart eyes'], ['🤩', 'star struck'], ['😘', 'kiss'], ['😗', 'kissing'], ['😚', 'closed eyes kiss'], ['😋', 'yum'], ['😛', 'tongue'], ['😜', 'crazy wink'], ['🤪', 'zany'], ['😎', 'cool sunglasses'], ['🤓', 'nerd'], ['🧐', 'monocle'], ['🤔', 'thinking'], ['🤫', 'shh'], ['🤭', 'giggle'], ['🥳', 'party'], ['😏', 'smirk'], ['😒', 'unamused'], ['😞', 'disappointed'], ['😔', 'sad'], ['😟', 'worried'], ['😕', 'confused'], ['🙁', 'frown'], ['☹️', 'sad face'], ['😣', 'persevere'], ['😖', 'confounded'], ['😫', 'tired'], ['😩', 'weary'], ['🥺', 'pleading'], ['😢', 'cry'], ['😭', 'sob'], ['😤', 'triumph'], ['😠', 'angry'], ['😡', 'rage'], ['🤯', 'mind blown'], ['😳', 'flushed'], ['🥶', 'cold'], ['🥵', 'hot'], ['😱', 'scream'], ['😨', 'fear'], ['😰', 'anxious'], ['🤗', 'hug'], ['🤒', 'sick'], ['🤕', 'injured'], ['🤧', 'sneeze'], ['😴', 'sleep'], ['🤤', 'drool'], ['💀', 'skull'], ['👻', 'ghost'], ['🤖', 'robot'], ['💩', 'poop']
            ] },
        { id: 'people', label: 'People', icon: '👋', items: [
                ['👋', 'wave'], ['🤚', 'raised back hand'], ['🖐️', 'hand fingers'], ['✋', 'raised hand'], ['🖖', 'vulcan'], ['👌', 'ok'], ['🤌', 'pinched fingers'], ['🤏', 'pinch'], ['✌️', 'peace'], ['🤞', 'cross fingers'], ['🤟', 'love you'], ['🤘', 'rock'], ['🤙', 'call me'], ['👈', 'point left'], ['👉', 'point right'], ['👆', 'point up'], ['👇', 'point down'], ['☝️', 'index up'], ['👍', 'thumbs up'], ['👎', 'thumbs down'], ['✊', 'fist'], ['👊', 'punch'], ['🤛', 'left fist'], ['🤜', 'right fist'], ['👏', 'clap'], ['🙌', 'raised hands'], ['👐', 'open hands'], ['🤲', 'palms up'], ['🙏', 'pray'], ['✍️', 'writing'], ['💪', 'strong'], ['🦾', 'mechanical arm'], ['🫶', 'heart hands'], ['🫂', 'people hug'], ['👶', 'baby'], ['🧒', 'child'], ['👦', 'boy'], ['👧', 'girl'], ['🧑', 'person'], ['👨', 'man'], ['👩', 'woman'], ['🧔', 'beard'], ['👵', 'older woman'], ['👴', 'older man'], ['👮', 'police'], ['🧑‍⚕️', 'health worker'], ['🧑‍🎓', 'student'], ['🧑‍🏫', 'teacher'], ['🧑‍💻', 'technologist'], ['🧑‍🍳', 'cook'], ['🧑‍🚀', 'astronaut'], ['🧑‍🎤', 'singer']
            ] },
        { id: 'nature', label: 'Nature', icon: '🌿', items: [
                ['🐶', 'dog'], ['🐱', 'cat'], ['🐭', 'mouse'], ['🐹', 'hamster'], ['🐰', 'rabbit'], ['🦊', 'fox'], ['🐻', 'bear'], ['🐼', 'panda'], ['🐨', 'koala'], ['🐯', 'tiger'], ['🦁', 'lion'], ['🐮', 'cow'], ['🐷', 'pig'], ['🐸', 'frog'], ['🐵', 'monkey'], ['🐔', 'chicken'], ['🐧', 'penguin'], ['🐦', 'bird'], ['🦉', 'owl'], ['🦋', 'butterfly'], ['🐝', 'bee'], ['🐞', 'ladybug'], ['🐢', 'turtle'], ['🐍', 'snake'], ['🦖', 'dinosaur'], ['🐬', 'dolphin'], ['🐳', 'whale'], ['🦈', 'shark'], ['🐙', 'octopus'], ['🦀', 'crab'], ['🌸', 'cherry blossom'], ['🌹', 'rose'], ['🌻', 'sunflower'], ['🌼', 'blossom'], ['🌷', 'tulip'], ['🌱', 'seedling'], ['🌲', 'evergreen'], ['🌴', 'palm tree'], ['🌵', 'cactus'], ['🍀', 'four leaf clover'], ['🍁', 'maple leaf'], ['🍂', 'fallen leaf'], ['🍃', 'leaf flutter'], ['🌍', 'earth'], ['🌙', 'moon'], ['⭐', 'star'], ['🌟', 'glowing star'], ['✨', 'sparkles'], ['⚡', 'lightning'], ['🔥', 'fire'], ['🌈', 'rainbow'], ['☀️', 'sun'], ['🌤️', 'sun cloud'], ['⛈️', 'storm'], ['❄️', 'snowflake'], ['☔', 'rain'], ['💧', 'water drop']
            ] },
        { id: 'food', label: 'Food', icon: '🍕', items: [
                ['🍏', 'green apple'], ['🍎', 'red apple'], ['🍐', 'pear'], ['🍊', 'orange'], ['🍋', 'lemon'], ['🍌', 'banana'], ['🍉', 'watermelon'], ['🍇', 'grapes'], ['🍓', 'strawberry'], ['🫐', 'blueberries'], ['🍒', 'cherries'], ['🍑', 'peach'], ['🥭', 'mango'], ['🍍', 'pineapple'], ['🥥', 'coconut'], ['🥝', 'kiwi'], ['🍅', 'tomato'], ['🥑', 'avocado'], ['🥦', 'broccoli'], ['🥕', 'carrot'], ['🌽', 'corn'], ['🌶️', 'pepper'], ['🥒', 'cucumber'], ['🥬', 'greens'], ['🍞', 'bread'], ['🥐', 'croissant'], ['🥨', 'pretzel'], ['🧀', 'cheese'], ['🥚', 'egg'], ['🍳', 'cooking'], ['🥞', 'pancakes'], ['🧇', 'waffle'], ['🥓', 'bacon'], ['🍔', 'burger'], ['🍟', 'fries'], ['🍕', 'pizza'], ['🌭', 'hot dog'], ['🥪', 'sandwich'], ['🌮', 'taco'], ['🌯', 'burrito'], ['🍿', 'popcorn'], ['🧁', 'cupcake'], ['🎂', 'birthday cake'], ['🍰', 'cake'], ['🍩', 'doughnut'], ['🍪', 'cookie'], ['🍫', 'chocolate'], ['🍬', 'candy'], ['🍭', 'lollipop'], ['☕', 'coffee'], ['🫖', 'tea'], ['🧃', 'juice'], ['🥤', 'drink'], ['🧋', 'bubble tea'], ['🍵', 'tea cup'], ['🍺', 'beer'], ['🍷', 'wine'], ['🥂', 'cheers']
            ] },
        { id: 'activity', label: 'Activity', icon: '⚽', items: [
                ['⚽', 'soccer'], ['🏀', 'basketball'], ['🏈', 'football'], ['⚾', 'baseball'], ['🥎', 'softball'], ['🎾', 'tennis'], ['🏐', 'volleyball'], ['🏉', 'rugby'], ['🥏', 'frisbee'], ['🎱', 'pool'], ['🏓', 'ping pong'], ['🏸', 'badminton'], ['🥊', 'boxing'], ['🥋', 'martial arts'], ['⛳', 'golf'], ['⛸️', 'ice skating'], ['🎣', 'fishing'], ['🤿', 'diving'], ['🎽', 'running shirt'], ['🎿', 'ski'], ['🛷', 'sled'], ['🎯', 'target'], ['🪁', 'kite'], ['🎮', 'video game'], ['🕹️', 'joystick'], ['🎲', 'dice'], ['🧩', 'puzzle'], ['♟️', 'chess'], ['🎨', 'art'], ['🖌️', 'paintbrush'], ['🎭', 'theatre'], ['🎤', 'microphone'], ['🎧', 'headphones'], ['🎼', 'music'], ['🎹', 'piano'], ['🥁', 'drum'], ['🎷', 'saxophone'], ['🎸', 'guitar'], ['🎺', 'trumpet'], ['🎻', 'violin'], ['🎬', 'clapper'], ['🎟️', 'ticket'], ['🎪', 'circus'], ['🏆', 'trophy'], ['🥇', 'gold medal'], ['🥈', 'silver medal'], ['🥉', 'bronze medal'], ['🎖️', 'medal'], ['🎉', 'party popper'], ['🎊', 'confetti'], ['🎈', 'balloon'], ['🎁', 'gift'], ['🎀', 'ribbon'], ['🎄', 'christmas tree'], ['🪅', 'pinata']
            ] },
        { id: 'travel', label: 'Travel', icon: '🚗', items: [
                ['🚗', 'car'], ['🚕', 'taxi'], ['🚙', 'suv'], ['🚌', 'bus'], ['🚎', 'trolley'], ['🏎️', 'racing car'], ['🚓', 'police car'], ['🚑', 'ambulance'], ['🚒', 'fire engine'], ['🚚', 'truck'], ['🚜', 'tractor'], ['🛵', 'scooter'], ['🏍️', 'motorcycle'], ['🚲', 'bicycle'], ['🛴', 'scooter'], ['✈️', 'airplane'], ['🛫', 'takeoff'], ['🛬', 'landing'], ['🚀', 'rocket'], ['🛸', 'ufo'], ['🚁', 'helicopter'], ['⛵', 'sailboat'], ['🚤', 'speedboat'], ['🛳️', 'ship'], ['🚢', 'cruise'], ['🚉', 'station'], ['🚆', 'train'], ['🚇', 'metro'], ['🚂', 'locomotive'], ['🚦', 'traffic light'], ['⛽', 'fuel'], ['🗺️', 'map'], ['🧭', 'compass'], ['🏖️', 'beach'], ['🏝️', 'island'], ['🏕️', 'camping'], ['⛺', 'tent'], ['🏠', 'house'], ['🏡', 'garden house'], ['🏢', 'office'], ['🏥', 'hospital'], ['🏦', 'bank'], ['🏨', 'hotel'], ['🏫', 'school'], ['⛪', 'church'], ['🕌', 'mosque'], ['🛕', 'temple'], ['🌃', 'night city'], ['🌆', 'city sunset'], ['🌉', 'bridge'], ['🗼', 'tower'], ['🗽', 'statue']
            ] },
        { id: 'objects', label: 'Objects', icon: '💡', items: [
                ['⌚', 'watch'], ['📱', 'phone'], ['💻', 'laptop'], ['⌨️', 'keyboard'], ['🖥️', 'desktop'], ['🖨️', 'printer'], ['🖱️', 'mouse device'], ['💽', 'computer disk'], ['💾', 'save'], ['💿', 'disc'], ['📷', 'camera'], ['📸', 'camera flash'], ['📹', 'video camera'], ['🎥', 'movie camera'], ['📞', 'telephone'], ['☎️', 'phone receiver'], ['📺', 'television'], ['📻', 'radio'], ['🔋', 'battery'], ['🔌', 'plug'], ['💡', 'light bulb'], ['🔦', 'flashlight'], ['🕯️', 'candle'], ['📔', 'notebook'], ['📕', 'book'], ['📖', 'open book'], ['📚', 'books'], ['📝', 'memo'], ['📎', 'paperclip'], ['📌', 'pin'], ['✂️', 'scissors'], ['🗂️', 'folders'], ['📁', 'folder'], ['📂', 'open folder'], ['🗑️', 'trash'], ['🔒', 'locked'], ['🔓', 'unlocked'], ['🔑', 'key'], ['🛠️', 'tools'], ['🔨', 'hammer'], ['⚙️', 'gear'], ['🧰', 'toolbox'], ['🧲', 'magnet'], ['🧪', 'test tube'], ['💊', 'pill'], ['🩹', 'bandage'], ['🧸', 'teddy bear'], ['🛍️', 'shopping bags'], ['💎', 'gem'], ['💰', 'money bag'], ['💵', 'dollar'], ['💳', 'credit card'], ['📦', 'package'], ['✉️', 'envelope'], ['📩', 'incoming mail'], ['📅', 'calendar'], ['📍', 'pin location'], ['🔔', 'bell'], ['🎵', 'music note']
            ] },
        { id: 'symbols', label: 'Symbols', icon: '❤️', items: [
                ['❤️', 'red heart'], ['🩷', 'pink heart'], ['🧡', 'orange heart'], ['💛', 'yellow heart'], ['💚', 'green heart'], ['💙', 'blue heart'], ['🩵', 'light blue heart'], ['💜', 'purple heart'], ['🤎', 'brown heart'], ['🖤', 'black heart'], ['🩶', 'grey heart'], ['🤍', 'white heart'], ['💔', 'broken heart'], ['❤️‍🔥', 'heart on fire'], ['❤️‍🩹', 'mending heart'], ['💕', 'two hearts'], ['💞', 'revolving hearts'], ['💓', 'beating heart'], ['💗', 'growing heart'], ['💖', 'sparkling heart'], ['💘', 'heart arrow'], ['💝', 'heart gift'], ['💟', 'heart decoration'], ['☮️', 'peace'], ['✝️', 'cross'], ['☪️', 'star crescent'], ['🕉️', 'om'], ['☯️', 'yin yang'], ['✡️', 'star of david'], ['🔯', 'six pointed star'], ['♈', 'aries'], ['♉', 'taurus'], ['♊', 'gemini'], ['♋', 'cancer'], ['♌', 'leo'], ['♍', 'virgo'], ['♎', 'libra'], ['♏', 'scorpio'], ['♐', 'sagittarius'], ['♑', 'capricorn'], ['♒', 'aquarius'], ['♓', 'pisces'], ['✅', 'check'], ['❌', 'cross mark'], ['❗', 'exclamation'], ['❓', 'question'], ['‼️', 'double exclamation'], ['💯', 'hundred'], ['♻️', 'recycle'], ['⚠️', 'warning'], ['🚫', 'prohibited'], ['🔞', 'eighteen'], ['⬆️', 'up arrow'], ['⬇️', 'down arrow'], ['⬅️', 'left arrow'], ['➡️', 'right arrow'], ['➕', 'plus'], ['➖', 'minus'], ['✖️', 'multiply'], ['➗', 'divide'], ['♾️', 'infinity'], ['™️', 'trademark'], ['©️', 'copyright'], ['®️', 'registered']
            ] },
        { id: 'flags', label: 'Flags', icon: '🏳️', items: [
                ['🏳️', 'white flag'], ['🏴', 'black flag'], ['🏁', 'checkered flag'], ['🚩', 'triangular flag'], ['🇳🇬', 'nigeria'], ['🇬🇭', 'ghana'], ['🇰🇪', 'kenya'], ['🇿🇦', 'south africa'], ['🇺🇬', 'uganda'], ['🇹🇿', 'tanzania'], ['🇷🇼', 'rwanda'], ['🇨🇲', 'cameroon'], ['🇸🇳', 'senegal'], ['🇨🇮', 'cote divoire'], ['🇧🇯', 'benin'], ['🇹🇬', 'togo'], ['🇱🇷', 'liberia'], ['🇬🇲', 'gambia'], ['🇸🇱', 'sierra leone'], ['🇬🇳', 'guinea'], ['🇺🇸', 'united states'], ['🇬🇧', 'united kingdom'], ['🇨🇦', 'canada'], ['🇦🇺', 'australia'], ['🇳🇿', 'new zealand'], ['🇫🇷', 'france'], ['🇩🇪', 'germany'], ['🇪🇸', 'spain'], ['🇮🇹', 'italy'], ['🇵🇹', 'portugal'], ['🇧🇷', 'brazil'], ['🇦🇷', 'argentina'], ['🇯🇵', 'japan'], ['🇨🇳', 'china'], ['🇮🇳', 'india'], ['🇸🇦', 'saudi arabia'], ['🇦🇪', 'uae'], ['🇶🇦', 'qatar'], ['🇹🇷', 'turkey'], ['🇺🇦', 'ukraine'], ['🇺🇳', 'united nations']
            ] }
    ];
    function setup() {
        var root = document.querySelector('.fx-chat-compose-box');
        if (!root || root.dataset.emojiReady === 'true')
            return;
        root.dataset.emojiReady = 'true';
        var toggle = root.querySelector('[data-chat-emoji-toggle]');
        var panel = root.querySelector('#chat-emoji-picker');
        var search = root.querySelector('#chat-emoji-search');
        var categories = root.querySelector('#chat-emoji-categories');
        var results = root.querySelector('#chat-emoji-results');
        var input = root.querySelector('#message-input');
        var close = root.querySelector('#chat-emoji-close');
        var active = 'smileys';
        if (!toggle || !panel || !search || !categories || !results || !input)
            return;
        function renderCategories() {
            categories.innerHTML = '<button type="button" data-emoji-category="all" class="' + (active === 'all' ? 'active' : '') + '" aria-label="All emojis">All</button>' + CATEGORIES.map(function (category) {
                return '<button type="button" data-emoji-category="' + category.id + '" class="' + (active === category.id ? 'active' : '') + '" title="' + category.label + '" aria-label="' + category.label + '">' + category.icon + '</button>';
            }).join('');
        }
        function renderResults() {
            var query = search.value.trim().toLowerCase();
            var rows = [];
            CATEGORIES.forEach(function (category) {
                if (active !== 'all' && active !== category.id)
                    return;
                category.items.forEach(function (item) {
                    if (!query || (item[0] + ' ' + item[1] + ' ' + category.label).toLowerCase().indexOf(query) >= 0)
                        rows.push({ emoji: item[0], label: item[1], category: category.id });
                });
            });
            results.innerHTML = rows.map(function (item) {
                return '<button type="button" role="option" data-emoji-value="' + item.emoji + '" aria-label="' + item.label + '" title="' + item.label + '">' + item.emoji + '</button>';
            }).join('') || '<p class="fx-chat-emoji-empty">No matching emojis.</p>';
        }
        function hide() { panel.hidden = true; toggle.setAttribute('aria-expanded', 'false'); }
        toggle.addEventListener('click', function () {
            panel.hidden = !panel.hidden;
            toggle.setAttribute('aria-expanded', String(!panel.hidden));
            if (!panel.hidden) {
                renderCategories();
                renderResults();
                search.focus();
            }
        });
        close.addEventListener('click', hide);
        search.addEventListener('input', function () {
            if (search.value.trim())
                active = 'all';
            renderCategories();
            renderResults();
        });
        categories.addEventListener('click', function (event) {
            var button = event.target.closest('[data-emoji-category]');
            if (!button)
                return;
            active = button.dataset.emojiCategory;
            renderCategories();
            renderResults();
        });
        results.addEventListener('click', function (event) {
            var button = event.target.closest('[data-emoji-value]');
            if (!button)
                return;
            var emoji = button.dataset.emojiValue;
            var start = typeof input.selectionStart === 'number' ? input.selectionStart : input.value.length;
            var end = typeof input.selectionEnd === 'number' ? input.selectionEnd : start;
            input.value = input.value.slice(0, start) + emoji + input.value.slice(end);
            var caret = start + emoji.length;
            input.focus();
            if (input.setSelectionRange)
                input.setSelectionRange(caret, caret);
            input.dispatchEvent(new Event('input', { bubbles: true }));
        });
        document.addEventListener('click', function (event) { if (!root.contains(event.target))
            hide(); });
        document.addEventListener('keydown', function (event) { if (event.key === 'Escape' && !panel.hidden)
            hide(); });
    }
    if (document.readyState === 'loading')
        document.addEventListener('DOMContentLoaded', setup);
    else
        setup();
})();
