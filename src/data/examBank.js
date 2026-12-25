import { newExams, extras } from './examWeek';

export const EXAM_ORDER = ['day1', 'day2', 'day3', 'day4', 'day5', 'day6', 'day7', 'final'];

export const EXAM_BANK = {
  day1: {
    title: 'Día 1 · Pronunciación, Alfabeto, To Be y Días',
    levels: {
      basic: {
        listening: [
          { prompt: '1. Saludo básico:', audio: 'Hello, my name is Sarah and I am a teacher.', options: ['Hello, my name is Sarah and I am a teacher.', 'Hi, my name is Clara and I am a doctor.', 'She is Sarah and she is a student.'], answer: 0 },
          { prompt: '2. Número de sala:', audio: 'My room number is four hundred and twelve.', options: ['420', '412', '402'], answer: 1 },
          { prompt: '3. Día de clase:', audio: 'Our English class is on Monday and Wednesday.', options: ['Monday and Wednesday', 'Tuesday and Thursday', 'Monday and Friday'], answer: 0 }
        ],
        speaking: [
          { prompt: 'Frase 1 (To Be):', target: 'I am ready to learn English today' },
          { prompt: 'Frase 2 (Pregunta):', target: 'Are you from Bolivia' },
          { prompt: 'Frase 3 (Negación):', target: 'He is not busy on Sunday' }
        ],
        reading: [
          { passage: 'Ana is twenty-two years old. She is a student in Santa Cruz. Her classes are on Mondays and Fridays.', question: '1. When are Ana’s classes?', options: ['Tuesdays and Thursdays', 'Mondays and Fridays', 'Every day'], answer: 1 },
          { passage: 'Luis and Carlos are brothers. They are very friendly and punctual.', question: '2. Who are Luis and Carlos?', options: ['Teachers', 'Brothers', 'Doctors'], answer: 1 }
        ],
        writing: [
          { prompt: '1. Preséntate en 2 oraciones usando am / is / are.', requiredRegex: /\b(am|is|are|'m|'s|'re)\b/i, minWords: 7 },
          { prompt: '2. Escribe qué día es hoy usando un día de la semana.', requiredRegex: /\b(monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/i, minWords: 5 }
        ]
      },
      intermediate: {
        listening: [
          { prompt: '1. Presentación laboral:', audio: 'Good morning, I am the new project coordinator based in our regional office.', options: ['I am the new sales director.', 'I am the new project coordinator based in our regional office.', 'I am visiting tomorrow.'], answer: 1 },
          { prompt: '2. Código de registro:', audio: 'Please register code K as in Kilo, X as in X-ray, nine, double three.', options: ['KX-93', 'KX-933', 'CX-933'], answer: 1 },
          { prompt: '3. Disponibilidad:', audio: 'The conference room is not available on Thursday afternoon, only on Friday morning.', options: ['Thursday afternoon', 'Friday morning', 'All week'], answer: 1 }
        ],
        speaking: [
          { prompt: 'Frase 1 (Agenda):', target: 'Are you available for a brief call on Wednesday afternoon' },
          { prompt: 'Frase 2 (Equipo):', target: 'Our developers are responsible for the main platform' },
          { prompt: 'Frase 3 (Aclaración):', target: 'She is not in the office today because she is traveling' }
        ],
        reading: [
          { passage: 'Daniel works as a logistics supervisor. He travels to Santa Cruz every Tuesday and Thursday to coordinate shipments.', question: '1. How often does Daniel travel to Santa Cruz?', options: ['Once a month', 'Every Tuesday and Thursday', 'Every weekend'], answer: 1 },
          { passage: 'Customer support is available twenty-four hours a day, except on national holidays when only emergency staff are on duty.', question: '2. When is only emergency staff on duty?', options: ['Every Sunday', 'On national holidays', 'At night'], answer: 1 }
        ],
        writing: [
          { prompt: '1. Describe tu rol y el horario de tu equipo usando To Be y días.', requiredRegex: /\b(am|is|are)\b/i, minWords: 11 },
          { prompt: '2. Redacta una negación y una pregunta formal para confirmar reunión.', requiredRegex: /\b(are|is|not|n't)\b/i, minWords: 10 }
        ]
      },
      advanced: {
        listening: [
          { prompt: '1. Anuncio ejecutivo:', audio: 'Despite initial delays, our cross-functional team is fully aligned ahead of Wednesday’s board review.', options: ['Board review canceled.', 'The team is aligned ahead of Wednesday’s board review.', 'Delays stopped alignment.'], answer: 1 },
          { prompt: '2. Deletreo técnico:', audio: 'The server identifier is Z as in Zulu, Q as in Quebec, hyphen, eight zero nine, W.', options: ['ZQ-809W', 'SQ-890W', 'ZQ-809V'], answer: 0 },
          { prompt: '3. Condición de agenda:', audio: 'Unless stakeholders are available on Thursday, we are postponing the rollout until next Monday.', options: ['Rollout is Thursday.', 'Rollout moves to Monday unless stakeholders are available Thursday.', 'Canceled.'], answer: 1 }
        ],
        speaking: [
          { prompt: 'Frase 1 (Ejecutivo):', target: 'We are currently streamlining our onboarding process for international clients' },
          { prompt: 'Frase 2 (Estratégico):', target: 'Is the leadership committee aware of the revised timeline for Friday' },
          { prompt: 'Frase 3 (Fonética):', target: 'Thorough preparation is essential whenever you present quarterly metrics' }
        ],
        reading: [
          { passage: 'Professionals who articulate their roles concisely and confirm schedules accurately minimize costly misunderstandings across time zones.', question: '1. What minimizes costly misunderstandings?', options: ['Working longer', 'Articulating roles concisely and confirming schedules accurately', 'Fewer calls'], answer: 1 },
          { passage: 'While automated tools are useful for initial spelling checks, human oversight remains indispensable for sensitive legal nomenclature.', question: '2. What remains indispensable for legal nomenclature?', options: ['Automated tools', 'Human oversight', 'Shorter texts'], answer: 1 }
        ],
        writing: [
          { prompt: '1. Redacta un perfil ejecutivo (mín. 14 palabras) con rol, responsabilidades y disponibilidad.', requiredRegex: /\b(am|is|are)\b/i, minWords: 14 },
          { prompt: '2. Escribe una nota aclarando un cambio de agenda entre dos días de la semana.', requiredRegex: /\b(monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/i, minWords: 12 }
        ]
      }
    }
  },
  day2: {
    title: 'Día 2 · 100 Verbos, Pasado, Futuro y Números',
    levels: {
      basic: {
        listening: [
          { prompt: '1. Ayer:', audio: 'Yesterday I went to the market and bought fresh fruit.', options: ['Yesterday I went to the market and bought fresh fruit.', 'Tomorrow I will go to the market.', 'Yesterday I worked at home.'], answer: 0 },
          { prompt: '2. Precio:', audio: 'This book costs twenty-five dollars.', options: ['$15', '$25', '$52'], answer: 1 },
          { prompt: '3. Plan de mañana:', audio: 'Tomorrow we will study English at seven.', options: ['Studied yesterday', 'Tomorrow we will study English at seven', 'Study every morning'], answer: 1 }
        ],
        speaking: [
          { prompt: 'Frase 1 (Pasado):', target: 'I worked yesterday and finished early' },
          { prompt: 'Frase 2 (Pregunta):', target: 'Did you see that movie last night' },
          { prompt: 'Frase 3 (Futuro):', target: 'I will call you tomorrow morning' }
        ],
        reading: [
          { passage: 'Yesterday, Maria woke up at seven. She drank coffee and took the bus to work. She arrived on time.', question: '1. How did Maria go to work?', options: ['By car', 'By bus', 'On foot'], answer: 1 },
          { passage: 'Next week, Pedro will buy a new phone because his old phone broke yesterday.', question: '2. Why will Pedro buy a new phone?', options: ['Stolen', 'His old phone broke', 'Wants two'], answer: 1 }
        ],
        writing: [
          { prompt: '1. Escribe 1 oración sobre ayer usando un verbo en pasado.', requiredRegex: /\b(went|worked|studied|ate|bought|saw|had|did|played)\b/i, minWords: 6 },
          { prompt: '2. Escribe 1 oración sobre mañana usando "will".', requiredRegex: /\b(will|'ll)\b/i, minWords: 6 }
        ]
      },
      intermediate: {
        listening: [
          { prompt: '1. Reporte de ayer:', audio: 'Yesterday we met with the supplier and negotiated a fifteen percent discount.', options: ['Canceled contract.', 'We met with the supplier and negotiated a 15% discount.', 'Will meet next week.'], answer: 1 },
          { prompt: '2. Cifra financiera:', audio: 'Quarterly revenue reached forty-two thousand six hundred dollars.', options: ['$42,600', '$46,200', '$24,600'], answer: 0 },
          { prompt: '3. Plan de proyecto:', audio: 'Next month we are going to migrate all user accounts to the new server.', options: ['Migrated last month.', 'We are going to migrate all user accounts next month.', 'Stopped migration.'], answer: 1 }
        ],
        speaking: [
          { prompt: 'Frase 1 (Irregulares):', target: 'She wrote three proposals and sent them before noon' },
          { prompt: 'Frase 2 (Pregunta):', target: 'Did you understand the feedback from the client' },
          { prompt: 'Frase 3 (Going to):', target: 'We are going to launch the campaign next Tuesday' }
        ],
        reading: [
          { passage: 'Last quarter, our team built an automated dashboard. It saved fifteen hours of manual reporting every week.', question: '1. How much time did the dashboard save weekly?', options: ['Forty hours', 'Fifteen hours', 'Four hours'], answer: 1 },
          { passage: 'Tomorrow morning, the director will announce next year’s budget. Leads submitted estimates yesterday.', question: '2. When did leads submit estimates?', options: ['Tomorrow', 'Yesterday', 'Last month'], answer: 1 }
        ],
        writing: [
          { prompt: '1. Cuenta un logro reciente usando 2 verbos irregulares en pasado.', requiredRegex: /\b(went|bought|wrote|spoke|made|took|had|saw|built|found|sent|spent)\b/i, minWords: 10 },
          { prompt: '2. Describe tus planes del próximo mes usando "going to" y "will".', requiredRegex: /\b(going to|will|'ll)\b/i, minWords: 10 }
        ]
      },
      advanced: {
        listening: [
          { prompt: '1. Análisis retrospectivo:', audio: 'Had we foreseen the supply bottleneck, we would have adjusted inventory levels in advance.', options: ['Adjusted in time.', 'They did not foresee the bottleneck so inventory was not adjusted.', 'No bottleneck.'], answer: 1 },
          { prompt: '2. Dato financiero:', audio: 'Operating expenses declined by twelve point eight percent year over year.', options: ['Increased 12.8%', 'Declined by 12.8%', 'Declined 20.8%'], answer: 1 },
          { prompt: '3. Proyección Q4:', audio: 'By the end of Q4, we will have onboarded over three hundred enterprise partners.', options: ['Over 300 partners onboarded by end of Q4.', 'Onboarded last year.', 'Lost 300 partners.'], answer: 0 }
        ],
        speaking: [
          { prompt: 'Frase 1 (Narrativa):', target: 'Once we identified the root cause we implemented a permanent fix immediately' },
          { prompt: 'Frase 2 (Futuro perfecto):', target: 'By next Friday I will have completed every module of this intensive program' },
          { prompt: 'Frase 3 (Irregulares):', target: 'The board sought external counsel before they withdrew the initial offer' }
        ],
        reading: [
          { passage: 'Companies that rapidly adapted their workflows during market shifts outperformed competitors that clung to legacy processes.', question: '1. Which companies outperformed competitors?', options: ['Clung to legacy', 'Those that rapidly adapted their workflows', 'Avoided changes'], answer: 1 },
          { passage: 'By the time the audit concludes next week, compliance will have verified over twelve thousand transactions.', question: '2. What will compliance have done by next week?', options: ['Started audit', 'Verified over 12,000 transactions', 'Canceled review'], answer: 1 }
        ],
        writing: [
          { prompt: '1. Analiza (mín. 14 palabras) una decisión pasada y su impacto futuro.', requiredRegex: /\b(will|would|had|made|built|achieved|led|grew)\b/i, minWords: 14 },
          { prompt: '2. Escribe una proyección profesional con plazos concretos.', requiredRegex: /\b(will|going to|'ll)\b/i, minWords: 12 }
        ]
      }
    }
  },
  day3: {
    title: 'Día 3 · Los 15 Modales y Estructuras Clave',
    levels: {
      basic: {
        listening: [
          { prompt: '1. Habilidad (Can):', audio: 'I can speak English and Spanish very well.', options: ['I can speak English and Spanish very well.', 'I cannot speak Spanish.', 'I can write French.'], answer: 0 },
          { prompt: '2. Consejo (Should):', audio: 'You should drink more water every day.', options: ['You must not drink water.', 'You should drink more water every day.', 'You could drink coffee.'], answer: 1 },
          { prompt: '3. Permiso (May):', audio: 'May I open the window please?', options: ['May I close the door?', 'May I open the window please?', 'Can I leave now?'], answer: 1 }
        ],
        speaking: [
          { prompt: 'Frase 1 (Can):', target: 'Can you help me with this exercise please' },
          { prompt: 'Frase 2 (Should):', target: 'You should study twenty minutes every morning' },
          { prompt: 'Frase 3 (Must):', target: 'We must arrive on time for class' }
        ],
        reading: [
          { passage: 'To learn fast, you should practice every day. You do not have to buy expensive books.', question: '1. What do you NOT have to do?', options: ['Practice every day', 'Buy expensive books', 'Listen to audio'], answer: 1 },
          { passage: 'Carlos can play the guitar, but he cannot sing in public yet.', question: '2. What can Carlos do?', options: ['Sing in public', 'Play the guitar', 'Play piano'], answer: 1 }
        ],
        writing: [
          { prompt: '1. Escribe 1 oración con "can" o "cannot" sobre tus habilidades.', requiredRegex: /\b(can|cannot|can't)\b/i, minWords: 6 },
          { prompt: '2. Da un consejo simple usando "should".', requiredRegex: /\b(should|shouldn't)\b/i, minWords: 6 }
        ]
      },
      intermediate: {
        listening: [
          { prompt: '1. Recomendación técnica:', audio: 'You should back up your database before deploying any major updates.', options: ['Do not back up.', 'You should back up your database before deploying major updates.', 'Delete database after updates.'], answer: 1 },
          { prompt: '2. Solicitud formal:', audio: 'Would you mind sending me the updated schedule before noon?', options: ['Would you mind sending me the updated schedule before noon?', 'Send it tomorrow night.', 'Must I send it today?'], answer: 0 },
          { prompt: '3. Regla de seguridad:', audio: 'All visitors must wear a security badge inside the facility.', options: ['Visitors might wear a badge.', 'All visitors must wear a security badge inside the facility.', 'No badge needed.'], answer: 1 }
        ],
        speaking: [
          { prompt: 'Frase 1 (Could):', target: 'Could you clarify that requirement before we start coding' },
          { prompt: 'Frase 2 (Should):', target: 'We should review the metrics before meeting the client' },
          { prompt: 'Frase 3 (Have to):', target: 'I have to submit the financial report by five' }
        ],
        reading: [
          { passage: 'If you have a job interview in English, you ought to research the company beforehand and prepare examples of your achievements.', question: '1. What ought you to prepare?', options: ['Examples of your achievements', 'Salary demands only', 'A long biography'], answer: 0 },
          { passage: 'Employees do not have to wear suits on Fridays, but they must maintain a neat appearance during client calls.', question: '2. What must employees do during client calls?', options: ['Wear suits', 'Maintain a neat appearance', 'Turn off cameras'], answer: 1 }
        ],
        writing: [
          { prompt: '1. Escribe una recomendación laboral usando "should" o "ought to".', requiredRegex: /\b(should|shouldn't|ought to)\b/i, minWords: 9 },
          { prompt: '2. Redacta una petición amable usando "Could you" o "Would you mind".', requiredRegex: /\b(could you|would you)\b/i, minWords: 8 }
        ]
      },
      advanced: {
        listening: [
          { prompt: '1. Deducción lógica:', audio: 'The server logs are completely empty; someone must have cleared them intentionally.', options: ['Logs were never created.', 'Someone must have cleared the logs intentionally.', 'Logs will be cleared tomorrow.'], answer: 1 },
          { prompt: '2. Crítica constructiva:', audio: 'We could have avoided the bottleneck if we had allocated more bandwidth earlier.', options: ['They allocated enough bandwidth.', 'They could have avoided the bottleneck with earlier bandwidth allocation.', 'Bottleneck was unavoidable.'], answer: 1 },
          { prompt: '3. Política corporativa:', audio: 'Under no circumstances may confidential client data be stored on personal devices.', options: ['Personal storage is optional.', 'Confidential client data may never be stored on personal devices.', 'Only managers may store it.'], answer: 1 }
        ],
        speaking: [
          { prompt: 'Frase 1 (Modal perfecto):', target: 'We should have anticipated those regulatory changes last quarter' },
          { prompt: 'Frase 2 (Posibilidad):', target: 'The delay might have been caused by an upstream network outage' },
          { prompt: 'Frase 3 (Cortesía ejecutiva):', target: 'Would you be so kind as to forward the signed addendum' }
        ],
        reading: [
          { passage: 'Executives must balance short-term profitability with long-term resilience; neglecting either could jeopardize sustainable growth.', question: '1. What could jeopardize sustainable growth?', options: ['Balancing profitability', 'Neglecting short-term profitability or long-term resilience', 'Investing in resilience'], answer: 1 },
          { passage: 'Had the vendor notified us sooner, we might have mitigated the disruption without incurring penalty fees.', question: '2. How could penalty fees have been avoided?', options: ['By canceling the vendor', 'If the vendor had notified them sooner', 'By paying early'], answer: 1 }
        ],
        writing: [
          { prompt: '1. Expresa una deducción o arrepentimiento pasado usando "must have" o "should have" (mín. 12 palabras).', requiredRegex: /\b(must have|should have|could have|might have)\b/i, minWords: 12 },
          { prompt: '2. Redacta una norma corporativa formal usando "must" o "may not".', requiredRegex: /\b(must|may not|shall)\b/i, minWords: 11 }
        ]
      }
    }
  },
  day4: {
    title: 'Día 4 · Conversación Fluida, Conectores y Phrasal Verbs',
    levels: {
      basic: {
        listening: [
          { prompt: '1. Causa (Because):', audio: 'I study English every day because I want a better job.', options: ['I study English every day because I want a better job.', 'I do not study English.', 'I want to stop working.'], answer: 0 },
          { prompt: '2. Contraste (But):', audio: 'English is fast, but I understand the main words.', options: ['English is slow.', 'English is fast, but I understand the main words.', 'I understand nothing.'], answer: 1 },
          { prompt: '3. Phrasal verb (Wake up):', audio: 'I usually wake up at six thirty and turn on the computer.', options: ['Wake up at 7:30', 'Wake up at 6:30 and turn on the computer', 'Turn off the computer'], answer: 1 }
        ],
        speaking: [
          { prompt: 'Frase 1 (Because):', target: 'I like learning English because it is very useful' },
          { prompt: 'Frase 2 (But):', target: 'The test was long but it was easy' },
          { prompt: 'Frase 3 (So):', target: 'It was raining so we stayed at home' }
        ],
        reading: [
          { passage: 'Sofia wakes up early every day because she starts work at eight. She drinks tea, but she never drinks coffee.', question: '1. Why does Sofia wake up early?', options: ['To drink coffee', 'Because she starts work at eight', 'To exercise'], answer: 1 },
          { passage: 'The traffic was heavy today, so Carlos arrived ten minutes late to the office.', question: '2. Why did Carlos arrive late?', options: ['He woke up late', 'The traffic was heavy', 'He missed the bus'], answer: 1 }
        ],
        writing: [
          { prompt: '1. Une dos ideas usando "because" o "so".', requiredRegex: /\b(because|so)\b/i, minWords: 7 },
          { prompt: '2. Escribe un contraste simple usando "but".', requiredRegex: /\b(but)\b/i, minWords: 7 }
        ]
      },
      intermediate: {
        listening: [
          { prompt: '1. Contraste (Although):', audio: 'Although the negotiation was tough, both teams finally reached a fair agreement.', options: ['Negotiation canceled.', 'Although the negotiation was tough, both teams finally reached a fair agreement.', 'They left early.'], answer: 1 },
          { prompt: '2. Phrasal verb (Figure out):', audio: 'We need to figure out why the server slowed down during peak hours.', options: ['We need to figure out why the server slowed down during peak hours.', 'Turn off the server.', 'Give up fixing it.'], answer: 0 },
          { prompt: '3. Consecuencia (Therefore):', audio: 'She practiced every morning; therefore, her pronunciation improved dramatically.', options: ['She stopped practicing.', 'She practiced every morning; therefore, her pronunciation improved dramatically.', 'She never improved.'], answer: 1 }
        ],
        speaking: [
          { prompt: 'Frase 1 (Although):', target: 'Although pronunciation seems difficult at first it becomes natural with practice' },
          { prompt: 'Frase 2 (Phrasal verb):', target: 'Never give up when you run into a difficult grammar rule' },
          { prompt: 'Frase 3 (However):', target: 'The deadline was tight however we delivered everything on time' }
        ],
        reading: [
          { passage: 'Remote work has transformed modern companies. Although some managers worry about communication, most teams are more productive because employees save commuting hours.', question: '1. Why are remote teams more productive?', options: ['Fewer meetings', 'Employees save commuting hours', 'No deadlines'], answer: 1 },
          { passage: 'When you see an unfamiliar word, try to figure out its meaning from context first; afterwards, look it up in a dictionary.', question: '2. What should you do before looking a word up?', options: ['Skip it', 'Figure out its meaning from context', 'Translate the whole page'], answer: 1 }
        ],
        writing: [
          { prompt: '1. Escribe una oración de contraste usando "although" o "however".', requiredRegex: /\b(although|however|even though)\b/i, minWords: 10 },
          { prompt: '2. Usa "because" y "therefore" o "so" para explicar una causa y efecto.', requiredRegex: /\b(because|therefore|so)\b/i, minWords: 10 }
        ]
      },
      advanced: {
        listening: [
          { prompt: '1. Concesión (Nevertheless):', audio: 'The initial prototype exhibited minor latency; nevertheless, investors were impressed by its scalability.', options: ['Investors rejected the prototype.', 'Investors were impressed by scalability despite minor latency.', 'No latency existed.'], answer: 1 },
          { prompt: '2. Phrasal verb idiomático:', audio: 'We had to call off the merger after due diligence brought several liabilities to light.', options: ['They completed the merger.', 'They canceled the merger after uncovering liabilities.', 'They sped up the merger.'], answer: 1 },
          { prompt: '3. Condicional mixto:', audio: 'Whereas traditional training relies on passive memorization, immersive practice fosters spontaneous fluency.', options: ['Both methods are identical.', 'Immersive practice fosters spontaneous fluency unlike passive memorization.', 'Memorization is superior.'], answer: 1 }
        ],
        speaking: [
          { prompt: 'Frase 1 (Sofisticada):', target: 'Notwithstanding the budget constraints our engineers pulled off a seamless migration' },
          { prompt: 'Frase 2 (Contraste culto):', target: 'Whereas short term tactics yield quick wins sustainable growth demands vision' },
          { prompt: 'Frase 3 (Phrasal verb):', target: 'We must phase out legacy dependencies before rolling out the next release' }
        ],
        reading: [
          { passage: 'Effective leaders do not brush off constructive dissent; rather, they foster an environment where teams can iron out flaws before products reach the market.', question: '1. How do effective leaders treat constructive dissent?', options: ['They brush it off', 'They foster an environment to iron out flaws early', 'They delay launches indefinitely'], answer: 1 },
          { passage: 'Albeit initially costly, transitioning to renewable infrastructure ultimately pays off through lower operational overhead and stronger brand equity.', question: '2. How does renewable infrastructure pay off?', options: ['Lower operational overhead and stronger brand equity', 'Immediate tax exemptions only', 'Shorter workweeks'], answer: 0 }
        ],
        writing: [
          { prompt: '1. Redacta un argumento de contraste (mín. 14 palabras) usando "nevertheless", "whereas" o "albeit".', requiredRegex: /\b(nevertheless|whereas|albeit|nonetheless|conversely)\b/i, minWords: 14 },
          { prompt: '2. Escribe una reflexión profesional integrando al menos un phrasal verb (figure out, carry out, pull off, phase out, follow up).', requiredRegex: /\b(figure out|carry out|pull off|phase out|follow up|bring about|iron out)\b/i, minWords: 12 }
        ]
      }
    }
  },
  final: {
    title: 'Examen Final · Certificación Integral SEVENGLISH',
    levels: {
      basic: {
        listening: [
          { prompt: '1. Presentación y rutina:', audio: 'My name is Alex, I live in Santa Cruz, and I study English every morning.', options: ['My name is Alex, I live in Santa Cruz, and I study English every morning.', 'Alex lives in Madrid.', 'Alex studies at night.'], answer: 0 },
          { prompt: '2. Pasado simple:', audio: 'Yesterday we visited the museum and took many photos.', options: ['We will visit tomorrow.', 'Yesterday we visited the museum and took many photos.', 'We never visited.'], answer: 1 },
          { prompt: '3. Consejo con Should:', audio: 'You should listen to English podcasts every day.', options: ['You should listen to English podcasts every day.', 'You must not listen.', 'Podcasts are boring.'], answer: 0 }
        ],
        speaking: [
          { prompt: 'Frase 1 (Integral):', target: 'I am happy because I can speak more English now' },
          { prompt: 'Frase 2 (Pasado):', target: 'Yesterday I practiced reading and learned ten new words' },
          { prompt: 'Frase 3 (Futuro):', target: 'Tomorrow I will continue practicing with my friends' }
        ],
        reading: [
          { passage: 'Laura started learning English four days ago. Today she can introduce herself, talk about yesterday, and ask polite questions.', question: '1. When did Laura start learning English?', options: ['Four weeks ago', 'Four days ago', 'Yesterday'], answer: 1 },
          { passage: 'Practice is the secret to fluency. Even fifteen minutes every day makes a big difference.', question: '2. How many minutes a day make a big difference?', options: ['Five minutes', 'Fifteen minutes', 'Sixty minutes'], answer: 1 }
        ],
        writing: [
          { prompt: '1. Escribe 2 oraciones sobre ti usando presente y pasado.', requiredRegex: /\b(am|is|are|went|worked|studied|learned|started|did)\b/i, minWords: 8 },
          { prompt: '2. Escribe qué harás mañana usando "will" o "can".', requiredRegex: /\b(will|can|'ll)\b/i, minWords: 6 }
        ]
      },
      intermediate: {
        listening: [
          { prompt: '1. Condición y resultado:', audio: 'If you combine daily listening with active speaking, you will hold natural conversations soon.', options: ['If you combine daily listening with active speaking, you will hold natural conversations soon.', 'Only reading creates fluency.', 'Stop listening to improve.'], answer: 0 },
          { prompt: '2. Resumen de proyecto:', audio: 'We started the migration on Monday, resolved twelve bugs by Wednesday, and launched on Friday.', options: ['Launched Monday.', 'Started Monday, resolved 12 bugs by Wednesday, launched Friday.', 'Canceled Wednesday.'], answer: 1 },
          { prompt: '3. Recomendación:', audio: 'You should not be afraid of making mistakes because every error refines your fluency.', options: ['Avoid speaking.', 'Do not fear mistakes because every error refines fluency.', 'Mistakes stop learning.'], answer: 1 }
        ],
        speaking: [
          { prompt: 'Frase 1 (Confianza):', target: 'I can communicate my ideas clearly in professional situations' },
          { prompt: 'Frase 2 (Pasado + Conector):', target: 'Yesterday I reviewed all the key verbs so I feel prepared today' },
          { prompt: 'Frase 3 (Modal + Futuro):', target: 'If we work together we could achieve great results this year' }
        ],
        reading: [
          { passage: 'Mastering a second language is about effective communication rather than perfection. Over four days, you trained your ear, practiced irregular verbs, mastered modals, and connected ideas.', question: '1. What is mastering a second language really about?', options: ['Memorizing dictionaries', 'Effective communication rather than perfection', 'Never pausing'], answer: 1 },
          { passage: 'Although building confidence takes consistent effort, dedicating twenty focused minutes a day produces measurable progress within weeks.', question: '2. How much focused practice produces measurable progress?', options: ['Three hours', 'Twenty focused minutes a day', 'Only weekends'], answer: 1 }
        ],
        writing: [
          { prompt: '1. Redacta un párrafo breve (mín. 12 palabras) con tu perfil, un logro pasado y una meta futura.', requiredRegex: /\b(will|going to|'ll)\b/i, minWords: 12 },
          { prompt: '2. Escribe una recomendación usando un modal (should, must, could) y un conector (because, although, however).', requiredRegex: /\b(should|must|could|would|can)\b/i, minWords: 10 }
        ]
      },
      advanced: {
        listening: [
          { prompt: '1. Síntesis ejecutiva:', audio: 'Having consolidated foundational syntax and modal nuance, learners are equipped to navigate high-stakes negotiations.', options: ['Learners must restart basics.', 'Learners are equipped to navigate high-stakes negotiations.', 'Negotiations are discouraged.'], answer: 1 },
          { prompt: '2. Análisis de desempeño:', audio: 'Not only did the cohort exceed fluency benchmarks, but they also demonstrated remarkable lexical agility.', options: ['Cohort failed benchmarks.', 'Cohort exceeded fluency benchmarks and showed lexical agility.', 'Only grammar improved.'], answer: 1 },
          { prompt: '3. Perspectiva estratégica:', audio: 'Sustaining linguistic proficiency requires deliberate immersion rather than sporadic cramming.', options: ['Sporadic cramming works best.', 'Deliberate immersion sustains proficiency rather than sporadic cramming.', 'Immersion is unnecessary.'], answer: 1 }
        ],
        speaking: [
          { prompt: 'Frase 1 (Maestría):', target: 'Articulating complex propositions persuasively requires both precision and cadence' },
          { prompt: 'Frase 2 (Inversión enfática):', target: 'Rarely have I encountered a framework that accelerates retention so effectively' },
          { prompt: 'Frase 3 (Síntesis):', target: 'Whereas passive exposure builds recognition active production cements true mastery' }
        ],
        reading: [
          { passage: 'True bilingual agility emerges when speakers cease translating word-for-word and begin thinking directly in idiomatic chunks adapted to register and audience.', question: '1. When does true bilingual agility emerge?', options: ['When translating word-for-word', 'When thinking directly in idiomatic chunks adapted to audience', 'When avoiding idioms'], answer: 1 },
          { passage: 'Even seasoned polyglots acknowledge that plateauing is natural; overcoming it entails seeking unfamiliar domains that stretch expressive range.', question: '2. How do polyglots overcome plateauing?', options: ['By repeating beginner drills', 'By seeking unfamiliar domains that stretch expressive range', 'By stopping practice'], answer: 1 }
        ],
        writing: [
          { prompt: '1. Redacta un ensayo breve (mín. 16 palabras) evaluando cómo el dominio del inglés transforma oportunidades globales, integrando pasado, modal y conector culto.', requiredRegex: /\b(although|whereas|nevertheless|however|because|therefore)\b/i, minWords: 16 },
          { prompt: '2. Formula una propuesta estratégica usando un modal perfecto o condicional avanzado (would have / should have / could).', requiredRegex: /\b(would|should|could|might)\b/i, minWords: 13 }
        ]
      }
    }
  }
};

// Añade traducciones y respuestas modelo a los exámenes anteriores
for (const [day, levels] of Object.entries(extras)) {
  for (const [level, x] of Object.entries(levels)) {
    const e = EXAM_BANK[day].levels[level];
    e.listening.forEach((q, i) => { q.es = x.l[i]; });
    e.speaking.forEach((q, i) => { q.es = x.s[i]; });
    e.reading.forEach((q, i) => { q.key = { en: x.r[i][0], es: x.r[i][1] }; });
    e.writing.forEach((q, i) => { q.sample = x.w[i][0]; q.es = x.w[i][1]; });
  }
}
Object.assign(EXAM_BANK, newExams);
