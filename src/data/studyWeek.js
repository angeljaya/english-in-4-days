// SEVENGLISH · Días 5, 6 y 7
const v = (id, title, rows) => ({ id, type: 'vocab', title, items: rows.map(([en, es, ex, exEs]) => (ex ? { en, es, ex, exEs } : { en, es })) });

export const weekDays = [
  {
    id: 'day5', tab: 'Viernes', title: 'Supervivencia y vida real',
    description: 'Phrasal verbs de la calle, frases para salir del apuro y cómo mantener una conversación.',
    blocks: [
      { id: '5.1', title: 'Bloque 5.1 · Los 25 phrasal verbs de la calle', sections: [
        v('5.1.a', 'Rutina y vida diaria', [
          ['Wake up', 'despertarse', 'I wake up at six every day.', 'Me despierto a las seis todos los días.'],
          ['Get up', 'levantarse', 'I get up and take a shower.', 'Me levanto y me ducho.'],
          ['Put on', 'ponerse (ropa)', 'Put on your jacket, it is cold.', 'Ponte la chaqueta, hace frío.'],
          ['Take off', 'quitarse / despegar', 'Please take off your shoes.', 'Por favor quítate los zapatos.'],
          ['Turn on', 'encender', 'Can you turn on the light?', '¿Puedes encender la luz?'],
          ['Turn off', 'apagar', 'Turn off your phone in class.', 'Apaga tu celular en clase.'],
          ['Clean up', 'limpiar / ordenar', 'We clean up the house on Saturdays.', 'Limpiamos la casa los sábados.'],
          ['Pick up', 'recoger', 'I pick up my sister after school.', 'Recojo a mi hermana después de la escuela.'],
        ]),
        v('5.1.b', 'Personas y planes', [
          ['Hang out', 'pasar el rato', 'We hang out at the plaza.', 'Pasamos el rato en la plaza.'],
          ['Get along', 'llevarse bien', 'I get along with my neighbors.', 'Me llevo bien con mis vecinos.'],
          ['Show up', 'aparecer / llegar', 'He showed up late again.', 'Llegó tarde otra vez.'],
          ['Call back', 'devolver la llamada', 'I will call you back in an hour.', 'Te devuelvo la llamada en una hora.'],
          ['Find out', 'enterarse / averiguar', 'I need to find out the price.', 'Necesito averiguar el precio.'],
          ['Look after', 'cuidar', 'My aunt looks after the kids.', 'Mi tía cuida a los niños.'],
          ['Grow up', 'crecer', 'I grew up in El Alto.', 'Crecí en El Alto.'],
          ['Put off', 'posponer', 'Do not put off your homework.', 'No pospongas tu tarea.'],
        ]),
        v('5.1.c', 'Resolver problemas', [
          ['Figure out', 'descifrar / resolver', 'I cannot figure out this app.', 'No logro entender esta aplicación.'],
          ['Give up', 'rendirse', 'Never give up on your English.', 'Nunca te rindas con tu inglés.'],
          ['Look for', 'buscar', 'I am looking for my keys.', 'Estoy buscando mis llaves.'],
          ['Run out of', 'quedarse sin', 'We ran out of bread.', 'Nos quedamos sin pan.'],
          ['Fill out', 'llenar (un formulario)', 'Please fill out this form.', 'Por favor llene este formulario.'],
          ['Check in', 'registrarse', 'We check in at the hotel at noon.', 'Nos registramos en el hotel al mediodía.'],
          ['Work out', 'ejercitarse / resultar', 'I work out three times a week.', 'Hago ejercicio tres veces por semana.'],
          ['Break down', 'averiarse', 'The bus broke down on the way.', 'El bus se averió en el camino.'],
          ['Come back', 'regresar', 'I will come back tomorrow.', 'Regresaré mañana.'],
        ]),
      ] },
      { id: '5.2', title: 'Bloque 5.2 · Frases de supervivencia', sections: [
        v('5.2.a', 'Restaurante', [
          ['A table for two, please.', 'Una mesa para dos, por favor.'],
          ['Could I see the menu?', '¿Podría ver el menú?'],
          ['I would like the chicken, please.', 'Quisiera el pollo, por favor.'],
          ['Can I have the bill, please?', '¿Me trae la cuenta, por favor?'],
        ]),
        v('5.2.b', 'Compras', [
          ['How much is this?', '¿Cuánto cuesta esto?'],
          ['Do you have a smaller size?', '¿Tiene una talla más pequeña?'],
          ['Can I pay by card?', '¿Puedo pagar con tarjeta?'],
          ['I am just looking, thank you.', 'Solo estoy mirando, gracias.'],
        ]),
        v('5.2.c', 'Direcciones', [
          ['Excuse me, where is the bus station?', 'Disculpe, ¿dónde está la terminal de buses?'],
          ['Go straight and turn left.', 'Siga recto y doble a la izquierda.'],
          ['Is it far from here?', '¿Está lejos de aquí?'],
          ['It is two blocks away.', 'Está a dos cuadras.'],
        ]),
        v('5.2.d', 'Aeropuerto y hotel', [
          ['Where is the check-in counter?', '¿Dónde está el mostrador de registro?'],
          ['What time is boarding?', '¿A qué hora es el abordaje?'],
          ['I have a reservation under my name.', 'Tengo una reserva a mi nombre.'],
          ['Is breakfast included?', '¿El desayuno está incluido?'],
        ]),
        v('5.2.e', 'Emergencias', [
          ['I need help, please.', 'Necesito ayuda, por favor.'],
          ['Call an ambulance!', '¡Llamen a una ambulancia!'],
          ['I have lost my passport.', 'He perdido mi pasaporte.'],
          ['Is there a pharmacy nearby?', '¿Hay una farmacia cerca?'],
        ]),
      ] },
      { id: '5.3', title: 'Bloque 5.3 · Conversación fluida', sections: [
        v('5.3.a', 'Preguntas para seguir hablando', [
          ['What do you mean?', '¿Qué quieres decir?'],
          ['How was it?', '¿Cómo estuvo?'],
          ['And then what happened?', '¿Y luego qué pasó?'],
          ['What about you?', '¿Y tú?'],
          ['How long have you been doing that?', '¿Hace cuánto haces eso?'],
        ]),
        v('5.3.b', 'Reacciones naturales', [
          ['Really?', '¿En serio?'],
          ['That sounds great!', '¡Eso suena genial!'],
          ['Oh, I am sorry to hear that.', 'Oh, lamento oír eso.'],
          ['No kidding!', '¡No me digas!'],
          ['That makes sense.', 'Tiene sentido.'],
          ['Let me think for a second.', 'Déjame pensar un segundo.'],
        ]),
      ] },
    ],
  },
  {
    id: 'day6', tab: 'Sábado', title: 'Inglés profesional, entrevistas y opiniones',
    description: 'Condicionales para decidir, entrevista de trabajo y cómo opinar con educación.',
    blocks: [
      { id: '6.1', title: 'Bloque 6.1 · Condicionales prácticos', sections: [
        { id: '6.1.a', type: 'rule', title: 'Las dos fórmulas', items: [
          { en: 'If + present, will + verb.', es: 'Primer condicional: algo posible y real.' },
          { en: 'If + past, would + verb.', es: 'Segundo condicional: algo imaginado o poco probable.' },
        ] },
        v('6.1.b', 'Primer condicional: decisiones', [
          ['If I study today, I will pass the exam.', 'Si estudio hoy, aprobaré el examen.'],
          ['If it rains, we will stay home.', 'Si llueve, nos quedaremos en casa.'],
          ['If you save money, you will travel soon.', 'Si ahorras dinero, viajarás pronto.'],
          ['I will call you if I finish early.', 'Te llamaré si termino temprano.'],
        ]),
        v('6.1.c', 'Segundo condicional: metas y sueños', [
          ['If I had more time, I would learn French.', 'Si tuviera más tiempo, aprendería francés.'],
          ['If I spoke perfect English, I would apply for that job.', 'Si hablara inglés perfecto, postularía a ese trabajo.'],
          ['If I were you, I would accept the offer.', 'Si yo fuera tú, aceptaría la oferta.'],
          ['What would you do if you won a scholarship?', '¿Qué harías si ganaras una beca?'],
        ]),
      ] },
      { id: '6.2', title: 'Bloque 6.2 · Entrevista de trabajo', sections: [
        v('6.2.a', 'Tell me about yourself', [
          ['Tell me about yourself.', 'Háblame de ti.'],
          ['I am a responsible person and I enjoy learning new things.', 'Soy una persona responsable y disfruto aprender cosas nuevas.'],
          ['I have two years of experience in customer service.', 'Tengo dos años de experiencia en atención al cliente.'],
          ['Right now I am improving my English.', 'Ahora mismo estoy mejorando mi inglés.'],
        ]),
        v('6.2.b', 'Fortalezas y debilidades', [
          ['What are your strengths?', '¿Cuáles son tus fortalezas?'],
          ['I am organized and I work well in a team.', 'Soy organizado y trabajo bien en equipo.'],
          ['What is your biggest weakness?', '¿Cuál es tu mayor debilidad?'],
          ['I used to be shy, but I am practicing public speaking.', 'Antes era tímido, pero estoy practicando hablar en público.'],
        ]),
        v('6.2.c', 'Preguntas clave', [
          ['Why do you want to work here?', '¿Por qué quieres trabajar aquí?'],
          ['I want to grow and I admire your company.', 'Quiero crecer y admiro su empresa.'],
          ['Where do you see yourself in five years?', '¿Dónde te ves en cinco años?'],
          ['I would like to lead a small team.', 'Me gustaría liderar un equipo pequeño.'],
          ['Do you have any questions for us?', '¿Tienes alguna pregunta para nosotros?'],
          ['What does a typical day look like?', '¿Cómo es un día normal?'],
        ]),
      ] },
      { id: '6.3', title: 'Bloque 6.3 · Opinar y discrepar con educación', sections: [
        v('6.3.a', 'Dar tu opinión', [
          ['In my opinion, this is a good idea.', 'En mi opinión, es una buena idea.'],
          ['I think we should try it.', 'Creo que deberíamos intentarlo.'],
          ['From my point of view, it is too expensive.', 'Desde mi punto de vista, es demasiado caro.'],
        ]),
        v('6.3.b', 'Estar de acuerdo', [
          ['I totally agree with you.', 'Estoy totalmente de acuerdo contigo.'],
          ['That is a great point.', 'Ese es un gran punto.'],
          ['Exactly, I was thinking the same.', 'Exacto, estaba pensando lo mismo.'],
        ]),
        v('6.3.c', 'Discrepar con respeto', [
          ['I see your point, but I disagree.', 'Entiendo tu punto, pero no estoy de acuerdo.'],
          ['I am not sure about that.', 'No estoy seguro de eso.'],
          ['That may be true, however, we need more information.', 'Puede ser cierto, sin embargo, necesitamos más información.'],
          ['Could we consider another option?', '¿Podríamos considerar otra opción?'],
        ]),
      ] },
    ],
  },
  {
    id: 'day7', tab: 'Domingo', title: 'Inmersión total: pensar en inglés',
    description: 'Habla rápida real, errores típicos del hispanohablante y el reto final de la semana.',
    blocks: [
      { id: '7.1', title: 'Bloque 7.1 · Connected speech y reducciones', sections: [
        v('7.1.a', 'Reducciones (se oyen mucho; no se escriben en textos formales)', [
          ['Gonna', 'going to: voy a', 'I am gonna call her.', 'Voy a llamarla.'],
          ['Wanna', 'want to: quiero', 'Do you wanna come?', '¿Quieres venir?'],
          ['Gotta', 'got to: tengo que', 'I gotta go now.', 'Tengo que irme ya.'],
          ['Dunno', "don't know: no sé", 'I dunno the answer.', 'No sé la respuesta.'],
          ['Kinda', 'kind of: algo, un poco', 'I am kinda tired.', 'Estoy algo cansado.'],
          ['Lemme', 'let me: déjame', 'Lemme see that.', 'Déjame ver eso.'],
          ['Gimme', 'give me: dame', 'Gimme a second.', 'Dame un segundo.'],
        ]),
        v('7.1.b', 'Palabras que se unen', [
          ['What are you doing?', 'Suena parecido a “uáraya dúing”.'],
          ['Check it out.', 'Suena parecido a “chékiraut”.'],
          ['Nice to meet you.', 'Suena parecido a “náis ta mítcha”.'],
          ['Did you eat?', 'Suena parecido a “díya it”.'],
        ]),
      ] },
      { id: '7.2', title: 'Bloque 7.2 · Falsos amigos y errores típicos', sections: [
        v('7.2.a', 'Falsos amigos', [
          ['Actually', 'en realidad (no “actualmente”)', 'Actually, I live in La Paz.', 'En realidad, vivo en La Paz.'],
          ['Eventually', 'con el tiempo, al final (no “eventualmente”)', 'Eventually, you will speak fluently.', 'Con el tiempo hablarás con fluidez.'],
          ['Realize', 'darse cuenta (no “realizar”)', 'I did not realize the time.', 'No me di cuenta de la hora.'],
          ['Library', 'biblioteca (no “librería”)', 'I study at the library.', 'Estudio en la biblioteca.'],
          ['Embarrassed', 'avergonzado (no “embarazada”)', 'I was so embarrassed.', 'Estaba muy avergonzado.'],
          ['Assist', 'ayudar (asistir a clase es “attend”)', 'I attend class every Monday.', 'Asisto a clase todos los lunes.'],
          ['Sensible', 'sensato (sensible es “sensitive”)', 'That is a sensible decision.', 'Esa es una decisión sensata.'],
          ['Carpet', 'alfombra (carpeta es “folder”)', 'The carpet is new.', 'La alfombra es nueva.'],
          ['Success', 'éxito (suceso es “event”)', 'Practice is the key to success.', 'La práctica es la clave del éxito.'],
        ]),
        v('7.2.b', 'Errores típicos (forma correcta)', [
          ['I am twenty years old.', 'Tengo 20 años. No se dice “I have 20 years”.'],
          ['I agree with you.', 'Estoy de acuerdo. No se dice “I am agree”.'],
          ['People are friendly.', 'La gente es amable. “People” es plural.'],
          ['It depends on the price.', 'Depende del precio. No “depends of”.'],
          ['She explained the rule to me.', 'Me explicó la regla. No “explained me”.'],
          ['I have been here since Monday.', 'Estoy aquí desde el lunes.'],
        ]),
      ] },
      { id: '7.3', title: 'Bloque 7.3 · Discurso maestro y reto final', sections: [
        { id: '7.3.a', type: 'speech', title: 'Discurso maestro · “One Week Later”', text: "Good evening, everyone. My name is [your name], and I want to tell you about my week. On Monday, I was nervous because I could not say many words. However, I did not give up. I learned verbs, I practiced modals and I figured out how to ask questions. Actually, I realized that mistakes are part of the process. Right now, I can introduce myself, give my opinion and survive at a restaurant or an airport. If I practice every day, I will speak with more confidence. If I had the chance to travel, I would talk to people without fear. In my opinion, you should not wait until you are perfect. Moreover, I am going to keep learning, so let's keep going together. Thank you!" },
        v('7.3.b', 'Reto final: responde en voz alta sin leer', [
          ['What did you learn this week?', '¿Qué aprendiste esta semana?'],
          ['What can you do now that you could not do before?', '¿Qué puedes hacer ahora que antes no podías?'],
          ['What would you do if you lived in another country?', '¿Qué harías si vivieras en otro país?'],
          ['What are you going to do next week?', '¿Qué vas a hacer la próxima semana?'],
          ['What should a new student do?', '¿Qué debería hacer un estudiante nuevo?'],
        ]),
      ] },
    ],
  },
];
