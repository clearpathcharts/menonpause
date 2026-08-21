// src/components/health/WomensHealth.tsx
// Women's Mental Health + Top 5 Gynecologic Cancers section for Men on Pause

import { useState } from "react";
import { Heart, Brain, AlertCircle, ChevronDown, ChevronUp, ExternalLink } from "lucide-react";

// ── CANCER DATA ──────────────────────────────────────────────────────────────

const CANCERS = [
  {
    id: "endometrial",
    name: "Endometrial (Uterine) Cancer",
    tag: "Most Common Gynecologic Cancer",
    tagColor: "bg-rose-500/20 text-rose-300",
    what: "Cancer forming in the lining of the uterus (endometrium). It is the most common gynecologic malignancy.",
    warningSigns: [
      "Abnormal vaginal bleeding, especially after menopause",
      "Bleeding between periods",
      "Unusual vaginal discharge",
      "Pelvic pain or pressure",
      "Pain during intercourse",
    ],
    screening: "There is no routine screening test. Early detection depends on reporting abnormal bleeding to your doctor immediately. Don't wait.",
    resource: "https://www.cancer.org/cancer/types/endometrial-cancer.html",
  },
  {
    id: "ovarian",
    name: "Ovarian Cancer",
    tag: "Difficult to Detect Early",
    tagColor: "bg-amber-500/20 text-amber-300",
    what: "Cancer that begins in the ovaries, the organs that produce eggs. Known for being difficult to detect early, making it particularly dangerous.",
    warningSigns: [
      "Bloating or swollen abdomen",
      "Pelvic or abdominal pain",
      "Feeling full quickly when eating",
      "Frequent urination or urgency",
      "Fatigue, back pain, or changes in bowel habits",
    ],
    screening: "No standard screening test exists for average-risk women. Know the symptoms. If they persist for more than two weeks, see a doctor. BRCA gene testing may be relevant if you have a family history.",
    resource: "https://www.cancer.org/cancer/types/ovarian-cancer.html",
  },
  {
    id: "cervical",
    name: "Cervical Cancer",
    tag: "Primarily HPV-Linked",
    tagColor: "bg-purple-500/20 text-purple-300",
    what: "Cancer originating in the cervix (the lower, narrow end of the uterus). Primarily linked to the human papillomavirus (HPV).",
    warningSign: [
      "Abnormal vaginal bleeding (after sex, between periods, after menopause)",
      "Unusual or watery vaginal discharge",
      "Pelvic pain or pain during sex",
    ],
    warningSigns: [
      "Abnormal vaginal bleeding (after sex, between periods, after menopause)",
      "Unusual or watery vaginal discharge",
      "Pelvic pain or pain during sex",
    ],
    screening: "Pap smears and HPV tests. Recommended every 3-5 years depending on age. HPV vaccination is highly effective at prevention. This cancer is one of the most preventable with regular screening.",
    resource: "https://www.cancer.org/cancer/types/cervical-cancer.html",
  },
  {
    id: "vulvar",
    name: "Vulvar Cancer",
    tag: "Rare",
    tagColor: "bg-cyan-500/20 text-cyan-300",
    what: "A rare cancer that forms on the external female genital organs, including the clitoris, labia, and the vaginal opening.",
    warningSigns: [
      "Persistent itching, burning, or pain in the vulvar area",
      "Changes in skin color or thickness",
      "A lump, wart-like growth, or open sore",
      "Bleeding not related to menstruation",
    ],
    screening: "No routine screening. Regular gynecologic exams are important. Report any persistent changes in the vulvar area to your doctor — don't be embarrassed to speak up.",
    resource: "https://www.cancer.org/cancer/types/vulvar-cancer.html",
  },
  {
    id: "vaginal",
    name: "Vaginal Cancer",
    tag: "One of the Rarest",
    tagColor: "bg-emerald-500/20 text-emerald-300",
    what: "Cancer originating in the vagina (the birth canal). One of the rarest types of female reproductive cancers.",
    warningSigns: [
      "Abnormal vaginal bleeding or discharge",
      "Pain during sex",
      "A lump or mass in the vagina",
      "Painful urination or constipation",
      "Pelvic pain",
    ],
    screening: "No routine screening. Pap smears may sometimes detect early changes. Regular gynecologic exams and prompt reporting of symptoms are the best tools.",
    resource: "https://www.cancer.org/cancer/types/vaginal-cancer.html",
  },
];

// ── MENTAL HEALTH RESOURCES ──────────────────────────────────────────────────

const MENTAL_HEALTH = [
  {
    title: "Anxiety & Hormonal Transitions",
    description: "Perimenopause and menopause can significantly increase anxiety due to fluctuating estrogen. This is not weakness — it is biology. Treatment options include therapy, medication, and lifestyle changes.",
    tip: "Track your anxiety alongside your cycle. Patterns help your doctor help you.",
  },
  {
    title: "Depression",
    description: "Women are twice as likely as men to experience depression. Hormonal changes, life transitions, and trauma history all play a role. Depression is treatable — most women see significant improvement with the right support.",
    tip: "If you've felt low for more than two weeks, that's a signal to talk to someone, not push through alone.",
  },
  {
    title: "Grief & Loss",
    description: "Losing a child, a partner, or a parent — or grieving the life you imagined — is real and valid. Grief doesn't follow a timeline. Community and professional support both matter.",
    tip: "You don't have to be strong all the time. This community is here.",
  },
  {
    title: "Trauma & PTSD",
    description: "Many women carry trauma from abuse, assault, or medical experiences. PTSD in women often looks different than in men and is frequently underdiagnosed. EMDR, CPT, and trauma-informed therapy are evidence-based treatments.",
    tip: "Trauma is not your identity. Recovery is possible.",
  },
  {
    title: "Mood & Sleep",
    description: "Sleep disruption is one of the most common and damaging symptoms of perimenopause. Poor sleep worsens mood, memory, and physical health. It deserves treatment, not just acceptance.",
    tip: "Bring your sleep issues to your doctor as a primary concern, not a footnote.",
  },
];

// ── CRISIS RESOURCES ─────────────────────────────────────────────────────────

const CRISIS = [
  { name: "988 Suicide & Crisis Lifeline", contact: "Call or text 988", url: "https://988lifeline.org" },
  { name: "Crisis Text Line", contact: "Text HOME to 741741", url: "https://www.crisistextline.org" },
  { name: "RAINN (Sexual Assault)", contact: "1-800-656-HOPE (4673)", url: "https://www.rainn.org" },
  { name: "National Alliance on Mental Illness", contact: "1-800-950-NAMI (6264)", url: "https://www.nami.org" },
];

// ── COMPONENTS ───────────────────────────────────────────────────────────────

function CancerCard({ cancer }: { cancer: typeof CANCERS[0] }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden">
      <button
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center justify-between p-5 text-left hover:bg-white/5 transition-all"
      >
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${cancer.tagColor}`}>
              {cancer.tag}
            </span>
          </div>
          <h3 className="text-white font-bold text-base">{cancer.name}</h3>
        </div>
        {open ? <ChevronUp size={18} className="text-white/40 shrink-0" /> : <ChevronDown size={18} className="text-white/40 shrink-0" />}
      </button>

      {open && (
        <div className="px-5 pb-5 space-y-4 border-t border-white/10 pt-4">
          <p className="text-white/70 text-sm leading-relaxed">{cancer.what}</p>

          <div>
            <p className="text-white/50 text-xs uppercase tracking-wider mb-2">Warning Signs</p>
            <ul className="space-y-1">
              {cancer.warningSigns.map((s, i) => (
                <li key={i} className="text-white/70 text-sm flex gap-2">
                  <span className="text-rose-400 shrink-0">•</span>{s}
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-white/5 rounded-xl p-4">
            <p className="text-white/50 text-xs uppercase tracking-wider mb-1">Screening</p>
            <p className="text-white/70 text-sm leading-relaxed">{cancer.screening}</p>
          </div>

          <a
            href={cancer.resource}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 text-sm text-rose-400 hover:text-rose-300 transition-colors"
          >
            Learn more at cancer.org <ExternalLink size={14} />
          </a>
        </div>
      )}
    </div>
  );
}

function MentalHealthCard({ item }: { item: typeof MENTAL_HEALTH[0] }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden">
      <button
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center justify-between p-5 text-left hover:bg-white/5 transition-all"
      >
        <h3 className="text-white font-bold text-base">{item.title}</h3>
        {open ? <ChevronUp size={18} className="text-white/40 shrink-0" /> : <ChevronDown size={18} className="text-white/40 shrink-0" />}
      </button>

      {open && (
        <div className="px-5 pb-5 space-y-3 border-t border-white/10 pt-4">
          <p className="text-white/70 text-sm leading-relaxed">{item.description}</p>
          <div className="bg-purple-500/10 border border-purple-500/20 rounded-xl p-3">
            <p className="text-purple-300 text-sm">💜 {item.tip}</p>
          </div>
        </div>
      )}
    </div>
  );
}

// ── MAIN COMPONENT ───────────────────────────────────────────────────────────

export default function WomensHealth() {
  const [tab, setTab] = useState<"mental" | "cancer" | "crisis">("mental");

  return (
    <div className="min-h-screen bg-[#0a0a14] text-white font-sans p-4 md:p-8 max-w-2xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <Heart size={28} className="text-rose-400" />
          <h1 className="text-2xl font-black uppercase tracking-tight">Women's Health Hub</h1>
        </div>
        <p className="text-white/40 text-sm">
          Real information. No judgment. Built for women who deserve straight answers.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6 bg-white/5 p-1 rounded-xl">
        {[
          { id: "mental", label: "Mental Health", icon: Brain },
          { id: "cancer", label: "Cancer Awareness", icon: AlertCircle },
          { id: "crisis", label: "Crisis Help", icon: Heart },
        ].map(t => (
          <button
            key={t.id}
            onClick={() => setTab(t.id as any)}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg text-xs font-bold uppercase tracking-wider transition-all ${
              tab === t.id
                ? "bg-rose-500 text-white shadow-lg"
                : "text-white/40 hover:text-white/60"
            }`}
          >
            <t.icon size={14} />
            <span className="hidden sm:inline">{t.label}</span>
          </button>
        ))}
      </div>

      {/* Mental Health */}
      {tab === "mental" && (
        <div className="space-y-3">
          <p className="text-white/40 text-xs uppercase tracking-wider mb-4">
            5 areas that affect women most — real information, real help
          </p>
          {MENTAL_HEALTH.map((item, i) => (
            <MentalHealthCard key={i} item={item} />
          ))}
        </div>
      )}

      {/* Cancer Awareness */}
      {tab === "cancer" && (
        <div className="space-y-3">
          <p className="text-white/40 text-xs uppercase tracking-wider mb-4">
            Top 5 gynecologic cancers — know the signs, know your options
          </p>
          {CANCERS.map(c => (
            <CancerCard key={c.id} cancer={c} />
          ))}
          <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-4 mt-4">
            <p className="text-amber-300 text-sm leading-relaxed">
              ⚠️ This information is educational, not medical advice. If you have symptoms or concerns, see a healthcare provider. Early detection saves lives — don't wait.
            </p>
          </div>
        </div>
      )}

      {/* Crisis Resources */}
      {tab === "crisis" && (
        <div className="space-y-4">
          <p className="text-white/40 text-xs uppercase tracking-wider mb-4">
            If you or someone you know needs help right now
          </p>
          {CRISIS.map((r, i) => (
            <a
              key={i}
              href={r.url}
              target="_blank"
              rel="noopener noreferrer"
              className="block bg-white/5 border border-white/10 rounded-2xl p-5 hover:bg-white/10 transition-all"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-white font-bold text-sm">{r.name}</p>
                  <p className="text-rose-400 text-sm mt-0.5">{r.contact}</p>
                </div>
                <ExternalLink size={16} className="text-white/30" />
              </div>
            </a>
          ))}
          <div className="bg-rose-500/10 border border-rose-500/20 rounded-xl p-4">
            <p className="text-rose-300 text-sm leading-relaxed">
              💜 You are not alone. Reaching out is strength, not weakness. These resources are free and confidential.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
