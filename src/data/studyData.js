// ============================================================================
//  ENGLISH IN 4 DAYS · Base de datos completa del temario
//  Estructura:
//    days[] -> blocks[] -> sections[] -> items[] { en, es, note? }
//  Tipos de sección: vocab | rule | phrases | tense | conjugation | reading
// ============================================================================

export const days = [
  // ==========================================================================
  //  DÍA 1 · LUNES
  // ==========================================================================
  {
    id: 'day1',
    tab: 'Lunes',
    title: 'Pronunciación, sonidos clave y bases',
    description: 'Abecedario, reglas de oro, combinaciones vocales, pronombres y verbo To Be.',
    blocks: [
      {
        id: '1.1',
        title: 'Bloque 1.1 · Abecedario y Reglas de Oro',
        sections: [
          {
            id: '1.1.a',
            type: 'vocab',
            title: 'Las 26 letras (pronunciación aproximada)',
            items: [
              { en: 'A', es: 'ei' }, { en: 'B', es: 'bi' }, { en: 'C', es: 'si' },
              { en: 'D', es: 'di' }, { en: 'E', es: 'i' }, { en: 'F', es: 'ef' },
              { en: 'G', es: 'yi' }, { en: 'H', es: 'eich' }, { en: 'I', es: 'ai' },
              { en: 'J', es: 'yei' }, { en: 'K', es: 'kei' }, { en: 'L', es: 'el' },
              { en: 'M', es: 'em' }, { en: 'N', es: 'en' }, { en: 'O', es: 'ou' },
              { en: 'P', es: 'pi' }, { en: 'Q', es: 'kiu' }, { en: 'R', es: 'ar' },
              { en: 'S', es: 'es' }, { en: 'T', es: 'ti' }, { en: 'U', es: 'iu' },
              { en: 'V', es: 'vi' }, { en: 'W', es: 'dabliu' }, { en: 'X', es: 'eks' },
              { en: 'Y', es: 'uai' }, { en: 'Z', es: 'zi (US) / zed (UK)' },
            ],
          },
          {
            id: '1.1.b',
            type: 'rule',
            title: 'Reglas de Oro de Pronunciación',
            items: [
              { en: 'The letter H sounds like a soft J. Hello, House, Happy.', es: 'La letra H suena como J suave.' },
              { en: 'The letter J sounds like Y. July, Job, Juice.', es: 'La J suena parecido a Y.' },
              { en: 'The letter Ñ does not exist in English.', es: 'La Ñ no existe en inglés.' },
              { en: 'The letter R is soft — the tongue does not touch the palate. Ready, Red, Run.', es: 'La R se pronuncia sin tocar el paladar con la lengua.' },
            ],
          },
        ],
      },
      {
        id: '1.2',
        title: 'Bloque 1.2 · +1000 palabras con combinaciones vocales',
        sections: [
          {
            id: '1.2.a',
            type: 'vocab',
            title: 'EE → suena como “I”',
            items: [
              { en: 'See', es: 'si · ver' },
              { en: 'Street', es: 'strit · calle' },
              { en: 'Feet', es: 'fit · pies' },
            ],
          },
          {
            id: '1.2.b',
            type: 'vocab',
            title: 'OO → suena como “U”',
            items: [
              { en: 'Moon', es: 'mun · luna' },
              { en: 'Room', es: 'rum · habitación' },
              { en: 'Cook', es: 'cuk · cocinar' },
            ],
          },
          {
            id: '1.2.c',
            type: 'vocab',
            title: 'EA → suena como “I”',
            items: [
              { en: 'Tea', es: 'ti · té' },
              { en: 'Meat', es: 'mit · carne' },
              { en: 'Eat', es: 'it · comer' },
            ],
          },
          {
            id: '1.2.d',
            type: 'vocab',
            title: 'IGH → suena como “AI”',
            items: [
              { en: 'Night', es: 'nait · noche' },
              { en: 'Light', es: 'lait · luz' },
              { en: 'Right', es: 'rait · correcto/derecha' },
            ],
          },
          {
            id: '1.2.e',
            type: 'vocab',
            title: 'OU → suena como “AU”',
            items: [
              { en: 'Count', es: 'caunt · contar' },
              { en: 'Sound', es: 'saund · sonido' },
              { en: 'Cloud', es: 'claud · nube' },
            ],
          },
          {
            id: '1.2.f',
            type: 'vocab',
            title: 'AW → suena como “O”',
            items: [
              { en: 'Saw', es: 'so · sierra/vio' },
              { en: 'Draw', es: 'dro · dibujar' },
              { en: 'Law', es: 'lo · ley' },
            ],
          },
          {
            id: '1.2.g',
            type: 'vocab',
            title: 'AI → suena como “E”',
            items: [
              { en: 'Said', es: 'sed · dijo' },
              { en: 'Air', es: 'er · aire' },
              { en: 'Chair', es: 'cher · silla' },
            ],
          },
          {
            id: '1.2.h',
            type: 'vocab',
            title: 'Vocales individuales (A, E, I, O, U)',
            items: [
              { en: 'A · Late', es: 'leit · tarde' },
              { en: 'A · Want', es: 'uant · querer' },
              { en: 'A · Cat', es: 'kat · gato' },
              { en: 'E · Be', es: 'bi · ser/estar' },
              { en: 'E · Bed', es: 'bed · cama' },
              { en: 'E · Name', es: 'neim · nombre (E muda)' },
              { en: 'I · Fine', es: 'fain · bien' },
              { en: 'I · Bit', es: 'bit · poco' },
              { en: 'I · In', es: 'in · en' },
              { en: 'O · Go', es: 'gou · ir' },
              { en: 'O · To', es: 'tu · a/para' },
              { en: 'O · Lost', es: 'lost · perdido' },
              { en: 'O · Stop', es: 'stap · parar' },
              { en: 'U · Use', es: 'ius · usar' },
              { en: 'U · True', es: 'tru · verdadero' },
              { en: 'U · Up', es: 'ap · arriba' },
              { en: 'U · Busy', es: 'bisi · ocupado' },
            ],
          },
        ],
      },
      {
        id: '1.3',
        title: 'Bloque 1.3 · Pronombres, artículos y demostrativos',
        sections: [
          {
            id: '1.3.a',
            type: 'vocab',
            title: 'Pronombres personales',
            items: [
              { en: 'I', es: 'yo' },
              { en: 'You', es: 'tú / usted' },
              { en: 'He', es: 'él' },
              { en: 'She', es: 'ella' },
              { en: 'It', es: 'eso (objetos/animales/clima)' },
              { en: 'We', es: 'nosotros' },
              { en: 'You (plural)', es: 'ustedes' },
              { en: 'They', es: 'ellos / ellas' },
            ],
          },
          {
            id: '1.3.b',
            type: 'vocab',
            title: 'Adjetivos posesivos',
            items: [
              { en: 'My apple', es: 'mi manzana' },
              { en: 'Your book', es: 'tu libro' },
              { en: 'His book', es: 'su libro (de él)' },
              { en: 'Her dog', es: 'su perro (de ella)' },
              { en: 'Its tail', es: 'su cola (de un animal)' },
              { en: 'Our home', es: 'nuestra casa' },
              { en: 'Their friends', es: 'sus amigos (de ellos)' },
            ],
          },
          {
            id: '1.3.c',
            type: 'vocab',
            title: 'Pronombres objeto',
            items: [
              { en: 'My mom loves me.', es: 'Mi mamá me ama.' },
              { en: 'She loves him.', es: 'Ella lo ama a él.' },
              { en: 'He loves her.', es: 'Él la ama a ella.' },
              { en: 'I love it.', es: 'Me encanta (eso).' },
              { en: 'I love them.', es: 'Los amo a ellos.' },
              { en: 'Give us the book.', es: 'Danos el libro.' },
              { en: 'I called you.', es: 'Te llamé.' },
            ],
          },
          {
            id: '1.3.d',
            type: 'rule',
            title: 'Artículos: A / AN / SOME / THE',
            items: [
              { en: 'A book, a car, a house.', es: 'A → antes de consonante.' },
              { en: 'An apple, an hour, an idea.', es: 'AN → antes de vocal o H muda (an hour).' },
              { en: 'Some apples, some water.', es: 'SOME → unos / unas.' },
              { en: 'The apple (pronounced “di”).', es: 'THE → /di/ antes de vocal.' },
              { en: 'The cat (pronounced “da”).', es: 'THE → /da/ antes de consonante.' },
            ],
          },
          {
            id: '1.3.e',
            type: 'vocab',
            title: 'Demostrativos',
            items: [
              { en: 'This is my phone.', es: 'Esto está cerca — singular.' },
              { en: 'That is your car.', es: 'Eso está lejos — singular.' },
              { en: 'These are my books.', es: 'Estos están cerca — plural.' },
              { en: 'Those are your shoes.', es: 'Aquellos están lejos — plural.' },
            ],
          },
        ],
      },
      {
        id: '1.4',
        title: 'Bloque 1.4 · Verbo To Be (Ser/Estar) y conversación',
        sections: [
          {
            id: '1.4.a',
            type: 'conjugation',
            title: 'Presente',
            items: [
              { en: 'I am', es: 'yo soy / estoy' },
              { en: 'You are', es: 'tú eres / estás' },
              { en: 'He is', es: 'él es / está' },
              { en: 'She is', es: 'ella es / está' },
              { en: 'It is', es: 'eso es / está' },
              { en: 'We are', es: 'nosotros somos / estamos' },
              { en: 'They are', es: 'ellos son / están' },
            ],
          },
          {
            id: '1.4.b',
            type: 'conjugation',
            title: 'Pasado',
            items: [
              { en: 'I was', es: 'yo era / estaba' },
              { en: 'He was', es: 'él era / estaba' },
              { en: 'She was', es: 'ella era / estaba' },
              { en: 'It was', es: 'eso era / estaba' },
              { en: 'You were', es: 'tú eras / estabas' },
              { en: 'We were', es: 'nosotros éramos / estábamos' },
              { en: 'They were', es: 'ellos eran / estaban' },
            ],
          },
          {
            id: '1.4.c',
            type: 'vocab',
            title: 'Negaciones y contracciones',
            items: [
              { en: "I'm not tired.", es: 'No estoy cansado.' },
              { en: "You're not / You aren't ready.", es: 'No estás listo.' },
              { en: "He's not / He isn't here.", es: 'Él no está aquí.' },
              { en: "She wasn't at home.", es: 'Ella no estaba en casa.' },
              { en: "They weren't in class.", es: 'Ellos no estaban en clase.' },
            ],
          },
          {
            id: '1.4.d',
            type: 'vocab',
            title: 'Preguntas con inversión',
            items: [
              { en: 'Is she OK? Yes, she is.', es: '¿Está ella bien? Sí.' },
              { en: 'Is Emma tired? Yes, Emma is tired.', es: '¿Está Emma cansada? Sí.' },
              { en: "Is Emma tired? No, Emma isn't tired.", es: '¿Está Emma cansada? No.' },
              { en: 'Were you at school yesterday?', es: '¿Estabas en la escuela ayer?' },
            ],
          },
        ],
      },
    ],
  },

  // ==========================================================================
  //  DÍA 2 · MARTES
  // ==========================================================================
  {
    id: 'day2',
    tab: 'Martes',
    title: '100 verbos, tiempos verbales, adjetivos y preposiciones',
    description: 'La columna vertebral gramatical: verbos, tiempos, WH, antónimos y preposiciones.',
    blocks: [
      {
        id: '2.1',
        title: 'Bloque 2.1 · Los 100 verbos más comunes',
        sections: [
          {
            id: '2.1.a',
            type: 'vocab',
            title: 'Los 100 verbos esenciales (por frecuencia)',
            items: [
              { en: 'Be', es: 'ser / estar · Past: was/were · Participle: been' },
              { en: 'Have', es: 'tener · Past: had · Participle: had' },
              { en: 'Do', es: 'hacer · Past: did · Participle: done' },
              { en: 'Say', es: 'decir · Past: said · Participle: said' },
              { en: 'Go', es: 'ir · Past: went · Participle: gone' },
              { en: 'Get', es: 'obtener / conseguir · Past: got · Participle: gotten' },
              { en: 'Make', es: 'hacer / crear · Past: made · Participle: made' },
              { en: 'Know', es: 'saber / conocer · Past: knew · Participle: known' },
              { en: 'Think', es: 'pensar · Past: thought · Participle: thought' },
              { en: 'Take', es: 'tomar · Past: took · Participle: taken' },
              { en: 'See', es: 'ver · Past: saw · Participle: seen' },
              { en: 'Come', es: 'venir · Past: came · Participle: come' },
              { en: 'Want', es: 'querer · Past: wanted · Participle: wanted' },
              { en: 'Use', es: 'usar · Past: used · Participle: used' },
              { en: 'Find', es: 'encontrar · Past: found · Participle: found' },
              { en: 'Give', es: 'dar · Past: gave · Participle: given' },
              { en: 'Tell', es: 'decir / contar · Past: told · Participle: told' },
              { en: 'Work', es: 'trabajar · Past: worked · Participle: worked' },
              { en: 'Call', es: 'llamar · Past: called · Participle: called' },
              { en: 'Try', es: 'intentar · Past: tried · Participle: tried' },
              { en: 'Ask', es: 'preguntar · Past: asked · Participle: asked' },
              { en: 'Need', es: 'necesitar · Past: needed · Participle: needed' },
              { en: 'Feel', es: 'sentir · Past: felt · Participle: felt' },
              { en: 'Become', es: 'convertirse en · Past: became · Participle: become' },
              { en: 'Leave', es: 'salir / dejar · Past: left · Participle: left' },
              { en: 'Put', es: 'poner · Past: put · Participle: put' },
              { en: 'Mean', es: 'significar · Past: meant · Participle: meant' },
              { en: 'Keep', es: 'mantener · Past: kept · Participle: kept' },
              { en: 'Let', es: 'permitir / dejar · Past: let · Participle: let' },
              { en: 'Begin', es: 'comenzar · Past: began · Participle: begun' },
              { en: 'Seem', es: 'parecer · Past: seemed · Participle: seemed' },
              { en: 'Help', es: 'ayudar · Past: helped · Participle: helped' },
              { en: 'Show', es: 'mostrar · Past: showed · Participle: shown' },
              { en: 'Hear', es: 'oír · Past: heard · Participle: heard' },
              { en: 'Play', es: 'jugar · Past: played · Participle: played' },
              { en: 'Run', es: 'correr · Past: ran · Participle: run' },
              { en: 'Move', es: 'mover · Past: moved · Participle: moved' },
              { en: 'Live', es: 'vivir · Past: lived · Participle: lived' },
              { en: 'Believe', es: 'creer · Past: believed · Participle: believed' },
              { en: 'Bring', es: 'traer · Past: brought · Participle: brought' },
              { en: 'Happen', es: 'suceder · Past: happened · Participle: happened' },
              { en: 'Write', es: 'escribir · Past: wrote · Participle: written' },
              { en: 'Sit', es: 'sentarse · Past: sat · Participle: sat' },
              { en: 'Stand', es: 'estar de pie · Past: stood · Participle: stood' },
              { en: 'Lose', es: 'perder · Past: lost · Participle: lost' },
              { en: 'Pay', es: 'pagar · Past: paid · Participle: paid' },
              { en: 'Meet', es: 'conocer / encontrarse · Past: met · Participle: met' },
              { en: 'Include', es: 'incluir · Past: included · Participle: included' },
              { en: 'Continue', es: 'continuar · Past: continued · Participle: continued' },
              { en: 'Set', es: 'fijar / poner · Past: set · Participle: set' },
              { en: 'Learn', es: 'aprender · Past: learned · Participle: learned' },
              { en: 'Change', es: 'cambiar · Past: changed · Participle: changed' },
              { en: 'Lead', es: 'liderar · Past: led · Participle: led' },
              { en: 'Understand', es: 'entender · Past: understood · Participle: understood' },
              { en: 'Watch', es: 'mirar / observar · Past: watched · Participle: watched' },
              { en: 'Follow', es: 'seguir · Past: followed · Participle: followed' },
              { en: 'Stop', es: 'parar · Past: stopped · Participle: stopped' },
              { en: 'Create', es: 'crear · Past: created · Participle: created' },
              { en: 'Speak', es: 'hablar · Past: spoke · Participle: spoken' },
              { en: 'Read', es: 'leer · Past: read · Participle: read' },
              { en: 'Spend', es: 'gastar / pasar · Past: spent · Participle: spent' },
              { en: 'Grow', es: 'crecer · Past: grew · Participle: grown' },
              { en: 'Open', es: 'abrir · Past: opened · Participle: opened' },
              { en: 'Walk', es: 'caminar · Past: walked · Participle: walked' },
              { en: 'Win', es: 'ganar · Past: won · Participle: won' },
              { en: 'Teach', es: 'enseñar' },
              { en: 'Offer', es: 'ofrecer · Past: offered · Participle: offered' },
              { en: 'Remember', es: 'recordar · Past: remembered · Participle: remembered' },
              { en: 'Consider', es: 'considerar · Past: considered · Participle: considered' },
              { en: 'Appear', es: 'aparecer · Past: appeared · Participle: appeared' },
              { en: 'Buy', es: 'comprar · Past: bought · Participle: bought' },
              { en: 'Serve', es: 'servir · Past: served · Participle: served' },
              { en: 'Die', es: 'morir · Past: died · Participle: died' },
              { en: 'Send', es: 'enviar · Past: sent · Participle: sent' },
              { en: 'Build', es: 'construir · Past: built · Participle: built' },
              { en: 'Stay', es: 'quedarse · Past: stayed · Participle: stayed' },
              { en: 'Fall', es: 'caer · Past: fell · Participle: fallen' },
              { en: 'Cut', es: 'cortar · Past: cut · Participle: cut' },
              { en: 'Reach', es: 'alcanzar · Past: reached · Participle: reached' },
              { en: 'Kill', es: 'matar · Past: killed · Participle: killed' },
              { en: 'Raise', es: 'levantar · Past: raised · Participle: raised' },
              { en: 'Pass', es: 'pasar / aprobar · Past: passed · Participle: passed' },
              { en: 'Sell', es: 'vender · Past: sold · Participle: sold' },
              { en: 'Decide', es: 'decidir · Past: decided · Participle: decided' },
              { en: 'Return', es: 'volver' },
              { en: 'Explain', es: 'explicar' },
              { en: 'Hope', es: 'esperar' },
              { en: 'Develop', es: 'desarrollar' },
              { en: 'Carry', es: 'llevar' },
              { en: 'Break', es: 'romper' },
              { en: 'Receive', es: 'recibir' },
              { en: 'Agree', es: 'estar de acuerdo' },
              { en: 'Support', es: 'apoyar' },
              { en: 'Hit', es: 'golpear' },
              { en: 'Produce', es: 'producir' },
              { en: 'Eat', es: 'comer' },
              { en: 'Cover', es: 'cubrir' },
              { en: 'Catch', es: 'atrapar' },
              { en: 'Draw', es: 'dibujar' },
              { en: 'Choose', es: 'elegir' },
            ],
          },
        ],
      },
      {
        id: '2.2',
        title: 'Bloque 2.2 · Los 9 tiempos verbales + DO / DOES / DID',
        sections: [
          {
            id: '2.2.a',
            type: 'rule',
            title: 'Regla de oro de DO / DOES / DID',
            items: [
              { en: "I don't work on Sundays.", es: 'En negación, el verbo va en forma base.' },
              { en: "She doesn't work on Sundays.", es: 'DOES para he / she / it.' },
              { en: "They didn't work yesterday.", es: 'DID para todos en pasado.' },
              { en: 'Do you work here?', es: 'En pregunta, verbo base.' },
            ],
          },
          {
            id: '2.2.b',
            type: 'rule',
            title: 'Verbos regulares (-ed) vs irregulares',
            items: [
              { en: 'Work → Worked', es: 'trabajar → trabajó' },
              { en: 'Talk → Talked', es: 'hablar → habló' },
              { en: 'Study → Studied', es: 'estudiar → estudió' },
              { en: 'Love → Loved', es: 'amar → amó' },
              { en: 'Drink → Drank', es: 'beber → bebió (irregular)' },
              { en: 'Go → Went', es: 'ir → fue (irregular)' },
              { en: 'Eat → Ate', es: 'comer → comió (irregular)' },
              { en: 'Write → Wrote', es: 'escribir → escribió (irregular)' },
            ],
          },
          {
            id: '2.2.c',
            type: 'tense',
            title: 'Simple (Presente, Pasado, Futuro, Going to)',
            items: [
              { en: 'I work every day.', es: 'Presente simple — trabajo todos los días.' },
              { en: 'I worked last night.', es: 'Pasado simple — trabajé anoche.' },
              { en: 'I will work tomorrow.', es: 'Futuro con WILL — trabajaré mañana.' },
              { en: "I'm going to work tomorrow.", es: 'Futuro con GOING TO — voy a trabajar mañana.' },
            ],
          },
          {
            id: '2.2.d',
            type: 'tense',
            title: 'Continuo (Presente, Pasado, Futuro)',
            items: [
              { en: 'I am working now.', es: 'Presente continuo — estoy trabajando ahora.' },
              { en: 'I was working yesterday.', es: 'Pasado continuo — estaba trabajando ayer.' },
              { en: 'I will be working tomorrow.', es: 'Futuro continuo — estaré trabajando mañana.' },
            ],
          },
          {
            id: '2.2.e',
            type: 'tense',
            title: 'Perfecto (Presente, Pasado, Futuro)',
            items: [
              { en: 'I have worked all my life.', es: 'Presente perfecto — he trabajado toda mi vida.' },
              { en: 'I had worked for 8 hours.', es: 'Pasado perfecto — había trabajado 8 horas.' },
              { en: 'I will have worked for 8 hours.', es: 'Futuro perfecto — habré trabajado 8 horas.' },
            ],
          },
        ],
      },
      {
        id: '2.3',
        title: 'Bloque 2.3 · WH, adjetivos, antónimos, preposiciones y cuantificadores',
        sections: [
          {
            id: '2.3.a',
            type: 'vocab',
            title: 'WH-Questions',
            items: [
              { en: 'What do you need?', es: '¿Qué necesitas?' },
              { en: 'Where are you?', es: '¿Dónde estás?' },
              { en: 'When is your birthday?', es: '¿Cuándo es tu cumpleaños?' },
              { en: 'Which one do you prefer?', es: '¿Cuál prefieres?' },
              { en: 'Why are you sad?', es: '¿Por qué estás triste?' },
              { en: 'Who is she?', es: '¿Quién es ella?' },
              { en: 'How are you?', es: '¿Cómo estás?' },
            ],
          },
          {
            id: '2.3.b',
            type: 'rule',
            title: 'Orden del adjetivo',
            items: [
              { en: 'The red apple.', es: 'Adjetivo + Sustantivo — la manzana roja.' },
              { en: 'Those black cats.', es: 'Esos gatos negros.' },
              { en: 'The red apples (NOT reds).', es: 'El adjetivo NUNCA lleva plural.' },
            ],
          },
          {
            id: '2.3.c',
            type: 'vocab',
            title: 'Adjetivos y antónimos',
            items: [
              { en: 'Good / Bad', es: 'bueno / malo' },
              { en: 'Big / Small', es: 'grande / pequeño' },
              { en: 'Long / Short', es: 'largo / corto' },
              { en: 'Old / Young', es: 'viejo / joven' },
              { en: 'Old / New', es: 'viejo / nuevo' },
              { en: 'Easy / Difficult', es: 'fácil / difícil' },
              { en: 'Fast / Slow', es: 'rápido / lento' },
              { en: 'Hot / Cold', es: 'caliente / frío' },
              { en: 'Beautiful / Ugly', es: 'hermoso / feo' },
              { en: 'Clean / Dirty', es: 'limpio / sucio' },
              { en: 'Smart / Stupid', es: 'inteligente / estúpido' },
              { en: 'Rich / Poor', es: 'rico / pobre' },
              { en: 'Happy / Sad', es: 'feliz / triste' },
              { en: 'Strong / Weak', es: 'fuerte / débil' },
              { en: 'Loud / Quiet', es: 'ruidoso / silencioso' },
              { en: 'Full / Empty', es: 'lleno / vacío' },
              { en: 'Wet / Dry', es: 'mojado / seco' },
              { en: 'Early / Late', es: 'temprano / tarde' },
              { en: 'Hard / Soft', es: 'duro / blando' },
              { en: 'Heavy / Light', es: 'pesado / ligero' },
            ],
          },
          {
            id: '2.3.d',
            type: 'vocab',
            title: 'Preposiciones de lugar y transporte',
            items: [
              { en: 'At school', es: 'en la escuela' },
              { en: 'On a bus', es: 'en un bus' },
              { en: 'In a car', es: 'en un auto' },
              { en: 'In a taxi', es: 'en un taxi' },
              { en: 'In America', es: 'en América' },
              { en: 'At the cafe', es: 'en el café' },
              { en: 'At the market', es: 'en el mercado' },
              { en: 'At home', es: 'en casa' },
              { en: 'On 6th street', es: 'en la calle 6' },
              { en: 'In a traffic jam', es: 'en un embotellamiento' },
              { en: 'At the bottom', es: 'en el fondo' },
              { en: 'At a hotel', es: 'en un hotel' },
              { en: 'In front of the TV', es: 'frente al televisor' },
              { en: 'On television', es: 'en la televisión (emisión)' },
            ],
          },
          {
            id: '2.3.e',
            type: 'vocab',
            title: 'Expresiones de tiempo',
            items: [
              { en: 'Today · Now · Currently · Nowadays', es: 'Presente' },
              { en: 'Yesterday · Earlier · Previously · A while ago · Long ago', es: 'Pasado' },
              { en: 'Tomorrow · Later · Soon · Someday · In due time', es: 'Futuro' },
            ],
          },
          {
            id: '2.3.f',
            type: 'vocab',
            title: 'Cuantificadores',
            items: [
              { en: 'A lot of water · A lot of books', es: 'Mucho — contables e incontables.' },
              { en: 'Many friends', es: 'Muchos — solo contables.' },
              { en: "Much time · I don't have much money", es: 'Mucho — incontable (más en negativo/pregunta).' },
              { en: 'A few friends', es: 'Unos pocos — contables.' },
              { en: 'A little water', es: 'Un poco — incontable.' },
            ],
          },
        ],
      },
      {
        id: '2.4',
        title: 'Bloque 2.4 · Los 7 días de la semana y regla ON',
        sections: [
          {
            id: '2.4.a',
            type: 'vocab',
            title: 'Días de la semana (siempre con mayúscula)',
            items: [
              { en: 'Monday', es: 'mandei → lunes' },
              { en: 'Tuesday', es: 'tiusdei → martes' },
              { en: 'Wednesday', es: 'uenzdei → mi?rcoles (D muda)' },
              { en: 'Thursday', es: 'zersdei → jueves' },
              { en: 'Friday', es: 'fraidei → viernes' },
              { en: 'Saturday', es: 'saturdei → s?bado' },
              { en: 'Sunday', es: 'sandei → domingo' },
            ],
          },
          {
            id: '2.4.b',
            type: 'rule',
            title: 'Regla de oro: usa ON (nunca THE)',
            items: [
              { en: 'I have my final exam on Thursday.', es: 'Tengo mi examen final el jueves (ON Thursday).' },
              { en: 'We rest on Sunday.', es: 'Descansamos el domingo (ON Sunday).' },
            ],
          },
        ],
      },
    ],
  },

  // ==========================================================================
  //  DÍA 3 · MIÉRCOLES — Las 15 tarjetas (núcleo del examen)
  // ==========================================================================
  {
    id: 'day3',
    tab: 'Miércoles',
    title: 'Las 15 tarjetas de modales y auxiliares',
    description: 'Núcleo del examen oral: uso, fórmula, ejemplos +/–/?, lectura y challenges.',
    blocks: [
      {
        id: '3.1',
        title: 'Bloque 3.1 · 15 tarjetas didácticas',
        sections: [
          {
            id: '3.1.cards',
            type: 'modals',
            title: 'Tarjetas de modales',
            cards: [
              // -------------------- 1 · DO / DOES --------------------
              {
                n: 1,
                name: 'DO / DOES',
                challengesByLevel: {
                  basic: 'Escribe una oración afirmativa simple usando DO / DOES.',
                  intermediate: 'Forma una pregunta y una negación usando DO / DOES en un contexto cotidiano.',
                  advanced: 'Construye 2 oraciones combinando DO / DOES con un conector (because, although, however) y tiempo pasado.',
                },
                use: 'Presente simple: preguntas y negaciones.',
                formula: 'Do/Does + S + V(base)? · S + do/does + not + V(base)',
                examples: {
                  affirmative: [
                    'I travel to Coroico every weekend.',
                    'Tania goes to a party in El Alto.',
                  ],
                  negative: [
                    "I don't travel to Caranavi on Mondays.",
                    "Tania doesn't go to Sucre in winter.",
                  ],
                  question: [
                    'Do you travel to Coroico?',
                    'Does Tania go to a party in El Alto?',
                  ],
                },
                reading:
                  'Every weekend Tania goes to a party in El Alto. She does not travel to Sucre because she has classes. On Sundays, her family usually travels to Coroico and Caranavi. Do you travel with your family too?',
                challenges: [
                  'What do you do on Sunday afternoon?',
                  'What do you eat for breakfast?',
                  'Where do you cook on Christmas?',
                  'When does your mother go shopping?',
                  'What does your teacher do in class?',
                ],
              },
              // -------------------- 2 · DID --------------------
              {
                n: 2,
                name: 'DID',
                challengesByLevel: {
                  basic: 'Escribe una oración afirmativa simple usando DID.',
                  intermediate: 'Forma una pregunta y una negación usando DID en un contexto cotidiano.',
                  advanced: 'Construye 2 oraciones combinando DID con un conector (because, although, however) y tiempo pasado.',
                },
                use: 'Pasado simple: preguntas y negaciones (verbo en forma base).',
                formula: 'Did + S + V(base)? · S + did + not + V(base)',
                examples: {
                  affirmative: ['Daniel wrote a book last year.'],
                  negative: ["Daniel didn't write a book last year."],
                  question: ['Did Daniel write a book last year?'],
                },
                reading:
                  'Last week Daniel wrote a book about his life. On Saturday he went to the park and cooked pasta for his friends. They did not watch TV because they talked for hours. Did you go to the park last weekend?',
                challenges: [
                  'What did you do with your friends last week?',
                  'What did you eat for dinner last night?',
                  'Where did you buy your cellphone?',
                  'When did you go dancing for the last time?',
                  'What did you do at the institute the last class?',
                ],
              },
              // -------------------- 3 · CAN --------------------
              {
                n: 3,
                name: 'CAN',
                challengesByLevel: {
                  basic: 'Escribe una oración afirmativa simple usando CAN.',
                  intermediate: 'Forma una pregunta y una negación usando CAN en un contexto cotidiano.',
                  advanced: 'Construye 2 oraciones combinando CAN con un conector (because, although, however) y tiempo pasado.',
                },
                use: 'Habilidad y permiso.',
                formula: 'S + can + V(base) + C · S + can + not (can’t) + V(base) · Can + S + V(base)?',
                examples: {
                  affirmative: ['She can play the guitar.', 'He can play the violin.'],
                  negative: ["She can't play the guitar.", "He can't play the violin."],
                  question: ['Can she play the guitar?', 'Can he play the violin?'],
                },
                reading:
                  'Lisa is a gifted musician. She can play the guitar and the violin. She cannot play the drums, but she wants to learn. Her brother can sing very well and they often play together at family meetings.',
                challenges: [
                  'What can you do with your family?',
                  'What can you eat at the 16 de Julio?',
                  'Where can you buy new furniture for your house?',
                  'When can you go camping with your friends?',
                  'What can you do at Benjamin Franklin Institute?',
                ],
              },
              // -------------------- 4 · COULD --------------------
              {
                n: 4,
                name: 'COULD',
                challengesByLevel: {
                  basic: 'Escribe una oración afirmativa simple usando COULD.',
                  intermediate: 'Forma una pregunta y una negación usando COULD en un contexto cotidiano.',
                  advanced: 'Construye 2 oraciones combinando COULD con un conector (because, although, however) y tiempo pasado.',
                },
                use: 'Habilidad en pasado y posibilidad.',
                formula: 'S + could + V(base) + C · S + could + not (couldn’t) + V(base) · Could + S + V(base)?',
                examples: {
                  affirmative: ['My siblings could work when they were young.'],
                  negative: ["My siblings couldn't work when they were young."],
                  question: ['Could your siblings work when they were young?'],
                },
                reading:
                  'When I was young, my siblings and I could camp in the mountains every summer. We could not afford a hotel, so we slept in tents. Could you camp when you were a kid?',
                challenges: [
                  'What could you do when you were a kid?',
                  'What could you cook with 10 Bolivianos?',
                  'Where could you play with your friends at your 10s?',
                  'When could you watch TV comfortably?',
                  'What could you do in your free time when a kid?',
                ],
              },
              // -------------------- 5 · WILL --------------------
              {
                n: 5,
                name: 'WILL',
                challengesByLevel: {
                  basic: 'Escribe una oración afirmativa simple usando WILL.',
                  intermediate: 'Forma una pregunta y una negación usando WILL en un contexto cotidiano.',
                  advanced: 'Construye 2 oraciones combinando WILL con un conector (because, although, however) y tiempo pasado.',
                },
                use: 'Futuro: predicciones y promesas.',
                formula: 'S + will + V(base) + C · S + will + not (won’t) + V(base) · Will + S + V(base)?',
                examples: {
                  affirmative: ['Daniela will study psychology next year.'],
                  negative: ["Daniela won't study psychology next year."],
                  question: ['Will Daniela study psychology next year?'],
                },
                reading:
                  'Tomorrow Daniela and her friends will go to Mallasa. They will visit the zoo and will eat ice cream. Daniela will not forget her camera. Will you go to Mallasa with them?',
                challenges: [
                  'What will you do with your friends next week?',
                  'What will you eat on your birthday?',
                  'Where will you celebrate new year?',
                  'When will you go to a party?',
                  'What will you do at the institute tomorrow?',
                ],
              },
              // -------------------- 6 · BE GOING TO --------------------
              {
                n: 6,
                name: 'BE GOING TO',
                challengesByLevel: {
                  basic: 'Escribe una oración afirmativa simple usando BE GOING TO.',
                  intermediate: 'Forma una pregunta y una negación usando BE GOING TO en un contexto cotidiano.',
                  advanced: 'Construye 2 oraciones combinando BE GOING TO con un conector (because, although, however) y tiempo pasado.',
                },
                use: 'Planes futuros cercanos.',
                formula: 'S + am/is/are + going to + V(base) · S + am/is/are + not + going to + V(base) · Am/Is/Are + S + going to + V(base)?',
                examples: {
                  affirmative: ['I am going to travel to Tarija next month.'],
                  negative: ["I'm not going to travel to Tarija next month."],
                  question: ['Are you going to travel to Tarija next month?'],
                },
                reading:
                  "Next week I'm going to start a new job. I'm going to wake up early and I'm going to buy a new laptop. I'm not going to waste time on social media. What are you going to do next week?",
                challenges: [
                  'What are you going to do in the evening?',
                  'Who are you going to thank for your success?',
                  'Where are you going to travel on vacation?',
                  'When are you going to graduate from the institute?',
                  'What are you going to eat on weekend?',
                ],
              },
              // -------------------- 7 · MAY --------------------
              {
                n: 7,
                name: 'MAY',
                challengesByLevel: {
                  basic: 'Escribe una oración afirmativa simple usando MAY.',
                  intermediate: 'Forma una pregunta y una negación usando MAY en un contexto cotidiano.',
                  advanced: 'Construye 2 oraciones combinando MAY con un conector (because, although, however) y tiempo pasado.',
                },
                use: 'Permiso formal y posibilidad cercana.',
                formula: 'S + may + V(base) · S + may + not + V(base) · May + S + V(base)?',
                examples: {
                  affirmative: ['The teacher may prepare a game for the class.'],
                  negative: ["The teacher may not prepare a game for the class."],
                  question: ['May the teacher prepare a game for the class?'],
                },
                reading:
                  "This weekend I may visit my grandmother in the countryside. She may cook my favorite dish. It may rain, so I may take an umbrella. May I come back on Sunday?",
                challenges: [
                  'What may you do after classes?',
                  'Who may you meet with on weekend?',
                  'Where may you travel at the end of the year?',
                  'When may you buy a car or a house?',
                  'What may you cook for dinner?',
                ],
              },
              // -------------------- 8 · MIGHT --------------------
              {
                n: 8,
                name: 'MIGHT',
                challengesByLevel: {
                  basic: 'Escribe una oración afirmativa simple usando MIGHT.',
                  intermediate: 'Forma una pregunta y una negación usando MIGHT en un contexto cotidiano.',
                  advanced: 'Construye 2 oraciones combinando MIGHT con un conector (because, although, however) y tiempo pasado.',
                },
                use: 'Posibilidad presente, futura o pasada (más incierta que MAY).',
                formula: 'S + might + V(base) · S + might + not + V(base) · Might + S + V(base)?',
                examples: {
                  affirmative: ['The students might be on the break now.'],
                  negative: ["The students might not be on the break now."],
                  question: ['Might the students be on the break now?'],
                },
                reading:
                  "We planned a trip last weekend. We might take a spontaneous road trip. We might not stop at any hotel because we love adventure. It might be the best trip of the year!",
                challenges: [
                  'What might you do without money?',
                  'Who might you call when in trouble?',
                  'Where might you escape in an emotional crisis?',
                  'When might you change your bad habits?',
                  'What might you say to your future kids?',
                ],
              },
              // -------------------- 9 · MUST --------------------
              {
                n: 9,
                name: 'MUST',
                challengesByLevel: {
                  basic: 'Escribe una oración afirmativa simple usando MUST.',
                  intermediate: 'Forma una pregunta y una negación usando MUST en un contexto cotidiano.',
                  advanced: 'Construye 2 oraciones combinando MUST con un conector (because, although, however) y tiempo pasado.',
                },
                use: 'Obligación específica y prohibición (mustn’t).',
                formula: 'S + must + V(base) + C · S + must + not (mustn’t) + V(base) · Must + S + V(base)?',
                examples: {
                  affirmative: ['Parents must be patient with their kids.'],
                  negative: ["You mustn't smoke here."],
                  question: ['Must parents be patient with their kids?'],
                },
                reading:
                  "This weekend I must attend a family reunion. I mustn't arrive late because my grandmother gets upset. We must bring something to eat and we mustn't forget the gifts.",
                challenges: [
                  'What must you prepare for going to school?',
                  'Who must you talk to when needing advice?',
                  'Where must you go for vegetables?',
                  'When must you pay your taxes?',
                  'What must you say to a teenager?',
                ],
              },
              // -------------------- 10 · HAD BETTER --------------------
              {
                n: 10,
                name: 'HAD BETTER',
                challengesByLevel: {
                  basic: 'Escribe una oración afirmativa simple usando HAD BETTER.',
                  intermediate: 'Forma una pregunta y una negación usando HAD BETTER en un contexto cotidiano.',
                  advanced: 'Construye 2 oraciones combinando HAD BETTER con un conector (because, although, however) y tiempo pasado.',
                },
                use: 'Advertencia fuerte sobre malas consecuencias.',
                formula: 'S + had better + V(base) + C · S + had better + not + V(base) + C',
                examples: {
                  affirmative: ['My son had better arrive home early tonight.'],
                  negative: ["My son had better not arrive home late tonight."],
                  question: ['Had my son better arrive home early tonight?'],
                },
                reading:
                  "Today I have a very important project. I had better finish it before noon. I had better not get distracted by my phone. Otherwise, my boss might be very angry.",
                challenges: [
                  'What are the things you had better eat to improve your health?',
                  'Who is the person you had better not talk to for your own good?',
                  'Where had you better go when you have a car accident?',
                ],
              },
              // -------------------- 11 · SHOULD --------------------
              {
                n: 11,
                name: 'SHOULD',
                challengesByLevel: {
                  basic: 'Escribe una oración afirmativa simple usando SHOULD.',
                  intermediate: 'Forma una pregunta y una negación usando SHOULD en un contexto cotidiano.',
                  advanced: 'Construye 2 oraciones combinando SHOULD con un conector (because, although, however) y tiempo pasado.',
                },
                use: 'Consejo, opinión o recomendación.',
                formula: 'S + should + V(base) + C · S + should + not (shouldn’t) + V(base) · Should + S + V(base)?',
                examples: {
                  affirmative: ['The teacher should be creative.'],
                  negative: ["The teacher shouldn't be boring."],
                  question: ['Should the teacher be creative?'],
                },
                reading:
                  'Neurolearning techniques help students learn English faster. Teachers should use games, songs, and stories. Students should practice every day. They shouldn’t be afraid of making mistakes!',
                challenges: [
                  'What should you do if you have some free time?',
                  'What should you eat for breakfast?',
                  'Where should you go to relax with friends?',
                  'When should you call your parents?',
                  'What should you do during an earthquake?',
                ],
              },
              // -------------------- 12 · WOULD --------------------
              {
                n: 12,
                name: 'WOULD',
                challengesByLevel: {
                  basic: 'Escribe una oración afirmativa simple usando WOULD.',
                  intermediate: 'Forma una pregunta y una negación usando WOULD en un contexto cotidiano.',
                  advanced: 'Construye 2 oraciones combinando WOULD con un conector (because, although, however) y tiempo pasado.',
                },
                use: 'Situaciones irreales o imaginarias.',
                formula: 'S + would + V(base) + C · S + would + not (wouldn’t) + V(base) · Would + S + V(base)?',
                examples: {
                  affirmative: ['Charly would work 12 hours a day.'],
                  negative: ["Charly wouldn't work 12 hours a day."],
                  question: ['Would Charly work 12 hours a day?'],
                },
                reading:
                  'Next weekend I would go to the beach if I had enough money. I would swim all morning and I would eat fresh seafood. I wouldn’t come back early. Where would you go?',
                challenges: [
                  'What would you do if you were the president?',
                  'Who would you like to see in a concert?',
                  'Where would you go if you had 1 million dollars?',
                  'When would you get married?',
                  'What would you study after finishing English?',
                ],
              },
              // -------------------- 13 · WOULD RATHER --------------------
              {
                n: 13,
                name: 'WOULD RATHER',
                challengesByLevel: {
                  basic: 'Escribe una oración afirmativa simple usando WOULD RATHER.',
                  intermediate: 'Forma una pregunta y una negación usando WOULD RATHER en un contexto cotidiano.',
                  advanced: 'Construye 2 oraciones combinando WOULD RATHER con un conector (because, although, however) y tiempo pasado.',
                },
                use: 'Preferencias.',
                formula: 'S + would rather + V(base) + C · S + would rather + not + V(base) + C · Would + S + rather + V(base)?',
                examples: {
                  affirmative: ['Miriam would rather study English than French.'],
                  negative: ["Miriam would rather not study French."],
                  question: ['Would Miriam rather study English than French?'],
                },
                reading:
                  'I would rather walk in the mountains than watch TV. I would rather cook at home than eat fast food. I would rather spend my time with my family. What would you rather do?',
                challenges: [
                  'What would you rather do with your friends?',
                  'Who would you rather ask for help?',
                  'Where would you rather travel on vacation and why?',
                  'When would you rather go shopping and why?',
                  'What would you rather study after English?',
                ],
              },
              // -------------------- 14 · USED TO --------------------
              {
                n: 14,
                name: 'USED TO',
                challengesByLevel: {
                  basic: 'Escribe una oración afirmativa simple usando USED TO.',
                  intermediate: 'Forma una pregunta y una negación usando USED TO en un contexto cotidiano.',
                  advanced: 'Construye 2 oraciones combinando USED TO con un conector (because, although, however) y tiempo pasado.',
                },
                use: 'Hábitos repetidos en el pasado que ya no ocurren.',
                formula: 'S + used to + V(base) + C · S + didn’t use to + V(base) + C · Did + S + use to + V(base)?',
                examples: {
                  affirmative: ['Jacky used to cry in school.'],
                  negative: ["Jacky didn't use to cry in school."],
                  question: ['Did Jacky use to cry in school?'],
                },
                reading:
                  'When I was a kid, I used to visit my grandparents’ farm every summer. I used to feed the chickens and run in the fields. I didn’t use to have a phone. Did you use to visit your grandparents?',
                challenges: [
                  'What did you use to eat with your friends at school?',
                  'Who did you use to play with in preschool?',
                  'Where did you use to go on vacation at your 10s?',
                  'When did you use to have time when you were 10?',
                  'What did you use to do after classes in elementary?',
                ],
              },
              // -------------------- 15 · LET'S --------------------
              {
                n: 15,
                name: "LET'S",
                use: 'Sugerencias en el momento.',
                formula: "Let's + V(base) + C · Let's not + V(base) + C",
                examples: {
                  affirmative: ["Let's have a barbecue tomorrow night."],
                  negative: ["Let's not have a barbecue tomorrow night."],
                  question: ["Shall we have a barbecue tomorrow night?"],
                },
                reading:
                  "It's a beautiful day! Let's go for a hike this weekend. Let's take water and snacks. Let's not forget the sunscreen. It will be a lot of fun!",
                challenges: [
                  "Let's organize a birthday party for your best friend (affirmative + negative).",
                  "Let's plan a vacation with your family for the end of the year (affirmative + negative).",
                ],
              },
            ],
          },
        ],
      },
    ],
  },

  // ==========================================================================
  //  DÍA 4 · JUEVES AM — Repaso y fluidez conversacional
  // ==========================================================================
  {
    id: 'day4',
    tab: 'Jueves AM',
    title: 'Repaso final y fluidez conversacional',
    description: 'Conectores, expresiones nativas y plantillas de exposición oral.',
    blocks: [
      {
        id: '4.1',
        title: 'Bloque 4.1 · Conectores para fluir',
        sections: [
          {
            id: '4.1.a',
            type: 'vocab',
            title: 'Añadir información',
            items: [
              { en: 'Also', es: 'también' },
              { en: 'And', es: 'y' },
              { en: 'Besides', es: 'además' },
              { en: 'Further', es: 'además (formal)' },
              { en: 'In addition', es: 'adicionalmente' },
              { en: 'Likewise', es: 'igualmente' },
              { en: 'Moreover', es: 'además (formal)' },
            ],
          },
          {
            id: '4.1.b',
            type: 'vocab',
            title: 'Contrastar ideas',
            items: [
              { en: 'But', es: 'pero' },
              { en: 'However', es: 'sin embargo' },
              { en: 'On the other hand', es: 'por otro lado' },
              { en: 'In contrast', es: 'en contraste' },
              { en: 'Nevertheless', es: 'no obstante' },
              { en: 'On the contrary', es: 'al contrario' },
              { en: 'After all', es: 'después de todo' },
            ],
          },
          {
            id: '4.1.c',
            type: 'vocab',
            title: 'Dar ejemplos y enfatizar',
            items: [
              { en: 'For example', es: 'por ejemplo' },
              { en: 'For instance', es: 'por ejemplo' },
              { en: 'Indeed', es: 'en efecto' },
              { en: 'In fact', es: 'de hecho' },
              { en: 'Especially', es: 'especialmente' },
              { en: 'Such as', es: 'tales como' },
            ],
          },
          {
            id: '4.1.d',
            type: 'vocab',
            title: 'Causa y consecuencia',
            items: [
              { en: 'Because', es: 'porque' },
              { en: 'Because of', es: 'a causa de' },
              { en: 'So', es: 'así que' },
              { en: 'Since', es: 'ya que' },
              { en: 'Therefore', es: 'por lo tanto' },
              { en: 'Although', es: 'aunque' },
              { en: 'While', es: 'mientras' },
              { en: 'Instead', es: 'en cambio' },
            ],
          },
        ],
      },
      {
        id: '4.2',
        title: 'Bloque 4.2 · Expresiones informales cotidianas',
        sections: [
          {
            id: '4.2.a',
            type: 'vocab',
            title: '10 expresiones que debes conocer',
            items: [
              { en: 'Chill out', es: 'Relájate' },
              { en: 'Come on!', es: '¡Vamos!' },
              { en: 'Hang out', es: 'Pasar el rato' },
              { en: "I'm broke", es: 'Estoy sin dinero' },
              { en: "That's cool", es: 'Eso está genial' },
              { en: 'No way!', es: '¡De ninguna manera!' },
              { en: 'No worries!', es: '¡No te preocupes!' },
              { en: 'Take it easy', es: 'Tómalo con calma' },
              { en: "What's up?", es: '¿Qué pasa?' },
              { en: 'Piece of cake', es: 'Muy fácil' },
            ],
          },
        ],
      },
      {
        id: '4.3',
        title: 'Bloque 4.3 · Inglés básico vs. inglés nativo',
        sections: [
          {
            id: '4.3.a',
            type: 'vocab',
            title: 'Suena como un nativo',
            items: [
              { en: "I'm ready", es: "I'm all set" },
              { en: "I don't know", es: 'No idea' },
              { en: "I'm listening", es: "I'm all ears" },
              { en: "I don't care", es: 'Whatever' },
              { en: 'I will do it', es: "I'm on it" },
              { en: 'I understand', es: 'Got it' },
              { en: "I'm sad", es: "I'm down" },
              { en: "I'm okay", es: "Can't complain" },
              { en: 'I need help', es: 'Give me a hand' },
              { en: 'I made a mistake', es: 'I messed up' },
              { en: 'Let me know', es: 'Keep me posted' },
              { en: 'I like it a lot', es: "I'm really into it" },
              { en: 'Be careful', es: 'Watch out' },
              { en: "It's expensive", es: 'It costs a fortune' },
              { en: 'Keep it secret', es: 'Keep it under wraps' },
              { en: "I'll try", es: "I'll give it a shot" },
            ],
          },
        ],
      },
      {
        id: '4.4',
        title: 'Bloque 4.4 · Plantillas modelo de exposición oral',
        sections: [
          {
            id: '4.4.a',
            type: 'speech',
            title: 'Discurso modelo #1 · “My English Journey”',
            text:
              "Good morning, everyone. My name is [your name] and today I want to talk about my English journey. First of all, I used to be afraid of speaking English. However, I decided to change that, so I started practicing every day. In addition, I must say that discipline is key. You should listen to music in English, and you should not be afraid of making mistakes. Besides, I am going to keep studying because I would rather be fluent than perfect. On the other hand, I also believe that having fun is important. Let's practice together and let's not give up. Thank you!",
          },
          {
            id: '4.4.b',
            type: 'speech',
            title: 'Discurso modelo #2 · “My Future Plans”',
            text:
              "Hello, everyone. Today I would like to share my future plans. First, I am going to finish my English course because I want to open new doors. In fact, I used to dream about traveling, and now I can do it. Secondly, I must study hard, but I should also rest. Moreover, I would rather work in a job I love than in a job that pays more. Although challenges will come, I will not stop. Therefore, let's keep going, and let's not forget why we started. Thanks for listening!",
          },
        ],
      },
    ],
  },
];
