import type { ReactNode } from 'react';
import { legalHref, type Lang } from './i18n';
import { LINKS, OPERATOR, PHONE, SUPPORT_EMAIL, WHATSAPP_HREF } from './site';

/** Every text of the public site (landing, support, header, footer) in Russian, Kazakh and English. */
export interface SiteTexts {
  nav: { features: string; organizers: string; faq: string; sections: string };
  myCabinet: string;
  organizerLogin: string;
  langLabel: string;
  footer: {
    tagline: string;
    docs: string;
    privacy: string;
    terms: string;
    deleteAccount: string;
    contact: string;
    support: string;
    cabinet: string;
  };
  hero: { eyebrow: string; title1: string; title2: string; lead: string; organizerQ: string; organizerLink: string };
  stores: { download: string; available: string; soon: string };
  upcoming: { eyebrow: string; title: string; fallbackCategory: string; more: string; free: string };
  features: { eyebrow: string; title: string; items: { icon: string; title: string; text: string }[] };
  organizers: { eyebrow: string; title: string; lead: string; steps: { title: string; text: string }[]; cta: string };
  faq: { eyebrow: string; title: string; notFound: string; writeSupport: string; items: { q: string; a: ReactNode }[] };
  mock: { city: string; chips: string[] };
  support: {
    eyebrow: string;
    title: string;
    lead: string;
    write: string;
    writeNote: string;
    whatsappNote: string;
    call: string;
    callNote: string;
    cabinet: string;
    cabinetText: string;
    cabinetNote: string;
    faq: string;
    docs: string;
    deleteAccount: string;
    operator: string;
    country: string;
  };
  operatorName: string;
}

const mail = <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>;
const whatsapp = (
  <a href={WHATSAPP_HREF} target="_blank" rel="noreferrer">
    WhatsApp {PHONE}
  </a>
);

const ru: SiteTexts = {
  nav: { features: 'Возможности', organizers: 'Организаторам', faq: 'Вопросы', sections: 'Разделы' },
  myCabinet: 'Мой кабинет',
  organizerLogin: 'Вход для организаторов',
  langLabel: 'Язык сайта',
  footer: {
    tagline: 'Афиша мероприятий Кызылорды и Казахстана.',
    docs: 'Документы',
    privacy: 'Политика конфиденциальности',
    terms: 'Пользовательское соглашение',
    deleteAccount: 'Удаление аккаунта',
    contact: 'Связь',
    support: 'Поддержка',
    cabinet: 'Кабинет организатора',
  },
  hero: {
    eyebrow: 'Кызылорда · Казахстан',
    title1: 'Все события города\u00a0—',
    title2: 'в одном приложении',
    lead: 'Tolqyn собирает хакатоны, конференции, гранты, стажировки, кино и концерты в удобную ленту и календарь. Без регистрации и рекламы.',
    organizerQ: 'Вы организатор?',
    organizerLink: 'Публикуйте мероприятия бесплатно →',
  },
  stores: { download: 'Загрузите в', available: 'Доступно в', soon: 'Скоро в' },
  upcoming: {
    eyebrow: 'Афиша',
    title: 'Ближайшие мероприятия',
    fallbackCategory: 'Мероприятие',
    more: 'Все мероприятия, календарь и избранное — в приложении Tolqyn.',
    free: 'Бесплатно',
  },
  features: {
    eyebrow: 'Возможности',
    title: 'Ничего лишнего — только афиша',
    items: [
      { icon: '📍', title: 'Всё по вашему городу', text: 'Хакатоны, конференции, гранты, стажировки, кино и концерты — в одной ленте, без поиска по десяткам каналов.' },
      { icon: '🗓️', title: 'Календарь', text: 'Смотрите, что проходит сегодня, на выходных или в нужный день, и планируйте заранее.' },
      { icon: '⭐', title: 'Избранное без регистрации', text: 'Сохраняйте интересное одним касанием. Избранное хранится на телефоне — аккаунт не нужен.' },
      { icon: '🛡️', title: 'Только проверенное', text: 'Организации проходят проверку, а каждое мероприятие — модерацию перед публикацией.' },
    ],
  },
  organizers: {
    eyebrow: 'Организаторам',
    title: 'Расскажите о своём мероприятии всему городу',
    lead: 'Университеты, IT-сообщества, фонды, культурные центры и бизнес — публикация бесплатна.',
    steps: [
      { title: 'Зарегистрируйтесь', text: 'Создайте аккаунт в кабинете — это бесплатно и занимает минуту.' },
      { title: 'Добавьте организацию', text: 'Расскажите, кто вы. Модератор проверит заявку и подтвердит организацию.' },
      { title: 'Публикуйте мероприятия', text: 'Заполните карточку события и отправьте на модерацию. После проверки его увидят все пользователи приложения.' },
    ],
    cta: 'Открыть кабинет организатора',
  },
  faq: {
    eyebrow: 'Вопросы',
    title: 'Частые вопросы',
    notFound: 'Не нашли ответ?',
    writeSupport: 'Напишите в поддержку',
    items: [
      { q: 'Нужно ли регистрироваться в приложении?', a: 'Нет. Приложение открывается сразу: выберите город и смотрите афишу. Избранное сохраняется на телефоне.' },
      { q: 'Сколько это стоит?', a: 'Приложение и публикация мероприятий бесплатны. Мы не продаём билеты — условия участия и оплаты задаёт организатор.' },
      {
        q: 'Как добавить своё мероприятие?',
        a: (
          <>
            Зарегистрируйтесь в <a href={LINKS.cabinet}>кабинете организатора</a>, подайте заявку на организацию и после её
            проверки публикуйте события. Каждое мероприятие проходит модерацию.
          </>
        ),
      },
      {
        q: 'Я нашёл ошибку или недопустимый контент',
        a: (
          <>
            Нажмите «Пожаловаться» на карточке мероприятия в приложении или напишите на {mail} или в {whatsapp}. Жалобы
            рассматриваем в течение 24 часов.
          </>
        ),
      },
      {
        q: 'Какие данные вы собираете?',
        a: (
          <>
            Приложение не собирает персональные данные: в нём нет аккаунтов, рекламы и аналитики. Аккаунты есть только у
            организаторов. Подробно — в <a href={legalHref(LINKS.privacy, 'ru')}>Политике конфиденциальности</a>.
          </>
        ),
      },
    ],
  },
  mock: { city: 'Кызылорда', chips: ['Все', 'Кино', 'IT', 'Культура'] },
  support: {
    eyebrow: 'Поддержка',
    title: 'Чем мы можем помочь?',
    lead: 'Вопросы по приложению, публикации мероприятий, жалобы на контент и запросы о данных.',
    write: 'Написать нам',
    writeNote: 'Отвечаем в течение 1–3 рабочих дней, жалобы на контент — в течение 24 часов.',
    whatsappNote: 'Быстрее всего — написать сюда. Можно и позвонить.',
    call: 'Позвонить',
    callNote: 'Вопросы по приложению и публикации мероприятий.',
    cabinet: 'Кабинет организатора',
    cabinetText: 'Регистрация, организации и мероприятия',
    cabinetNote: 'Публикация бесплатна, каждое событие проходит модерацию.',
    faq: 'Частые вопросы',
    docs: 'Документы',
    deleteAccount: 'Удаление аккаунта организатора',
    operator: 'Оператор сервиса',
    country: 'Республика Казахстан',
  },
  operatorName: OPERATOR,
};

const kk: SiteTexts = {
  nav: { features: 'Мүмкіндіктер', organizers: 'Ұйымдастырушыларға', faq: 'Сұрақтар', sections: 'Бөлімдер' },
  myCabinet: 'Менің кабинетім',
  organizerLogin: 'Ұйымдастырушыларға кіру',
  langLabel: 'Сайт тілі',
  footer: {
    tagline: 'Қызылорда мен Қазақстандағы іс-шаралар афишасы.',
    docs: 'Құжаттар',
    privacy: 'Құпиялылық саясаты',
    terms: 'Пайдаланушы келісімі',
    deleteAccount: 'Аккаунтты жою',
    contact: 'Байланыс',
    support: 'Қолдау',
    cabinet: 'Ұйымдастырушы кабинеті',
  },
  hero: {
    eyebrow: 'Қызылорда · Қазақстан',
    title1: 'Қаланың барлық оқиғасы\u00a0—',
    title2: 'бір қосымшада',
    lead: 'Tolqyn хакатондарды, конференцияларды, гранттарды, тағылымдамаларды, кино мен концерттерді ыңғайлы лента мен күнтізбеге жинайды. Тіркеусіз және жарнамасыз.',
    organizerQ: 'Сіз ұйымдастырушысыз ба?',
    organizerLink: 'Іс-шараларды тегін жариялаңыз →',
  },
  stores: { download: 'Жүктеп алыңыз', available: 'Қолжетімді', soon: 'Жақында' },
  upcoming: {
    eyebrow: 'Афиша',
    title: 'Жақын іс-шаралар',
    fallbackCategory: 'Іс-шара',
    more: 'Барлық іс-шаралар, күнтізбе және таңдаулылар — Tolqyn қосымшасында.',
    free: 'Тегін',
  },
  features: {
    eyebrow: 'Мүмкіндіктер',
    title: 'Артық ештеңе жоқ — тек афиша',
    items: [
      { icon: '📍', title: 'Қалаңыздағы бәрі', text: 'Хакатондар, конференциялар, гранттар, тағылымдамалар, кино мен концерттер — ондаған арнаны іздемей, бір лентада.' },
      { icon: '🗓️', title: 'Күнтізбе', text: 'Бүгін, демалыста немесе қажетті күні не өтетінін қарап, алдын ала жоспарлаңыз.' },
      { icon: '⭐', title: 'Тіркеусіз таңдаулылар', text: 'Қызықтысын бір түртумен сақтаңыз. Таңдаулылар телефонда сақталады — аккаунт қажет емес.' },
      { icon: '🛡️', title: 'Тек тексерілгені', text: 'Ұйымдар тексеруден өтеді, ал әр іс-шара жарияланар алдында модерациядан өтеді.' },
    ],
  },
  organizers: {
    eyebrow: 'Ұйымдастырушыларға',
    title: 'Іс-шараңыз туралы бүкіл қалаға айтыңыз',
    lead: 'Университеттер, IT-қауымдастықтар, қорлар, мәдени орталықтар мен бизнес — жариялау тегін.',
    steps: [
      { title: 'Тіркеліңіз', text: 'Кабинетте аккаунт ашыңыз — бұл тегін және бір минут алады.' },
      { title: 'Ұйымды қосыңыз', text: 'Өзіңіз туралы айтыңыз. Модератор өтінімді тексеріп, ұйымды растайды.' },
      { title: 'Іс-шараларды жариялаңыз', text: 'Іс-шара карточкасын толтырып, модерацияға жіберіңіз. Тексеруден кейін оны қосымшаның барлық пайдаланушысы көреді.' },
    ],
    cta: 'Ұйымдастырушы кабинетін ашу',
  },
  faq: {
    eyebrow: 'Сұрақтар',
    title: 'Жиі қойылатын сұрақтар',
    notFound: 'Жауап таппадыңыз ба?',
    writeSupport: 'Қолдау қызметіне жазыңыз',
    items: [
      { q: 'Қосымшада тіркелу керек пе?', a: 'Жоқ. Қосымша бірден ашылады: қаланы таңдап, афишаны қараңыз. Таңдаулылар телефонда сақталады.' },
      { q: 'Бұл қанша тұрады?', a: 'Қосымша да, іс-шараларды жариялау да тегін. Біз билет сатпаймыз — қатысу және төлем шарттарын ұйымдастырушы белгілейді.' },
      {
        q: 'Өз іс-шарамды қалай қосамын?',
        a: (
          <>
            <a href={LINKS.cabinet}>Ұйымдастырушы кабинетінде</a> тіркеліп, ұйымға өтінім беріңіз, ол тексерілген соң
            іс-шараларды жариялаңыз. Әр іс-шара модерациядан өтеді.
          </>
        ),
      },
      {
        q: 'Қате немесе жол берілмейтін контент таптым',
        a: (
          <>
            Қосымшадағы іс-шара карточкасында «Шағымдану» батырмасын басыңыз немесе {mail} поштасына не {whatsapp} нөміріне
            жазыңыз. Шағымдарды 24 сағат ішінде қараймыз.
          </>
        ),
      },
      {
        q: 'Қандай деректер жинайсыздар?',
        a: (
          <>
            Қосымша жеке деректерді жинамайды: онда аккаунт, жарнама және аналитика жоқ. Аккаунт тек ұйымдастырушыларда
            бар. Толығырақ — <a href={legalHref(LINKS.privacy, 'kk')}>Құпиялылық саясатында</a>.
          </>
        ),
      },
    ],
  },
  mock: { city: 'Қызылорда', chips: ['Барлығы', 'Кино', 'IT', 'Мәдениет'] },
  support: {
    eyebrow: 'Қолдау',
    title: 'Қалай көмектесе аламыз?',
    lead: 'Қосымша, іс-шараларды жариялау, контентке шағым және деректер туралы сұраулар.',
    write: 'Бізге жазыңыз',
    writeNote: '1–3 жұмыс күні ішінде жауап береміз, контентке шағымдарға — 24 сағат ішінде.',
    whatsappNote: 'Ең жылдамы — осында жазу. Қоңырау шалуға да болады.',
    call: 'Қоңырау шалу',
    callNote: 'Қосымша және іс-шараларды жариялау бойынша сұрақтар.',
    cabinet: 'Ұйымдастырушы кабинеті',
    cabinetText: 'Тіркелу, ұйымдар және іс-шаралар',
    cabinetNote: 'Жариялау тегін, әр іс-шара модерациядан өтеді.',
    faq: 'Жиі қойылатын сұрақтар',
    docs: 'Құжаттар',
    deleteAccount: 'Ұйымдастырушы аккаунтын жою',
    operator: 'Сервис операторы',
    country: 'Қазақстан Республикасы',
  },
  operatorName: 'Нурмухаммед Бостан, Қызылорда қ.',
};

const en: SiteTexts = {
  nav: { features: 'Features', organizers: 'For organizers', faq: 'FAQ', sections: 'Sections' },
  myCabinet: 'My dashboard',
  organizerLogin: 'Organizer login',
  langLabel: 'Site language',
  footer: {
    tagline: 'Events in Kyzylorda and across Kazakhstan.',
    docs: 'Documents',
    privacy: 'Privacy policy',
    terms: 'Terms of use',
    deleteAccount: 'Delete account',
    contact: 'Contact',
    support: 'Support',
    cabinet: 'Organizer dashboard',
  },
  hero: {
    eyebrow: 'Kyzylorda · Kazakhstan',
    title1: 'Every event in town\u00a0—',
    title2: 'in one app',
    lead: 'Tolqyn brings hackathons, conferences, grants, internships, films and concerts together in one feed and calendar. No sign-up, no ads.',
    organizerQ: 'Are you an organizer?',
    organizerLink: 'Publish events for free →',
  },
  stores: { download: 'Download on the', available: 'Get it on', soon: 'Coming soon to' },
  upcoming: {
    eyebrow: 'What’s on',
    title: 'Upcoming events',
    fallbackCategory: 'Event',
    more: 'All events, the calendar and favorites are in the Tolqyn app.',
    free: 'Free',
  },
  features: {
    eyebrow: 'Features',
    title: 'Nothing extra — just what’s on',
    items: [
      { icon: '📍', title: 'Everything in your city', text: 'Hackathons, conferences, grants, internships, films and concerts in one feed — no digging through dozens of channels.' },
      { icon: '🗓️', title: 'Calendar', text: 'See what’s on today, at the weekend or on any day, and plan ahead.' },
      { icon: '⭐', title: 'Favorites without an account', text: 'Save what interests you with one tap. Favorites stay on your phone — no account needed.' },
      { icon: '🛡️', title: 'Only verified events', text: 'Organizations are verified, and every event is reviewed before it is published.' },
    ],
  },
  organizers: {
    eyebrow: 'For organizers',
    title: 'Tell the whole city about your event',
    lead: 'Universities, IT communities, foundations, cultural centers and businesses — publishing is free.',
    steps: [
      { title: 'Sign up', text: 'Create an account in the dashboard — it’s free and takes a minute.' },
      { title: 'Add your organization', text: 'Tell us who you are. A moderator reviews the request and verifies the organization.' },
      { title: 'Publish events', text: 'Fill in the event card and send it for review. Once approved, every app user can see it.' },
    ],
    cta: 'Open the organizer dashboard',
  },
  faq: {
    eyebrow: 'FAQ',
    title: 'Frequently asked questions',
    notFound: 'Didn’t find an answer?',
    writeSupport: 'Contact support',
    items: [
      { q: 'Do I need to sign up in the app?', a: 'No. The app opens right away: pick your city and browse events. Favorites are saved on your phone.' },
      { q: 'How much does it cost?', a: 'The app and publishing events are free. We don’t sell tickets — the organizer sets the terms of participation and payment.' },
      {
        q: 'How do I add my event?',
        a: (
          <>
            Sign up in the <a href={LINKS.cabinet}>organizer dashboard</a>, submit your organization for verification and,
            once it is approved, publish events. Every event is reviewed by a moderator.
          </>
        ),
      },
      {
        q: 'I found a mistake or inappropriate content',
        a: (
          <>
            Tap “Report” on the event card in the app, or write to {mail} or {whatsapp}. We review reports within 24 hours.
          </>
        ),
      },
      {
        q: 'What data do you collect?',
        a: (
          <>
            The app collects no personal data: it has no accounts, ads or analytics. Only organizers have accounts. Details
            are in the <a href={legalHref(LINKS.privacy, 'en')}>Privacy policy</a>.
          </>
        ),
      },
    ],
  },
  mock: { city: 'Kyzylorda', chips: ['All', 'Cinema', 'IT', 'Culture'] },
  support: {
    eyebrow: 'Support',
    title: 'How can we help?',
    lead: 'Questions about the app, publishing events, content reports and data requests.',
    write: 'Write to us',
    writeNote: 'We reply within 1–3 business days, and to content reports within 24 hours.',
    whatsappNote: 'The fastest way to reach us. You can also call.',
    call: 'Call us',
    callNote: 'Questions about the app and publishing events.',
    cabinet: 'Organizer dashboard',
    cabinetText: 'Sign-up, organizations and events',
    cabinetNote: 'Publishing is free; every event is reviewed.',
    faq: 'Frequently asked questions',
    docs: 'Documents',
    deleteAccount: 'Delete an organizer account',
    operator: 'Service operator',
    country: 'Republic of Kazakhstan',
  },
  operatorName: 'Nurmukhammed Bostan, Kyzylorda',
};

export const SITE_TEXTS: Record<Lang, SiteTexts> = { ru, kk, en };
