
// ==========================================
// NAVIDAD CON ABI 🎀
// VERSION BILINGÜE
// ==========================================

// ELEMENTOS DEL HTML

const character = document.getElementById("character");
const nameBox = document.getElementById("character-name");
const dialogueText = document.getElementById("dialogue-text");
const choicesBox = document.getElementById("choices");
const nextButton = document.getElementById("next-button");
const background = document.getElementById("background");
const game = document.getElementById("game");
const dialogueBox = document.getElementById("dialogue-box");
const characterContainer = document.getElementById("character-container");

// ==========================================
// RECURSOS
// ==========================================

const images = {
    backgrounds: {
        menu: "https://files.catbox.moe/4lugeq.png",
        habitacion: "https://files.catbox.moe/iqb8v7.jpg",
        arbol: "https://files.catbox.moe/vo6mxg.jpg",
        arbolTerminado: "https://files.catbox.moe/5gbl75.jpg",
        cocina: "https://files.catbox.moe/vasl9q.jpg",
        cenaTerminada: "https://files.catbox.moe/rum2qi.jpg",
        final: "https://files.catbox.moe/iqb8v7.jpg"
    },

    character: {
        neutral: "https://files.catbox.moe/n9ytgd.png",
        sonrisa: "https://files.catbox.moe/nt41fu.png",
        sonrisaSuave: "https://files.catbox.moe/nt41fu.png",
        preocupada: "https://files.catbox.moe/n9ytgd.png"
    },

    letters: {
        es: "https://files.catbox.moe/k0aar3.png",
        en: "https://files.catbox.moe/7sgpcz.png"
    },

    music: "https://files.catbox.moe/awthtf.m4a"
};

// ==========================================
// PRECARCAR IMÁGENES
// ==========================================

const preloadedImages = {};

function preloadAssets() {
    const urls = [
        ...Object.values(images.backgrounds),
        ...Object.values(images.character),
        ...Object.values(images.letters)
    ];

    const uniqueUrls = [...new Set(urls)];

    return Promise.all(
        uniqueUrls.map(url => {
            return new Promise(resolve => {
                if (preloadedImages[url]) {
                    resolve();
                    return;
                }

                const img = new Image();

                img.onload = () => {
                    preloadedImages[url] = true;
                    resolve();
                };

                img.onerror = () => {
                    console.warn("No se pudo cargar:", url);
                    resolve();
                };

                img.src = url;
            });
        })
    );
}

// ==========================================
// IDIOMA Y JUGADOR
// ==========================================

let language = "es";
let playerName = "";

function L(es, en) {
    return language === "es" ? es : en;
}

function line(es, en, expression = "neutral") {
    return {
        es: es,
        en: en,
        expression: expression
    };
}

function choice(es, en, action) {
    return {
        text: L(es, en),
        action: action
    };
}

// ==========================================
// VARIABLES DE LA HISTORIA
// ==========================================

let firstActivity = "";
let completedActivities = [];
let treeDecorations = [];
let dinnerActivities = [];

let music;

// ==========================================
// PANTALLA DE INICIO
// ==========================================

function createStartScreen() {
    const screen = document.createElement("div");
    screen.id = "start-screen";

    screen.innerHTML = `
        <div class="start-content">
            <h1>Navidad con Abi</h1>

            <p class="start-subtitle">
                Una pequeña Navidad juntas ♡
            </p>

            <label id="name-label" for="player-name">
                ¿Cómo te llamas?
            </label>

            <input
                id="player-name"
                type="text"
                maxlength="20"
                placeholder="Escribe tu nombre..."
                value=""
                autocomplete="off"
            >

            <label id="language-label" for="language-select">
                Selecciona tu idioma
            </label>

            <select id="language-select">
                <option value="es">Español</option>
                <option value="en">English</option>
            </select>

            <button id="start-game-button">
                Comenzar ♡
            </button>
        </div>
    `;

    game.appendChild(screen);

    const nameInput = document.getElementById("player-name");
    const languageSelect = document.getElementById("language-select");
    const startButton = document.getElementById("start-game-button");

    languageSelect.onchange = () => {
        const english = languageSelect.value === "en";

        document.getElementById("name-label").textContent =
            english ? "What's your name?" : "¿Cómo te llamas?";

        nameInput.placeholder =
            english ? "Enter your name..." : "Escribe tu nombre...";

        document.getElementById("language-label").textContent =
            english ? "Choose your language" : "Selecciona tu idioma";

        startButton.textContent =
            english ? "Start ♡" : "Comenzar ♡";

        screen.querySelector(".start-subtitle").textContent =
            english
                ? "A little Christmas together ♡"
                : "Una pequeña Navidad juntas ♡";
    };

    startButton.onclick = async () => {
        playerName = nameInput.value.trim();
        language = languageSelect.value;

        if (!playerName) {
            playerName = L("amiga", "friend");
        }

        startButton.disabled = true;
        startButton.textContent = L("Cargando...", "Loading...");

        startMusic();

        await preloadAssets();

        screen.remove();

        dialogueBox.style.display = "block";
        characterContainer.style.display = "flex";

        nameBox.textContent = "Abi";
        nextButton.textContent = L("Continuar", "Continue");

        startIntroduction();
    };
}

// ==========================================
// MÚSICA
// ==========================================

function prepareMusic() {
    if (music) return;

    music = new Audio(images.music);
    music.loop = true;
    music.volume = 0.35;
    music.preload = "auto";

    music.load();
}

function startMusic() {
    prepareMusic();

    if (!music.paused) return;

    music.play().catch(() => {
        console.log("La música necesita una interacción del jugador.");
    });
}

// ==========================================
// FUNCIONES GENERALES
// ==========================================

function changeBackground(scene) {
    const image = images.backgrounds[scene];

    if (!image) return;

    background.style.backgroundColor = "#f9dce3";
    background.style.backgroundImage = `url("${image}")`;
}

function changeExpression(expression = "neutral") {
    const image = images.character[expression];

    if (image) {
        character.src = image;
        character.style.display = "block";
    } else {
        character.removeAttribute("src");
        character.style.display = "none";
    }
}

function showDialogue(dialogue, expression = "neutral") {
    nameBox.textContent = "Abi";

    const text = typeof dialogue === "string"
        ? dialogue
        : dialogue[language];

    dialogueText.textContent = text;

    changeExpression(expression);
}

function clearChoices() {
    choicesBox.innerHTML = "";
}

function startDialogue(lines, onComplete, scene = null) {
    if (scene) changeBackground(scene);

    clearChoices();
    nextButton.style.display = "block";

    let index = 0;

    showDialogue(lines[index], lines[index].expression);

    nextButton.onclick = function () {
        index++;

        if (index < lines.length) {
            showDialogue(lines[index], lines[index].expression);
        } else {
            nextButton.style.display = "none";

            if (onComplete) onComplete();
        }
    };
}

function showChoices(options) {
    clearChoices();
    nextButton.style.display = "none";

    options.forEach(option => {
        const button = document.createElement("button");

        button.textContent = option.text;
        button.onclick = option.action;

        choicesBox.appendChild(button);
    });
}

// ==========================================
// INTRODUCCIÓN
// ==========================================

function startIntroduction() {
    completedActivities = [];
    treeDecorations = [];
    dinnerActivities = [];
    firstActivity = "";

    const greeting = language === "es"
        ? `${playerName.toUpperCase()}!!!`
        : `Hey, ${playerName}!`;

    startDialogue([
        line(greeting, greeting, "sonrisa"),
        line("Vení, veni. Ya está todo listo.", "Come on, come on. Everything is ready.", "sonrisa"),
        line("¿Cómo que para qué? ¡Para que celebremos Navidad juntas, obvio!", "What do you mean, why? To celebrate Christmas together, obviously!"),
        line("¿O acaso creíste que te iba a dejar esperando tanto tiempo por nada?", "Did you really think I'd make you wait all this time for nothing?"),
        line("Tú tranquila y yo nerviosa. Ya organicé todo para que solo tengas que escoger qué hacer.", "Don't worry, I've got everything under control. I organized everything so you only have to choose what to do.", "sonrisaSuave"),
        line("¿Por dónde empezamos?", "Where should we start?")
    ], showInitialChoices, "habitacion");
}

// ==========================================
// PRIMERA ELECCIÓN
// ==========================================

function showInitialChoices() {
    showChoices([
        choice("A. Decorar el árbol.", "A. Decorate the Christmas tree.", () => {
            firstActivity = "arbol";

            startDialogue([
                line("¡Siii! Yo también quería decorar el árbol.", "Yesss! I wanted to decorate the tree too.", "sonrisa"),
                line("Vamos, entre más rápido empecemos, más rápido vamos a terminar.", "Come on! The sooner we start, the sooner we'll finish.")
            ], startTreeScene);
        }),

        choice("B. Preparar la cena navideña.", "B. Prepare Christmas dinner.", () => {
            firstActivity = "cena";

            startDialogue([
                line("¡Siii! Yo tengo muchísima hambre.", "Yesss! I'm so hungry.", "sonrisa"),
                line("Aunque no puedo comer mucho por lo de mi vesícula jajajaj. De todos modos, estoy segura de que prepararemos algo riquísimo.", "Although I can't eat much because of my gallbladder, hahaha. Still, I'm sure we'll make something delicious.")
            ], startDinnerScene);
        })
    ]);
}

// ==========================================
// ACTIVIDAD 1: ÁRBOL
// ==========================================

function startTreeScene() {
    changeBackground("arbol");
    treeDecorations = [];

    startDialogue([
        line("¿Sabes? Nunca he tenido un árbol en mi casa.", "You know? I've never had a Christmas tree at home."),
        line("Sin embargo, si algún día logro tener uno, espero poder decorarlo juntas como ahora mismo.", "But if I ever get one, I hope we can decorate it together just like we're doing now.", "sonrisaSuave"),
        line("Quizás ahora mismo esto no es mucho. Sigue siendo algo virtual al final del día, pero al menos podemos pasar unos minutos juntas.", "Maybe this isn't much. It's still just a virtual experience, after all, but at least we get to spend a few minutes together."),
        line("Bien, basta de charlas, ¿por dónde empezamos a decorar?", "Alright, enough talking. Where should we start decorating?")
    ], showTreeChoices);
}

function showTreeChoices() {
    const options = [];

    if (!treeDecorations.includes("luces")) {
        options.push(choice("A. Luces.", "A. Lights.", () => chooseTreeDecoration("luces")));
    }

    if (!treeDecorations.includes("esferas")) {
        options.push(choice("B. Esferas.", "B. Ornaments.", () => chooseTreeDecoration("esferas")));
    }

    if (!treeDecorations.includes("cintas")) {
        options.push(choice("C. Cintas.", "C. Ribbons.", () => chooseTreeDecoration("cintas")));
    }

    if (options.length === 0) {
        showStarChoice();
    } else {
        showChoices(options);
    }
}

function chooseTreeDecoration(decoration) {
    treeDecorations.push(decoration);

    if (decoration === "luces") {
        startDialogue([
            line("¡Genial! Siempre se debe empezar por las luces. En especial porque son bien complicadas de desenredar.", "Great! You should always start with the lights, especially because they're so difficult to untangle.", "sonrisa"),
            line("Aunque no te preocupes. Ya las desenredé hace rato, de todos modos, seguro que has estado ocupada el día de hoy, ¿no?", "Don't worry, though. I already untangled them. I'm sure you've been busy today, haven't you?"),
            line("Muy bien, entonces como las luces ya están desenredadas vamos a colocarlas por aquí... Y otras por acá... ¡Listo! Ya están. Continuemos con lo que sigue.", "Alright, since the lights are untangled, let's put some over here... and some over there... Done! Let's move on.")
        ], showTreeChoices);

    } else if (decoration === "esferas") {
        startDialogue([
            line("Admito que casi rompo varias esferas cuando traje la caja hacia aquí.", "I admit I almost broke some ornaments when I brought the box over here."),
            line("¡Pero no se me cayeron! Así que están todas en perfecto estado. Hay de varios colores.", "But I didn't drop them! So they're all in perfect condition. We have several colors."),
            line("¡Puedes escoger el que más gustes!", "You can choose whichever ones you like!")
        ], showSphereChoice);

    } else if (decoration === "cintas") {
        startDialogue([
            line("¿Oh, las cintas? Muy bien. No sabía si las cintas iban a quedar bien, pero traté de escoger colores bonitos y que combinen con el resto de la decoración.", "Oh, the ribbons? Alright! I wasn't sure if they'd look good, but I tried to pick pretty colors that would match the rest of the decorations."),
            line("Entonces... Pongamos unas cuantas cintas por aquí y por aquí y... ¡Listo! Eso sería todo.", "So... Let's put a few ribbons here and here and... Done! That's all."),
            line("Entonces, pasemos a lo siguiente.", "Now, let's move on to the next thing.")
        ], showTreeChoices);
    }
}

function showSphereChoice() {
    showChoices([
        choice("Escoger los colores.", "Choose the colors.", () => {
            startDialogue([
                line("¡Muy lindos! Ahora hay que colocarlos por aquí... ¡Listo! Ahora continuemos.", "Those look lovely! Now let's put them over here... Done! Let's keep going.", "sonrisa")
            ], showTreeChoices);
        })
    ]);
}

function showStarChoice() {
    startDialogue([
        line("¡Muy bien! Es hora de poner la estrella. Esto obviamente iba a ir de último. No vamos a poner la estrella de primero, ¿verdad?", "Alright! It's time to put on the star. Obviously, this had to be the last step. We weren't going to put the star on first, were we?", "sonrisa"),
        line("Entonces, ¿por qué no pones tú la estrella?", "So, why don't you put on the star?")
    ], () => {
        showChoices([
            choice("Poner la estrella.", "Put on the star.", finishTree)
        ]);
    });
}

function finishTree() {
    const dinnerAlreadyDone = completedActivities.includes("cena");

    const finalQuestion = dinnerAlreadyDone
        ? line(
            "¡Genial! ¡Ahora el árbol está terminado!", 
            "Great! The tree is finally finished!",
            "sonrisa"
        )
        : line(
            "¡Genial! ¡Ahora el árbol está terminado!",
            "Great! The tree is finally finished!",
            "sonrisa"
        );

    const nextQuestion = dinnerAlreadyDone
        ? line("¡Lo logramos! ¿Pasamos a la etapa final?", "We did it! Shall we move on to the final part?")
        : line("Entonces... ¿Qué más quieres hacer?", "So... What else would you like to do?");

    startDialogue([
        finalQuestion,
        nextQuestion
    ], afterTree, "arbolTerminado");
}

function afterTree() {
    completedActivities.push("arbol");

    if (completedActivities.includes("cena")) {
        showChoices([
            choice("Pasar a la etapa final.", "Move on to the final part.", startFinalScene)
        ]);
    } else {
        showChoices([
            choice("Preparar la cena navideña.", "Prepare Christmas dinner.", startDinnerScene)
        ]);
    }
}

// ==========================================
// ACTIVIDAD 2: CENA
// ==========================================

function startDinnerScene() {
    changeBackground("cocina");
    dinnerActivities = [];

    startDialogue([
        line("Entonces... Tenemos muchas opciones para preparar.", "So... We have lots of things we can make."),
        line("Para mí me prepararé unos sándwiches y quizás algo de ensalada, después de todo no puedo comer grasas.", "I'll make myself some sandwiches and maybe a little salad. After all, I can't eat fatty foods."),
        line("Sin embargo, podemos preparar juntas otras opciones para disfrutar de nuestra compañía, ¿no?", "Still, we can prepare other things together and enjoy each other's company, right?"),
        line("La cena ya está hecha, lo que debemos cocinar ahora mismo son algunas galletas, quizás algo de jugo y chocolate caliente porque no hay Navidad sin chocolate.", "Dinner is already taken care of. What we need to make now are some cookies, maybe some juice, and hot chocolate, because there's no Christmas without chocolate."),
        line("Aunque dudo poder tomar chocolate jajajaja.", "Although I doubt I'll be able to drink any chocolate, hahaha.", "sonrisa"),
        line("¿Por dónde quieres empezar a cocinar?", "Where would you like to start?")
    ], showDinnerChoices);
}

function showDinnerChoices() {
    const options = [];

    if (!dinnerActivities.includes("galletas")) {
        options.push(choice("A. Casita de jengibre y galletas.", "A. Gingerbread house and cookies.", () => chooseDinnerActivity("galletas")));
    }

    if (!dinnerActivities.includes("chocolate")) {
        options.push(choice("B. Chocolate caliente.", "B. Hot chocolate.", () => chooseDinnerActivity("chocolate")));
    }

    if (!dinnerActivities.includes("jugo")) {
        options.push(choice("C. Jugo de frutas.", "C. Fruit juice.", () => chooseDinnerActivity("jugo")));
    }

    if (options.length === 0) {
        finishDinner();
    } else {
        showChoices(options);
    }
}

function chooseDinnerActivity(activity) {
    dinnerActivities.push(activity);

    if (activity === "galletas") startGingerbreadScene();
    if (activity === "chocolate") startChocolateScene();
    if (activity === "jugo") startJuiceScene();
}

// ==========================================
// CASITA DE JENGIBRE
// ==========================================

function startGingerbreadScene() {
    startDialogue([
        line("¡Oh! Siempre quise hacer una casita de jengibre.", "Oh! I've always wanted to make a gingerbread house."),
        line("Aunque bueno... Compré una casita que nada más debe armarse, ni loca me iba a poner a cocinar cuando se me quema hasta el agua jajaja.", "Well... I bought one that only needs to be assembled. There's no way I'd start baking when I can barely keep water from burning, hahaha.", "sonrisa"),
        line("Pero bueno. No esperemos más.", "Anyway, let's not waste any more time."),
        line("Yo empezaré a armar la casita y tú puedes preparar la decoración, ¿sí?", "I'll start putting the house together, and you can get the decorations ready, okay?"),
        line("Entonces... ¿Alguna vez has hecho una casita de jengibre? Creo que no, ¿no? Bueno, no pasa nada, esta será la primera vez que lo hagamos.", "So... Have you ever made a gingerbread house? I don't think you have, right? That's okay. This will be our first time."),
        line("Listo. Ya está armada. Entonces, puedes empezar a decorar.", "Done! It's assembled. Now you can start decorating.")
    ], showGingerbreadChoice);
}

function showGingerbreadChoice() {
    showChoices([
        choice("Empezar a decorar.", "Start decorating.", () => {
            startDialogue([
                line("¡Muy bien! Te quedó muy lindo.", "Well done! It looks lovely.", "sonrisa"),
                line("Entonces, nuestra casita ya está lista. ¿Qué más sigue?", "And our little house is ready! What should we do next?")
            ], showDinnerChoices);
        })
    ]);
}

// ==========================================
// CHOCOLATE CALIENTE
// ==========================================

function startChocolateScene() {
    startDialogue([
        line("¡Oh! Claro que podemos empezar a hacer chocolate caliente.", "Oh! Of course we can start making hot chocolate.", "sonrisa"),
        line("Aunque solo será para ti. Yo quizás tome té o algo parecido.", "Although it'll only be for you. I'll probably have tea or something."),
        line("¡No te preocupes! Ya me acostumbré a mi dieta, además, en cuanto me operen tendremos que comer muchísimo chocolate juntas, ¿va?", "Don't worry! I've gotten used to my diet. Besides, once I have my surgery, we'll have to eat lots of chocolate together, okay?", "sonrisaSuave"),
        line("Entonces... El chocolate caliente no requiere de tanta ciencia. Ya que solo es agregar agua caliente al chocolate en polvo...", "So... Hot chocolate isn't complicated. You just add hot water to the chocolate powder..."),
        line("Y no, lamentablemente no es chocolate Abuelita, es chocolate... Normal... Creo...", "And no, sadly, it's not Abuelita chocolate. It's just... regular chocolate... I think..."),
        line("De todos modos, ¿por qué no lo preparamos? Jajaja", "Anyway, why don't we make it? Hahaha.")
    ], showChocolateChoice);
}

function showChocolateChoice() {
    showChoices([
        choice("Preparar chocolate caliente.", "Make hot chocolate.", () => {
            startDialogue([
                line("Con cuidado. Que si te quemas va a doler jajajaja.", "Careful! It'll hurt if you burn yourself, hahaha."),
                line("Muy bien, creo que con eso es suficiente. Huele riquísimo, ¿no? Espero que te guste.", "Alright, I think that's enough. It smells delicious, doesn't it? I hope you like it.", "sonrisa"),
                line("Entonces, ¿continuamos?", "Shall we continue?")
            ], showDinnerChoices);
        })
    ]);
}

// ==========================================
// JUGO DE FRUTAS
// ==========================================

function startJuiceScene() {
    startDialogue([
        line("El juguito. Eso sí lo puedo tomar. En especial si no trae mucha azúcar.", "Fruit juice! Now that's something I can have, especially if it doesn't have too much sugar.", "sonrisa"),
        line("De todos modos, al menos podremos disfrutar de esto juntas.", "At least we can enjoy this together."),
        line("Así que, toma esas frutas y córtalas. Mientras tanto yo agregaré las demás cosas a la licuadora.", "So, grab those fruits and cut them up. I'll add the other ingredients to the blender.")
    ], showCutFruitChoice);
}

function showCutFruitChoice() {
    showChoices([
        choice("Cortar la fruta.", "Cut the fruit.", () => {
            startDialogue([
                line("¡Excelente! Entonces ponlas en la licuadora y hagamos el jugo.", "Excellent! Now put them in the blender and let's make some juice.")
            ], showMakeJuiceChoice);
        })
    ]);
}

function showMakeJuiceChoice() {
    showChoices([
        choice("Hacer jugo.", "Make juice.", () => {
            startDialogue([
                line("¡Listo, listo! Ya todo está terminado y listo para disfrutar.", "All done! Everything is ready for us to enjoy.", "sonrisa")
            ], showDinnerChoices);
        })
    ]);
}

// ==========================================
// CENA TERMINADA
// ==========================================

function finishDinner() {
    const treeAlreadyDone = completedActivities.includes("arbol");

    const nextQuestion = treeAlreadyDone
        ? line("¡Lo logramos! ¿Pasamos a la etapa final?", "We did it! Shall we move on to the final part?")
        : line("¡Muy bien! Nuestra cena ya está lista. ¿Qué más hacemos?", "Wonderful! Our dinner is ready. What shall we do next?");

    startDialogue([
        line("¡Muy bien! Nuestra cena ya está lista.", "Wonderful! Our dinner is ready.", "sonrisa"),
        line("Creo que tenemos suficiente comida para disfrutar un buen rato jajaja.", "I think we have enough food to enjoy for quite a while, hahaha."),
        nextQuestion
    ], afterDinner, "cenaTerminada");
}

function afterDinner() {
    completedActivities.push("cena");

    if (completedActivities.includes("arbol")) {
        showChoices([
            choice("Pasar a la etapa final.", "Move on to the final part.", startFinalScene)
        ]);
    } else {
        showChoices([
            choice("Decorar el árbol.", "Decorate the Christmas tree.", startTreeScene)
        ]);
    }
}

// ==========================================
// FINAL
// ==========================================

function startFinalScene() {
    startDialogue([
        line("Bueno. Llegamos hasta aquí.", "Well, we've made it this far.", "sonrisaSuave"),
        line("Realmente espero que hayas disfrutado de este momento conmigo y de que pudieras pasar una gran Navidad incluso si solo fueron un par de minutos.", "I truly hope you enjoyed this moment with me and had a wonderful Christmas, even if it was only for a few minutes."),
        line("Mi intención con este regalo era pasar un ratito juntas, pues aún no podemos vernos en persona.", "My intention with this gift was to spend a little time together, since we still can't meet in person.", "sonrisaSuave"),
        line("¡Pero no te preocupes! Aún queda una última sorpresa.", "But don't worry! There's still one last surprise."),
        line("Antes de eso...", "But before that..."),
        line("Espero que tengas una feliz Navidad.", "I hope you have a Merry Christmas.", "sonrisa")
    ], showLetterChoice, "final");
}

function showLetterChoice() {
    showChoices([
        choice("Ver sorpresa final.", "See the final surprise.", showLetter)
    ]);
}

// ==========================================
// CARTA FINAL
// ==========================================

function showLetter() {
    clearChoices();
    nextButton.style.display = "none";

    character.style.display = "none";
    characterContainer.style.display = "none";
    nameBox.style.display = "none";
    dialogueText.style.display = "none";
    dialogueBox.style.display = "none";

    const letterContainer = document.createElement("div");
    letterContainer.id = "final-letter";

    const letter = document.createElement("img");
    letter.src = images.letters[language];
    letter.alt = language === "es"
        ? "Carta de Navidad"
        : "Christmas letter";

    const finishButton = document.createElement("button");
    finishButton.id = "letter-finish-button";
    finishButton.textContent = L("Finalizar ♡", "Finish ♡");

    finishButton.onclick = () => {
        letterContainer.remove();

        dialogueBox.style.display = "block";
        characterContainer.style.display = "flex";

        nameBox.style.display = "";
        dialogueText.style.display = "";
        character.style.display = "block";

        startDialogue([
            line(
                "¡Feliz Navidad! Gracias por compartir este ratito conmigo.",
                "Merry Christmas! Thank you for sharing this little moment with me.",
                "sonrisa"
            )
        ], null, "final");
    };

    letterContainer.appendChild(letter);
    letterContainer.appendChild(finishButton);

    game.appendChild(letterContainer);
}

// ==========================================
// INICIAR
// ==========================================

dialogueBox.style.display = "none";
characterContainer.style.display = "none";
character.style.display = "none";

prepareMusic();

changeBackground("menu");
createStartScreen();