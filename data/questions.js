const CATEGORIES = {
  panas: {
    id: 'panas',
    name: 'Panas / Tranqui',
    emoji: '🤙',
    description: 'Pa\' reírse un rato sin rayar tanto a nadie'
  },
  rumba: {
    id: 'rumba',
    name: 'Rumba / Curda',
    emoji: '🍻',
    description: 'Cuando ya empezó el desorden y los tragos'
  },
  familia: {
    id: 'familia',
    name: 'Domingo de Sopa',
    emoji: '🍲',
    description: 'Apto pa\' jugar con tíos, primos y la abuela'
  },
  parejas: {
    id: 'parejas',
    name: 'Culitos / Parejas',
    emoji: '💘',
    description: 'Chisme de ex, celos, ghosteo y labia'
  },
  picante: {
    id: 'picante',
    name: 'Sin Filtro',
    emoji: '🌶️',
    description: 'Pa\' los que no tienen vergüenza ni perdón'
  }
};

const QUESTIONS = [
  // PANAS / TRANQUI
  { category: 'panas', text: '¿Quién es más probable que diga "ya voy bajando" y ni siquiera se haya bañado?' },
  { category: 'panas', text: '¿Quién es más probable que se coma el último tequeño haciéndose el loco?' },
  { category: 'panas', text: '¿Quién es más probable que pida un Pago Móvil de $1 para completar un pasaje o un perro caliente?' },
  { category: 'panas', text: '¿Quién es más probable que termine echándole cuento a un desconocido en la cola del banco?' },
  { category: 'panas', text: '¿Quién es más probable que se quede pegado viendo TikToks en vez de arreglarse para salir?' },
  { category: 'panas', text: '¿Quién es más probable que diga "no tengo plata" y al día siguiente aparezca con algo nuevo?' },
  { category: 'panas', text: '¿Quién es más probable que se pierda usando Google Maps en su propia ciudad?' },
  { category: 'panas', text: '¿Quién es más probable que pida "solo un mordisco" y se coma la mitad de la empanada?' },
  { category: 'panas', text: '¿Quién es más probable que tenga 500 capturas de pantalla y cero espacio en el teléfono?' },
  { category: 'panas', text: '¿Quién es más probable que se ponga a discutir de béisbol (Leones vs. Magallanes) en cualquier reunión?' },
  { category: 'panas', text: '¿Quién es más probable que deje un audio de WhatsApp de 6 minutos para decir algo de 10 segundos?' },
  { category: 'panas', text: '¿Quién es más probable que llegue con hambre a una casa ajena preguntando qué hay de comer?' },
  { category: 'panas', text: '¿Quién es más probable que se haga pana del perro de la casa antes que de la gente?' },
  { category: 'panas', text: '¿Quién es más probable que compre algo por Marketplace y termine estafado o regateando hasta el alma?' },

  // RUMBA / CURDA
  { category: 'rumba', text: '¿Quién es más probable que diga "hoy no tomo" y termine cantando vallenato a las 4 de la mañana?' },
  { category: 'rumba', text: '¿Quién es más probable que se quede dormido en plena rumba y le hagan mil memes?' },
  { category: 'rumba', text: '¿Quién es más probable que se pierda en la discoteca y aparezca comiendo perros calientes solo?' },
  { category: 'rumba', text: '¿Quién es más probable que llame o le escriba a su ex después del tercer trago?' },
  { category: 'rumba', text: '¿Quién es más probable que se ponga sentimental y diga "los amo burda, son mi familia"?' },
  { category: 'rumba', text: '¿Quién es más probable que arme una pea porque le cambiaron la canción que estaba sonando?' },
  { category: 'rumba', text: '¿Quién es más probable que se vaya sin despedirse (la clásica bomba de humo)?' },
  { category: 'rumba', text: '¿Quién es más probable que termine bailando tambor en el medio de la pista sin saber bailar?' },
  { category: 'rumba', text: '¿Quién es más probable que pierda el celular, la cartera o las llaves en una noche de fiesta?' },
  { category: 'rumba', text: '¿Quién es más probable que amanezca con un ratón moral peor que el ratón físico?' },
  { category: 'rumba', text: '¿Quién es más probable que pida otra botella cuando ya todo el mundo se quiere ir a dormir?' },
  { category: 'rumba', text: '¿Quién es más probable que se haga mejor amigo de alguien en el baño de la fiesta?' },

  // DOMINGO DE SOPA / FAMILIA
  { category: 'familia', text: '¿Quién es más probable que se lleve comida en un envase de mantequilla después de una reunión?' },
  { category: 'familia', text: '¿Quién es más probable que sea el favorito de la abuela aunque haga puras locuras?' },
  { category: 'familia', text: '¿Quién es más probable que saque los álbumes de fotos viejas para pasar pena ajena?' },
  { category: 'familia', text: '¿Quién es más probable que se duerma en el mueble apenas termine el almuerzo del domingo?' },
  { category: 'familia', text: '¿Quién es más probable que suelte un chisme familiar sin darse cuenta en la mesa?' },
  { category: 'familia', text: '¿Quién es más probable que llegue de último cuando ya están recogiendo los platos?' },
  { category: 'familia', text: '¿Quién es más probable que se queme con la sopa por no esperar a que se enfríe?' },
  { category: 'familia', text: '¿Quién es más probable que mande cadenas de "buenos días" con piolines al grupo familiar?' },
  { category: 'familia', text: '¿Quién es más probable que se pelee jugando dominó o uno porque "le hicieron trampa"?' },
  { category: 'familia', text: '¿Quién es más probable que diga "en mis tiempos esto costaba dos bolívares"?' },

  // CULITOS / PAREJAS
  { category: 'parejas', text: '¿Quién es más probable que vuelva con su ex aunque jure que "esta vez sí lo superó"?' },
  { category: 'parejas', text: '¿Quién es más probable que haga un trabajo de investigación del FBI con solo un nombre y una foto?' },
  { category: 'parejas', text: '¿Quién es más probable que aplique el ghosteo profesional de un día para otro?' },
  { category: 'parejas', text: '¿Quién es más probable que tenga más labia que presupuesto en una primera cita?' },
  { category: 'parejas', text: '¿Quién es más probable que se enamore en dos días de alguien que conoció en un café?' },
  { category: 'parejas', text: '¿Quién es más probable que revise el teléfono de su pareja "sin querer"?' },
  { category: 'parejas', text: '¿Quién es más probable que tenga un "casi algo" que dura más que un noviazgo formal?' },
  { category: 'parejas', text: '¿Quién es más probable que diga "solo somos amigos" cuando todo el grupo sabe que no?' },
  { category: 'parejas', text: '¿Quién es más probable que mande indirectas por historias de Instagram?' },
  { category: 'parejas', text: '¿Quién es más probable que se case primero por puro impulso?' },

  // SIN FILTRO / PICANTE
  { category: 'picante', text: '¿Quién es más probable que tenga una cuenta falsa (finsta) solo para ver historias sin que lo cachen?' },
  { category: 'picante', text: '¿Quién es más probable que mienta en su currículum diciendo que habla inglés avanzado?' },
  { category: 'picante', text: '¿Quién es más probable que se haya metido en un peo por hablar mal de alguien en el chat equivocado?' },
  { category: 'picante', text: '¿Quién es más probable que haga algo ilegal sin querer y diga "ay, yo no sabía"?' },
  { category: 'picante', text: '¿Quién es más probable que finja que se le cayó la llamada para no seguir hablando?' },
  { category: 'picante', text: '¿Quién es más probable que salga en un video viral haciendo el ridículo en la calle?' },
  { category: 'picante', text: '¿Quién es más probable que haya borrado mensajes antes de prestar el celular?' },
  { category: 'picante', text: '¿Quién es más probable que cobre una deuda hasta por $0.50 con intereses?' },
  { category: 'picante', text: '¿Quién es más probable que se haga el dormido en el transporte público para no ceder el puesto?' },
  { category: 'picante', text: '¿Quién es más probable que sea cancelado en redes sociales por un tuit viejo?' }
];

const AVATARS = [
  { id: 'arepa', emoji: '🫓', label: 'Arepa' },
  { id: 'empanada', emoji: '🥟', label: 'Empanada' },
  { id: 'tequeno', emoji: '🥖', label: 'Tequeño' },
  { id: 'guacamaya', emoji: '🦜', label: 'Guacamaya' },
  { id: 'chiguire', emoji: '🦫', label: 'Chigüire' },
  { id: 'cafe', emoji: '☕', label: 'Guayoyo' },
  { id: 'tambor', emoji: '🥁', label: 'Tambor' },
  { id: 'palma', emoji: '🌴', label: 'Palma' },
  { id: 'fuego', emoji: '🔥', label: 'Candela' },
  { id: 'curda', emoji: '🍻', label: 'Birra' }
];

module.exports = { CATEGORIES, QUESTIONS, AVATARS };