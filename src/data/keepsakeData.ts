export interface HeartNote {
  id: string;
  title: string;
  body: string;
}

export interface KeepsakeConfig {
  recipientName: string;
  nickname: string;
  senderSignature: string;
  envelopeSubtitle: string;
  chapter1LetterTitle: string;
  chapter1LetterBody: string;
  chapter2LetterTitle: string;
  chapter2LetterBody: string;
  chapter3LetterTitle: string;
  chapter3LetterBody: string;
  finalLetterHeadline: string;
  finalLetterBody: string;
  finalPromise: string;
  heartNotes: HeartNote[];
}

export const DEFAULT_KEEPSAKE_CONFIG: KeepsakeConfig = {
  recipientName: 'رحمه',
  nickname: 'رحومتي',
  senderSignature: 'من أكتر حد بيتمنالك الفرحة',
  envelopeSubtitle: 'ظرف مقفول على كلام بقالي كتير عايز أقولهولك.. افتحي الختم وشوفي.',
  chapter1LetterTitle: 'اسم على مسمى يا رحومتي',
  chapter1LetterBody:
    'عارفة ليه بحب أقولك "رحومتي"؟ عشان انتي فعلاً رحمة لقلبي في وسط زحمة اليوم. مجرد وجودك في حياتي كصاحبتي وأقرب حد ليا بيخلي كل حاجة أهون، وكلمة "رحومتي" بالنسبالي مش مجرد دلع.. دي اختصار لكل حاجة حلوة وهادية في الدنيا.',
  chapter2LetterTitle: 'التفاصيل اللي مبتتشافش غير بالقلب',
  chapter2LetterBody:
    'يمكن مش بقولك كل يوم، بس أنا باخد بالي من أبسط تفاصيلك. ضحكتك اللي بتغير مودي في ثانية، طيبة قلبك اللي مفيش زيها، والونس اللي بحسه وأنا بكلمك كإن الوقت بيقف. انتي نعمة بجد يا رحمه، ووجودك بيطمن.',
  chapter3LetterTitle: 'عشان كدا انتي غير أي حد',
  chapter3LetterBody:
    'الناس ممكن تيجي وتروح، وممكن نقابل ناس كتير، بس اللي زيك بيتحط جوه القلب ويتقفل عليه. انتي الصاحبة اللي وجودها أمان، واللي ضحكتها بالنسبة لي مكسب اليوم كله. باقي دلوقتي تفتحي الرسالة الكبيرة.',
  finalLetterHeadline: 'إلى أغلى رحمه في الدنيا.. رحومتي',
  finalLetterBody:
    'يمكن إحنا في الأول كنا صحاب وبنتكلم عادي، بس الحقيقة إن مع كل يوم بيعدي كنت بلاقي قلبي بيتعلق بيكي أكتر، وبحس إنك مش مجرد صاحبة.. انتي أحلى حاجة حصلتلي.\n\nبحب هدوءك، وبحب طريقتك في الكلام، وبحب قد إيه قلبك أبيض ونضيف. كل اللي بتمناه إني أكون دايماً سبب في ابتسامتك، وإن مهما الدنيا لفت بينا، تفضلي فاكرة إن في شخص هنا بيحبك بجد، وبيشوف فيكِ كل الخير والفرحة.\n\nخلي بالك من نفسك يا رحومتي، ودايماً اضحكي عشان ضحكتك بتحلي الدنيا كلها في عيني.',
  finalPromise: 'وعدي ليكي: هفضل دايماً سندك وأقرب حد لقلبك، وأحاول كل يوم أفرحك ولو بكلمة بسيطة.',
  heartNotes: [
    {
      id: 'note-1',
      title: 'أول سبب',
      body: 'ضحكتك قادرة تنسيني تعب يوم كامل في لحظة واحدة.',
    },
    {
      id: 'note-2',
      title: 'تاني سبب',
      body: 'قلبك الطيب وطريقتك الحنينة مع الناس بتخليني أحترمك وأحبك أكتر كل يوم.',
    },
    {
      id: 'note-3',
      title: 'تالت سبب',
      body: 'معاكِ الكلام مبيخلصش، وحتى السكوت جنبك مريح ومش ممل.',
    },
    {
      id: 'note-4',
      title: 'رابع سبب',
      body: 'عشان انتي "رحومتي"، ومفيش في الدنيا حد يشبهك ولا يملا مكانك.',
    },
  ],
};

export interface ProgressState {
  envelopeOpened: boolean;
  solvedChapters: number[];
  jasmineCount: number;
}

const PROGRESS_STORAGE_KEY = 'rahomty_progress_v1';
const CONFIG_STORAGE_KEY = 'rahomty_config_v1';

export function loadProgress(): ProgressState {
  try {
    const raw = localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) {
      return { envelopeOpened: false, solvedChapters: [], jasmineCount: 0 };
    }
    const parsed = JSON.parse(raw) as Partial<ProgressState>;
    return {
      envelopeOpened: Boolean(parsed.envelopeOpened),
      solvedChapters: Array.isArray(parsed.solvedChapters) ? parsed.solvedChapters : [],
      jasmineCount: typeof parsed.jasmineCount === 'number' ? parsed.jasmineCount : 0,
    };
  } catch {
    return { envelopeOpened: false, solvedChapters: [], jasmineCount: 0 };
  }
}

export function saveProgress(state: ProgressState): void {
  try {
    localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors silently
  }
}

export function clearProgress(): ProgressState {
  const empty: ProgressState = { envelopeOpened: false, solvedChapters: [], jasmineCount: 0 };
  saveProgress(empty);
  return empty;
}

function encodeUtf8Base64(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  bytes.forEach((b) => {
    binary += String.fromCharCode(b);
  });
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function decodeUtf8Base64(base64url: string): string {
  const base64 = base64url.replace(/-/g, '+').replace(/_/g, '/');
  const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

export function loadKeepsakeConfig(): KeepsakeConfig {
  try {
    const hash = window.location.hash;
    if (hash.startsWith('#r=')) {
      const encoded = hash.slice(3);
      const decoded = JSON.parse(decodeUtf8Base64(encoded)) as Partial<KeepsakeConfig>;
      return { ...DEFAULT_KEEPSAKE_CONFIG, ...decoded };
    }
  } catch {
    // Fall back to localStorage or default if URL hash is malformed
  }

  try {
    const raw = localStorage.getItem(CONFIG_STORAGE_KEY);
    if (!raw) return DEFAULT_KEEPSAKE_CONFIG;
    const parsed = JSON.parse(raw) as Partial<KeepsakeConfig>;
    return { ...DEFAULT_KEEPSAKE_CONFIG, ...parsed };
  } catch {
    return DEFAULT_KEEPSAKE_CONFIG;
  }
}

export function saveKeepsakeConfig(config: KeepsakeConfig): void {
  try {
    localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(config));
  } catch {
    // Ignore storage quota errors
  }
}

export function buildShareableUrl(config: KeepsakeConfig): string {
  const minimalDiff: Partial<KeepsakeConfig> = {
    recipientName: config.recipientName,
    nickname: config.nickname,
    senderSignature: config.senderSignature,
    envelopeSubtitle: config.envelopeSubtitle,
    chapter1LetterTitle: config.chapter1LetterTitle,
    chapter1LetterBody: config.chapter1LetterBody,
    chapter2LetterTitle: config.chapter2LetterTitle,
    chapter2LetterBody: config.chapter2LetterBody,
    chapter3LetterTitle: config.chapter3LetterTitle,
    chapter3LetterBody: config.chapter3LetterBody,
    finalLetterHeadline: config.finalLetterHeadline,
    finalLetterBody: config.finalLetterBody,
    finalPromise: config.finalPromise,
    heartNotes: config.heartNotes,
  };
  const encoded = encodeUtf8Base64(JSON.stringify(minimalDiff));
  const baseUrl = window.location.href.split('#')[0];
  return `${baseUrl}#r=${encoded}`;
}
