// Roleplay ramificado sin IA. Cada respuesta: q = 2 (muy natural), 1 (correcta), 0 (conviene mejorarla)
const o = (en, es, q, next, tip = '') => ({ en, es, q, next, tip });
const n = (npc, npcEs, options = []) => ({ npc, npcEs, options });

export const roleplays = [
  {
    id: 'interview', title: 'Entrevista de trabajo', start: 'a',
    nodes: {
      a: n('Good morning. Please, have a seat. How are you today?', 'Buenos días. Tome asiento. ¿Cómo está hoy?', [
        o("Good morning. I'm very well, thank you for having me.", 'Buenos días. Muy bien, gracias por recibirme.', 2, 'b'),
        o("I'm fine, thanks. And you?", 'Bien, gracias. ¿Y usted?', 1, 'b'),
        o('Yes, good. What is the salary?', 'Sí, bien. ¿Cuál es el sueldo?', 0, 'b', 'No preguntes por el sueldo en el saludo.'),
      ]),
      b: n('So, tell me about yourself.', 'Cuénteme sobre usted.', [
        o("I have two years of experience in sales, and I enjoy helping customers.", 'Tengo dos años de experiencia en ventas y disfruto ayudar a los clientes.', 2, 'exp'),
        o("I don't have much experience yet, but I learn quickly.", 'Aún no tengo mucha experiencia, pero aprendo rápido.', 2, 'noexp'),
        o('I am from Bolivia and I have 25 years.', 'Soy de Bolivia y tengo 25 años.', 0, 'noexp', 'Para la edad se dice "I am 25 years old", no "I have".'),
      ]),
      exp: n('Great. Can you tell me about a difficult situation with a customer?', 'Bien. ¿Una situación difícil con un cliente?', [
        o('A customer was upset, so I listened carefully and offered a solution.', 'Un cliente estaba molesto; lo escuché y ofrecí una solución.', 2, 'why'),
        o('Sometimes customers are angry. I try to be calm.', 'A veces se enojan. Trato de estar tranquilo.', 1, 'why'),
        o('I never have problems.', 'Nunca tengo problemas.', 0, 'why', 'Da un ejemplo concreto: situación, lo que hiciste y el resultado.'),
      ]),
      noexp: n('That is fine. What is one of your strengths?', 'Está bien. ¿Cuál es una de sus fortalezas?', [
        o("I'm organized, and I always finish what I start.", 'Soy organizado y siempre termino lo que empiezo.', 2, 'why'),
        o('I am very responsible.', 'Soy muy responsable.', 1, 'why'),
        o('My strength is I am perfect.', 'Mi fortaleza es que soy perfecto.', 0, 'why', 'Elige una fortaleza real y explícala.'),
      ]),
      why: n('Why do you want to work with us?', '¿Por qué quiere trabajar con nosotros?', [
        o("I admire your company, and I'd like to grow with your team.", 'Admiro su empresa y quiero crecer con su equipo.', 2, 'end'),
        o('I want to work here because I need experience.', 'Quiero trabajar aquí porque necesito experiencia.', 1, 'end'),
        o('Because I need money.', 'Porque necesito dinero.', 0, 'end', 'Habla de lo que aportas y de por qué esa empresa.'),
      ]),
      end: n("Thank you. We'll be in touch soon. Goodbye!", 'Gracias. Nos comunicaremos pronto. ¡Adiós!'),
    },
  },
  {
    id: 'restaurant', title: 'En el restaurante', start: 'a',
    nodes: {
      a: n('Hi there! Table for how many?', '¡Hola! ¿Mesa para cuántos?', [
        o('A table for two, please.', 'Una mesa para dos, por favor.', 2, 'b'),
        o('Two persons.', 'Dos personas.', 1, 'b', 'Suena más natural "A table for two, please".'),
        o('I want a table now.', 'Quiero una mesa ya.', 0, 'b', 'Usa "please" y evita "I want" al pedir.'),
      ]),
      b: n('Here you go. Are you ready to order?', 'Aquí tiene. ¿Listo para ordenar?', [
        o("Could I have the grilled chicken, please?", '¿Me da el pollo a la parrilla, por favor?', 2, 'drink'),
        o('Not yet. What do you recommend?', 'Todavía no. ¿Qué recomienda?', 2, 'rec'),
        o('Give me chicken.', 'Deme pollo.', 0, 'drink', '"Give me" suena brusco. Di "I\'ll have..." o "Could I have...".'),
      ]),
      rec: n('The pasta is really popular. Would you like to try it?', 'La pasta es muy pedida. ¿Quiere probarla?', [
        o("That sounds great. I'll have the pasta.", 'Suena muy bien. Quiero la pasta.', 2, 'drink'),
        o("No, thanks. I'll have the soup.", 'No, gracias. Quiero la sopa.', 1, 'drink'),
      ]),
      drink: n('Anything to drink?', '¿Algo de beber?', [
        o("I'll have a lemonade, please.", 'Una limonada, por favor.', 2, 'bill'),
        o('Just water, thanks.', 'Solo agua, gracias.', 2, 'bill'),
        o('Yes, drink.', 'Sí, beber.', 0, 'bill', 'Di qué quieres: "Water, please".'),
      ]),
      bill: n('How was everything?', '¿Qué tal estuvo todo?', [
        o('It was delicious. Could we have the check, please?', 'Delicioso. ¿Nos trae la cuenta, por favor?', 2, 'end'),
        o('Good. The bill.', 'Bien. La cuenta.', 0, 'end', 'Pide con "Could we have the check, please?".'),
      ]),
      end: n('Sure! Thank you and come again.', '¡Claro! Gracias y vuelva pronto.'),
    },
  },
  {
    id: 'introduction', title: 'Presentación personal', start: 'a',
    nodes: {
      a: n("Hi! I don't think we've met. I'm Alex.", '¡Hola! Creo que no nos conocemos. Soy Alex.', [
        o("Nice to meet you, Alex. I'm Sam.", 'Mucho gusto, Alex. Soy Sam.', 2, 'b'),
        o('Hello. My name is Sam.', 'Hola. Me llamo Sam.', 1, 'b'),
        o('I am Sam. Goodbye.', 'Soy Sam. Adiós.', 0, 'b', '"Goodbye" cierra la conversación.'),
      ]),
      b: n('So, what do you do?', '¿Y a qué te dedicas?', [
        o("I'm a student. I'm studying design.", 'Soy estudiante. Estudio diseño.', 2, 'study'),
        o('I work at a small store.', 'Trabajo en una tienda pequeña.', 2, 'work'),
        o('I do good.', 'Hago bien.', 0, 'work', '"What do you do?" pregunta por tu trabajo o estudios.'),
      ]),
      study: n('Cool! How do you like it?', '¡Qué bien! ¿Te gusta?', [
        o("I love it, although it's a lot of work.", 'Me encanta, aunque es mucho trabajo.', 2, 'free'),
        o('I like it.', 'Me gusta.', 1, 'free'),
      ]),
      work: n('Oh, nice. How long have you worked there?', '¿Hace cuánto trabajas ahí?', [
        o("I've worked there for two years.", 'Trabajo ahí hace dos años.', 2, 'free'),
        o('Since two years.', 'Desde dos años.', 0, 'free', 'Con duración se usa "for": "for two years".'),
      ]),
      free: n('And what do you like to do in your free time?', '¿Qué te gusta hacer en tu tiempo libre?', [
        o('I enjoy playing soccer. How about you?', 'Disfruto jugar fútbol. ¿Y tú?', 2, 'end', ''),
        o('I like music and movies.', 'Me gustan la música y las películas.', 1, 'end'),
        o('I like play soccer.', 'Me gusta jugar fútbol.', 0, 'end', 'Se dice "I like playing" o "I like to play".'),
      ]),
      end: n("That's awesome. It was great talking to you!", '¡Genial! Fue un gusto conversar contigo.'),
    },
  },
];
