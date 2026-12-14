// Respuestas modelo para los "challenges" de las 15 tarjetas.
// Clave = número de tarjeta; el orden coincide con el de los challenges.
// Son ejemplos para comparar: tu respuesta puede ser distinta mientras use bien la estructura.
export const modelAnswers = {
  1: [
    'On Sunday afternoon I usually rest and watch a movie with my family.',
    'I eat bread and drink tea for breakfast.',
    'I cook at my grandmother’s house on Christmas.',
    'My mother goes shopping on Saturday mornings.',
    'My teacher explains the grammar and asks us questions in class.',
  ],
  2: [
    'Last week I played soccer with my friends and we ate pizza.',
    'I ate chicken soup and rice for dinner last night.',
    'I bought my cellphone at a shop in the city center.',
    'I went dancing last month at my cousin’s party.',
    'I practiced speaking and I did a listening activity in the last class.',
  ],
  3: [
    'I can cook lunch and watch movies with my family.',
    'At the 16 de Julio you can eat salteñas, anticuchos and api.',
    'I can buy new furniture at a big store downtown.',
    'I can go camping with my friends in the holidays.',
    'I can learn English and practice speaking at Benjamin Franklin Institute.',
  ],
  4: [
    'When I was a kid, I could play outside all afternoon.',
    'With 10 Bolivianos I could cook a simple soup.',
    'I could play with my friends in the park near my house.',
    'I could watch TV comfortably on Sunday afternoons.',
    'When I was a kid, I could ride my bike and draw in my free time.',
  ],
  5: [
    'Next week I will go to the cinema with my friends.',
    'On my birthday I will eat a big cake and some pasta.',
    'I will celebrate New Year with my family at home.',
    'I will go to a party next Saturday.',
    'Tomorrow I will study new verbs and practice speaking at the institute.',
  ],
  6: [
    'In the evening I am going to study English and then cook dinner.',
    'I am going to thank my parents for my success.',
    'I am going to travel to Santa Cruz on vacation.',
    'I am going to graduate from the institute next year.',
    'This weekend I am going to eat grilled meat with my family.',
  ],
  7: [
    'After classes I may go home and rest.',
    'This weekend I may meet with my cousins.',
    'At the end of the year I may travel to Cochabamba.',
    'I may buy a house in a few years.',
    'I may cook rice and chicken for dinner.',
  ],
  8: [
    'Without money I might ask my family for help.',
    'When I’m in trouble, I might call my best friend.',
    'In an emotional crisis I might go for a walk in the mountains.',
    'I might change my bad habits next year.',
    'I might tell my future kids to work hard and be kind.',
  ],
  9: [
    'For going to school I must prepare my notebook, my pencil and my homework.',
    'When I need advice, I must talk to my parents.',
    'I must go to the market for vegetables.',
    'I must pay my taxes before the deadline.',
    'I must say to a teenager: study hard and take care of yourself.',
  ],
  10: [
    'To improve my health, I had better eat fruit and vegetables.',
    'I had better not talk to people who give me bad advice.',
    'After a car accident, I had better go to the hospital and call the police.',
  ],
  11: [
    'If I have some free time, I should read a book or practice English.',
    'For breakfast I should eat fruit, bread and drink milk.',
    'To relax with friends, we should go to the park.',
    'I should call my parents every day.',
    'During an earthquake, I should stay calm and go to a safe place.',
  ],
  12: [
    'If I were the president, I would improve education and health.',
    'I would like to see my favorite singer in a concert.',
    'If I had one million dollars, I would travel around the world.',
    'I would get married in five years.',
    'After finishing English, I would study engineering.',
  ],
  13: [
    'I would rather go to the cinema with my friends than stay at home.',
    'I would rather ask my best friend for help.',
    'I would rather travel to the beach because I love the sun.',
    'I would rather go shopping in the morning because it is quiet.',
    'I would rather study medicine than law.',
  ],
  14: [
    'At school I used to eat sandwiches and fruit with my friends.',
    'In preschool I used to play with my cousin and my neighbors.',
    'When I was ten, I used to go on vacation to my grandparents’ house.',
    'When I was ten, I used to have a lot of free time in the afternoons.',
    'After classes in elementary school I used to play soccer.',
  ],
  15: [
    'Let’s organize a surprise party for her! Let’s not tell her anything.',
    'Let’s plan a trip to the beach with the family! Let’s not spend too much money.',
  ],
};

export const getModelAnswer = (cardN, idx) => modelAnswers[cardN]?.[idx] || '';
