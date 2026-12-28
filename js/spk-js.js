
/* ===== LunaRise Speaking studio: a real-exam voice examiner for IELTS and the CEFR multilevel test =====
   One soft natural voice, a glowing orb instead of an avatar, one microphone button, live captions,
   instant turn-taking (every line is fetched ahead and kept on the device) and AI marking at the end. */
(function () {
    'use strict';
    const $ = (id) => document.getElementById(id);
    const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
    const sleep = (ms) => new Promise(r => setTimeout(r, ms));
    const pick = (a) => a[Math.floor(Math.random() * a.length)];
    const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const mmss = (s) => { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
    const words = (t) => (String(t || '').trim().match(/[A-Za-zÀ-ɏ0-9']+/g) || []).length;
    const lsGet = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } };
    const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } };
    const toast = (m) => { try { showToast(m); } catch (e) { } };
    const aiOk = () => { try { return typeof aiReady === 'function' && aiReady() && typeof lrAIFetch === 'function'; } catch (e) { return false; } };
    const bearer = () => 'Bearer ' + (typeof aiKey === 'function' ? aiKey() : '');
    const vib = (p) => { try { navigator.vibrate && navigator.vibrate(p); } catch (e) { } };
    const SRC = () => window.SpeechRecognition || window.webkitSpeechRecognition || null;
    const isAndroid = /Android/i.test(navigator.userAgent || '');
    const ICON = {
        mic: '<svg class="on" viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0013 0M12 17.5V21"/></svg>',
        micOff: '<svg class="off" viewBox="0 0 24 24"><path d="M15 10.5V6a3 3 0 00-5.6-1.5M9 9v2a3 3 0 004.6 2.5M5.5 11a6.5 6.5 0 0010.4 5.2M18.5 11a6.4 6.4 0 01-.5 2.4M12 17.5V21M3.5 3.5l17 17"/></svg>',
        x: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>'
    };
    const BEEP = '#beep';
    /* ---------- IELTS: Part 1 topics, Part 2 cue cards and Part 3 discussions (topics reported by candidates, Sep–Dec 2026) ---------- */
    const CORE = {
        work: ['what you do', ['Do you work, or are you a student?']],
        home: ['your home', ['Do you live in a house or a flat?', 'Who do you live with?', 'Which room in your home do you like best?', 'What would you like to change about your home?']],
        town: ['your hometown', ['Where is your hometown?', 'What is your hometown best known for?', 'How has your hometown changed since you were a child?', 'Would you like to live there in the future?']],
        area: ['the area you live in', ['What is the area where you live like?', 'How long have you lived there?', 'What would you improve about your area if you could?', 'Do you think you will live there for a long time?']]
    };
    const WORKQ = ['What do you like most about your job?', 'Why did you choose that job?', 'Would you like to change your job in the future?'];
    const STUDYQ = ['What do you like most about your studies?', 'Why did you choose that subject?', 'Do you think you will use this subject in your future job?'];
    const P1 = [
        ['travelling', ['How often do you travel?', 'Who do you usually travel with?', 'Where would you most like to travel in the future?', 'Do you prefer short trips or long holidays?']],
        ['rubbish and recycling', ['Do you recycle at home?', 'What kinds of things do you throw away most often?', 'How have people’s attitudes to rubbish changed in recent years?']],
        ['feeling tired', ['When do you usually feel tired?', 'What do you usually do when you feel tired?', 'How does tiredness affect your work or studies?']],
        ['shoes', ['What kind of shoes do you wear most often?', 'Which matters more to you in a pair of shoes, comfort or style?', 'How has your taste in shoes changed over the years?']],
        ['politeness', ['How do people in your country show politeness?', 'Who taught you to be polite when you were a child?', 'What kind of behaviour do you find rude?']],
        ['fruit and vegetables', ['What is your favourite fruit?', 'Which vegetables did you dislike as a child?', 'How has the way people buy fruit and vegetables changed?']],
        ['advertisements', ['Where do you see adverts most often?', 'Have you ever bought something because of an advert?', 'Which advert do you remember from your childhood?']],
        ['paper', ['How often do you use paper in your daily life?', 'Do you prefer reading on paper or on a screen?', 'What do you do with paper you no longer need?']],
        ['secondary school', ['What was your secondary school like?', 'What was your favourite subject at secondary school?', 'Do you still keep in touch with your classmates from secondary school?']],
        ['names', ['Who chose your name?', 'Does your name have a special meaning?', 'Do you find it easy to remember people’s names?']],
        ['opportunities', ['Do you usually take an opportunity when it comes along?', 'How do you find out about new opportunities?', 'Why do some people miss good opportunities?']],
        ['feeling bored', ['When do you usually feel bored?', 'What do you do when you feel bored?', 'Is it ever good to feel bored?']],
        ['collecting things', ['Do you collect things?', 'Are there any things you have kept from your childhood?', 'Why do you think some people keep old things for a long time?']],
        ['days off', ['What do you usually do on your days off?', 'Do you prefer spending a day off alone or with friends?', 'What would you like to do if you had a whole day free?']],
        ['dreams', ['Can you usually remember your dreams?', 'Do you share your dreams with other people?', 'Have you ever had the same dream more than once?']],
        ['friends', ['Do you prefer to spend time with one friend or with a group of friends?', 'Would you invite friends to your home?', 'Where do you usually meet your friends?']],
        ['losing things', ['Have you ever lost something important?', 'What would you do if you found something that someone else had lost?', 'Would you post on social media if you lost something?']],
        ['plants', ['Do you keep any plants at home?', 'Did you learn how to grow plants when you were a child?', 'Would you like to have a garden in the future?']],
        ['being on time', ['Are you a punctual person?', 'Do you think being on time is important?', 'How do you remind yourself to be on time?']],
        ['street markets', ['What do people usually buy at street markets?', 'Do you prefer shopping in a shopping centre or at a street market?', 'When was the last time you went to a street market?']],
        ['music', ['What kind of music do you like?', 'When do you usually listen to music?', 'How has your taste in music changed over the years?']],
        ['teachers', ['Who was your favourite teacher at school?', 'What makes someone a good teacher?', 'Have you ever wanted to be a teacher?']],
        ['social media', ['Which social media apps do you use most?', 'How much time do you spend on social media each day?', 'How do you think social media will change in the future?']],
        ['being tidy', ['Are you a tidy person?', 'How often do you tidy your room?', 'How do you feel when your desk is messy?']],
        ['websites', ['Which websites do you visit most often?', 'What makes a website easy to use?', 'Have you ever made your own website?']],
        ['watches', ['Do you wear a watch?', 'What kind of watches do you like?', 'Why do some people still wear a watch when they have a phone?']],
        ['shopping', ['Do you enjoy shopping?', 'Do you prefer shopping online or in shops?', 'What was the last thing you bought?']],
        ['parks', ['How often do you go to parks?', 'What do you like to do in a park?', 'Was there a park you liked to play in when you were a child?']],
        ['science', ['Did you like science at school?', 'Which area of science interests you the most?', 'How does science affect your daily life?']],
        ['the stars and space', ['Do you like looking at the stars?', 'How often can you see stars where you live?', 'What would you most like to know about outer space?']],
        ['singing', ['Do you like singing?', 'When do you usually sing?', 'Did you do a lot of singing when you were a child?']],
        ['clothes', ['What kind of clothes do you usually wear?', 'Do you prefer comfortable clothes or fashionable ones?', 'Who chose your clothes when you were a child?']],
        ['jokes and comedy', ['Do you like telling jokes?', 'What kind of comedy do you enjoy?', 'Who is the funniest person you know?']],
        ['headphones', ['How often do you use headphones?', 'Which do you prefer, big headphones or small earbuds?', 'Do you think using headphones a lot is bad for you?']],
        ['art', ['Do you like art?', 'Do you like visiting art galleries?', 'Do you prefer modern art or traditional art?']],
        ['mornings', ['Do you like to get up early in the morning?', 'What is your morning routine?', 'Do you think breakfast is important?']],
        ['reading', ['Do you like reading?', 'What kind of books do you enjoy?', 'Did you read a lot when you were a child?']],
        ['sport', ['Have you ever been part of a sports team?', 'Are team sports popular in your country?', 'Do you like watching sport on TV?']],
        ['typing and handwriting', ['Do you prefer typing or handwriting?', 'When did you learn how to type on a keyboard?', 'Do you think handwriting will disappear one day?']],
        ['sweet food', ['Do you have a sweet tooth?', 'How often do you eat sweet food?', 'What sweets are popular in your country?']],
        ['the weather', ['What is your favourite season?', 'What kind of weather do you enjoy most?', 'Does the weather affect your mood?']],
        ['happiness', ['Do you consider yourself a happy person?', 'What usually makes you happy?', 'Do you often laugh out loud?']]
    ];
    /* t: the card, b: you should say, r: rounding-off question, th: Part 3 theme, p3: Part 3 questions */
    const CUE = [
        { t: 'Describe a childhood friend who you remember well.', b: ['who this person is', 'when and where you became friends', 'what you used to do together'], x: 'why you remember this childhood friend well', r: 'Are you still in touch with this friend?', th: 'friendship', p3: ['Where can young children make new friends?', 'Is it easy for children to make new friends?', 'Is it important for children to have a best friend?', 'How do friendships change as people get older?', 'Can social media help people keep their friendships?'] },
        { t: 'Describe a crowded place you have been to.', b: ['where it was', 'when you went there', 'why it was so crowded'], x: 'how you felt about being there', r: 'Do you usually try to avoid crowded places?', th: 'crowded places', p3: ['What kinds of places are often crowded in your country?', 'Do you think it can be exciting to be in a crowded place?', 'How important are quiet spaces in a crowded city?', 'Why do so many people move to big cities?', 'How could cities be made less crowded?'] },
        { t: 'Describe a film you didn’t like.', b: ['what the film was', 'when and where you watched it', 'what it was about'], x: 'why you didn’t like it', r: 'Did you watch it until the end?', th: 'films', p3: ['What kinds of films are popular in your country?', 'Why do some people think watching films is a waste of time?', 'Can films play an important role in teaching people about the real world?', 'Do you think cinemas will disappear in the future?', 'Should some films have age limits?'] },
        { t: 'Describe a happy person you know.', b: ['who this person is', 'how you know them', 'what they usually do'], x: 'why you think they are so happy', r: 'Do you think happiness is something people can learn?', th: 'happiness and work', p3: ['What do young children usually enjoy doing at school?', 'How important is it for people to enjoy their work?', 'Do positive people contribute more to society?', 'Is it possible to be happy all the time?', 'Does money make people happier?'] },
        { t: 'Describe a noisy place you have been to.', b: ['where it was', 'when you went there', 'what made it so noisy'], x: 'how you felt about being there', r: 'Does noise bother you when you are studying?', th: 'noise', p3: ['What kinds of places are often noisy where you live?', 'Do people need a quiet environment to concentrate well?', 'Do you think noise pollution is as harmful as water and air pollution?', 'How can cities reduce noise?', 'Are young people more tolerant of noise than older people?'] },
        { t: 'Describe a party you went to for a special event.', b: ['what the event was', 'where the party was held', 'who was there'], x: 'why this party impressed you', r: 'Do you enjoy organising parties yourself?', th: 'celebrations', p3: ['Do you think it’s important to have food at a party with friends?', 'Should people spend less money on celebrating special events and save the money instead?', 'What kinds of special events do people celebrate in your culture?', 'How have celebrations changed compared with the past?', 'Why do some people prefer small celebrations?'] },
        { t: 'Describe a person you know who enjoys taking photos.', b: ['who this person is', 'what they like to photograph', 'how they take their photos'], x: 'why you think they enjoy it so much', r: 'Do you take a lot of photos yourself?', th: 'photography', p3: ['What kinds of things do people often take photos of in their daily lives?', 'Should tourists be allowed to take photos everywhere they go?', 'Can a single photo have the power to change society’s views?', 'Do people take too many photos nowadays?', 'Is it still worth printing photos?'] },
        { t: 'Describe a person you know who did something to improve their health and fitness.', b: ['who this person is', 'what they did', 'how long it took them'], x: 'how it changed their life', r: 'Would you like to do the same thing?', th: 'health and fitness', p3: ['What can people do to become fitter and healthier?', 'Why do people often find it hard to improve their health and fitness?', 'What role can governments play in promoting a healthy society?', 'Are people today healthier than in the past?', 'Should schools spend more time on sport?'] },
        { t: 'Describe someone older than you that you admire.', b: ['who this person is', 'how you know them', 'what they are like'], x: 'why you admire them', r: 'Do you often spend time with older people?', th: 'older and younger generations', p3: ['What kinds of activities do older people enjoy?', 'What can younger and older people learn from each other?', 'Should there be a fixed retirement age?', 'Do older people get enough respect in your country?', 'How has family life changed for older people?'] },
        { t: 'Describe a person who taught you a new skill when you were a child.', b: ['who the person was', 'what skill they taught you', 'how they taught it'], x: 'how you felt about learning it', r: 'Do you still use this skill today?', th: 'learning new skills', p3: ['Why should children learn new skills?', 'Where can children learn new skills?', 'Do people need to keep learning new skills to be successful today?', 'Are practical skills more important than academic knowledge?', 'Is it better to learn a skill from a teacher or from the internet?'] },
        { t: 'Describe a person you know who has a successful business.', b: ['who this person is', 'what kind of business it is', 'how they started it'], x: 'why you think the business is successful', r: 'Would you like to run your own business one day?', th: 'business and success', p3: ['What kinds of businesses have opened in your area recently?', 'Is it easy to start a new business?', 'Should businesses use more of their profits to help society?', 'Why are some people more successful than others?', 'Why are some successful people unhappy with their lives?'] },
        { t: 'Describe a person you know who is good at learning languages.', b: ['who this person is', 'which languages they speak', 'how they learned them'], x: 'why you think they are so good at it', r: 'Would you like to learn another language?', th: 'learning languages', p3: ['Do lots of people in your country speak more than one language?', 'What are the best ways for adults to learn a new language?', 'Why do children often find learning languages easier than adults?', 'Will translation apps make learning languages unnecessary?', 'Should every child learn English at school?'] },
        { t: 'Describe a person who is good at making things by hand.', b: ['who this person is', 'what they make', 'how they learned to make it'], x: 'how you feel about the things they make', r: 'Have you ever made something by hand?', th: 'creativity and handicrafts', p3: ['What kinds of things do children like to make?', 'Is creativity something people are born with, or can it be learned?', 'How does modern technology affect handicrafts?', 'Are handmade things better than things made in factories?', 'Should traditional crafts be taught at school?'] },
        { t: 'Describe a popular person you know.', b: ['who this person is', 'how you know them', 'what they are like'], x: 'why they are so popular', r: 'Would you like to be as popular as this person?', th: 'popularity', p3: ['Why are some children very popular at school?', 'Why might being popular at work sometimes be a disadvantage?', 'Do you think society will value popularity more or less in the future?', 'Why do young people follow celebrities online?', 'Is it important to be liked by everyone?'] },
        { t: 'Describe a person who loves growing plants at home or in a garden.', b: ['who this person is', 'what plants they grow', 'how they look after them'], x: 'why they enjoy it', r: 'Do you have any plants at home?', th: 'plants and gardening', p3: ['Is it common for people to grow plants at home in your country?', 'Should all children learn how to grow plants?', 'Will people grow more of their own food in the future?', 'Why are parks and green spaces important in cities?', 'How can people who live in flats enjoy nature?'] },
        { t: 'Describe a person you know who loves history.', b: ['who this person is', 'what period of history they like', 'how they learn about it'], x: 'why they are so interested in history', r: 'Are you interested in history yourself?', th: 'history', p3: ['At what age should children start studying history at school?', 'Why do some students dislike studying history?', 'Will technology make it easier to find out about ancient history?', 'Why should we protect historical buildings?', 'Can we really learn from the mistakes of the past?'] },
        { t: 'Describe a home you visited that you liked but would not want to live in.', b: ['whose home it was', 'where it was', 'what it was like'], x: 'why you would not want to live there', r: 'What kind of home would you like to live in?', th: 'homes and housing', p3: ['How usual is it to visit people at home in your country?', 'What do people need to consider most when choosing a place to live?', 'Should new homes ever be built on public green spaces in cities?', 'Is it better to rent a home or to buy one?', 'How will homes change in the future?'] },
        { t: 'Describe a place you have travelled to that you would recommend to others.', b: ['where it is', 'when you went there', 'what you did there'], x: 'why you would recommend it', r: 'Would you like to go back there again?', th: 'travel and tourism', p3: ['What kinds of places do people from your country go to on holiday?', 'How can people choose a good place to go on holiday?', 'Does mass tourism bring enough benefit to local communities?', 'Is it better to travel alone or in a group?', 'How will tourism change in the future?'] },
        { t: 'Describe a boring place you have been to.', b: ['where it was', 'why you went there', 'what you did there'], x: 'why you found it boring', r: 'What do you usually do when you feel bored?', th: 'boredom', p3: ['Why do schoolchildren think that some teachers are boring?', 'What are some ways that people can avoid feeling bored?', 'How might boredom affect society?', 'Is it ever good to feel bored?', 'Do children today get bored more easily than in the past?'] },
        { t: 'Describe a time when you had a problem using an electronic device.', b: ['what the device was', 'what the problem was', 'how you solved it'], x: 'how you felt about it', r: 'Are you good at fixing technical problems?', th: 'technology', p3: ['What types of modern technology do many people use in their homes?', 'Can technology have a negative effect on communication between students?', 'Will online learning eventually replace face-to-face teaching?', 'Do older people find new technology difficult?', 'Do we depend on technology too much?'] },
        { t: 'Describe a public building you enjoy spending time in.', b: ['what the building is', 'where it is', 'what people do there'], x: 'why you enjoy spending time there', r: 'Do you prefer old buildings or modern ones?', th: 'buildings and public places', p3: ['What makes a building a nice place to be in?', 'What makes historic buildings worth saving?', 'Do younger and older people use the same kinds of public facilities?', 'Should cities build more libraries and community centres?', 'How will buildings look in the future?'] },
        { t: 'Describe a short trip you often take but do not like.', b: ['where you go', 'how you travel', 'why you have to make this trip'], x: 'why you do not like it', r: 'How could this trip be made better?', th: 'transport and commuting', p3: ['What are the most common ways people travel to work in your country?', 'Why do more people travel longer distances to work now than in the past?', 'How can cities encourage people to use public transport instead of cars?', 'Will more people work from home in the future?', 'Is cycling a good way to get around a city?'] },
        { t: 'Describe a successful sportsperson you admire.', b: ['who this person is', 'what sport they do', 'what they have achieved'], x: 'why you admire them', r: 'Do you play this sport yourself?', th: 'sport', p3: ['What sports are popular with young people in your country?', 'Why is it difficult to become a top professional sportsperson today?', 'How is technology becoming more important in sport?', 'Are professional athletes paid too much?', 'Should children be encouraged to play competitive sports?'] },
        { t: 'Describe a tall building you like or dislike.', b: ['where it is', 'what it looks like', 'what it is used for'], x: 'why you like or dislike it', r: 'Would you like to live in a tall building?', th: 'tall buildings and cities', p3: ['How usual is it in your country to live in tall buildings?', 'What are the disadvantages of living in a very tall building?', 'Will more people live in tall buildings in the future?', 'Should historic areas be protected from new tall buildings?', 'What makes a city beautiful?'] },
        { t: 'Describe an important decision you made and were happy with.', b: ['what the decision was', 'when you made it', 'how you made it'], x: 'why you were happy with the result', r: 'Do you usually make decisions quickly?', th: 'making decisions', p3: ['What kinds of important decisions do young people have to make?', 'Should parents make important decisions for their children?', 'Why do some people find it hard to make decisions?', 'Is it better to make decisions alone or with other people?', 'Do people today have too many choices?'] },
        { t: 'Describe a time when you saved money to buy something special.', b: ['what you bought', 'how long you saved for it', 'how you saved the money'], x: 'why it was special to you', r: 'Are you good at saving money?', th: 'money and spending', p3: ['Should children be taught how to manage money?', 'Why do some people find it hard to save money?', 'Is online shopping making people spend more?', 'Is it better to save money or to enjoy it now?', 'Do people buy things they don’t need because of advertising?'] },
        { t: 'Describe a piece of local news that people are interested in.', b: ['what the news was', 'when you heard it', 'how people reacted'], x: 'why people were interested in it', r: 'How do you usually get the news?', th: 'news and the media', p3: ['How do most people get the news in your country?', 'Is local news more important than international news?', 'Why do people share fake news?', 'Should children watch the news?', 'Will newspapers disappear in the future?'] },
        { t: 'Describe a natural place in your city that you enjoy visiting.', b: ['where it is', 'what it looks like', 'what you do there'], x: 'why you enjoy visiting it', r: 'How often do you go there?', th: 'nature and the environment', p3: ['Why do people like to spend time in nature?', 'Should cities have more green spaces?', 'How can we protect natural places?', 'Do children spend enough time outdoors nowadays?', 'What environmental problems does your country face?'] }
    ];

    /* ---------- CEFR multilevel (Uzbekistan national certificate): 1.1 about you, 1.2 two pictures, 2 one picture, 3 for and against ---------- */
    const M11 = [
        ['Free time', ['What do you usually do in your free time?', 'Who do you spend most of your free time with?', 'Do you prefer to spend your free time at home or outside? Why?']],
        ['Your hometown', ['Where are you from?', 'What do you like most about your hometown?', 'What would you change about your hometown?']],
        ['Family', ['How many people are there in your family?', 'Who is the most important person in your family? Why?', 'What do you usually do together with your family?']],
        ['Studies and work', ['Do you study or work?', 'What do you like most about your studies or your job?', 'What would you like to do in the future?']],
        ['Weekends', ['What do you usually do at the weekend?', 'What did you do last weekend?', 'Do you prefer quiet or busy weekends? Why?']],
        ['Food', ['What is your favourite food?', 'Do you often cook at home?', 'What traditional food from your country would you recommend to a visitor?']],
        ['Friends', ['Tell me about your best friend.', 'How often do you meet your friends?', 'What do you usually do together?']],
        ['Technology', ['How often do you use the internet?', 'What do you usually use your phone for?', 'Could you live without your phone for a week? Why or why not?']],
        ['Learning English', ['How long have you been learning English?', 'What is the most difficult thing about English for you?', 'How do you practise English outside class?']],
        ['Seasons and weather', ['What is your favourite season? Why?', 'What do you like to do when the weather is nice?', 'How does the weather affect your mood?']],
        ['Sport', ['Do you do any sport?', 'Which sports are popular in your country?', 'Do you prefer watching sport or doing it? Why?']],
        ['Holidays', ['What is your favourite holiday of the year?', 'Where did you go on your last holiday?', 'Where would you like to travel in the future?']]
    ];
    /* pictures: key → file in img/spk (see img/spk/CREDITS.txt) */
    const M12 = [
        { pics: ['learn_class', 'learn_home'], cap: ['Learning in a classroom', 'Learning at home'], q: ['Look at the two pictures. What are the differences between learning in a classroom and learning at home?', 'Which way of learning do you prefer, and why?', 'What are the advantages of studying with a teacher?'] },
        { pics: ['shop_bazaar', 'shop_super'], cap: ['Shopping at a market', 'Shopping in a supermarket'], q: ['Look at the two pictures. Compare shopping at a traditional market and shopping in a supermarket.', 'Where do you prefer to buy food, and why?', 'Why do some people still prefer traditional markets?'] },
        { pics: ['live_city', 'live_village'], cap: ['Life in a big city', 'Life in a village'], q: ['Look at the two pictures. What are the differences between living in a big city and living in a village?', 'Where would you prefer to live, and why?', 'Why do so many young people move to cities?'] },
        { pics: ['move_metro', 'move_car'], cap: ['Travelling by metro', 'Travelling by car'], q: ['Look at the two pictures. Compare travelling by metro and travelling by car.', 'How do you usually travel around your city, and why?', 'What can be done to reduce traffic in big cities?'] },
        { pics: ['read_library', 'read_ebook'], cap: ['Reading in a library', 'Reading on a screen'], q: ['Look at the two pictures. What are the differences between reading paper books and reading on a screen?', 'Which do you prefer, and why?', 'Do young people read less than in the past? Why?'] },
        { pics: ['free_football', 'free_games'], cap: ['Playing sport outside', 'Playing video games'], q: ['Look at the two pictures. Compare playing sport outside and playing video games.', 'Which do you enjoy more, and why?', 'Should parents limit the time children spend on video games?'] }
    ];
    const M2 = [
        { pic: 'p2_wedding', cap: 'A celebration', t: 'Talk about a celebration you remember well.', q: ['What was the occasion?', 'Who was there, and what did you do?', 'Why do you remember it so well?'] },
        { pic: 'p2_graduation', cap: 'An achievement', t: 'Talk about an achievement you are proud of.', q: ['What did you achieve?', 'How did you prepare for it?', 'How did you feel when you achieved it?'] },
        { pic: 'p2_hiking', cap: 'A trip to nature', t: 'Talk about a trip you made to a natural place.', q: ['Where did you go, and who were you with?', 'What did you do there?', 'Would you like to go there again? Why or why not?'] },
        { pic: 'p2_volunteer', cap: 'Helping others', t: 'Talk about a time when you helped other people.', q: ['Who did you help, and why did they need help?', 'What exactly did you do?', 'How did you feel afterwards?'] },
        { pic: 'p2_navruz', cap: 'A festival', t: 'Talk about your favourite holiday or festival.', q: ['What is it, and when is it celebrated?', 'How do people celebrate it?', 'Why is it special to you?'] },
        { pic: 'p2_teacher', cap: 'A teacher who helped you', t: 'Talk about a teacher who helped you.', q: ['Who was this teacher, and what did they teach?', 'How did they help you?', 'How did this teacher change your life?'] }
    ];
    const M3 = [
        { s: 'Social media does more harm than good.', f: ['It spreads false information very quickly', 'It reduces face-to-face communication', 'It can be addictive, especially for teenagers'], a: ['It helps people stay in touch with friends and family', 'It gives free access to information and learning', 'It helps small businesses find customers'] },
        { s: 'Students should learn mainly from teachers, not on their own.', f: ['Teachers explain difficult topics clearly', 'Students get feedback on their mistakes', 'Classes give discipline and structure'], a: ['Self-study builds independence', 'Online materials are free and flexible', 'Students can learn at their own speed'] },
        { s: 'Young people should live with their parents until they get married.', f: ['They save money on rent', 'Family ties stay strong', 'Parents can give advice and support'], a: ['Living alone teaches responsibility', 'Young people get more freedom', 'It helps them become independent adults'] },
        { s: 'Learning English online is better than learning at a course.', f: ['It is cheaper and more flexible', 'There is a huge choice of materials', 'You can study anywhere, at any time'], a: ['There is less speaking practice with real people', 'It is harder to stay motivated', 'No teacher corrects your mistakes'] },
        { s: 'Every school should have a school uniform.', f: ['It makes all students look equal', 'It saves time in the morning', 'It builds school spirit'], a: ['It limits self-expression', 'It can be expensive for families', 'Uniforms are often uncomfortable'] },
        { s: 'Tourism brings more benefits than problems to a country.', f: ['It creates jobs', 'It brings money into the economy', 'It helps to promote the country’s culture'], a: ['It can damage the environment', 'It makes prices higher for local people', 'Historical places become overcrowded'] },
        { s: 'Children should not have smartphones before the age of fourteen.', f: ['It protects them from harmful content', 'It improves their sleep and concentration', 'It encourages them to play outside'], a: ['Phones help parents stay in contact with children', 'Smartphones are useful for learning', 'Children may feel left out without one'] },
        { s: 'Working from home is better than working in an office.', f: ['No time is wasted travelling', 'Working hours are more flexible', 'There are fewer distractions from colleagues'], a: ['People can feel lonely and isolated', 'It is harder to separate work and home life', 'There is less teamwork and creativity'] },
        { s: 'University education should be free for everyone.', f: ['It gives everyone equal opportunities', 'Society needs well-educated people', 'Students avoid large debts'], a: ['It is very expensive for the government', 'Students may value their education less', 'The money could be spent on schools and hospitals'] },
        { s: 'Fast food should be banned near schools.', f: ['It improves children’s health', 'It helps to reduce obesity', 'It encourages healthy habits'], a: ['People should have the freedom to choose', 'Local businesses would lose customers', 'Children can still buy fast food elsewhere'] }
    ];

    /* ---------- settings ---------- */
    const SET = Object.assign({ voice: 'ai', speed: 1, accent: 'british' }, lsGet('lr_spk_set', {}));
    ['coach', 'lang', 'cheeky'].forEach(k => { delete SET[k]; });
    const saveSet = () => lsSet('lr_spk_set', SET);
    const SEL = { part: 0 };
    const SP = { tok: 0, open: false, started: false, paused: false, done: false, mic: true, s: 'idle', steps: [], i: 0, ans: [], pend: [], ab: new Set(), name: '' };

    /* every waiting step (listening, preparation, a voice line) can be cut short by pause or close */
    function abortable(tok, exec) {
        return new Promise(res => {
            let done = false, clean = null;
            const fin = (v) => { if (done) return; done = true; SP.ab.delete(ab); try { clean && clean(); } catch (e) { } res(v); };
            const ab = () => fin(null);
            if (tok !== SP.tok) return fin(null);
            SP.ab.add(ab); clean = exec(fin) || null;
        });
    }
    function abortAll() { SP.tok++; [...SP.ab].forEach(f => f()); SP.ab.clear(); }

    /* ---------- the examiner's voice: ONE soft natural voice for the whole test ----------
       Lines are fetched ahead (two at a time) and kept on this device. Each line is decoded once so the captions
       can follow the voice word by word and the orb can move with it. */
    const ACCENT = {
        british: 'a soft British English accent (southern England)',
        american: 'a soft General American English accent',
        australian: 'a soft Australian English accent'
    };
    function voiceInstr() {
        return 'Voice: a soft, warm, gentle young woman: a kind, calm and professional speaking examiner. ' +
            'Accent: ' + (ACCENT[SET.accent] || ACCENT.british) + '. ' +
            'Tone: warm, patient and reassuring, quietly confident, with a light smile in the voice. ' +
            'Pacing: relaxed and natural, like a real conversation; smooth flow with short natural pauses at commas and full stops; never rushed and never slow. ' +
            'Delivery: soft and clear with natural rising and falling intonation. Never robotic, never monotone, never theatrical.';
    }
    const TTS = {
        cache: new Map(), q: [], qn: 0, dev: false, audio: null, cur: null, now: null, v: '',
        aiOn() { return SET.voice === 'ai' && aiOk() && !this.dev; },
        /* the learner's chosen speaker (Heart): every fixed examiner line is recorded in audio/hv, so it plays at once and offline */
        hvOn() { return SET.voice === 'ai' && !!window.LRHV; },
        async heart(text) {
            try {
                const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 8000);
                let r, b; try { r = await fetch(window.LRHV.url(text), { signal: ctl.signal }); if (!r.ok) return null; b = await r.blob(); } finally { clearTimeout(to); } if (b.size < 600 || !/audio|mpeg/i.test(b.type || r.headers.get('content-type') || '')) return null;
                return { url: URL.createObjectURL(b), env: await this.envelope(b) };
            } catch (e) { return null; }
        },
        voice() {
            if (this.v) return this.v;
            const s = lsGet('lr_spk_vc', null);
            return (this.v = s && s.v === 'coral' && Date.now() - s.t < 3 * 864e5 ? 'coral' : 'marin');
        },
        key(text, v) { return 'v3|' + (v || this.voice()) + '|' + SET.accent + '|' + text; },
        box() { try { if (!this.bx && window.caches && window.isSecureContext) this.bx = caches.open('lr-tts-1').catch(() => null); } catch (e) { } return this.bx || null; },
        url(k) { let h = 2166136261, g = 5381; for (let i = 0; i < k.length; i++) { const c = k.charCodeAt(i); h = Math.imul(h ^ c, 16777619); g = Math.imul(g, 33) ^ c; } return location.origin + '/__tts/' + (h >>> 0).toString(36) + (g >>> 0).toString(36) + k.length + '.mp3'; },
        ctx() { try { if (!this.ac) { const AC = window.AudioContext || window.webkitAudioContext; if (AC) this.ac = new AC(); } } catch (e) { } return this.ac || null; },
        async envelope(blob) {
            try {
                const ac = this.ctx(); if (!ac) return null;
                const ab = await blob.arrayBuffer();
                const buf = await new Promise((res, rej) => { const p = ac.decodeAudioData(ab, res, rej); if (p && p.then) p.then(res, rej); });
                const ch = buf.getChannelData(0), hop = Math.max(1, Math.round(buf.sampleRate / 60)), n = Math.ceil(ch.length / hop);
                const env = new Float32Array(n), cum = new Float32Array(n); let mx = 0;
                for (let i = 0; i < n; i++) { let s = 0, c = 0; for (let j = i * hop, e = Math.min(ch.length, j + hop); j < e; j += 2) { s += ch[j] * ch[j]; c++; } const r = Math.sqrt(s / (c || 1)); env[i] = r; if (r > mx) mx = r; }
                let tot = 0; for (let i = 0; i < n; i++) { env[i] = mx ? Math.min(1, env[i] / mx * 1.15) : 0; if (env[i] > .08) tot++; cum[i] = tot; }
                return { env, cum, tot: tot || 1 };
            } catch (e) { return null; }
        },
        async fetchOne(text, voice, model) {
            const body = { model, voice, input: text, response_format: 'mp3' };
            if (model !== 'tts-1') body.instructions = voiceInstr();
            const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 20000);
            try {
                const r = await lrAIFetch('https://api.openai.com/v1/audio/speech', { method: 'POST', hi: true, signal: ctl.signal, headers: { 'Content-Type': 'application/json', Authorization: bearer() }, body: JSON.stringify(body) });
                if (!r || !r.ok) return { st: r ? r.status : 0 };
                const b = await r.blob(); return b && b.size > 600 ? { b } : { st: 0 };
            } catch (e) { return { st: 0 }; } finally { clearTimeout(to); }
        },
        async load(text) {
            if (this.hvOn()) { const h = await this.heart(text); if (h) return h; if (!this.aiOn()) return null; }
            const v0 = this.voice(), bx = this.box();
            let blob = null;
            if (bx) { try { const c = await bx, hit = c && await c.match(this.url(this.key(text, v0))); if (hit) { const b = await hit.blob(); if (b.size > 600) blob = b; } } catch (e) { } }
            if (!blob) {
                let r = await this.fetchOne(text, v0, 'gpt-4o-mini-tts');
                if (!r.b && r.st === 401) return null;
                if (!r.b && r.st !== 429) r = await this.fetchOne(text, v0, 'gpt-4o-mini-tts');
                if (!r.b && v0 === 'marin') {
                    /* marin is not offered by this server: switch once to coral and keep it (no mixing of voices) */
                    const c = await this.fetchOne(text, 'coral', 'gpt-4o-mini-tts');
                    if (c.b) { this.v = 'coral'; lsSet('lr_spk_vc', { v: 'coral', t: Date.now() }); r = c; }
                }
                if (!r.b) r = await this.fetchOne(text, 'coral', 'tts-1');
                if (!r.b) return null;
                blob = r.b;
                const cu = this.url(this.key(text));
                if (bx) bx.then(c => c && c.put(cu, new Response(blob, { headers: { 'Content-Type': 'audio/mpeg' } }))).catch(() => { });
            }
            const env = await this.envelope(blob);
            return { url: URL.createObjectURL(blob), env };
        },
        /* the voice line, ready to play ({url, env}) or null; hi = needed right now */
        get(text, hi, front) {
            if (!text || text === BEEP || !(this.aiOn() || this.hvOn())) return Promise.resolve(null);
            const key = this.ck(text); let e = this.cache.get(key);
            if (!e) {
                e = { text, wait: true, val: undefined };
                e.p = new Promise(r => { e.res = (v) => { e.val = v || null; if (!v && this.cache.get(key) === e) this.cache.delete(key); r(v || null); }; });
                this.cache.set(key, e);
                if (!hi) { if (front) this.q.unshift(e); else this.q.push(e); this.pump(); }
            } else if (!hi && front && e.wait) { const i = this.q.indexOf(e); if (i > 0) { this.q.splice(i, 1); this.q.unshift(e); } }
            if (hi && e.wait) { e.wait = false; const i = this.q.indexOf(e); if (i >= 0) this.q.splice(i, 1); this.load(text).then(e.res, () => e.res(null)); }
            return e.p;
        },
        ck(text) { return this.hvOn() ? 'hv|' + text : this.key(text); },
        ready(text) { if (!this.aiOn() && !this.hvOn()) return true; const e = this.cache.get(this.ck(text)); return !!(e && e.val); },
        prefetch(list, front) { const L = (Array.isArray(list) ? list : [list]).filter(t => t && t !== BEEP); (front ? L.reverse() : L).forEach(t => this.get(t, false, front)); },
        pump() {
            while (this.qn < 2 && this.q.length) {
                const e = this.q.shift(); if (!e.wait) continue; e.wait = false; this.qn++;
                this.load(e.text).then(e.res, () => e.res(null)).finally(() => { this.qn--; this.pump(); });
            }
        },
        devVoice() {
            try {
                const vs = speechSynthesis.getVoices().filter(v => /^en([-_]|$)/i.test(v.lang)); if (!vs.length) return null;
                const pref = SET.accent === 'american' ? [/Samantha|Aria|Jenny|Ava|Allison/i, /Google US English/i, /en[-_]US/i] : SET.accent === 'australian' ? [/Karen|Natasha|Catherine/i, /en[-_]AU/i] : [/Sonia|Libby|Serena|Kate|Martha|Stephanie/i, /Google UK English Female/i, /en[-_]GB/i];
                for (const re of pref.concat([/female/i])) { const v = vs.find(x => re.test(x.name) || re.test(x.lang)); if (v) return v; }
                return vs[0];
            } catch (e) { return null; }
        },
        /* say one line; returns true when it was said in full, false when it was cut short */
        async say(text, tok, cap) { try { return await this._say(text, tok, cap); } catch (e) { console.warn('tts', e); return tok === SP.tok; } },
        async _say(text, tok, cap) {
            this.stop();
            if (this.aiOn() || this.hvOn()) {
                const v = await Promise.race([this.get(text, true), sleep(12000).then(() => null)]);
                if (tok !== SP.tok) return false;
                if (v) {
                    const r = await this.play(v, tok, cap);
                    if (r === true) return tok === SP.tok;
                    if (tok !== SP.tok) return false;
                    if (r === 'blocked') { pause('blocked'); return false; }
                }
                if (this.aiOn()) { this.dev = true; toast('The natural voice is not available right now, so the examiner uses your device voice for the rest of this test.'); }
            }
            return this.device(text, tok, cap);
        },
        play(v, tok, cap) {
            return new Promise(res => {
                let done = false, w2 = 0;
                const a = this.audio || (this.audio = new Audio());
                const fin = (ok) => { if (done) return; done = true; clearTimeout(w); clearTimeout(w2); if (this.now && this.now.a === a) this.now = null; cap.all(); res(ok); };
                a.preload = 'auto'; a.onended = () => fin(true); a.onerror = () => fin(false);
                a.src = v.url; try { a.defaultPlaybackRate = a.playbackRate = SET.speed || 1; } catch (e) { }
                this.cur = { fin };
                const w = setTimeout(() => fin(a.currentTime > 0), 40000);
                a.onloadedmetadata = () => { try { a.playbackRate = SET.speed || 1; } catch (e) { } if (isFinite(a.duration)) { clearTimeout(w); w2 = setTimeout(() => fin(true), (a.duration / (SET.speed || 1)) * 1000 + 2500); } };
                this.now = { a, env: v.env, cap };
                const pr = a.play(); if (pr && pr.catch) pr.catch((er) => fin(er && er.name === 'NotAllowedError' ? 'blocked' : false));
            });
        },
        async device(text, tok, cap) {
            if (!('speechSynthesis' in window)) { this.now = { dev: true, cap, t0: performance.now(), base: 0, len: text.length, est: words(text) * 340, ch: -1, lv: 0 }; await sleep(Math.min(9000, words(text) * 340 + 400)); this.now = null; cap.all(); return tok === SP.tok; }
            try { speechSynthesis.cancel(); } catch (e) { }
            if (!speechSynthesis.getVoices().length) await Promise.race([new Promise(r => { speechSynthesis.onvoiceschanged = () => r(); }), sleep(900)]);
            const vv = this.devVoice(), parts = String(text).match(/[^.!?]+[.!?]*\s*/g) || [text];
            let off = 0;
            for (const part of parts) {
                if (tok !== SP.tok) break;
                const t = part.trim(); if (!t) continue;
                const base = Math.max(0, text.indexOf(t, off)); off = base + t.length;
                await new Promise(res => {
                    let done = false; const fin = () => { if (done) return; done = true; clearTimeout(w); clearInterval(ka); res(); };
                    const u = new SpeechSynthesisUtterance(t); u.lang = (vv && vv.lang) || 'en-GB'; try { if (vv) u.voice = vv; } catch (e) { }
                    u.rate = Math.min(1.4, .96 * (SET.speed || 1)); u.pitch = 1.03; u.onend = fin; u.onerror = fin;
                    const nw = { dev: true, cap, t0: performance.now(), base, len: t.length, est: words(t) * 360 / (SET.speed || 1), ch: -1, lv: 0 };
                    u.onstart = () => { nw.t0 = performance.now(); };
                    u.onboundary = (ev) => { if (ev.name && ev.name !== 'word') return; nw.ch = ev.charIndex; nw.lv = .55; };
                    this.now = nw; this.cur = { fin };
                    const w = setTimeout(fin, words(t) * 560 / (SET.speed || 1) + 2500);
                    const ka = setInterval(() => { try { if (speechSynthesis.paused) speechSynthesis.resume(); } catch (e) { } }, 4000);
                    try { speechSynthesis.speak(u); } catch (e) { fin(); }
                });
            }
            this.now = null; cap.all(); return tok === SP.tok;
        },
        /* called every frame while a line plays: how loud the voice is now (0..1) and which words have been said */
        frame() {
            const n = this.now; if (!n) return 0;
            if (n.dev) {
                const el = performance.now() - n.t0;
                if (n.ch >= 0) n.cap.upto(n.base + n.ch + 1); else n.cap.upto(n.base + n.len * Math.min(1, el / (n.est || 1)));
                n.lv *= .9; return Math.min(1, .28 + n.lv + .14 * Math.abs(Math.sin(el / 110)));
            }
            const a = n.a; if (!a || a.paused) return 0;
            const E = n.env;
            if (!E) { n.cap.frac(a.duration ? a.currentTime / a.duration + .03 : 0); return .35 + .3 * Math.abs(Math.sin(a.currentTime * 9)); }
            const i = Math.min(E.env.length - 1, Math.floor(a.currentTime * 60));
            n.cap.frac(E.cum[i] / E.tot + .02);
            return E.env[i] || 0;
        },
        stop() {
            try { if (this.audio) this.audio.pause(); } catch (e) { }
            try { if ('speechSynthesis' in window) speechSynthesis.cancel(); } catch (e) { }
            const c = this.cur; this.cur = null; this.now = null; if (c) c.fin(true);
        },
        unlock() { // from a tap, so that later audio is allowed to play
            try {
                const n = 800, b = new ArrayBuffer(44 + n * 2), v = new DataView(b), w = (o, t) => { for (let i = 0; i < t.length; i++) v.setUint8(o + i, t.charCodeAt(i)); };
                w(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); w(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 16000, true); v.setUint32(28, 32000, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, n * 2, true);
                const a = this.audio || (this.audio = new Audio()); a.src = URL.createObjectURL(new Blob([b], { type: 'audio/wav' })); const p = a.play(); if (p && p.catch) p.catch(() => { });
            } catch (e) { }
            try { const ac = this.ctx(); if (ac && ac.state === 'suspended') ac.resume(); } catch (e) { }
            try { if ('speechSynthesis' in window && SET.voice !== 'ai') { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); } } catch (e) { }
        }
    };
    /* the soft computer-test signal before each timed answer */
    function beep(end) {
        return new Promise(res => {
            try {
                const ac = TTS.ctx(); if (!ac) return res();
                if (ac.state === 'suspended') ac.resume();
                const t = ac.currentTime + .02, g = ac.createGain(); g.connect(ac.destination);
                const tones = end ? [[660, 0], [520, .16]] : [[740, 0], [988, .15]];
                tones.forEach(([f, d]) => { const o = ac.createOscillator(); o.type = 'sine'; o.frequency.value = f; o.connect(g); o.start(t + d); o.stop(t + d + .14); });
                g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.16, t + .02); g.gain.setValueAtTime(.16, t + .26); g.gain.linearRampToValueAtTime(0, t + .31);
                setTimeout(res, 420);
            } catch (e) { res(); }
        });
    }

    /* ---------- listening: live speech recognition, or a recording that is written down by AI ---------- */
    const STT = {
        mode() { return SRC() && !this.srDead ? 'sr' : (window.MediaRecorder && navigator.mediaDevices && aiOk() && !this.recDead) ? 'rec' : 'type'; },
        start(o) {
            this.stop(); this.o = o; this.base = ''; this.sess = ''; this.interim = ''; this.t0 = Date.now(); this.tFirst = 0; this.tLast = 0; this.tSR = 0; this.conf = []; this.active = true; this.heard = false; this.paused = 0; this.quietSent = false; this.fin = false;
            const m = this.mode(); this.m = m;
            if (m === 'sr') { this.srStart(); if (this.dualOk()) this.dStart(); } else if (m === 'rec') this.recStart(); else { this.active = false; return o.onMode && o.onMode('type'); }
            this.tick = setInterval(() => this.watch(), 150);
        },
        text() { return (this.base + ' ' + this.sess + ' ' + this.interim).replace(/\s+/g, ' ').trim(); },
        el() { return ((this.paused || Date.now()) - this.t0) / 1000; },
        watch() {
            if (!this.active || this.paused) return; const o = this.o, now = Date.now();
            if (o.onTick) o.onTick(now - this.t0);
            let sil = typeof o.sil === 'function' ? o.sil(this.text(), (now - this.t0) / 1000) : o.sil;
            if (this.fin && o.fin) { const f = typeof o.fin === 'function' ? o.fin(this.text()) : o.fin; if (f < sil) sil = f; }
            if (this.heard && now - this.tLast > sil) return this.finish();
            if (now - this.t0 > o.max * 1000) return this.finish();
            if (!this.heard && o.idle && now - this.t0 > o.idle) return this.finish();
            if (!this.heard && o.onQuiet && now - this.t0 > (o.quiet || 7000) && !this.quietSent) { this.quietSent = true; o.onQuiet(); }
        },
        /* the microphone button: while paused the examiner cannot hear anything and the clock stops */
        pause() {
            if (!this.active || this.paused) return; this.paused = Date.now();
            if (this.m === 'sr' && this.r) { try { this.r.stop(); } catch (e) { } }
            if (this.m === 'sr') { try { if (this.drec && this.drec.state === 'recording') this.drec.pause(); } catch (e) { } }
            else if (this.m === 'rec') { try { if (this.rec && this.rec.state === 'recording') this.rec.pause(); } catch (e) { } }
        },
        resume() {
            if (!this.active || !this.paused) return; const d = Date.now() - this.paused; this.paused = 0;
            this.t0 += d; if (this.tLast) this.tLast += d; if (this.tFirst) this.tFirst += d;
            if (this.m === 'sr') { if (!this.r) this.srStart(); /* else: the session still closing restarts itself */ try { if (this.drec && this.drec.state === 'paused') this.drec.resume(); } catch (e) { } }
            else if (this.m === 'rec') { try { if (this.rec && this.rec.state === 'paused') this.rec.resume(); } catch (e) { } }
        },
        srStart() {
            const R = SRC(); let r; try { r = new R(); } catch (e) { this.srDead = true; this.active = false; clearInterval(this.tick); return this.o.onMode && this.o.onMode(this.mode()); }
            r.lang = 'en-US'; r.interimResults = true; r.maxAlternatives = 1; r.continuous = !isAndroid;
            const sessBase = () => (this.base + ' ' + this.sess).trim();
            r.onresult = (ev) => {
                if (this.r !== r) return;
                let fin = '', intr = '';
                for (let i = 0; i < ev.results.length; i++) {
                    const res = ev.results[i], t = (res[0] && res[0].transcript || '').trim(); if (!t) continue;
                    if (res.isFinal) { if (res[0].confidence > 0) this.conf.push(res[0].confidence); const lf = fin.toLowerCase(), lt = t.toLowerCase(); if (lf && lt.startsWith(lf)) fin = t; else if (!lf.endsWith(lt)) fin = (fin + ' ' + t).trim(); }
                    else intr = t;
                }
                this.sess = fin; this.interim = intr; this.fin = !intr && !!fin;
                if (this.paused) return;
                const now = Date.now(); if (!this.tFirst) this.tFirst = now; this.tLast = now; this.tSR = now; this.heard = true;
                this.o.onText && this.o.onText(this.text(), intr);
            };
            r.onerror = (ev) => {
                const e = ev.error;
                if (e === 'not-allowed' || e === 'service-not-allowed') { this.srDead = true; this.blocked = true; }
                else if (e === 'network' || e === 'audio-capture' || e === 'language-not-supported') { this.srDead = true; this.why = e; }
            };
            r.onend = () => {
                if (this.r !== r) return; this.base = sessBase(); this.sess = ''; this.interim = '';
                if (!this.active) return;
                if (this.paused) { this.r = null; return; }
                if (this.srDead) { const t = this.text(); if (t) return this.finish(); this.active = false; clearInterval(this.tick); this.r = null; return this.o.onMode && this.o.onMode(this.mode(), this.blocked ? 'blocked' : this.why); }
                setTimeout(() => { if (this.active && this.r === r && !this.paused) { try { r.start(); } catch (e) { this.r = null; this.srStart(); } } }, 60);
            };
            this.r = r; try { r.start(); } catch (e) { setTimeout(() => { if (this.active && this.r === r) { try { r.start(); } catch (x) { } } }, 300); }
        },
        async recStart() {
            const o = this.o; let stream;
            try { stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); }
            catch (e) { this.recDead = true; this.active = false; clearInterval(this.tick); return o.onMode && o.onMode(this.mode(), e && e.name === 'NotAllowedError' ? 'blocked' : 'nomic'); }
            if (!this.active) { stream.getTracks().forEach(t => t.stop()); return; }
            const mimes = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus']; const mime = mimes.find(m => MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(m)) || '';
            let rec; try { rec = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined); } catch (e) { stream.getTracks().forEach(t => t.stop()); this.recDead = true; this.active = false; clearInterval(this.tick); return o.onMode && o.onMode(this.mode()); }
            const chunks = []; rec.ondataavailable = (e) => { if (e.data && e.data.size) chunks.push(e.data); };
            this.stream = stream; this.rec = rec; this.chunks = chunks; this.mime = rec.mimeType || mime || 'audio/webm';
            try {
                const ctx = TTS.ctx(); if (ctx && ctx.state === 'suspended') ctx.resume();
                const an = ctx.createAnalyser(); an.fftSize = 1024; const src = ctx.createMediaStreamSource(stream); src.connect(an); this.src = src; const buf = new Uint8Array(an.fftSize); let floor = 0, n = 0;
                this.vad = setInterval(() => {
                    if (this.paused) return;
                    an.getByteTimeDomainData(buf); let s = 0; for (let i = 0; i < buf.length; i++) { const v = (buf[i] - 128) / 128; s += v * v; } const rms = Math.sqrt(s / buf.length);
                    if (n < 10) { floor = n ? Math.min(floor, rms) : rms; n++; if (n === 10) floor = Math.min(floor, .03); return; }
                    if (rms > Math.max(.02, floor * 2.6 + .008)) { const now = Date.now(); if (!this.tFirst) this.tFirst = now; this.tLast = now; this.heard = true; o.onLevel && o.onLevel(Math.min(1, rms * 6)); }
                }, 80);
            } catch (e) { }
            rec.start(500); if (this.paused) { try { rec.pause(); } catch (e) { } }
        },
        finish() {
            if (!this.active) return; this.active = false; clearInterval(this.tick); const o = this.o;
            const meta = { dur: this.tFirst ? Math.max(1, (this.tLast - this.tFirst) / 1000 + .9) : 0, el: (Date.now() - this.t0) / 1000, conf: this.conf.length ? this.conf.reduce((a, b) => a + b, 0) / this.conf.length : null, mode: this.m };
            if (this.m === 'rec') return this.recFinish(meta);
            const t = this.text();
            if (this.drec) {
                const v = this.dTake(t, meta); meta.verb = v.p; meta.vheard = v.heard;
                /* live recognition heard nothing while the recorder heard a real answer: recognition is fighting the microphone here, so write the rest down from recordings */
                if (!t && v.heard && v.speech > 2500) this.srDead = true;
            }
            this.stop(); o.onDone && o.onDone(t, meta);
        },
        /* the recording is written down in the background: the test goes on at once */
        recFinish(meta) {
            const o = this.o, rec = this.rec, heard = this.heard;
            let resolve; const p = new Promise(r => { resolve = r; });
            const end = () => { const ch = this.chunks || [], mime = this.mime; this.release(); if (!heard || !ch.length) return resolve(''); this.whisper(new Blob(ch, { type: mime }), { sec: Math.max(2, meta.el || 0) }).then(resolve, () => resolve('')); };
            try { if (rec && rec.state !== 'inactive') { rec.onstop = end; rec.stop(); } else end(); } catch (e) { end(); }
            o.onDone && o.onDone('', Object.assign(meta, { later: p, heard }));
        },
        /* word for word: every um, repeat, false start and mistake is kept, because that is what the learner really said */
        async whisper(blob, o) {
            o = o || {}; const ext = /mp4|m4a/.test(blob.type) ? 'm4a' : /ogg/.test(blob.type) ? 'ogg' : 'webm';
            /* no fixed language: learners often drop in words of their own language, and those must be written down too */
            const lang = o.lang === undefined ? '' : o.lang;
            const prompt = o.prompt || this.mixPrompt();
            const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), o.ms || 30000);
            try {
                for (const model of (this.tModels || ['gpt-4o-transcribe', 'gpt-4o-mini-transcribe', 'whisper-1'])) {
                    try {
                        const fd = new FormData(); fd.append('file', blob, 'answer.' + ext); fd.append('model', model); if (lang) fd.append('language', lang); fd.append('response_format', 'json'); fd.append('temperature', '0'); fd.append('prompt', prompt);
                        const r = await lrAIFetch('https://api.openai.com/v1/audio/transcriptions', { method: 'POST', signal: ctl.signal, headers: { Authorization: bearer() }, body: fd });
                        if (r.ok) {
                            const j = await r.json(); const t = String(j.text || '').trim();
                            /* remember the first model that works, so the next answer does not wait for one that is not available */
                            if (!this.tModels || this.tModels[0] !== model) this.tModels = ['gpt-4o-transcribe', 'gpt-4o-mini-transcribe', 'whisper-1'].slice(['gpt-4o-transcribe', 'gpt-4o-mini-transcribe', 'whisper-1'].indexOf(model));
                            return STT.junk(t, o.sec, prompt) ? '' : t;
                        }
                        if (r.status === 401 || r.status === 429) break;
                    } catch (e) { if (ctl.signal.aborted) break; }
                }
            } finally { clearTimeout(to); }
            return '';
        },
        /* the hint for the transcriber: an English learner who may mix in words of their own language */
        mixPrompt() {
            let m = 'uz'; try { m = (window.LRLP && LRLP.main && LRLP.main()) || 'uz'; } catch (e) { }
            const EX = { uz: 'Umm, so, uh, I live in Toshkent, near the, the bozor... mening fikrimcha it is, er, juda chiroyli. Hmm, yeah.', ru: 'Umm, so, uh, I live in, ну, in Moscow... I think it is, э-э, очень good. Hmm, yeah.', tr: 'Umm, so, uh, I live in, şey, Istanbul... I think it is, er, çok güzel. Hmm, yeah.', kk: 'Umm, so, uh, I live in Almaty... менің ойымша it is, er, өте good. Hmm, yeah.' };
            return (EX[m] || 'Umm, so, uh, I think... I think the, the main reason is, er, because I— I really like it. Hmm, yeah.') + ' Verbatim transcript of an English learner who sometimes says words in their own language: write every word exactly as spoken, each in its own language, and keep every um, uh, er, repetition, false start and grammar mistake.';
        },
        /* text the transcriber invents on silence or noise, or far more words than the time allows */
        junk(t, sec, prompt) {
            if (!t) return true;
            /* on noise the transcriber can echo its own prompt back */
            const nz = (x) => String(x || '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
            const nt = nz(t); if (prompt && nt && nt.split(' ').length >= 2 && nz(prompt).indexOf(nt) >= 0) return true;
            if (/^(thank you\.?|thanks for watching[.!]?|you\.?|\.|bye\.?|subtitles by .*|please subscribe.*|transcribed by .*|the end\.?)$/i.test(t.trim())) return true;
            if (/verbatim transcript|keep every um|each in its own language/i.test(t)) return true;
            return !!(sec && words(t) > Math.max(12, sec * 5.5));
        },
        /* the verbatim recorder that runs next to live recognition */
        dualOk() {
            if (!(window.MediaRecorder && navigator.mediaDevices && navigator.mediaDevices.getUserMedia && aiOk())) return false;
            try { if (localStorage.getItem('lr_spk_dual') === '0') return false; } catch (e) { }
            return true;
        },
        async dStart() {
            const gen = this.dGen = (this.dGen || 0) + 1; let stream;
            try { stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); } catch (e) { return; }
            if (!this.active || this.m !== 'sr' || gen !== this.dGen) { stream.getTracks().forEach(t => t.stop()); return; }
            const mimes = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus']; const mime = mimes.find(m => MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(m)) || '';
            let rec; try { rec = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined); } catch (e) { stream.getTracks().forEach(t => t.stop()); return; }
            const D = { stream, rec, ch: [], mime: rec.mimeType || mime || 'audio/webm', speech: 0, heard: false, t0: Date.now() };
            rec.ondataavailable = (e) => { if (e.data && e.data.size) D.ch.push(e.data); };
            try {
                const ctx = TTS.ctx(); if (ctx && ctx.state === 'suspended') ctx.resume();
                const an = ctx.createAnalyser(); an.fftSize = 1024; const src = ctx.createMediaStreamSource(stream); src.connect(an); D.src = src; const buf = new Uint8Array(an.fftSize); let floor = 0, n = 0;
                D.vad = setInterval(() => {
                    if (this.paused || !this.active) return;
                    an.getByteTimeDomainData(buf); let s = 0; for (let i = 0; i < buf.length; i++) { const v = (buf[i] - 128) / 128; s += v * v; } const rms = Math.sqrt(s / buf.length);
                    if (n < 10) { floor = n ? Math.min(floor, rms) : rms; n++; if (n === 10) floor = Math.min(floor, .03); return; }
                    if (rms > Math.max(.022, floor * 2.8 + .01)) {
                        D.speech += 80; D.heard = true; const o = this.o; o && o.onLevel && o.onLevel(Math.min(1, rms * 6), true);
                        /* keep listening while the voice goes on, even when recognition is a little behind */
                        const nw = Date.now(); if (this.heard && this.tSR && nw - this.tSR < 3000) this.tLast = Math.max(this.tLast, nw - 250);
                    }
                }, 80);
            } catch (e) { }
            this.drec = rec; this.dD = D;
            try { rec.start(500); if (this.paused) rec.pause(); } catch (e) { this.dKill(); }
        },
        /* stop the recorder and write the answer down; resolves to the verbatim text, or to what live recognition heard */
        dTake(srText, meta) {
            const D = this.dD, rec = this.drec; this.drec = null; this.dD = null; this.dGen = (this.dGen || 0) + 1;
            const heard = !!(D && D.heard), speech = D ? D.speech : 0;
            const p = new Promise(resolve => {
                if (!D) return resolve(srText);
                const end = () => {
                    clearInterval(D.vad); try { D.src && D.src.disconnect(); } catch (e) { } D.stream.getTracks().forEach(t => t.stop());
                    if (!D.ch.length || (!heard && !srText)) return resolve(srText);
                    const sec = Math.max(2, (meta && meta.el) || (Date.now() - D.t0) / 1000);
                    this.whisper(new Blob(D.ch, { type: D.mime }), { sec }).then(t => resolve(STT.pickVerb(t, srText)), () => resolve(srText));
                };
                try { if (rec && rec.state !== 'inactive') { rec.onstop = end; rec.stop(); } else end(); } catch (e) { end(); }
            });
            return { p, heard, speech };
        },
        /* the recording wins when it is a fair copy of the answer; otherwise keep what live recognition heard */
        pickVerb(v, sr) {
            v = String(v || '').trim(); sr = String(sr || '').trim();
            if (!v) return sr; if (!sr) return v;
            const a = words(v), b = words(sr);
            if (a < b * .55) return sr;
            const set = new Set((sr.toLowerCase().match(/[a-z']+/g) || []));
            const vw = v.toLowerCase().match(/[a-z']+/g) || [];
            const shared = vw.filter(w => set.has(w)).length;
            return b >= 4 && shared < Math.min(b, vw.length) * .3 ? sr : v;
        },
        dKill() {
            const D = this.dD, rec = this.drec; this.drec = null; this.dD = null; this.dGen = (this.dGen || 0) + 1;
            try { if (rec) { rec.onstop = null; if (rec.state !== 'inactive') rec.stop(); } } catch (e) { }
            if (D) { clearInterval(D.vad); try { D.src && D.src.disconnect(); } catch (e) { } D.stream.getTracks().forEach(t => t.stop()); }
        },
        release() { clearInterval(this.vad); this.vad = 0; try { this.src && this.src.disconnect(); } catch (e) { } this.src = null; if (this.stream) { this.stream.getTracks().forEach(t => t.stop()); this.stream = null; } this.rec = null; },
        stop() {
            this.active = false; this.paused = 0; clearInterval(this.tick);
            const r = this.r; this.r = null; if (r) { try { r.onend = null; r.onresult = null; r.onerror = null; r.abort(); } catch (e) { } }
            if (this.rec) { try { this.rec.onstop = null; if (this.rec.state !== 'inactive') this.rec.stop(); } catch (e) { } } this.release(); this.dKill();
        }
    };

    /* ---------- captions: what the examiner says appears word by word with her voice; your words appear live ---------- */
    const NOCAP = { n: 0, frac() { }, upto() { }, all() { } };
    const CAP = {
        ex(text, append) {
            const box = $('spk-exl'); if (!box) return NOCAP;
            if (!append) { box.textContent = ''; this.you(''); }
            const toks = String(text).match(/\S+/g) || [], frag = document.createDocumentFragment(), spans = [], W = [], C = [];
            const wt = (w) => w.replace(/[^A-Za-z0-9']/g, '').length + 1.6;
            const tot = toks.reduce((s, w) => s + wt(w), 0) || 1;
            let ch = 0, acc = 0;
            if (append && box.childNodes.length) frag.appendChild(document.createTextNode(' '));
            toks.forEach(w => { const i = text.indexOf(w, ch); C.push(i < 0 ? ch : i); ch = (i < 0 ? ch : i) + w.length; W.push(acc / tot); acc += wt(w); const s = document.createElement('span'); s.className = 'w'; s.textContent = w + ' '; frag.appendChild(s); spans.push(s); });
            box.appendChild(frag);
            let shown = 0;
            const show = (n) => { n = Math.min(spans.length, n); while (shown < n) spans[shown++].classList.add('on'); };
            return { n: spans.length, frac(f) { let n = shown; while (n < W.length && W[n] <= f) n++; show(n); }, upto(c) { let n = shown; while (n < C.length && C[n] < c) n++; show(n); }, all() { show(spans.length); } };
        },
        you(t, interim) {
            const p = $('spk-youl'); if (!p) return;
            if (!t) { p.textContent = ''; return; }
            const fin = interim && t.endsWith(interim) ? t.slice(0, t.length - interim.length) : t;
            p.innerHTML = esc(fin) + (fin !== t ? '<span class="it">' + esc(interim) + '</span>' : '');
        },
        clear() { const a = $('spk-exl'), b = $('spk-youl'); if (a) a.textContent = ''; if (b) b.textContent = ''; }
    };

    /* ---------- the orb: soft glowing blobs that rise, fall and swell with the voice ---------- */
    const PAL = {
        idle: [[236, 72, 153], [217, 70, 239], [244, 114, 182]],
        ex: [[34, 211, 238], [99, 102, 241], [168, 85, 247]],
        lis: [[52, 211, 153], [34, 211, 238], [129, 140, 248]],
        you: [[255, 95, 162], [255, 159, 67], [244, 63, 94]],
        prep: [[251, 191, 36], [251, 146, 60], [244, 114, 182]],
        off: [[100, 116, 139], [71, 85, 105], [148, 163, 184]],
        think: [[167, 139, 250], [96, 165, 250], [240, 171, 252]]
    };
    const ORB = { col: PAL.idle.map(c => c.slice()), e: 0, bump: 0, S: 0, dpr: 1, youT: 0 };
    function orbSize() {
        const w = $('spk-orbw'), c = $('spk-orb'); if (!w || !c) return;
        const r = w.getBoundingClientRect(); if (!r.width || !r.height) return;
        const S = Math.round(Math.max(90, Math.min(r.width, r.height * 1.12, 400))), d = Math.min(2, window.devicePixelRatio || 1, 560 / S);
        if (S === ORB.S && d === ORB.dpr) return;
        ORB.S = S; ORB.dpr = d; c.width = Math.round(S * d); c.height = Math.round(S * d); c.style.width = c.style.height = S + 'px';
        w.style.setProperty('--S', S + 'px');
    }
    function drawOrb(t) {
        const c = $('spk-orb'); if (!c || !ORB.S) return;
        const g = c.getContext('2d'), S = ORB.S, d = ORB.dpr, e = ORB.e;
        g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, S, S);
        if (window.CBall) { if (!ORB.ball) ORB.ball = CBall.make(); ORB.ball.draw(g, S, t, e, ORB.col); return; }
        const cx = S / 2, cy = S / 2 + Math.sin(t * 1.7) * S * (.014 + .05 * e), R = S * .245 * (1 + .16 * e);
        const C = ORB.col.map(x => x.map(Math.round)), rgba = (k, a) => 'rgba(' + C[k][0] + ',' + C[k][1] + ',' + C[k][2] + ',' + a.toFixed(3) + ')';
        let gr = g.createRadialGradient(cx, cy, R * .4, cx, cy, Math.min(S / 2, R * (1.75 + .45 * e)));
        gr.addColorStop(0, rgba(0, .34 + .32 * e)); gr.addColorStop(.5, rgba(1, .12 + .16 * e)); gr.addColorStop(1, rgba(1, 0));
        g.fillStyle = gr; g.fillRect(0, 0, S, S);
        g.globalCompositeOperation = 'lighter';
        const B = [[0, 1, 0, 1], [1, .92, 2.1, 1.3], [2, .84, 4.2, .8]], amp = .05 + .17 * e;
        for (const [k, sc, ph, sp] of B) {
            const ox = Math.cos(t * .7 * sp + ph) * R * (.07 + .09 * e), oy = Math.sin(t * .9 * sp + ph) * R * (.07 + .09 * e);
            g.beginPath();
            for (let i = 0; i <= 72; i++) {
                const a = i / 72 * Math.PI * 2;
                const n = Math.sin(a * 3 + t * 1.3 * sp + ph) * .5 + Math.sin(a * 5 - t * 1.9 * sp + ph * 1.7) * .3 + Math.sin(a * 2 + t * .8 + ph * .5) * .4;
                const r = R * sc * (1 + amp * n * .55), x = cx + ox + Math.cos(a) * r, y = cy + oy + Math.sin(a) * r;
                if (i) g.lineTo(x, y); else g.moveTo(x, y);
            }
            g.closePath();
            const bg = g.createRadialGradient(cx + ox - R * .3, cy + oy - R * .35, R * .08, cx + ox, cy + oy, R * sc * 1.15);
            bg.addColorStop(0, rgba(k, .82)); bg.addColorStop(.6, rgba(k, .48)); bg.addColorStop(1, rgba(k, .1));
            g.fillStyle = bg; g.fill();
        }
        g.globalCompositeOperation = 'source-over';
        const hx = cx - R * .34, hy = cy - R * .42, hl = g.createRadialGradient(hx, hy, 0, hx, hy, R * .95);
        hl.addColorStop(0, 'rgba(255,255,255,.5)'); hl.addColorStop(.35, 'rgba(255,255,255,.1)'); hl.addColorStop(1, 'rgba(255,255,255,0)');
        g.fillStyle = hl; g.beginPath(); g.arc(cx, cy, R * .96, 0, Math.PI * 2); g.fill();
    }
    function anim() {
        cancelAnimationFrame(SP.raf);
        const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
        const f = (ms) => {
            if (!SP.open) return; SP.raf = requestAnimationFrame(f);
            if (document.hidden) return;
            const t = ms / 1000, s = SP.s; let target;
            if (s === 'ex') target = Math.min(1, TTS.frame() * 1.1);
            else { TTS.frame(); if (s === 'you') { ORB.bump *= .95; target = .24 + ORB.bump; if (performance.now() - ORB.youT > 1400) setState('lis'); } else if (s === 'lis') { ORB.bump *= .9; target = .1 + .05 * Math.sin(t * 2.4) + ORB.bump; } else if (s === 'prep') target = .08 + .05 * Math.sin(t * 1.5); else if (s === 'think') target = .2 + .14 * Math.abs(Math.sin(t * 2.2)); else if (s === 'off') target = .02; else target = .06 + .035 * Math.sin(t * 1.1); }
            if (reduce) target *= .4;
            ORB.e += (target - ORB.e) * (target > ORB.e ? .38 : .12);
            const P = PAL[s] || PAL.idle; for (let k = 0; k < 3; k++) for (let j = 0; j < 3; j++) ORB.col[k][j] += (P[k][j] - ORB.col[k][j]) * .07;
            drawOrb(reduce ? 0 : t);
            const e = ORB.e;
            if (SP.pu) { SP.pu.style.transform = 'translate(-50%,-50%) scale(' + (1 + e * .6).toFixed(3) + ')'; SP.pu.style.opacity = (.3 + e * .7).toFixed(3); }
            if (SP.bg) SP.bg.style.transform = 'scale(' + (1 + e * .07).toFixed(3) + ')';
            if (SP.mr) { const m = s === 'you' ? e : 0; SP.mr.style.transform = 'scale(' + (1 + m * .22).toFixed(3) + ')'; SP.mr.style.opacity = (m * 1.3).toFixed(3); }
        };
        SP.raf = requestAnimationFrame(f);
    }
    /* state: idle · ex (examiner speaking) · lis (your turn) · you (you are speaking) · prep · off (microphone off) · think */
    function setState(s) { if (SP.s === s) return; SP.s = s; const v = $('spk'); if (v) v.dataset.s = s; if (s === 'you') ORB.youT = performance.now(); hintFor(); }
    function hint(t) { const h = $('spk-hint'); if (h) h.textContent = t || ''; }
    function hintFor() {
        if (!SP.open) return;
        if (!SP.started) return hint(STT.mode() === 'type' ? 'Voice input is not available here, so you can type your answers.' : 'Tap the microphone to begin');
        if (SP.paused) return hint('Paused — tap the microphone to continue');
        if (SP.done) return hint('');
        const s = SP.s;
        if (s === 'ex') return hint(SP.mic ? '' : 'Microphone off — the examiner can’t hear you');
        if (s === 'off') return hint('Microphone off — the examiner can’t hear you');
        if (s === 'prep') return hint('Preparation time — think and make notes');
        if (s === 'you') return hint('Listening…');
        if (s === 'lis') return hint(SP.hintLis || 'Your turn — speak now');
        hint('');
    }
    function paintMic() {
        const b = $('spk-mic'); if (!b) return;
        const on = SP.started && !SP.paused && SP.mic;
        b.setAttribute('aria-pressed', String(on || !SP.started));
        b.setAttribute('aria-label', !SP.started ? 'Start the test' : SP.paused ? 'Continue the test' : SP.mic ? 'Turn the microphone off' : 'Turn the microphone on');
        const v = $('spk'); if (v) v.classList.toggle('pre', !SP.started);
        hintFor();
    }

    /* ---------- what is on screen above the orb ---------- */
    const PIC = { learn_class: '🏫', learn_home: '💻', shop_bazaar: '🧺', shop_super: '🛒', live_city: '🏙️', live_village: '🏡', move_metro: '🚇', move_car: '🚗', read_library: '📚', read_ebook: '📱', free_football: '⚽', free_games: '🎮', p2_wedding: '💃', p2_graduation: '🎓', p2_hiking: '🏔️', p2_volunteer: '🤝', p2_navruz: '🌷', p2_teacher: '🧑‍🏫' };
    /* photos can be added later: put img/spk/KEY.webp on the site and list KEY here */
    const PHOTO = {learn_class:1,learn_home:1,shop_bazaar:1,shop_super:1,live_city:1,live_village:1,move_metro:1,move_car:1,read_library:1,read_ebook:1,free_football:1,free_games:1,p2_navruz:1,p2_teacher:1,p2_wedding:1,p2_graduation:1,p2_hiking:1,p2_volunteer:1};
    const fig = (key, cap) => `<figure class="spk-pic"><span class="spk-ph" aria-hidden="true">${PIC[key] || '🖼️'}</span>${PHOTO[key] ? `<img src="img/spk/${key}.webp" alt="${esc(cap)}" decoding="async" onerror="this.remove()">` : ''}<figcaption>${esc(cap)}</figcaption></figure>`;
    const lc1 = (t) => t.charAt(0).toLowerCase() + t.slice(1);
    function mediaHtml(s) {
        const v = s.view || {};
        if (s.k === 'p2' && (s.stage >= 1 || s.cardOn)) { const c = s.card; return `<div class="spk-cue"><span class="spk-tag">Candidate task card</span><h3>${esc(c.t)}</h3><p>You should say:</p><ul>${c.b.map(x => `<li>${esc(x)}</li>`).join('')}</ul><p>and explain ${esc(c.x)}.</p></div>`; }
        if (v.pics) return `<div class="spk-pics">${fig(v.pics.pics[0], v.pics.cap[0])}${fig(v.pics.pics[1], v.pics.cap[1])}</div>`;
        if (v.pic) return `<div class="spk-p2">${fig(v.pic.pic, v.pic.cap)}<div class="spk-p2q"><h3>${esc(v.pic.t)}</h3><ol>${v.pic.q.map(x => `<li>${esc(x)}</li>`).join('')}</ol></div></div>`;
        if (v.arg) return `<div class="spk-arg"><span class="spk-tag">Statement</span><h3>“${esc(v.arg.s)}”</h3><div class="spk-cols"><div class="for"><b>For</b><ul>${v.arg.f.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div><div class="ag"><b>Against</b><ul>${v.arg.a.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div></div></div>`;
        return '';
    }
    function showTask(s, qText) {
        const box = $('spk-task'); if (!box) return;
        const sec = SECN[SP.exam] && SECN[SP.exam][s.sec]; $('spk-part').textContent = sec || '';
        const mh = mediaHtml(s), key = mh ? (s.k === 'p2' ? 'card' + s.q : JSON.stringify(s.view)) : '';
        const md = $('spk-media');
        if (md.dataset.key !== key) { md.dataset.key = key; md.innerHTML = mh; md.hidden = !mh; }
        $('spk-main').classList.toggle('big', !!mh);
        const lead = (s.view && s.view.lead) || s.lead || '', q = qText != null ? qText : (s.k === 'p2' && (s.stage >= 1 || s.cardOn) ? '' : s.q || s.title || '');
        $('spk-lead').textContent = lead; $('spk-lead').hidden = !lead;
        const qt = $('spk-qt');
        if (qt.textContent !== q) {
            /* a question Emma is about to ask appears the moment she starts saying it */
            const ql = q.toLowerCase(), said = !!q && (qText != null || allLines(s).some(l => typeof l === 'string' && l.toLowerCase().indexOf(ql) >= 0));
            qt.textContent = q; SP.qPend = said ? ql : null;
            qt.classList.remove('in'); qt.classList.toggle('wait', said); if (!said) { void qt.offsetWidth; qt.classList.add('in'); }
        }
        qt.hidden = !q || !!(s.view && (s.view.pic || s.view.arg));
        box.scrollTop = 0; requestAnimationFrame(orbSize);
    }
    function revealQ(t) {
        if (!SP.qPend || (t != null && String(t).toLowerCase().indexOf(SP.qPend) < 0)) return;
        SP.qPend = null; const qt = $('spk-qt'); if (!qt) return;
        qt.classList.remove('wait', 'in'); void qt.offsetWidth; qt.classList.add('in');
    }
    /* the ring around the orb: preparation and speaking time */
    function ring(frac, sec, ready) {
        const r = $('spk-ring'), tm = $('spk-time');
        if (frac == null) { r.hidden = true; tm.hidden = true; return; }
        r.hidden = false; tm.hidden = false;
        $('spk-ringp').setAttribute('stroke-dashoffset', (100 - Math.max(0, Math.min(1, frac)) * 100).toFixed(2));
        $('spk-tl').textContent = mmss(sec); $('spk-ready').hidden = !ready;
    }
    function paintProg() {
        const el = $('spk-prog'); if (!el) return;
        const secs = [...new Set(SP.steps.filter(s => s.sec && s.k !== 'say').map(s => s.sec))];
        const cur = (SP.steps[SP.i] || {}).sec;
        el.hidden = secs.length < 2;
        el.innerHTML = secs.map(x => {
            const all = SP.steps.filter(s => s.sec === x && s.k !== 'say' && s.k !== 'end').length || 1, d = SP.steps.slice(0, SP.i).filter(s => s.sec === x && s.k !== 'say' && s.k !== 'end').length;
            return `<span class="${x === cur ? 'on' : d >= all ? 'ok' : ''}"><i><b style="width:${Math.round(Math.min(1, d / all) * 100)}%"></b></i><em>Part ${x}</em></span>`;
        }).join('');
    }
    const SECN = { ielts: { 1: 'Part 1 · Interview', 2: 'Part 2 · Long turn', 3: 'Part 3 · Discussion' }, cefr: { '1.1': 'Part 1.1 · About you', '1.2': 'Part 1.2 · Two pictures', 2: 'Part 2 · One picture', 3: 'Part 3 · For and against' } };

    function overlay() {
        let v = $('spk'); if (v) return v;
        v = document.createElement('div'); v.id = 'spk'; v.className = 'spk'; v.dataset.s = 'idle';
        v.setAttribute('role', 'dialog'); v.setAttribute('aria-modal', 'true'); v.setAttribute('aria-label', 'Speaking test');
        v.innerHTML = `<div class="spk-bg" id="spk-bg" aria-hidden="true"><i class="g g-idle"></i><i class="g g-ex"></i><i class="g g-lis"></i><i class="g g-you"></i><i class="g g-prep"></i><i class="g g-off"></i></div>
            <div class="spk-top"><button class="spk-ib" data-a="close" aria-label="Close the test">${ICON.x}</button><div class="spk-ttl"><b id="spk-mode"></b><small id="spk-part"></small></div><span class="spk-clock" id="spk-clock">0:00</span></div>
            <div class="spk-prog" id="spk-prog" aria-hidden="true"></div>
            <div class="spk-main" id="spk-main">
                <section class="spk-task" id="spk-task"><div class="spk-media" id="spk-media" hidden></div><p class="spk-lead" id="spk-lead"></p><h2 class="spk-qt" id="spk-qt"></h2></section>
                <div class="spk-orbw" id="spk-orbw"><i class="spk-pulse" id="spk-pulse"></i><canvas id="spk-orb" aria-hidden="true"></canvas><svg class="spk-ring" id="spk-ring" viewBox="0 0 100 100" hidden aria-hidden="true"><circle cx="50" cy="50" r="48"/><circle class="p" id="spk-ringp" cx="50" cy="50" r="48" pathLength="100" stroke-dasharray="100" stroke-dashoffset="0"/></svg><div class="spk-time" id="spk-time" hidden><b id="spk-tl">0:00</b><button class="spk-ready" id="spk-ready" data-a="ready" hidden>I’m ready</button></div></div>
                <section class="spk-cap" id="spk-cap"><p class="spk-exl" id="spk-exl"></p><p class="spk-youl" id="spk-youl"></p></section>
                <form class="spk-type" id="spk-type" hidden><textarea id="spk-ti" rows="2" maxlength="1500" placeholder="Type your answer in English…" autocomplete="off" spellcheck="false"></textarea><button class="spk-send" aria-label="Send answer">➤</button></form>
            </div>
            <div class="spk-bot"><button class="spk-mic" id="spk-mic" data-a="mic" aria-pressed="true" aria-label="Start the test"><i class="spk-mr" id="spk-mr"></i>${ICON.mic}${ICON.micOff}</button><p class="spk-hint" id="spk-hint" role="status" aria-live="polite"></p></div>
            <div class="spk-res" id="spk-res" hidden></div>
            <div class="spk-sheet" id="spk-sheet" hidden></div>`;
        v.addEventListener('click', onClick);
        v.querySelector('#spk-type').addEventListener('submit', (e) => { e.preventDefault(); typedSend(); });
        v.querySelector('#spk-ti').addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); typedSend(); } });
        document.body.appendChild(v);
        try { new ResizeObserver(() => orbSize()).observe(v.querySelector('#spk-orbw')); } catch (e) { window.addEventListener('resize', orbSize); }
        SP.pu = $('spk-pulse'); SP.bg = $('spk-bg'); SP.mr = $('spk-mr');
        return v;
    }
    function onClick(e) {
        const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a;
        if (a === 'mic') return micTap();
        if (a === 'close') return askClose();
        if (a === 'ready') { if (SP.prepSkip) SP.prepSkip(); return; }
        if (a === 'score') { sheet(); return finish(true); }
        if (a === 'leave') { sheet(); return close(); }
        if (a === 'resume') { sheet(); return resume(); }
        if (a === 'again') return restart();
        if (a === 'menu') return close();
        if (a === 'sfl') return toSuflyor();
    }
    /* the same questions again, now with the prompter that helps when you get stuck */
    function sflItems() {
        return SP.ans.filter(a => a.q && !/full name|what shall i call you/i.test(a.q)).map(a => ({ q: a.card ? a.card.t : a.q, part: a.part, sec: a.sec, card: a.card || null, view: a.view || null, last: a.a || '' }));
    }
    function toSuflyor() {
        const items = sflItems(), exam = SP.exam; close();
        setTimeout(() => { try { window.SFL && SFL.open({ exam, items, from: 'result' }); } catch (e) { console.warn('sfl', e); } }, 420);
    }
    function sheet(html) {
        const s = $('spk-sheet'); if (!s) return;
        if (!html) { s.hidden = true; s.innerHTML = ''; return; }
        s.innerHTML = `<div class="spk-shbox">${html}</div>`; s.hidden = false;
        s.onclick = (e) => { if (e.target === s) { sheet(); if (SP.paused && !SP.done) resume(); } };
    }

    /* ---------- the test scripts (built the way real examiners run them) ---------- */
    const ACK1 = ['Thank you.', 'Okay.', 'Right.', 'I see.', 'All right.'];
    const ACK3 = ['I see.', 'Right.', 'Okay.', 'All right.', 'Thank you.'];
    const REPAIR = ["Sorry, I didn't catch that.", 'Of course.', 'Sure.', 'Let me say it again.', 'Let me put it another way.', "That's all right.", "That's fine.", "That's all right. Let's move on.", 'Can you tell me anything more about that?', 'Why?', 'Why not?', 'Why is that?', 'Why do you think that is?', 'Could you give me an example?', 'Can you say a bit more about that?'];
    const ME = "My name is Emma, and I'll be your examiner today.";
    function greet() { const h = new Date().getHours(); return h < 12 ? 'Good morning.' : h < 18 ? 'Good afternoon.' : 'Good evening.'; }
    const ack = (L, p) => Math.random() < (p == null ? .7 : p) ? pick(L) : null;
    const about = (c) => lc1(c.t.replace(/^Describe\s+/i, '').replace(/[.?!]+$/, ''));

    function ieltsPlan(part) {
        const S = [], full = !part;
        const p1 = (o) => S.push(Object.assign({ k: 'ask', part: 1, sec: 1, kind: 'p1', fu: true, target: 22 }, o));
        if (full || part === 1) {
            p1({ kind: 'name', fu: false, q: 'Can you tell me your full name, please?', lead: 'Introduction', say: [greet() + ' ' + ME, 'Can you tell me your full name, please?'] });
            p1({ kind: 'call', fu: false, q: 'And what shall I call you?', lead: 'Introduction', say: ['Thank you. And what shall I call you?'] });
            const intro = "Now, in this first part, I'd like to ask you some questions about yourself.";
            if (Math.random() < .6) {
                p1({ kind: 'work', fu: false, q: CORE.work[1][0], lead: 'Topic: what you do', say: ['Thank you.', intro + " Let's talk about what you do.", CORE.work[1][0]] });
                const br = (L) => L.map((q, i) => ({ k: 'ask', part: 1, sec: 1, kind: 'p1', fu: true, target: 22, topic: 'work', q, lead: 'Topic: what you do', say: [ack(ACK1, i ? .7 : .9), q].filter(Boolean), ack: true }));
                SP.branch = { work: br(WORKQ), study: br(STUDYQ) };
            } else {
                const c = CORE[pick(['home', 'town', 'area'])];
                c[1].forEach((q, i) => p1({ q, topic: c[0], lead: 'Topic: ' + c[0], say: i ? [ack(ACK1), q].filter(Boolean) : ['Thank you.', intro + " Let's talk about " + c[0] + '.', q], ack: !!i }));
            }
            shuffle(P1).slice(0, 2).forEach((tp, ti) => tp[1].slice(0, 4).forEach((q, qi) => p1({ q, topic: tp[0], lead: 'Topic: ' + tp[0],
                say: qi ? [ack(ACK1), q].filter(Boolean) : [ack(ACK1, .85) || 'Thank you.', (ti ? "Now I'd like to move on and talk about " : "Let's move on to talk about ") + tp[0] + '.', q], ack: true })));
        }
        const cue = pick(CUE);
        if (full || part === 2) {
            S.push({ k: 'p2', part: 2, sec: 2, card: cue, q: cue.t, lead: 'Part 2 · Long turn', target: 100, prep: 60, nameIt: full ? 0 : -1,
                intro: [full ? 'Thank you.' : greet() + ' ' + ME, "Now, I'm going to give you a topic, and I'd like you to talk about it for one to two minutes. Before you talk, you'll have one minute to think about what you're going to say. You can make some notes if you wish. Do you understand?"],
                topic: ["Here's some paper and a pencil for making notes, and here's your topic. I'd like you to " + lc1(cue.t)],
                go: ["All right? Remember, you have one to two minutes for this, so don't worry if I stop you. I'll tell you when the time is up. Can you start speaking now, please?"] });
            S.push({ k: 'ask', part: 2, sec: 2, kind: 'p2r', fu: false, q: cue.r, lead: 'Rounding-off question', say: ['Thank you.', cue.r], ack: true, target: 12 });
        }
        if (full || part === 3) {
            cue.p3.slice(0, full ? 4 : 5).forEach((q, i) => S.push({ k: 'ask', part: 3, sec: 3, kind: 'p3', fu: true, target: 45, q, lead: 'Discussion: ' + cue.th,
                say: i ? [ack(ACK3, .75), q].filter(Boolean) : full ? ['Thank you.', `We've been talking about ${about(cue)}, and I'd like to discuss with you one or two more general questions related to this.`, q] : [greet() + ' ' + ME, `In this part of the test, I'd like to discuss with you some general questions about ${cue.th}.`, q],
                ack: !!i, nameIt: !i && full ? 0 : -1 }));
        }
        S.push({ k: 'end', say: ['Thank you. That is the end of the speaking test.'], nameIt: 0 });
        return S;
    }
    function cefrPlan(part) {
        const S = [], full = !part, sig = 'Start speaking when you hear this sound.';
        if (full) S.push({ k: 'say', sec: '1.1', lead: 'Multilevel speaking test', title: 'Three parts · about 15 minutes', say: ['Welcome to the multilevel speaking test. The test has three parts, and part one has two sections.', 'Listen to each question carefully. ' + sig, BEEP, 'The timer shows how much time you have left. Let’s begin.'] });
        if (full || part === 1) {
            const tp = pick(M11), m = pick(M12);
            S.push({ k: 'say', sec: '1.1', lead: 'Part 1.1', title: 'Questions about you', say: ['Part one point one. In this part, I am going to ask you three short questions about yourself and your interests. You will have thirty seconds to answer each question.'].concat(full ? [] : [sig, BEEP]) });
            tp[1].forEach((q, i) => S.push({ k: 'c', part: 1, sec: '1.1', q, lead: `Question ${i + 1} of 3 · ${tp[0]}`, say: [q], t: 30, target: 30 }));
            S.push({ k: 'say', sec: '1.2', lead: 'Part 1.2', title: 'Two pictures', view: { pics: m, lead: 'Part 1.2' }, say: ['Part one point two. In this part, you are going to look at two pictures. I will ask you three questions about them. You will have forty-five seconds to answer the first question, and thirty seconds for each of the other two.'] });
            m.q.forEach((q, i) => S.push({ k: 'c', part: 1, sec: '1.2', q, view: { pics: m, lead: `Question ${i + 4}` }, say: [q], t: i ? 30 : 45, target: i ? 30 : 45 }));
        }
        if (full || part === 2) {
            const m = pick(M2);
            S.push({ k: 'c', part: 2, sec: 2, q: m.t, view: { pic: m, lead: 'Part 2 · One minute to prepare, two minutes to speak' }, prep: 60, t: 120, target: 110,
                say: ['Part two. In this part, I am going to show you a picture and ask you three questions about it. You will have one minute to think about your answers, and then two minutes to answer all three questions.' + (full ? '' : ' ' + sig), 'Look at the picture. ' + m.t + ' ' + m.q.join(' '), 'Your preparation time starts now.'] });
        }
        if (full || part === 3) {
            const m = pick(M3);
            S.push({ k: 'c', part: 3, sec: 3, q: m.s, view: { arg: m, lead: 'Part 3 · One minute to prepare, two minutes to speak' }, prep: 60, t: 120, target: 110,
                say: ['Part three. In this part, you are going to speak about a topic for two minutes. Look at the statement and the points for and against it. Give a balanced argument and talk about both sides. You will have one minute to prepare.' + (full ? '' : ' ' + sig), 'The statement is: ' + m.s, 'Your preparation time starts now.'] });
        }
        S.push({ k: 'end', say: ['Thank you. That is the end of the speaking test. Well done.'] });
        return S;
    }
    function miniPlan() {
        const tp = pick(P1);
        return [{ k: 'ask', part: 1, sec: 1, kind: 'p1', fu: false, target: 22, q: tp[1][0], lead: 'Topic: ' + tp[0], say: ["Hi! Let's do your one-minute challenge. I'll ask you two quick questions.", "Let's talk about " + tp[0] + '.', tp[1][0]] },
            { k: 'ask', part: 1, sec: 1, kind: 'p1', fu: false, target: 22, q: tp[1][1], lead: 'Topic: ' + tp[0], say: [pick(ACK1), tp[1][1]], ack: true },
            { k: 'end', say: ["Thank you. That's your challenge done for today."] }];
    }
    function buildSteps(exam, part) { SP.branch = null; return exam === 'ielts' ? ieltsPlan(part) : cefrPlan(part); }

    /* the lines a step says now: an ack chosen from what just happened, and the candidate's name when it is ready */
    const named = (line) => SP.name && !TTS.hvOn() ? line.replace(/^Thank you\./, 'Thank you, ' + SP.name + '.') : line;
    function linesOf(s, L) {
        L = (L || s.say).slice();
        if (SP.nextAck && s.k === 'ask') { if (s.ack) L[0] = SP.nextAck; else L.unshift(SP.nextAck); }
        SP.nextAck = null;
        if (SP.name && s.nameIt >= 0 && L[s.nameIt]) { const n = named(L[s.nameIt]); if (n !== L[s.nameIt] && TTS.ready(n)) L[s.nameIt] = n; }
        return L;
    }
    const allLines = (s) => [].concat(s.say || [], s.intro || [], s.topic || [], s.go || []);
    function ahead() {
        /* the next steps go to the front of the download line, ahead of the spare phrases */
        const N = SP.steps.slice(SP.i, SP.i + 4).reverse();
        if (SP.branch && N.some(s => s.kind === 'work')) { TTS.prefetch(allLines(SP.branch.study[0]), true); TTS.prefetch(allLines(SP.branch.work[0]), true); }
        N.forEach(s => TTS.prefetch(allLines(s), true));
    }
    async function sayAll(L, tok) {
        let first = true;
        for (const t of L) {
            if (tok !== SP.tok) return false;
            if (!t) continue;
            if (t === BEEP) { await beep(); continue; }
            setState('ex'); revealQ(t);
            const cap = CAP.ex(t, !first); first = false;
            if (!await TTS.say(t, tok, cap)) return false;
            if (tok !== SP.tok) return false;
            await sleep(90);
        }
        return tok === SP.tok;
    }

    /* how long a pause means "I have finished" (shorter after a full answer, longer after "and…" or "um…") */
    const TRAIL = /\b(and|but|because|so|or|um+|uh+|er+|erm|like|the|a|an|my|to|of|with|in|on|for|that|which|when|if|is|was|are|i)\s*$/i;
    /* fin: the shorter wait once the recogniser itself has closed the sentence (a finished phrase, nothing more coming) */
    const NOFIN = 1e9, finAt = (n, a, b) => (t) => TRAIL.test(t) ? NOFIN : words(t) >= n ? a : b;
    const HEAR = {
        name: { sil: (t) => (words(t) >= 1 ? 900 : 1500), fin: 350, max: 20, idle: 9000, quiet: 6000 },
        call: { sil: (t) => (words(t) >= 1 ? 900 : 1500), fin: 350, max: 20, idle: 9000, quiet: 6000 },
        yn: { sil: 700, fin: 250, max: 8, idle: 3800, quiet: 99000 },
        p1: { sil: (t) => (words(t) >= 6 ? 2400 : 3200) + (TRAIL.test(t) ? 1200 : 0), fin: finAt(6, 1700, 2300), max: 60, idle: 10000, quiet: 6500 },
        work: { sil: (t) => (words(t) >= 4 ? 2200 : 3000) + (TRAIL.test(t) ? 1200 : 0), fin: finAt(4, 1600, 2200), max: 50, idle: 10000, quiet: 6500 },
        p2r: { sil: (t) => (words(t) >= 6 ? 2400 : 3200) + (TRAIL.test(t) ? 1200 : 0), fin: finAt(6, 1700, 2300), max: 45, idle: 10000, quiet: 6500 },
        p3: { sil: (t) => (words(t) >= 10 ? 3000 : 3800) + (TRAIL.test(t) ? 1200 : 0), fin: finAt(12, 2300, 2900), max: 120, idle: 14000, quiet: 8000 },
        long: { sil: (t, el) => (el < 45 ? 4500 : 3000), max: 120, idle: 20000, quiet: 10000 },
        more: { sil: (t) => (words(t) >= 8 ? 3200 : 4500), fin: finAt(8, 2400, NOFIN), max: 60, idle: 9000, quiet: 6000 },
        timed: { sil: (t) => (words(t) >= 8 ? 4000 : NOFIN), max: 30, quiet: 8000 }
    };
    function micReady(tok) {
        if (SP.mic) return Promise.resolve(true);
        setState('off');
        return abortable(tok, fin => { SP.micWait = () => fin(true); return () => { SP.micWait = null; }; });
    }
    /* listen for one answer: resolves {t, meta} or null when the test was paused or closed */
    async function hear(kind, s, tok, max) {
        if (!await micReady(tok)) return null;
        if (tok !== SP.tok) return null;
        if (STT.mode() === 'type') return typedAnswer(s, tok);
        const H = Object.assign({}, HEAR[kind] || HEAR.p1); if (max) H.max = max;
        const timed = kind === 'timed' || kind === 'long' || kind === 'more'; revealQ();
        SP.hintLis = kind === 'long' ? 'Your turn — speak for up to two minutes' : kind === 'timed' ? 'Speak now' : '';
        setState(SP.mic ? 'lis' : 'off'); CAP.you('');
        if (timed) ring(1, H.max);
        return abortable(tok, fin => {
            STT.start(Object.assign(H, {
                onText: (t, intr) => { if (tok !== SP.tok) return; CAP.you(t, intr); const d = Math.max(0, t.length - (SP.lastLen || 0)); SP.lastLen = t.length; ORB.bump = Math.min(.62, ORB.bump + .1 + d * .012); setState('you'); ORB.youT = performance.now(); },
                onLevel: (l) => { if (tok !== SP.tok) return; ORB.bump = Math.min(.62, Math.max(ORB.bump, l * .7)); setState('you'); ORB.youT = performance.now(); if (!$('spk-youl').textContent) $('spk-youl').innerHTML = '<span class="it">Recording your answer…</span>'; },
                onTick: (ms) => { if (tok !== SP.tok || !timed) return; const left = H.max - ms / 1000; ring(left / H.max, left); },
                onQuiet: () => { if (tok !== SP.tok) return; hint('I can’t hear you yet — speak a little louder'); },
                onMode: (m, why) => {
                    if (tok !== SP.tok) return;
                    if (why === 'blocked') { fin(null); return micBlocked(); }
                    if (why === 'network') toast('Speech recognition needs the internet. Trying another way…');
                    hear(kind, s, tok, max).then(fin);
                },
                onDone: (t, meta) => {
                    SP.lastLen = 0;
                    if (!t && meta && meta.verb && meta.vheard) {
                        /* live recognition missed it but the recorder heard an answer: wait a moment for the written copy */
                        setState('think'); $('spk-youl').innerHTML = '<span class="it">Writing down your answer…</span>';
                        Promise.race([meta.verb, sleep(9000).then(() => '')]).then(v => { if (tok !== SP.tok) return; if (v) CAP.you(v); meta.verb = null; fin({ t: v || '', meta }); });
                        return;
                    }
                    fin({ t: t || '', meta });
                }
            }));
            if (!SP.mic) STT.pause();
            return () => { if (STT.o && STT.active) STT.stop(); };
        });
    }
    function typedAnswer(s, tok) {
        setState('lis'); hint('Type your answer and press Enter');
        const f = $('spk-type'), ti = $('spk-ti'); f.hidden = false; ti.value = ''; setTimeout(() => { try { ti.focus(); } catch (e) { } }, 50);
        const t0 = Date.now();
        return abortable(tok, fin => { SP.typedFin = (t) => fin({ t, meta: { typed: true, dur: (Date.now() - t0) / 1000, el: (Date.now() - t0) / 1000 } }); return () => { SP.typedFin = null; f.hidden = true; }; });
    }
    function typedSend() { const ti = $('spk-ti'), t = (ti.value || '').trim(); if (!t || !SP.typedFin) return; CAP.you(t); SP.typedFin(t); }
    function prepTime(s, tok) {
        const total = s.prep; if (s.left == null) s.left = total;
        setState('prep'); CAP.clear(); ring(s.left / total, s.left, true);
        return abortable(tok, fin => {
            const t0 = Date.now(), L0 = s.left;
            const iv = setInterval(() => { const left = L0 - (Date.now() - t0) / 1000; s.left = Math.max(0, left); ring(s.left / total, s.left, true); if (left <= 0) fin(true); }, 200);
            SP.prepSkip = () => fin(true);
            return () => { clearInterval(iv); SP.prepSkip = null; $('spk-ready').hidden = true; };
        });
    }
    /* an answer and its follow-up, each written down word for word when a recording exists */
    function joinVerb(v1, t1, v2, t2) {
        if (!v1 && !v2) return null;
        return Promise.all([v1 || Promise.resolve(t1), v2 || Promise.resolve(t2)]).then(([a, b]) => ((a || t1) + ' … ' + (b || t2)).trim(), () => (t1 + ' … ' + t2).trim());
    }
    function record(s, r, extra) {
        const meta = r.meta || {}, a = { q: s.q, part: s.part, sec: s.sec, a: r.t || '', w: words(r.t), dur: Math.round(meta.dur || 0), conf: meta.conf, typed: !!meta.typed, target: s.target, card: s.k === 'p2' ? s.card : null, view: s.view || null };
        Object.assign(a, extra || {});
        if (meta.later) { a.pending = true; a.verbatim = true; const p = meta.later.then(t => { a.a = (a.a + ' ' + (t || '')).trim(); a.w = words(a.a); a.pending = false; }); SP.pend.push(p); }
        else if (meta.verb) {
            a.pending = true; a.srText = a.a;
            const p = meta.verb.then(v => { v = String(v || '').trim(); if (v && v !== a.srText) { a.a = v; a.w = words(v); a.verbatim = true; } a.pending = false; }, () => { a.pending = false; });
            SP.pend.push(p);
        }
        SP.ans.push(a); return a;
    }

    /* what the candidate wants, said in their own words */
    function intent(t) {
        const s = ' ' + String(t).toLowerCase().replace(/[^a-z' ]+/g, ' ').replace(/\s+/g, ' ') + ' ', w = words(t);
        if ((w <= 9 && /( repeat| pardon| say (that|it) again| come again| one more time| didn'?t (hear|catch)| couldn'?t hear| what did you say)/.test(s)) || (w <= 2 && / sorry /.test(s))) return 'repeat';
        if (w <= 12 && /( (don'?t|do not|didn'?t) (understand|get it|get the question)| what (does|do) .{1,30} mean| what is the meaning| meaning of| can you explain| explain (the|this|it))/.test(s)) return 'explain';
        if (w <= 6 && /( i (really )?(don'?t|do not) know| no idea| not sure| i have no idea| i can'?t (say|answer)| next question| skip| pass )/.test(s)) return 'dk';
        return '';
    }
    async function rephrase(q) {
        if (!aiOk()) return null;
        const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 5000);
        try {
            const r = await lrAIFetch('https://api.openai.com/v1/chat/completions', { method: 'POST', hi: true, signal: ctl.signal, headers: { 'Content-Type': 'application/json', Authorization: bearer() }, body: JSON.stringify({ model: 'gpt-4o-mini', temperature: .3, max_tokens: 70, messages: [{ role: 'system', content: 'You are an IELTS speaking examiner. Rephrase the question in simpler, shorter English (B1 level) with the same meaning. Reply with the new question only.' }, { role: 'user', content: q }] }) });
            if (!r.ok) return null; const j = await r.json(); const t = String(j.choices[0].message.content || '').trim().replace(/^["“']+|["”']+$/g, '');
            return t && t.length < 220 ? t : null;
        } catch (e) { return null; } finally { clearTimeout(to); }
    }
    function setName(t) {
        const s = String(t || '').replace(/\b(you can|you may|please|just|call me|my name is|my name's|my full name is|i am|i'm|it's|it is|simply|thank you|thanks|yes|okay|ok)\b/gi, ' ').replace(/[^A-Za-zÀ-ɏ' -]/g, ' ').trim();
        const w = s.split(/\s+/).filter(x => x.length >= 2 && !/^(is|the|me|by|as|so|and|or|my|name)$/i.test(x));
        const n = w[0]; if (!n || n.length > 14) return false;
        SP.name = n.charAt(0).toUpperCase() + n.slice(1).toLowerCase();
        SP.steps.forEach(st => { if (st.nameIt >= 0) { const L = st.k === 'p2' ? st.intro : st.say; if (L && L[st.nameIt]) TTS.prefetch(named(L[st.nameIt])); } });
        return true;
    }
    const isStudent = (t) => /\b(student|study|studying|studies|school|university|uni|college|lyceum|pupil|faculty|degree|course)\b/i.test(t) && !/\b(i work|working as|my job|i'm a teacher|i am a teacher)\b/i.test(t);
    function followUp(s, t) {
        if (s.part === 3) return pick(['Why do you think that is?', 'Could you give me an example?', 'Can you say a bit more about that?']);
        return /\b(no|not|never|don'?t|doesn'?t|didn'?t|can'?t|hardly)\b/i.test(t) ? 'Why not?' : pick(['Why?', 'Why is that?']);
    }

    /* ---------- adaptive questions: the next question builds on what the candidate just said ---------- */
    function nextAdaptable(s) {
        const n = SP.steps[SP.i + 1]; if (!n || n.k !== 'ask' || n.part !== s.part || n.adapted) return null;
        if (s.part === 1) return (n.kind === 'p1' && n.topic && n.topic === s.topic && s.kind !== 'name' && s.kind !== 'call') ? n : null;
        if (s.part === 2) return n.kind === 'p2r' ? n : null;
        if (s.part === 3) return n.kind === 'p3' ? n : null;
        return null;
    }
    function adaptNext(s, textP) {
        const n = nextAdaptable(s); if (!n || !aiOk() || TTS.hvOn()) return;
        n.adapted = 1;
        const planned = n.q;
        n.adapt = Promise.resolve(textP).catch(() => '').then(async (said) => {
            said = String(said || '').trim(); if (words(said) < 3) return null;
            const asked = SP.ans.filter(a => a.part === s.part).slice(-6).map(a => 'Examiner: ' + (a.card ? a.card.t : a.q) + '\nCandidate: ' + (a.a || '')).join('\n');
            const sys = s.part === 1
                ? 'You are a real IELTS Speaking examiner in Part 1 (topic: "' + (s.topic || '') + '"). Write the NEXT question. It must follow naturally from what the candidate has just said, like a real conversation (if they say they are a student, ask about what or where they study; if they mention a place, a person or a hobby, ask about that), and it must stay on the topic. Part 1 style: short, personal, everyday, one sentence, under 16 words. Never repeat a question already asked. Do not comment on the answer, do not praise, do not use the candidate\'s name. If the answer gives nothing to follow, use the planned question.'
                : s.part === 2
                    ? 'You are a real IELTS Speaking examiner. The candidate has just finished the Part 2 long turn. Write ONE short rounding-off question (under 14 words) about a detail the candidate actually mentioned, answerable in one or two sentences. Do not praise.'
                    : 'You are a real IELTS Speaking examiner in Part 3 (theme: "' + (s.lead || '').replace(/^Discussion:\s*/, '') + '"). Write the NEXT discussion question. Build on the candidate\'s last answer: pick up an idea, claim or example they gave and push it further (ask them to compare, evaluate, speculate about the future, or consider another group of people), as a real examiner does. Abstract and general, not personal; one sentence, under 24 words. Never repeat an earlier question. Do not praise or summarise. If the answer gives nothing to build on, use the planned question.';
            const usr = asked + '\nCandidate (last answer): ' + said.slice(0, 900) + '\nPlanned next question: ' + planned + '\nReply JSON {"q":"the next question"}';
            const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 6000);
            try {
                const r = await lrAIFetch('https://api.openai.com/v1/chat/completions', { method: 'POST', hi: true, signal: ctl.signal, headers: { 'Content-Type': 'application/json', Authorization: bearer() }, body: JSON.stringify({ model: 'gpt-4o-mini', temperature: .5, max_tokens: 80, response_format: { type: 'json_object' }, messages: [{ role: 'system', content: sys }, { role: 'user', content: usr }] }) });
                if (!r.ok) return null; const j = JSON.parse((await r.json()).choices[0].message.content || '{}');
                let q = String(j.q || '').replace(/\s+/g, ' ').trim().replace(/^["“']+|["”']+$/g, '');
                if (!q || q.length > 200 || !/\?$/.test(q)) return null;
                if (SP.ans.some(a => a.q && a.q.toLowerCase() === q.toLowerCase())) return null;
                TTS.get(q, true); return q;
            } catch (e) { return null; } finally { clearTimeout(to); }
        });
    }
    async function useAdapted(s, tok) {
        if (!s.adapt) return true;
        const p = s.adapt; s.adapt = null;
        let q = null;
        try { q = await Promise.race([p, sleep(2500).then(() => '__wait')]); } catch (e) { q = null; }
        if (q === '__wait') { setState('think'); try { q = await Promise.race([p, sleep(4500).then(() => null)]); } catch (e) { q = null; } }
        if (tok !== SP.tok) { if (q) s.adapt = Promise.resolve(q); else s.adapt = p; return false; }
        if (q) { const L = s.say.slice(); L[L.length - 1] = q; s.say = L; s.q = q; showTask(s); if (!TTS.ready(q)) await Promise.race([TTS.get(q, true), sleep(3000)]); }
        return tok === SP.tok;
    }

    /* ---------- running the test ---------- */
    async function run() { try { await runStep(); } catch (e) { console.warn('speaking', e); if (SP.open && !SP.done) { SP.tok++; STT.stop(); TTS.stop(); SP.paused = true; paintMic(); hint('Something went wrong — tap the microphone to try again'); } } }
    function next() { SP.i++; paintProg(); run(); }
    async function runStep() {
        if (SP.paused || !SP.open || SP.done) return;
        const tok = ++SP.tok; STT.stop(); TTS.stop(); ring(null); $('spk-type').hidden = true;
        const s = SP.steps[SP.i]; if (!s) return finish();
        ahead(); paintProg(); showTask(s);
        if (s.k === 'end') { if (!await sayAll(linesOf(s), tok)) return; return finish(); }
        if (s.k === 'say') { if (!await sayAll(s.say, tok)) return; return next(); }
        if (s.k === 'ask') return doAsk(s, tok);
        if (s.k === 'p2') return doP2(s, tok);
        if (s.k === 'c') return doTimed(s, tok);
    }
    async function doAsk(s, tok) {
        if (!s.again && !await useAdapted(s, tok)) return;
        let L = s.again || linesOf(s); s.again = null; s.tries = s.tries || 0;
        for (;;) {
            if (!await sayAll(L, tok)) { s.again = L; return; }
            const r = await hear(s.kind, s, tok); if (!r) { s.again = L; return; }
            const t = r.t, w = words(t);
            if (r.meta.later) {
                /* recorded answers are written down in the background; only "work or study?" has to wait for the words */
                if (s.kind === 'work' && SP.branch) { setState('think'); const tt = await Promise.race([r.meta.later, sleep(4500).then(() => '')]); if (tok !== SP.tok) return; SP.steps.splice(SP.i + 1, 0, ...(isStudent(tt) ? SP.branch.study : SP.branch.work)); SP.branch = null; }
                record(s, r); adaptNext(s, r.meta.later); if (!r.meta.heard) SP.nextAck = "That's all right."; return next();
            }
            s.tries++;
            if (!w) {
                if (s.tries <= 1 && s.kind !== 'yn') { L = ["Sorry, I didn't catch that.", s.q]; showTask(s); continue; }
                record(s, r); SP.nextAck = "That's all right. Let's move on."; return next();
            }
            const it = intent(t);
            if (it === 'repeat' && s.tries <= 2) { L = [pick(['Of course.', 'Sure.']), s.q]; continue; }
            if (it === 'explain' && s.tries <= 2) {
                if (s.part === 3 && !TTS.hvOn()) {
                    const rp = rephrase(s.q); rp.then(q2 => { if (q2) TTS.get(q2, true); });
                    if (!await sayAll(['Let me put it another way.'], tok)) return;
                    const q2 = await Promise.race([rp, sleep(4500).then(() => null)]); if (tok !== SP.tok) return;
                    if (q2) showTask(s, q2);
                    L = [q2 || s.q]; continue;
                }
                L = ['Let me say it again.', s.q]; continue;
            }
            if (it === 'dk' && s.kind !== 'name' && s.kind !== 'call') { record(s, r); SP.nextAck = pick(["That's all right.", "That's fine."]); return next(); }
            if (s.kind === 'name') SP.fullName = t;
            if (s.kind === 'call' && !setName(t)) setName(SP.fullName);
            if (s.kind === 'work' && SP.branch) { const B = isStudent(t) ? SP.branch.study : SP.branch.work; SP.steps.splice(SP.i + 1, 0, ...B); SP.branch = null; }
            /* a very short answer gets one natural follow-up, as an examiner would ask */
            let fu = null;
            const topicKey = s.part + '|' + (s.topic || s.q);
            SP.fuSeen = SP.fuSeen || {};
            if (s.fu && !SP.fuSeen[topicKey] && w < (s.part === 3 ? 14 : 5) && (s.part !== 3 || (SP.fu3 || 0) < 3)) {
                SP.fuSeen[topicKey] = 1; if (s.part === 3) SP.fu3 = (SP.fu3 || 0) + 1;
                fu = followUp(s, t);
                if (!await sayAll([fu], tok)) { s.again = L; return; }
                const r2 = await hear(s.kind, s, tok); if (!r2) { s.again = L; return; }
                if (r2.t) { r.meta.verb = joinVerb(r.meta.verb, t, r2.meta.verb, r2.t); r.t = (t + ' … ' + r2.t).trim(); r.meta.dur = (r.meta.dur || 0) + (r2.meta.dur || 0); }
            }
            record(s, r, fu ? { fu } : null); adaptNext(s, r.meta.verb ? Promise.race([r.meta.verb, sleep(2500).then(() => r.t)]).then(v => v || r.t) : r.t); return next();
        }
    }
    async function doP2(s, tok) {
        if (!(s.stage >= 1)) {
            if (!await sayAll(linesOf(s, s.intro), tok)) return;
            const yn = await hear('yn', s, tok); if (!yn) return;
            if (intent(yn.t) === 'repeat' || /\b(no|not really|don'?t understand)\b/i.test(yn.t)) { if (!await sayAll(["You'll talk about the topic on the card for one to two minutes. First, you have one minute to think and make notes."], tok)) return; }
            s.cardOn = true; showTask(s);
            if (!await sayAll(s.topic, tok)) return;
            s.stage = 1;
        }
        if (s.stage < 2) { if (!await prepTime(s, tok)) return; s.stage = 2; vib([25, 50, 25]); }
        if (s.stage < 3) { ring(null); if (!await sayAll(s.go, tok)) return; s.stage = 3; }
        const r = await hear('long', s, tok, 120); if (!r) return;
        let t = r.t, el = r.meta.el || 0;
        if (!r.meta.later && el < 55 && words(t) >= 8) {
            if (!await sayAll(['Can you tell me anything more about that?'], tok)) return;
            const r2 = await hear('more', s, tok, Math.max(20, 120 - el)); if (!r2) return;
            if (r2.t) { r.meta.verb = joinVerb(r.meta.verb, t, r2.meta.verb, r2.t); r.t = (t + ' … ' + r2.t).trim(); r.meta.dur = (r.meta.dur || 0) + (r2.meta.dur || 0); }
        }
        ring(null); record(s, r); adaptNext(s, r.meta && r.meta.later ? r.meta.later : r.meta && r.meta.verb ? Promise.race([r.meta.verb, sleep(2500).then(() => r.t)]).then(v => v || r.t) : r.t); next();
    }
    async function doTimed(s, tok) {
        if (!s.said) { if (!await sayAll(s.say, tok)) return; if (s.prep) s.said = true; }
        if (s.prep && !(s.prepped)) { if (!await prepTime(s, tok)) return; s.prepped = true; s.left = null; }
        ring(null); await beep(); if (tok !== SP.tok) return;
        const r = await hear('timed', s, tok, s.t); if (!r) return;
        ring(null); beep(true);
        record(s, r); await sleep(450); if (tok !== SP.tok) return; next();
    }

    /* ---------- the one button: start, then microphone on and off ---------- */
    async function micTap() {
        if (SP.done) return;
        if (!SP.started) return start();
        if (SP.paused) return resume();
        SP.mic = !SP.mic; vib(12); paintMic();
        if (STT.active) { if (SP.mic) { STT.resume(); setState('lis'); } else { STT.pause(); setState('off'); } }
        if (SP.mic && SP.micWait) { const f = SP.micWait; SP.micWait = null; f(); }
        hintFor();
    }
    async function start() {
        if (SP.starting) return; SP.starting = true;
        TTS.unlock();
        if (STT.mode() !== 'type' && navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
            hint('Allow the microphone to talk with the examiner');
            try { const st = await navigator.mediaDevices.getUserMedia({ audio: true }); st.getTracks().forEach(t => t.stop()); }
            catch (e) { SP.starting = false; if (e && (e.name === 'NotAllowedError' || e.name === 'SecurityError')) return micBlocked(); }
        }
        SP.starting = false; if (!SP.open) return;
        SP.started = true; SP.mic = true; SP.t0 = Date.now(); clock(); paintMic(); wake(true); run();
    }
    function micBlocked() {
        SP.tok++; STT.stop(); TTS.stop(); if (SP.started) SP.paused = true; paintMic(); setState('off');
        sheet(`<h3>The microphone is blocked</h3><p>Tap the lock icon next to the website address, allow <b>Microphone</b>, then tap the microphone button again.</p><button class="spk-btn p" data-a="resume">Try again</button><button class="spk-btn ghost" data-a="leave">Close the test</button>`);
    }
    function pause(why) {
        if (!SP.open || !SP.started || SP.done || SP.paused) return;
        SP.paused = true; abortAll(); TTS.stop(); STT.stop(); ring(null); setState('off'); paintMic();
        if (why === 'blocked') hint('Tap the microphone to hear the examiner');
    }
    function resume() {
        if (!SP.open || SP.done) return;
        if (!SP.started) return start();
        SP.paused = false; SP.mic = true; TTS.unlock(); paintMic(); run();
    }
    function askClose() {
        if (SP.done || !SP.started || SP.ans.filter(a => a.a || a.pending).length < 2) return close();
        pause(); sheet(`<h3>End the test?</h3><p>You have answered ${SP.ans.filter(a => a.a || a.pending).length} questions. You can get your score now.</p><button class="spk-btn p" data-a="score">Get my score</button><button class="spk-btn" data-a="resume">Continue the test</button><button class="spk-btn ghost" data-a="leave">Leave without a score</button>`);
    }
    function clock() { clearInterval(SP.clockT); SP.clockT = setInterval(() => { const c = $('spk-clock'); if (c && SP.t0 && !SP.paused) c.textContent = mmss((Date.now() - SP.t0) / 1000); }, 500); }
    let WL = null;
    async function wake(on) { try { if (on && 'wakeLock' in navigator) { const w = await navigator.wakeLock.request('screen'); w.addEventListener('release', () => { if (WL === w) WL = null; }); if (!SP.open || SP.done) { w.release(); return; } WL = w; } else if (!on && WL) { WL.release(); WL = null; } } catch (e) { } }

    function openTest(exam, part, mini) {
        SP.gen = (SP.gen || 0) + 1;   // a marking still running for an earlier test then knows it is stale
        const v = overlay(); v.classList.add('open'); v.dataset.exam = exam; document.body.classList.add('spk-lock');
        Object.assign(SP, { open: true, started: false, starting: false, paused: false, done: false, mic: true, exam, part, mini: !!mini, i: 0, ans: [], pend: [], t0: 0, name: '', nextAck: null, fuSeen: {}, fu3: 0, lastLen: 0 });
        abortAll(); TTS.dev = false; TTS.v = '';
        SP.steps = mini ? miniPlan() : buildSteps(exam, part);
        $('spk-mode').textContent = mini ? 'Daily 1-minute challenge' : exam === 'ielts' ? 'IELTS Speaking' + (part ? ' · Part ' + part : ' · Full test') : 'CEFR Multilevel · Speaking' + (part ? ' · Part ' + part : '');
        $('spk-res').hidden = true; $('spk-res').innerHTML = ''; $('spk-main').hidden = false; v.querySelector('.spk-bot').hidden = false; $('spk-clock').textContent = '0:00'; $('spk-type').hidden = true; sheet();
        CAP.clear(); ring(null); setState('idle');
        const md = $('spk-media'); md.dataset.key = ''; md.innerHTML = ''; md.hidden = true; $('spk-main').classList.remove('big');
        $('spk-part').textContent = ''; $('spk-lead').hidden = false; $('spk-lead').textContent = exam === 'ielts' ? 'A real IELTS speaking test' : 'The multilevel speaking test';
        const qt = $('spk-qt'); qt.hidden = false; qt.textContent = 'Find a quiet place. Tap the microphone, then talk with the examiner just like in the real exam.';
        paintProg(); paintMic(); anim(); requestAnimationFrame(orbSize);
        try { if (!(history.state && history.state.spk)) history.pushState({ spk: 1 }, ''); } catch (e) { }
        /* the first lines are fetched now, while the candidate reads the screen */
        SP.steps.slice(0, 3).forEach(s => TTS.prefetch(allLines(s)));
        if (exam === 'ielts' || mini) TTS.prefetch(ACK1.concat(ACK3, REPAIR));
    }
    function close(fromPop) {
        try { if (fromPop !== true && history.state && history.state.spk) { SP.skipPop = true; history.back(); } } catch (e) { }
        SP.open = false; abortAll(); TTS.stop(); STT.stop(); clearInterval(SP.clockT); cancelAnimationFrame(SP.raf); wake(false);
        const v = $('spk'); if (v) v.classList.remove('open'); document.body.classList.remove('spk-lock'); sheet();
        try { if (cert && cert.skill === 'speaking') renderCert(); } catch (e) { }
    }
    function restart() { if (SP.mini) return openTest(SP.exam, 1, true); openTest(SP.exam, SP.part); }
    window.addEventListener('popstate', () => {
        if (SP.skipPop) { SP.skipPop = false; return; }
        if (!SP.open) return;
        if (!SP.done && SP.started && SP.ans.filter(a => a.a || a.pending).length >= 2) { try { history.pushState({ spk: 1 }, ''); } catch (e) { } askClose(); }
        else close(true);
    });
    document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); else if (SP.open && SP.started && !SP.done && WL === null) wake(true); });

    /* ---------- marking ---------- */
    const r05 = (x) => Math.max(0, Math.min(9, Math.round(x * 2) / 2));
    const lvl75 = (s) => s >= 65 ? 'C1' : s >= 51 ? 'B2' : s >= 38 ? 'B1' : 'Below B1';
    const FILLERS = ['um', 'uh', 'er', 'erm', 'ah', 'hmm', 'you know', 'i mean', 'like', 'basically', 'actually', 'kind of', 'sort of'];
    const WEAK = ['very', 'good', 'really', 'thing', 'things', 'nice', 'bad', 'big', 'a lot'];
    /* in a word-for-word answer: fillers and repeated words are marked */
    function markFill(t) { return esc(t).replace(/\b(u+m+|u+h+|e+r+m*|hmm+|a+h+)\b/gi, '<mark class="f">$&</mark>').replace(/\b(\w+)(,? \1\b)+/gi, '<mark class="r">$&</mark>'); }
    function fillerHtml() {
        const txt = SP.ans.map(a => ' ' + String(a.a || '').toLowerCase().replace(/[^a-z' ]+/g, ' ') + ' ').join(' ');
        const cnt = (w) => (txt.match(new RegExp('\\s' + w.replace(' ', '\\s+') + '(?=\\s)', 'g')) || []).length;
        const f = FILLERS.map(w => [w, cnt(w)]).filter(x => x[1] >= (x[0] === 'like' ? 4 : 1)).sort((a, b) => b[1] - a[1]).slice(0, 6);
        const wk = WEAK.map(w => [w, cnt(w)]).filter(x => x[1] >= 3).sort((a, b) => b[1] - a[1]).slice(0, 4);
        const chips = (arr, cls) => arr.map(x => `<span class="spr-fc ${cls}">${esc(x[0])} <b>×${x[1]}</b></span>`).join('');
        const tip = f.length ? 'Fillers are normal, but too many make you sound unsure. Pause silently for a second instead of saying “um”.' : SP.ans.some(a => a.verbatim) ? 'No filler words found. Your answers were written down word for word, and your speech sounds clean.' : 'No filler words found. Your speech sounds clean. (Speech recognition can hide some “um” and “uh”.)';
        return `<section class="spr-box"><h4>Filler words and repeated words</h4>${f.length || wk.length ? `<div class="spr-fcs">${chips(f, 'f')}${chips(wk, 'w')}</div>` : ''}<p class="spr-tip">${tip}${wk.length ? ' Try stronger words instead of ' + wk.map(x => '“' + esc(x[0]) + '”').join(', ') + '.' : ''}</p></section>`;
    }
    function stats() {
        const A = SP.ans.filter(a => a.a), all = A.map(a => a.a).join(' ').toLowerCase(), ws = all.match(/[a-z']+/g) || [];
        const spoken = A.filter(a => !a.typed && a.dur >= 3 && a.w >= 5), wpm = spoken.length ? Math.max(40, Math.min(230, Math.round(spoken.reduce((s, a) => s + a.w, 0) / (spoken.reduce((s, a) => s + a.dur, 0) / 60)))) : 0;
        const confs = A.map(a => a.conf).filter(c => c > 0), conf = confs.length ? confs.reduce((a, b) => a + b, 0) / confs.length : null;
        const uniq = new Set(ws).size, ttr = ws.length ? uniq / Math.sqrt(ws.length * 2) : 0;
        const longW = ws.filter(w => w.length >= 7).length / Math.max(1, ws.length);
        const links = (all.match(/\b(because|although|however|which|whereas|while|unless|if|when|so that|in addition|on the other hand|for example|for instance|that's why|as a result|moreover|actually)\b/g) || []).length / Math.max(1, ws.length) * 100;
        const lenR = A.length ? A.reduce((s, a) => s + Math.min(1.4, a.w / Math.max(6, (a.target || 20) * 2.1)), 0) / A.length : 0;
        return { n: A.length, total: SP.ans.length, words: ws.length, wpm, conf, ttr, longW, links, lenR };
    }
    function localScore() {
        const S = stats(); if (!S.n) return null;
        const fc = r05(3 + S.lenR * 3.2 + (S.wpm >= 90 && S.wpm <= 175 ? 1 : S.wpm ? .3 : .6) + Math.min(1, S.links / 6));
        const lr = r05(3.5 + Math.min(2.5, S.ttr * 1.2) + Math.min(1.5, S.longW * 9) + (S.words > 250 ? .5 : 0));
        const gra = r05(3.5 + Math.min(2.2, S.links / 3.2) + S.lenR * 1.6);
        const pr = r05(S.conf ? 3.5 + (S.conf - .5) * 8 : (fc + lr) / 2);
        const ov = ieltsRound((fc + lr + gra + pr) / 4), s75 = to75((fc + lr + gra + pr) / 4);
        return { overall: ov, score75: s75, cefr: SP.exam === 'cefr' ? lvl75(s75) : ov >= 8 ? 'C2' : ov >= 7 ? 'C1' : ov >= 5.5 ? 'B2' : ov >= 4 ? 'B1' : ov >= 3 ? 'A2' : 'A1', fc: { band: fc }, lr: { band: lr }, gra: { band: gra }, pron: { band: pr }, local: true,
            summary: 'AI marking was not available just now, so this is a quick estimate made on your device from answer length, speaking speed and vocabulary range.', strengths: [], fixes: [], answers: [], next: ['Give longer answers: add a reason and an example.', 'Use linking words such as because, however and for example.', 'Practise each part again and compare your score.'] };
    }
    async function aiScore() {
        const S = stats(), ielts = SP.exam === 'ielts';
        const qOf = (a) => a.card ? a.card.t + ' (You should say: ' + a.card.b.join('; ') + '; and explain ' + a.card.x + ')' : a.view && a.view.arg ? 'Balanced argument on the statement: "' + a.view.arg.s + '"' : a.view && a.view.pic ? a.view.pic.t + ' ' + a.view.pic.q.join(' ') : a.q;
        const lines = SP.ans.map((a, i) => `Q${i + 1} [Part ${a.sec || a.part}] ${qOf(a)}${a.fu ? ' (follow-up: ' + a.fu + ')' : ''}\nA${i + 1} (${a.typed ? 'typed' : (a.verbatim ? 'verbatim, ' : '') + a.dur + 's speaking, ' + a.w + ' words' + (a.dur ? ', ' + Math.round(a.w / (a.dur / 60)) + ' wpm' : '')}): ${a.a || '(no answer)'}`).join('\n');
        const crit = 'Fluency and Coherence, Lexical Resource, Grammatical Range and Accuracy, Pronunciation';
        const BANDS = `Official band descriptors (key features):
FC 9: fluent, rare repetition or self-correction, fully coherent, topics fully developed. 8: fluent, only occasional repetition, develops topics coherently. 7: speaks at length without noticeable effort, some hesitation or repetition, uses a range of connectives flexibly. 6: willing to speak at length but loses coherence at times through repetition, self-correction or hesitation; connectives not always appropriate. 5: keeps going but relies on repetition, self-correction and slow speech; overuses some connectives. 4: cannot respond without noticeable pauses, simple linking only.
LR 9: full flexibility and precision, idiomatic. 8: wide resource used readily and flexibly, skilful use of less common and idiomatic items, occasional inaccuracy. 7: flexible on a variety of topics, some less common and idiomatic vocabulary, awareness of style and collocation with some errors. 6: wide enough to discuss topics at length, meaning clear despite inappropriacies, paraphrases successfully. 5: manages familiar and unfamiliar topics with limited flexibility, attempts paraphrase with mixed success. 4: basic vocabulary, frequent errors in word choice on unfamiliar topics.
GRA 9: full range of structures naturally and accurately. 8: wide range used flexibly, most sentences error-free, only occasional slips. 7: range of complex structures with some flexibility, frequent error-free sentences, a few errors persist. 6: mix of simple and complex structures with limited flexibility, frequent errors in complex structures but rarely affecting meaning. 5: basic sentence forms with reasonable accuracy, limited complex structures that usually contain errors. 4: basic forms, some correct simple sentences, subordination rare, frequent errors.
P (estimate): 9 effortless to understand; 8 easy to understand throughout, L1 accent has minimal effect; 7 generally easy to understand with some lapses; 6 generally understood, some mispronunciation reduces clarity at times; 5 mixed control, frequent mispronunciation; 4 limited features, often unclear.`;
        const sys = (ielts
            ? `You are a senior, certified IELTS Speaking examiner. Mark ONLY the candidate's answers with the official IELTS speaking band descriptors (${crit}).`
            : `You are a senior certified examiner for the Uzbekistan national CEFR multilevel speaking test (computer-based: Part 1.1 three personal questions, 30 s each; Part 1.2 comparing two pictures, 45/30/30 s; Part 2 one picture with three questions, 2 minutes; Part 3 a balanced argument for and against a statement, 2 minutes). Mark ONLY the candidate's answers. Use IELTS-style 0-9 bands for ${crit}, plus "task": task achievement (did they answer every question fully, compare the pictures, describe the picture, give both sides and a conclusion, use the time).`) +
            `\n${BANDS}\nAccuracy rules: mark exactly what the evidence shows, the way an experienced examiner would. Do NOT drag scores towards the middle, and do NOT be "moderate": a long, fluent, well-organised answer with a wide range of vocabulary and mostly error-free complex sentences is band 7-8 or higher; a strong candidate must get the high band they show. Equally, never inflate weak answers. Judge each criterion separately against the descriptors, choosing the band whose description fits best (use .5 only when the performance is truly between two bands). The answers come from automatic speech recognition: ignore missing punctuation and capital letters, and do not penalise a few misrecognised words. Answers marked "verbatim" were written down word for word from a recording, with every um, uh, repetition and false start kept: use these as evidence for Fluency and Coherence, do not count them as grammar mistakes, and do not copy fillers into "fixes". Pronunciation is estimated from indirect evidence (recognition confidence, how cleanly speech was recognised, speaking rate): if there is no sign of problems, keep it close to the other bands. Very short or missing answers lower the score; answers under 10 words cannot reach band 6.
Return ONLY minified JSON: {"fc":{"band":number,"note":string},"lr":{"band":number,"note":string},"gra":{"band":number,"note":string},"pron":{"band":number,"note":string}${ielts ? '' : ',"task":{"band":number,"note":string}'},"summary":string,"strengths":[string],"fixes":[{"you":string,"better":string,"why":string}],"answers":[{"i":number,"better":string}],"next":[string]}.
Bands 0-9 in 0.5 steps. Notes max 22 words and must name the evidence. "fixes": up to 6 real mistakes copied from the answers with a corrected version and a short reason. "answers": for up to 3 of the weakest answers (i = question number), a natural model version of what the candidate wanted to say (band 8 / C1), max 70 words each. "strengths": 2-3 items. "next": 3 practical steps. Simple, clear English.`;
        const user = `${ielts ? 'IELTS Speaking' : 'CEFR multilevel Speaking'}: ${SP.mini ? 'two Part 1 questions' : SP.part ? 'Part ' + SP.part + ' only' : 'full test'}.\nAverage speaking rate: ${S.wpm || 'unknown'} wpm. Speech-recognition confidence: ${S.conf ? S.conf.toFixed(2) : 'not available'}.\n\n${lines}`.slice(0, 14000);
        const one = async (model) => {
            const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 75000);
            try {
                const r = await lrAIFetch('https://api.openai.com/v1/chat/completions', { method: 'POST', signal: ctl.signal, headers: { 'Content-Type': 'application/json', Authorization: bearer() }, body: JSON.stringify({ model, temperature: 0, max_tokens: 2200, response_format: { type: 'json_object' }, messages: [{ role: 'system', content: sys }, { role: 'user', content: user }] }) });
                if (!r.ok) return { err: r.status };
                const o = JSON.parse((await r.json()).choices[0].message.content);
                return o && o.fc && o.lr && o.gra ? o : null;
            } catch (e) { return null; } finally { clearTimeout(to); }
        };
        const big = typeof LR_WR_MODEL !== 'undefined' ? LR_WR_MODEL : 'gpt-4o';
        /* two independent markings; a third one settles a split of more than one band */
        let P = (await Promise.all([one(big), one(big)])).filter(x => x && !x.err);
        if (!P.length) P = [await one('gpt-4o-mini')].filter(x => x && !x.err);
        if (!P.length) return null;
        const K = ['fc', 'lr', 'gra', 'pron'].concat(ielts ? [] : ['task']);
        const b = (o, k) => { const v = +(o[k] && o[k].band); return isFinite(v) ? Math.max(0, Math.min(9, v)) : NaN; };
        if (P.length === 2 && K.some(k => Math.abs(b(P[0], k) - b(P[1], k)) > 1)) { const x = await one(big); if (x && !x.err) P.push(x); }
        const med = (k) => { const v = P.map(o => b(o, k)).filter(isFinite).sort((a, c) => a - c); if (!v.length) return NaN; return v.length === 3 ? v[1] : v.reduce((a, c) => a + c, 0) / v.length; };
        const o = P[0];
        K.forEach(k => { const v = med(k); if (k === 'task' && !isFinite(v)) { delete o.task; return; } o[k] = Object.assign({}, o[k] || {}, { band: isFinite(v) ? r05(v) : (o[k] && o[k].band) || 0, raw: v }); });
        if (!isFinite(o.pron.raw)) o.pron.band = r05((o.fc.raw + o.lr.raw + o.gra.raw) / 3);
        o.passes = P.length;
        return calc(o);
    }
    /* IELTS rounding of the four criteria (x.25 → x.5, x.75 → next whole band); CEFR: 0-75 from the same evidence */
    function ieltsRound(x) { const f = Math.floor(x), d = x - f; return d < .25 ? f : d < .75 ? f + .5 : f + 1; }
    function to75(b) { b = Math.max(0, Math.min(9, b)); const P = [[0, 0], [3, 24], [4, 38], [5.5, 51], [7, 65], [9, 75]]; for (let i = 1; i < P.length; i++) if (b <= P[i][0]) { const a = P[i - 1], c = P[i]; return Math.round(a[1] + (b - a[0]) / (c[0] - a[0]) * (c[1] - a[1])); } return 75; }
    function calc(o) {
        const ielts = SP.exam === 'ielts', v = (k) => +(o[k] && (o[k].raw != null && isFinite(o[k].raw) ? o[k].raw : o[k].band)) || 0;
        const mean4 = (v('fc') + v('lr') + v('gra') + v('pron')) / 4;
        o.overall = ieltsRound(mean4);
        o.score75 = ielts ? to75(o.overall) : to75((v('fc') + v('lr') + v('gra') + v('pron') + (o.task ? v('task') : mean4)) / 5);
        o.cefr = ielts ? (o.overall >= 8.5 ? 'C2' : o.overall >= 7 ? 'C1' : o.overall >= 5.5 ? 'B2' : o.overall >= 4 ? 'B1' : o.overall >= 3 ? 'A2' : 'A1') : lvl75(o.score75);
        return o;
    }
    async function finish(early) {
        if (SP.done) return; SP.done = true; const gen = SP.gen; abortAll(); TTS.stop(); STT.stop(); clearInterval(SP.clockT); wake(false); ring(null);
        const v = $('spk'); v.querySelector('.spk-bot').hidden = true; $('spk-type').hidden = true; setState('think');
        const res = $('spk-res'); res.hidden = false; $('spk-main').hidden = true; $('spk-prog').hidden = true;
        if (SP.pend.length) { res.innerHTML = waitHtml('Writing down your last answers…'); await Promise.race([Promise.all(SP.pend), sleep(20000)]); if (!SP.open || gen !== SP.gen) return; }
        if (!SP.ans.filter(a => a.a).length) { res.innerHTML = `<div class="spr"><div class="spr-empty"><h3>No answers yet</h3><p>Answer at least one question to get a score.</p><button class="spk-btn p" data-a="again">Start again</button><button class="spk-btn ghost" data-a="menu">Close</button></div></div>`; return; }
        res.innerHTML = waitHtml('Emma is marking your answers');
        let o = aiOk() ? await aiScore() : null; if (!SP.open || gen !== SP.gen) return;
        if (!o) o = localScore();
        renderResult(o);
    }
    const waitHtml = (t) => `<div class="spr"><div class="spr-wait"><div class="spr-orb" aria-hidden="true"><i></i><i></i><i></i></div><h3>${esc(t)}</h3><p>This usually takes 10–20 seconds.</p></div></div>`;
    function renderResult(o) {
        const ielts = SP.exam === 'ielts', ov = r05(+o.overall || 0);
        const s75 = Math.max(0, Math.min(75, Math.round(+o.score75 >= 0 && o.score75 !== '' && o.score75 != null ? +o.score75 : ov / 9 * 75)));
        const level = ielts ? (o.cefr || '') : lvl75(s75), pct = ielts ? Math.round(ov / 9 * 100) : Math.round(s75 / 75 * 100);
        try { if (typeof certLog === 'function' && cert) { const ex = cert.exam; cert.exam = SP.exam; certLog('speaking', pct); cert.exam = ex; } } catch (e) { }
        lsSet('lr_spk_last', { exam: SP.exam, part: SP.part, mini: SP.mini, overall: ov, s75, level, t: Date.now() });
        const S = stats();
        const crit = [['Fluency & coherence', o.fc], ['Vocabulary', o.lr], ['Grammar', o.gra], ['Pronunciation', o.pron]].concat(o.task ? [['Task achievement', o.task]] : []);
        const row = ([n, c]) => { const b = r05(+(c && c.band) || 0); return `<div class="spr-c"><div class="spr-ch"><b>${n}</b><span>${b.toFixed(1)}</span></div><div class="spr-bar"><i style="width:${Math.round(b / 9 * 100)}%"></i></div>${c && c.note ? `<p>${esc(c.note)}</p>` : ''}</div>`; };
        const better = {}; (o.answers || []).forEach(x => { if (x && x.i) better[+x.i] = x.better; });
        const big = ielts ? ov.toFixed(1) : level === 'Below B1' ? '<B1' : level;
        const sub = ielts ? 'Estimated IELTS band' : `Estimated level · ${s75} / 75`;
        const chip = ielts ? (o.cefr ? 'CEFR ' + esc(o.cefr) : '') : (ov ? 'IELTS ≈ ' + ov.toFixed(1) : '');
        const ringP = ielts ? ov / 9 : s75 / 75;
        $('spk-res').innerHTML = `<div class="spr">
            <section class="spr-hero"><div class="spr-ring" style="--p:${ringP.toFixed(3)}"><b>${big}</b></div><div class="spr-ht"><p class="spr-k">${ielts ? 'IELTS Speaking' : 'CEFR Multilevel Speaking'}${SP.mini ? ' · 1-minute challenge' : SP.part ? ' · Part ' + SP.part : ' · Full test'}</p><h3>${sub}</h3>${chip ? `<span class="spr-chip">${chip}</span>` : ''}<p>${esc(o.summary || '')}</p></div></section>
            <div class="spr-stats"><span><b>${S.n}</b>answers</span><span><b>${S.words}</b>words</span><span><b>${S.wpm || '—'}</b>words / min</span></div>
            <section class="spr-crit">${crit.map(row).join('')}</section>
            ${o.local ? `<p class="spr-local">Check your internet and practise again to get full examiner notes, corrections and model answers.</p>` : ''}
            ${(o.strengths || []).length ? `<section class="spr-box"><h4>What you did well</h4><ul class="spr-ok">${o.strengths.map(x => `<li>${esc(x)}</li>`).join('')}</ul></section>` : ''}
            ${(o.fixes || []).length ? `<section class="spr-box"><h4>Fix these mistakes</h4>${o.fixes.slice(0, 6).map(f => `<div class="spr-fix"><p class="y">${esc(f.you)}</p><p class="b">${esc(f.better)}</p>${f.why ? `<small>${esc(f.why)}</small>` : ''}</div>`).join('')}</section>` : ''}
            ${fillerHtml()}<section class="spr-box"><h4>Your answers</h4>${SP.ans.map((a, i) => `<details class="spr-a"${better[i + 1] ? ' open' : ''}><summary><span>Part ${esc(a.sec || a.part)}</span>${esc(a.card ? a.card.t : a.q)}</summary><p class="you">${a.a ? (a.verbatim ? markFill(a.a) : esc(a.a)) : '<em>No answer</em>'}</p><small>${a.typed ? 'Typed' : a.dur ? mmss(a.dur) + ' · ' + a.w + ' words' + (a.verbatim ? ' · word for word' : '') : ''}</small>${better[i + 1] ? `<div class="spr-better"><b>Model answer</b><p>${esc(better[i + 1])}</p></div>` : ''}</details>`).join('')}</section>
            ${(o.next || []).length ? `<section class="spr-box"><h4>Next steps</h4><ol>${o.next.slice(0, 4).map(x => `<li>${esc(x)}</li>`).join('')}</ol></section>` : ''}
            ${window.SFL && sflItems().length ? `<button class="spr-sfl" data-a="sfl"><span class="spr-sfl-i" aria-hidden="true"></span><span><b>Practise these with Suflyor</b><small>The same questions with a live prompter. Get stuck? Say the word in your own language.</small></span></button>` : ''}
            <div class="spr-btns"><button class="spk-btn p" data-a="again">Practise again</button><button class="spk-btn ghost" data-a="menu">Choose another test</button></div>
        </div>`;
        $('spk-res').scrollTop = 0;
        try { if ((ielts ? ov >= 6.5 : s75 >= 51) && typeof triggerConfetti === 'function') triggerConfetti(); } catch (e) { }
        /* Emma tells the result in her own voice */
        if ((TTS.aiOn() || TTS.hvOn()) && !o.local) {
            const tok = ++SP.tok, nm = SP.name && !TTS.hvOn() ? ', ' + SP.name : '';
            const line = ielts ? `Well done${nm}. Your estimated band score is ${ov.toFixed(1)}.` : level === 'Below B1' ? `Well done${nm}. Your estimated score is ${s75} out of 75. Keep practising, and you'll reach B1 soon.` : `Well done${nm}. Your estimated level is ${level}, with ${s75} out of 75.`;
            setState('ex'); TTS.say(line, tok, NOCAP).then(() => { if (tok === SP.tok) setState('think'); });
        }
    }

    /* ---------- launcher on the Exams page ---------- */
    function miniStart() { STT.stop(); openTest(cert.exam === 'ielts' ? 'ielts' : 'cefr', 1, true); try { localStorage.setItem('lr_spk_mini', new Date().toISOString().slice(0, 10)); } catch (e) { } }
    function miniDone() { try { return localStorage.getItem('lr_spk_mini') === new Date().toISOString().slice(0, 10); } catch (e) { return false; } }
    function launcherHtml() {
        try { cert.luClassic = false; } catch (e) { }
        const ielts = cert.exam === 'ielts', last = lsGet('lr_spk_last', null), m = STT.mode();
        const tiles = ielts
            ? [[0, 'Full test', 'Parts 1, 2 and 3', '11–14 min'], [1, 'Part 1', 'Interview about you', '4–5 min'], [2, 'Part 2', 'Cue card · 1 min to prepare', '3–4 min'], [3, 'Part 3', 'Discussion', '4–5 min']]
            : [[0, 'Full test', 'Parts 1.1, 1.2, 2 and 3', 'about 15 min'], [1, 'Part 1', '1.1 About you · 1.2 Two pictures', '5 min'], [2, 'Part 2', 'One picture, three questions', '3 min'], [3, 'Part 3', 'For and against', '3 min']];
        if (!tiles.some(t => t[0] === SEL.part)) SEL.part = 0;
        const head = typeof certHead === 'function' ? certHead(ielts ? 'IELTS · Speaking' : 'CEFR Multilevel · Speaking', ielts ? 'A real IELTS speaking test with a voice examiner' : 'The national multilevel speaking test, computer-style') : '';
        const lastH = last && last.exam === cert.exam && last.overall != null ? `<div class="spl-last"><span>Last result</span><b>${last.exam === 'ielts' ? (+last.overall).toFixed(1) : esc(last.level || '') + (last.s75 != null ? ' · ' + last.s75 + '/75' : '')}</b><small>${last.mini ? '1-minute challenge' : last.part ? 'Part ' + last.part : 'Full test'}</small></div>` : '';
        return head + `<div class="spl">
            <section class="spl-hero"><div class="spl-ht"><p class="spl-k">${ielts ? 'IELTS Speaking' : 'CEFR Multilevel'} · voice examiner</p><h3>Talk with Emma, just like in the real exam</h3><p>Tap the microphone and answer out loud. Emma listens, replies straight away and marks you at the end. Real questions from recent ${ielts ? 'IELTS' : 'multilevel'} tests.</p></div><div class="spl-orb" aria-hidden="true"><i></i><i></i><i></i></div></section>
            <div class="spl-tiles" role="radiogroup" aria-label="Choose a test">${tiles.map(t => `<button class="spl-t${t[0] === SEL.part ? ' on' : ''}" role="radio" aria-checked="${t[0] === SEL.part}" onclick="SPK.sel(${t[0]})"><b>${t[1]}</b><span>${t[2]}</span><small>${t[3]}</small></button>`).join('')}</div>
            <div class="spl-set">
                <div class="spl-row"><span>Examiner voice</span><div class="spl-seg"><button class="${SET.voice === 'ai' ? 'on' : ''}" onclick="SPK.set('voice','ai')">${window.LRHV ? 'Heart' : 'Natural'}</button><button class="${SET.voice === 'device' ? 'on' : ''}" onclick="SPK.set('voice','device')">Device</button></div></div>
                ${window.LRHV ? '' : `                <div class="spl-row"><span>Accent</span><div class="spl-seg"><button class="${SET.accent === 'british' ? 'on' : ''}" onclick="SPK.set('accent','british')">UK</button><button class="${SET.accent === 'american' ? 'on' : ''}" onclick="SPK.set('accent','american')">US</button><button class="${SET.accent === 'australian' ? 'on' : ''}" onclick="SPK.set('accent','australian')">AU</button></div></div>`}
                <div class="spl-row"><span>Speaking speed</span><div class="spl-seg"><button class="${SET.speed === 1 ? 'on' : ''}" onclick="SPK.set('speed',1)">Normal</button><button class="${SET.speed > 1 ? 'on' : ''}" onclick="SPK.set('speed',1.12)">Faster</button></div></div>
            </div>
            <button class="spl-go" onclick="SPK.start()"><span>${ICON.mic}</span>Start speaking test</button>
            <button class="spl-mini" onclick="SPK.mini()"><span>⚡</span><b>1-minute daily challenge</b><small>${miniDone() ? 'Done today ✓ Play again' : 'Two quick questions, any time'}</small></button>
            <div class="spl-foot"><button class="spl-chk" onclick="SPK.micTest()">Check my microphone</button>${lastH}</div>
            <p class="spl-note" id="spl-mic">${m === 'sr' ? '' : m === 'rec' ? 'Live captions are not available in this browser, so your answers are written down after you speak.' : 'Voice input is not available in this browser. Use Chrome to speak, or type your answers.'}</p>
        </div>`;
    }
    function micTest() {
        const n = $('spl-mic'); if (!n) return; if (STT.active) { STT.stop(); n.textContent = ''; return; }
        if (STT.mode() !== 'sr' && STT.mode() !== 'rec') { n.textContent = 'Voice input is not available in this browser. Please open the site in Chrome.'; return; }
        n.innerHTML = '<b>Listening…</b> say “Hello, my name is …”';
        STT.start({ sil: 1500, max: 8, quiet: 5000,
            onText: (t) => { n.innerHTML = '<b>I heard:</b> ' + esc(t || '…'); },
            onLevel: () => { n.innerHTML = '<b>I can hear you…</b>'; },
            onQuiet: () => { n.innerHTML = '<b>I can’t hear anything.</b> Check that the microphone is allowed and speak louder.'; },
            onMode: (m, why) => { n.textContent = why === 'blocked' ? 'The microphone is blocked. Tap the lock icon next to the address, allow Microphone, then reload the page.' : 'Voice input stopped (' + (why || 'unavailable') + '). You can type your answers in the test.'; },
            onDone: (t, meta) => {
                if (meta && meta.later) { n.innerHTML = '<b>Writing it down…</b>'; meta.later.then(tt => { n.innerHTML = tt ? '✅ <b>Your microphone works.</b> I heard: “' + esc(tt) + '”' : 'I did not hear anything. Check the microphone permission and try again.'; }); return; }
                n.innerHTML = t ? '✅ <b>Your microphone works.</b> I heard: “' + esc(t) + '”' : 'I did not hear anything. Check the microphone permission and try again.';
            } });
    }
    function startFromLauncher() { STT.stop(); openTest(cert.exam === 'ielts' ? 'ielts' : 'cefr', SEL.part); }
    function rerenderLauncher() { try { if (cert && cert.skill === 'speaking') renderCert(); } catch (e) { } }

    window.SPK = {
        start: startFromLauncher, micTest,
        sel(p) { SEL.part = p; rerenderLauncher(); },
        set(k, v) { SET[k] = v; saveSet(); rerenderLauncher(); },
        mini() { miniStart(); },
        _SP: SP, _STT: STT, _TTS: TTS, _build: buildSteps, _stop: () => close(), _open: openTest,
        /* for Suflyor: the same listening, voice and question banks */
        isOpen: () => SP.open,
        speak(text) { const tok = ++SP.tok; return TTS.say(text, tok, NOCAP); },
        hush() { SP.tok++; TTS.stop(); },
        voiceLevel() { try { return TTS.frame(); } catch (e) { return 0; } },
        media: (item) => mediaHtml({ k: item.card ? 'p2' : 'c', stage: 1, card: item.card, view: item.view }),
        questions(exam, part) {
            const st = buildSteps(exam, part); SP.branch = null;
            return st.filter(x => (x.k === 'ask' && x.kind !== 'name' && x.kind !== 'call') || x.k === 'p2' || x.k === 'c').map(x => ({ q: x.k === 'p2' ? x.card.t : x.view && x.view.pic ? x.view.pic.t : x.view && x.view.arg ? x.view.arg.s : x.q, part: x.part, sec: x.sec, card: x.k === 'p2' ? x.card : null, view: x.view || null, t: x.t || (x.k === 'p2' ? 120 : x.part === 3 ? 60 : 40) }));
        },
        words
    };
    /* hook into the Exams page */
    window.certSpeak = function () { return launcherHtml(); };
    window.lunaMount = function () { try { const old = document.getElementById('vx'); if (old) old.classList.remove('open'); } catch (e) { } };
    const _vxHide = window.vxHide;
    window.vxHide = function () { if (SP.open) close(); try { _vxHide && _vxHide(); } catch (e) { } };
    const _lunaStop = window.lunaStop;
    window.lunaStop = function (soft) { if (!SP.open) STT.stop(); try { _lunaStop && _lunaStop(soft); } catch (e) { } };
})();
