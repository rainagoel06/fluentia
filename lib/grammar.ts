import { Issue, Severity, IssueCategory, AnalysisResult, AnalysisStats } from '@/lib/types'

const SPELL: Record<string, string> = {
  ar: 'are', hw: 'how', yu: 'you', gurl: 'girl', grl: 'girl', ti: 'to', taht: 'that', thsi: 'this', woudl: 'would',
  shoudl: 'should', coudl: 'could', hte: 'the', teh: 'the', recieve: 'receive',
  recieved: 'received', recieving: 'receiving', definately: 'definitely',
  definatly: 'definitely', adress: 'address', seperate: 'separate',
  seperated: 'separated', occured: 'occurred', occuring: 'occurring',
  wich: 'which', becuase: 'because', bcos: 'because', coz: 'because', cuz: 'because',
  alot: 'a lot', inadvertantly: 'inadvertently', untill: 'until',
  goverment: 'government', enviroment: 'environment', tommorow: 'tomorrow',
  tommorrow: 'tomorrow', wierd: 'weird', freind: 'friend', freinds: 'friends',
  beleive: 'believe', beleived: 'believed', accomodate: 'accommodate', thier: 'their',
  writting: 'writing', writen: 'written', writng: 'writing', doin: 'doing',
  goin: 'going', somethin: 'something', nothin: 'nothing', thinkin: 'thinking',
  lookin: 'looking', makin: 'making', helllo: 'hello', helloo: 'hello',
  runned: 'ran', speek: 'speak', everday: 'every day',
  implimentation: 'implementation', impliment: 'implement', embarass: 'embarrass',
  embarassed: 'embarrassed', occurance: 'occurrence', pronunciation: 'pronunciation',
  pronounciation: 'pronunciation', referance: 'reference', commited: 'committed',
  exstance: 'existence', recomand: 'recommend', recomended: 'recommended',
  privilege: 'privilege', privelege: 'privilege', neccessary: 'necessary',
  necesary: 'necessary', succesful: 'successful', succes: 'success',
  knowlege: 'knowledge', resturant: 'restaurant', ocassion: 'occasion',
  occassion: 'occasion', concious: 'conscious', relavant: 'relevant',
  calender: 'calendar', dispoint: 'disappoint', disapoint: 'disappoint',
  truely: 'truly', acheive: 'achieve', acheived: 'achieved', garantee: 'guarantee',
  maintainance: 'maintenance', persue: 'pursue', independance: 'independence',
  diferent: 'different', intresting: 'interesting', bussiness: 'business',
  buisness: 'business', oppurtunity: 'opportunity', opurtunity: 'opportunity',
  apparantly: 'apparently', hight: 'height', heigth: 'height', foriegn: 'foreign',
  noticeble: 'noticeable', rhythm: 'rhythm', rythm: 'rhythm', schedule: 'schedule',
  schedual: 'schedule', surprize: 'surprise', suprise: 'surprise',
  tempature: 'temperature', unfortunatly: 'unfortunately', unfortunatley: 'unfortunately',
  tomorow: 'tomorrow', grammer: 'grammar', propably: 'probably', probaly: 'probably',
  probly: 'probably', comunication: 'communication', informtion: 'information',
  infomation: 'information', managment: 'management', developement: 'development',
  enviromental: 'environmental', posible: 'possible', posibility: 'possibility',
  posibly: 'possibly', responsability: 'responsibility', responsable: 'responsible',
  availible: 'available', availablity: 'availability', technolgy: 'technology',
  softwere: 'software', hardwere: 'hardware', intergration: 'integration',
  perfer: 'prefer', perferred: 'preferred', transfered: 'transferred',
  refered: 'referred', cancelation: 'cancellation', interupt: 'interrupt',
  exsept: 'except', proccess: 'process', proccessing: 'processing',
  analysation: 'analysis', analyzis: 'analysis', basicly: 'basically',
  comming: 'coming', definite: 'definite', disapear: 'disappear',
  drasticly: 'drastically', embaras: 'embarrass', forsee: 'foresee',
  fourty: 'forty', futher: 'further', gaurantee: 'guarantee', harrass: 'harass',
  heirarchy: 'hierarchy', hierachy: 'hierarchy', immediatly: 'immediately',
  immediatley: 'immediately', indispensible: 'indispensable', intelegent: 'intelligent',
  inteligent: 'intelligent', judgement: 'judgment', liason: 'liaison',
  mispell: 'misspell', mispelled: 'misspelled', noticable: 'noticeable',
  paralel: 'parallel', posession: 'possession', prefered: 'preferred',
  publically: 'publicly', realy: 'really', resistence: 'resistance', sence: 'sense',
  seperation: 'separation', successfull: 'successful', supersde: 'supersede',
  tendancy: 'tendency', threshold: 'threshold', threshhold: 'threshold',
  usally: 'usually', vaccum: 'vacuum', welcom: 'welcome', wether: 'whether',
  wrold: 'world', whoc: 'who', liek: 'like', hav: 'have', btr: 'better', bettr: 'better'
}

const V_SINGULAR: Record<string, string> = {
  go: 'goes', do: 'does', have: 'has', want: 'wants', need: 'needs',
  like: 'likes', make: 'makes', take: 'takes', work: 'works', live: 'lives',
  run: 'runs', see: 'sees', say: 'says', know: 'knows', think: 'thinks',
  come: 'comes', give: 'gives', look: 'looks', use: 'uses', find: 'finds',
  tell: 'tells', ask: 'asks', seem: 'seems', feel: 'feels', try: 'tries',
  leave: 'leaves', call: 'calls', write: 'writes', read: 'reads', keep: 'keeps',
  hold: 'holds', start: 'starts', bring: 'brings', turn: 'turns', show: 'shows',
  move: 'moves', play: 'plays'
}

const V_PLURAL: Record<string, string> = {
  goes: 'go', does: 'do', has: 'have', wants: 'want', needs: 'need',
  likes: 'like', makes: 'make', takes: 'take', works: 'work', lives: 'live',
  runs: 'run', sees: 'see', says: 'say', knows: 'know', thinks: 'think',
  comes: 'come', gives: 'give', looks: 'look', uses: 'use', finds: 'find',
  tells: 'tell', asks: 'ask', seems: 'seem', feels: 'feel', tries: 'try',
  leaves: 'leave', calls: 'call', writes: 'write', reads: 'read', keeps: 'keep',
  holds: 'hold', starts: 'start', brings: 'bring', turns: 'turn', shows: 'show',
  moves: 'move', plays: 'play'
}

type LocalRule = {
  re: RegExp
  type: 'grammar' | 'spelling' | 'style' | 'punctuation'
  category: IssueCategory
  severity: Severity
  build: (m: RegExpExecArray) => { off: number; len: number; fix: string; why: string } | null
}

const cap = (o: string, f: string) => (o[0] === o[0].toUpperCase() ? f[0].toUpperCase() + f.slice(1) : f)

const RULES: LocalRule[] = [
  // 1. Spell Checking
  {
    re: /\b[A-Za-z']+\b/g,
    type: 'spelling',
    category: 'spelling',
    severity: 'error',
    build: m => {
      const f = SPELL[m[0].toLowerCase()]
      return f ? { off: 0, len: m[0].length, fix: cap(m[0], f), why: `"${m[0]}" is misspelled. Correct spelling is "${f}".` } : null
    }
  },

  // 2. Singular subject (she / he / it) verb agreement
  {
    re: /\b(she|he|it)\s+(go|do|have|want|need|like|make|take|work|live|run|see|say|know|think|come|give|look|use|find|tell|ask|seem|feel|try|leave|call|write|read|keep|hold|start|bring|turn|show|move|play)\b/gi,
    type: 'grammar',
    category: 'agreement',
    severity: 'error',
    build: m => {
      const sub = m[1]
      const verb = m[2].toLowerCase()
      const fixedVerb = V_SINGULAR[verb]
      return fixedVerb ? {
        off: 0,
        len: m[0].length,
        fix: `${sub} ${fixedVerb}`,
        why: `Subject "${sub}" is singular, so the verb should be "${fixedVerb}".`
      } : null
    }
  },

  // 3. Plural subject (they / we / you) verb agreement
  {
    re: /\b(they|we|you)\s+(goes|does|has|wants|needs|likes|makes|takes|works|lives|runs|sees|says|knows|thinks|comes|gives|looks|uses|finds|tells|asks|seems|feels|tries|leaves|calls|writes|reads|keeps|holds|starts|brings|turns|shows|moves|plays)\b/gi,
    type: 'grammar',
    category: 'agreement',
    severity: 'error',
    build: m => {
      const sub = m[1]
      const verb = m[2].toLowerCase()
      const fixedVerb = V_PLURAL[verb]
      return fixedVerb ? {
        off: 0,
        len: m[0].length,
        fix: `${sub} ${fixedVerb}`,
        why: `Subject "${sub}" is plural, so the verb should be "${fixedVerb}".`
      } : null
    }
  },

  // 4. Plural subject + "is/was" errors
  {
    re: /\b(they|we|you)\s+(is|was)\b/gi,
    type: 'grammar',
    category: 'agreement',
    severity: 'error',
    build: m => {
      const sub = m[1]
      const verb = m[2].toLowerCase()
      const fixVerb = verb === 'is' ? 'are' : 'were'
      return {
        off: 0,
        len: m[0].length,
        fix: `${sub} ${fixVerb}`,
        why: `Use "${fixVerb}" instead of "${verb}" with plural subject "${sub}".`
      }
    }
  },

  // 5. Singular subject (she/he/it) + "are/were" errors
  {
    re: /\b(she|he|it)\s+(are|were)\b/gi,
    type: 'grammar',
    category: 'agreement',
    severity: 'error',
    build: m => {
      const sub = m[1]
      const verb = m[2].toLowerCase()
      const fixVerb = verb === 'are' ? 'is' : 'was'
      return {
        off: 0,
        len: m[0].length,
        fix: `${sub} ${fixVerb}`,
        why: `Use "${fixVerb}" instead of "${verb}" with singular subject "${sub}".`
      }
    }
  },

  // 6. Pronoun "I" verb agreement
  {
    re: /\b(I|i)\s+(is|are|has|does|goes|likes|plays)\b/g,
    type: 'grammar',
    category: 'agreement',
    severity: 'error',
    build: m => {
      const v = m[2].toLowerCase()
      const fixMap: Record<string, string> = { is: 'am', are: 'am', has: 'have', does: 'do', goes: 'go', likes: 'like', plays: 'play' }
      return {
        off: 0,
        len: m[0].length,
        fix: `I ${fixMap[v] || v}`,
        why: `Subject "I" takes "${fixMap[v] || v}" instead of "${v}".`
      }
    }
  },

  // 7. Modal auxiliary typos ("should of", "could of", "would of")
  {
    re: /\b(should|could|would|must|might)\s+of\b/gi,
    type: 'grammar',
    category: 'grammar',
    severity: 'error',
    build: m => ({
      off: 0,
      len: m[0].length,
      fix: `${m[1]} have`,
      why: `Use "${m[1]} have" instead of "${m[1]} of".`
    })
  },

  // 8. Irregular past tense errors
  {
    re: /\b(runned|writed|buyed|holded|finded|catched|eated|teached|knowed|thoughted|sleeped|breaked|speaked|drived|flyed|payed)\b/gi,
    type: 'grammar',
    category: 'tense',
    severity: 'error',
    build: m => {
      const pastMap: Record<string, string> = {
        runned: 'ran', writed: 'wrote', buyed: 'bought', holded: 'held',
        finded: 'found', catched: 'caught', eated: 'ate', teached: 'taught',
        knowed: 'knew', thoughted: 'thought', sleeped: 'slept', breaked: 'broke',
        speaked: 'spoke', drived: 'drove', flyed: 'flew', payed: 'paid'
      }
      const fix = pastMap[m[1].toLowerCase()]
      return fix ? {
        off: 0,
        len: m[0].length,
        fix: cap(m[1], fix),
        why: `Irregular past tense of "${m[1]}" is "${fix}".`
      } : null
    }
  },

  // 9. Common contractions missing apostrophe
  {
    re: /\b(dont|doesnt|didnt|cant|wont|couldnt|shouldnt|wouldnt|isnt|arent|wasnt|werent|hasnt|havent|hadnt)\b/gi,
    type: 'spelling',
    category: 'punctuation',
    severity: 'error',
    build: m => {
      const fixMap: Record<string, string> = {
        dont: "don't", doesnt: "doesn't", didnt: "didn't",
        cant: "can't", wont: "won't", couldnt: "couldn't",
        shouldnt: "shouldn't", wouldnt: "wouldn't", isnt: "isn't",
        arent: "aren't", wasnt: "wasn't", werent: "weren't",
        hasnt: "hasn't", havent: "haven't", hadnt: "hadn't"
      }
      const fix = fixMap[m[1].toLowerCase()]
      return fix ? {
        off: 0,
        len: m[0].length,
        fix: cap(m[1], fix),
        why: `Missing apostrophe in contraction "${fix}".`
      } : null
    }
  },

  // 10. Capitalization of "I"
  {
    re: /\bi\b/g,
    type: 'grammar',
    category: 'capitalization',
    severity: 'error',
    build: () => ({ off: 0, len: 1, fix: 'I', why: 'Pronoun "I" must always be capitalized.' })
  },

  // 11. Sentence start capitalization
  {
    re: /(^|[.!?]\s+)([a-z])/g,
    type: 'grammar',
    category: 'capitalization',
    severity: 'warning',
    build: m => ({ off: m[1].length, len: 1, fix: m[2].toUpperCase(), why: 'Sentences must begin with a capital letter.' })
  },

  // 12. "everyday" vs "every day"
  {
    re: /\beveryday\b(?=\s*([.,!?]|$))/gi,
    type: 'grammar',
    category: 'word_choice',
    severity: 'warning',
    build: m => ({ off: 0, len: m[0].length, fix: 'every day', why: '"Everyday" is an adjective. For frequency ("each day"), use "every day".' })
  },

  // 13. Duplicate word detection
  {
    re: /\b(\w+)\s+\1\b/gi,
    type: 'grammar',
    category: 'sentence_structure',
    severity: 'error',
    build: m => ({ off: 0, len: m[0].length, fix: m[1], why: `Duplicate word "${m[1]}" detected.` })
  },

  // 14. Article "a" before vowel sound (excluding words starting with consonant sound like european, one)
  {
    re: /\b(a)\s+(?!(european|euro|one|once)\b)([aeio]\w*)/gi,
    type: 'grammar',
    category: 'article',
    severity: 'error',
    build: m => ({ off: 0, len: m[0].length, fix: `${m[1] === 'A' ? 'An' : 'an'} ${m[3]}`, why: 'Use "an" before a word starting with a vowel sound.' })
  },

  // 15. Article "a" before hour / honest / honor / heir
  {
    re: /\b(a)\s+(hour|honest|honor|heir)\b/gi,
    type: 'grammar',
    category: 'article',
    severity: 'error',
    build: m => ({ off: 0, len: m[0].length, fix: `${m[1] === 'A' ? 'An' : 'an'} ${m[2]}`, why: `Use "an" before silent 'h' in "${m[2]}".` })
  },

  // 16. Article "an" before consonant sound
  {
    re: /\b(an)\s+(?!(hour|honest|honor|heir|user|university|uniform|unit|united|unique|universal|utility|european|one|useful|usual)\b)([bcdfghjklmnpqrstvwxyz]\w*)/gi,
    type: 'grammar',
    category: 'article',
    severity: 'error',
    build: m => ({ off: 0, len: m[0].length, fix: `${m[1] === 'An' ? 'A' : 'a'} ${m[3]}`, why: 'Use "a" before a word starting with a consonant sound.' })
  },

  // 17. Homophone: "their is" / "their are"
  {
    re: /\btheir\s+(is|are|was|were)\b/gi,
    type: 'grammar',
    category: 'word_choice',
    severity: 'error',
    build: m => ({ off: 0, len: m[0].length, fix: `there ${m[1]}`, why: `Use "there ${m[1]}" for existence.` })
  },

  // 18. Homophone: "your welcome"
  {
    re: /\byour\s+welcome\b/gi,
    type: 'grammar',
    category: 'word_choice',
    severity: 'error',
    build: m => ({ off: 0, len: m[0].length, fix: "you're welcome", why: 'Use "you\'re welcome" (you are welcome).' })
  },

  // 19. Homophone: "better then" / "more then"
  {
    re: /\b(better|more|less|rather|easier|faster|harder|smarter)\s+then\b/gi,
    type: 'grammar',
    category: 'word_choice',
    severity: 'error',
    build: m => ({ off: 0, len: m[0].length, fix: `${m[1]} than`, why: `Use "than" for comparisons.` })
  },

  // 20. Homophone: "Their going" -> "They're going"
  {
    re: /\b(their|there)\s+(going|doing|coming|leaving|talking|running|working|playing|eating|sleeping|making|having|being)\b/gi,
    type: 'grammar',
    category: 'word_choice',
    severity: 'error',
    build: m => {
      const p = m[1]
      const v = m[2]
      const fix = cap(p, "they're")
      return {
        off: 0,
        len: m[0].length,
        fix: `${fix} ${v}`,
        why: `Use "They're" (they are) instead of possessive "${p}".`
      }
    }
  },

  // 21. Contraction: "Its a" -> "It's a"
  {
    re: /\b(its)\s+(a|an|the|very|really|so|great|good|beautiful|wonderful|nice|hard|easy|bad)\b/gi,
    type: 'grammar',
    category: 'punctuation',
    severity: 'error',
    build: m => {
      const p = m[1]
      const adj = m[2]
      const fix = cap(p, "it's")
      return {
        off: 0,
        len: m[0].length,
        fix: `${fix} ${adj}`,
        why: `Use "It's" (it is) instead of possessive "its".`
      }
    }
  },

  // 22. Greeting comma (at start of sentence/line e.g. "Hey what", "Hello how")
  {
    re: /(^|[.!?]\s+)\b(hey|hello|hi)\s+([a-z]+)\b/gi,
    type: 'punctuation',
    category: 'punctuation',
    severity: 'warning',
    build: m => {
      const g = cap(m[2], m[2])
      const w = m[3]
      return {
        off: m[1].length,
        len: m[2].length + 1 + w.length,
        fix: `${g}, ${w}`,
        why: `Add a comma after greeting "${g}".`
      }
    }
  },

  // 23. Tag question & missing apostrophe: "isnt it." -> ", isn't it?"
  {
    re: /(,\s*)?\b(isnt|arent|wasnt|werent|cant|couldnt|wont|wouldnt|shouldnt|hasnt|havent)\s+(it|he|she|they|we|you)\b([.!?]?)/gi,
    type: 'punctuation',
    category: 'punctuation',
    severity: 'error',
    build: m => {
      const hasComma = Boolean(m[1])
      const word = m[2].toLowerCase()
      const pronoun = m[3]
      const fixMap: Record<string, string> = {
        isnt: "isn't", arent: "aren't", wasnt: "wasn't", werent: "weren't",
        cant: "can't", couldnt: "couldn't", wont: "won't", wouldnt: "wouldn't",
        shouldnt: "shouldn't", hasnt: "hasn't", havent: "haven't"
      }
      const fixWord = fixMap[word] || word
      const commaPrefix = hasComma ? '' : ', '
      return {
        off: 0,
        len: m[0].length,
        fix: `${commaPrefix}${fixWord} ${pronoun}?`,
        why: `Tag questions require a comma before them, proper contraction apostrophe, and a question mark ('?').`
      }
    }
  },

  // 24. Space before punctuation
  {
    re: /[ \t]+([,.!?;:])/g,
    type: 'punctuation',
    category: 'punctuation',
    severity: 'warning',
    build: m => ({ off: 0, len: m[0].length, fix: m[1], why: 'Remove space before punctuation mark.' })
  },

  // 25. Missing space after punctuation
  {
    re: /([,.!?;:])([A-Za-z])/g,
    type: 'punctuation',
    category: 'punctuation',
    severity: 'warning',
    build: m => ({ off: 0, len: m[0].length, fix: `${m[1]} ${m[2]}`, why: 'Add a space after punctuation mark.' })
  },

  // 26. Multiple spaces
  {
    re: /(?<=\S) {2,}(?=\S)/g,
    type: 'style',
    category: 'style',
    severity: 'style',
    build: m => ({ off: 0, len: m[0].length, fix: ' ', why: 'Use single space between words.' })
  },

  // 27. Style filler words
  {
    re: /\bin order to\b/gi,
    type: 'style',
    category: 'clarity',
    severity: 'style',
    build: m => ({ off: 0, len: m[0].length, fix: 'to', why: '"In order to" can be simplified to "to".' })
  },
  {
    re: /\b(very|really|basically|actually)\s+/gi,
    type: 'style',
    category: 'clarity',
    severity: 'style',
    build: m => ({ off: 0, len: m[0].length, fix: '', why: `"${m[1]}" is filler. Removing it sharpens sentence structure.` })
  }
]

function checkGenderPronounAgreement(_text: string): Issue[] {
  // Deactivated local gender check to prevent false positives (e.g. "John called her").
  // Deep context-aware pronoun/possessive agreement is handled by Groq AI.
  return []
}

export function check(text: string): Issue[] {
  if (!text || !text.trim()) return []

  const all: Issue[] = []
  let counter = 1

  for (const r of RULES) {
    r.re.lastIndex = 0
    let m: RegExpExecArray | null
    while ((m = r.re.exec(text))) {
      if (m[0] === '') { r.re.lastIndex++; continue }
      const x = r.build(m)
      if (!x) continue
      const start = m.index + x.off
      const end = start + x.len
      const orig = text.slice(start, end)
      if (orig !== x.fix) {
        all.push({
          id: `local_${counter++}`,
          type: r.type,
          category: r.category,
          severity: r.severity,
          original: orig,
          correction: x.fix,
          explanation: x.why,
          confidence: 0.95,
          start,
          end
        })
      }
    }
  }

  // Include Gender & Noun-Pronoun Agreement issues
  const genderIssues = checkGenderPronounAgreement(text)
  all.push(...genderIssues)

  all.sort((a, b) => a.start - b.start || b.end - a.end)
  const out: Issue[] = []
  for (const i of all) {
    if (!out.length || i.start >= out[out.length - 1].end) out.push(i)
  }
  return out
}

export function stats(text: string) {
  const words = (text.match(/\b[\w'-]+\b/g) || []).length
  const sentences = (text.match(/[^.!?]+[.!?]+|[^.!?]+$/g) || []).filter(s => s.trim()).length
  const avg = sentences ? Math.round((words / sentences) * 10) / 10 : 0
  const level = avg <= 14 ? 'Easy' : avg <= 22 ? 'Moderate' : 'Difficult'
  const long = (text.match(/\b\w{9,}\b/g) || []).length / Math.max(words, 1)
  const tone = /\b(dear|regards|sincerely|please)\b/i.test(text) ? 'Formal' : /!|\b(hey|gonna|wanna|lol|cool)\b|n't\b/i.test(text) ? 'Casual' : long > 0.12 ? 'Academic' : /\b(thank|glad|happy|love)\b/i.test(text) ? 'Friendly' : 'Professional'
  return { words, sentences, avg, level, tone }
}

export function score(text: string, issues: Issue[]): AnalysisStats & { total: number } {
  const words = (text.match(/\b[\w'-]+\b/g) || []).length
  if (!words) {
    return { grammar: 0, spelling: 0, punctuation: 0, clarity: 0, readability: 0, tone: 0, total: 0 }
  }

  // If text exists and there are 0 issues, score is 100!
  if (issues.length === 0) {
    return { grammar: 100, spelling: 100, punctuation: 100, clarity: 100, readability: 100, tone: 100, total: 100 }
  }

  const w = words
  const pen = (filterFn: (i: Issue) => boolean, weight: number) => {
    const count = issues.filter(filterFn).length
    return Math.max(40, Math.round(100 - (count / w) * weight))
  }

  const s = stats(text)
  const grammar = pen(i => i.type === 'grammar', 350)
  const spelling = pen(i => i.type === 'spelling', 450)
  const punctuation = pen(i => i.type === 'punctuation', 300)
  const clarity = pen(i => i.type === 'style' || i.category === 'clarity', 250)
  const readability = Math.max(40, Math.min(100, Math.round(100 - Math.max(0, s.avg - 18) * 3)))
  const tone = Math.max(40, Math.min(100, Math.round(98 - (issues.filter(i => i.type === 'style').length / w) * 200)))
  const total = Math.round((grammar + spelling + punctuation + clarity + readability + tone) / 6)

  return { grammar, spelling, punctuation, clarity, readability, tone, total }
}
