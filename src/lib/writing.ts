import type { Block } from './work';

export type WritingTopic = 'Measurement' | 'AI Evaluation' | 'Building';

/**
 * One status drives every surface. `published` requires a `body`; nothing else
 * renders a link, on the home page, the writing index, or a case page.
 */
export type WritingStatus = 'planned' | 'drafting' | 'published';

export const WRITING_STATUS_LABEL: Record<WritingStatus, string> = {
  planned: 'Planned',
  drafting: 'In progress',
  published: 'Published',
};

export interface Article {
  slug: string;
  title: string;
  topic: WritingTopic;
  language?: 'en' | 'zh-CN';
  /** Optional reader-facing format, separate from topic and publication status. */
  format?: 'Essay' | 'Method note';
  status: WritingStatus;
  /**
   * `false` keeps a published piece off the home page, the Writing index and case pages.
   * Its page still builds, and other pieces can link to it.
   */
  listed?: boolean;
  /** Reader-facing summary. Used on cards and at the top of the piece. */
  excerpt: string;
  /** Optional linked opening phrase on the article page; summaries stay plain text. */
  excerptLink?: { text: string; href: string };
  /** Download shown immediately after the takeaways. */
  download?: { href: string; filename: string };
  /** Slug in `work.ts` that supplies the evidence, when there is one. */
  relatedWork?: string;
  publishedAt?: string;
  readingTime?: string;
  /** Three takeaways shown above the body. */
  tldr?: string[];
  /** Required for `published`. A status change without a body is not a publish. */
  body?: Block[];
  /** One line at the end of the piece. */
  sources?: { name: string; href?: string }[];
}

export interface Paper {
  title: string;
  authors: string;
  publication: string;
  details?: string;
  year: number;
  href: string;
  sourceCode?: string;
}

const articles: Article[] = [
  {
    slug: 'ten-principles-for-ai-projects',
    language: 'en',
    title: 'Ten Working Principles for AI Projects',
    topic: 'Building',
    status: 'published',
    publishedAt: '2026-10-30',
    readingTime: '3 min',
    excerpt:
      'An AGENTS.md template from my projects: state the outcome, check what the data covers, and keep every change verifiable.',
    excerptLink: { text: 'An AGENTS.md template', href: '/templates/AGENTS.md' },
    download: { href: '/templates/AGENTS.md', filename: 'AGENTS.md' },
    tldr: [
      'Write down what could go wrong and how to catch it, alongside what you want the AI to do.',
      'Adapt the ten principles to your repo: point to the actual source files, the checks that have to pass, and what needs approval before changing.',
      'The AGENTS.md template is linked below. It sets expectations, but it will not guarantee compliance or replace checking the work.',
    ],
    body: [
      {
        type: 'p',
        text: 'I wrote down the working agreements from my projects as ten principles and a starter AGENTS.md. They apply to coding, analysis, and maintenance work, and each one makes the expected result, the likely failure mode, and the check explicit.',
      },
      {
        type: 'table',
        head: ['Principle', 'In practice'],
        rows: [
          ['1. Start with the outcome', 'State the intended behavior, a plausible failure, and the smallest check that could expose it.'],
          ['2. Know what the evidence covers', 'Check identity, grain, units, population, and time window. Missing is not zero; historical decisions cannot use future information.'],
          ['3. Define the question before the method', 'Define the metric and target quantity. Separate exploration from prespecified tests; report uncertainty and negative findings.'],
          ['4. Make the smallest sufficient change', 'Preserve unrelated work, follow necessary dependencies, and fix generated files through their source.'],
          ['5. Test independently', 'Derive expected answers from business rules or independent evidence, never from the output under test.'],
          ['6. Keep results tied to current intent', 'Before applying a delayed response or restoring state, check that its inputs and scope still apply.'],
          ['7. Respect filtering and ordering', 'Specify where filtering, ranking, and truncation happen. Limit conclusions to the population actually checked.'],
          ['8. Verify in the real context', 'Account for unfinished and failed work. Check the configuration and revision actually deployed.'],
          ['9. Preserve authorization and recovery', 'Protect secrets and existing work. Confirm the target and effects of an action, and keep a way back.'],
          ['10. Leave useful evidence', 'Report changes, checks, skips, and versions. Record where a lesson applies, and retire stale guidance.'],
        ],
      },
      {
        type: 'p',
        text: 'Use the template as a starting point rather than dropping it in verbatim. Fill in your project’s goal, main source files, required checks, and design docs, and replace general advice with commands someone can actually run.',
      },
      {
        type: 'p',
        text: 'Only add a permanent rule when a mistake is likely to repeat and a short note would prevent it. Keep rules tied to the repo:',
      },
      {
        type: 'list',
        items: [
          'If regenerating a file keeps overwriting manual fixes, name the source file to edit and the command to regenerate it.',
          'If an analysis repeatedly mixes incompatible units, require unit checks before combining the data.',
          'If a release passes locally but fails on direct links, include opening those links on the deployed site in the release checklist.',
        ],
      },
    ],
  },
  {
    slug: 'more-draws-same-evidence',
    title: 'Twelve El Niño Episodes Are More Than One Average',
    topic: 'Measurement',
    status: 'published',
    publishedAt: '2026-10-19',
    readingTime: '2 min',
    excerpt:
      'Twelve El Niño episodes since 1963 is a small sample, though there is more in those twelve observations than a single average. Here is what they show for palm oil, and where the evidence runs out.',
    relatedWork: 'el-nino-commodities',
    tldr: [
      'Palm oil beat a metals index six to twelve months after the peak in 9 of 12 El Niño episodes, by about 18% on average. Dropping any one episode leaves the direction intact, though the average size is much less certain.',
      'The strongest evidence comes from the 39 years without an El Niño, which show what an ordinary year looks like.',
      'Stronger episodes did not bring bigger rallies, related oils count once, and most checks were run after the main result was known.',
    ],
    body: [
      {
        type: 'p',
        text: 'Since 1963 there have been twelve El Niño episodes of moderate strength or more: the Oceanic Niño Index (ONI) stayed at +0.5°C or above for five overlapping seasons and peaked at +1.0°C or higher. In the six to twelve months after the peak, palm oil beat a broad metals index in nine of them, by 16.7 log points (about 18%) on average. Twelve is a small sample, yet looking at the episodes one by one tells you more than the headline average.',
      },
      {
        type: 'table',
        head: ['Episode', 'Peak ONI (°C)', 'Palm oil vs metals', 'Mean without it'],
        rows: [
          ['1963–64', '1.19', '−11.8', '+19.3'],
          ['1965–66', '1.82', '+11.1', '+17.2'],
          ['1972–73', '1.84', '−1.5', '+18.4'],
          ['1982–83', '2.14', '+76.5', '+11.3'],
          ['1987–88', '1.49', '+15.3', '+16.9'],
          ['1991–92', '1.54', '+19.1', '+16.5'],
          ['1997–98', '2.37', '+10.9', '+17.3'],
          ['2002–03', '1.19', '+4.8', '+17.8'],
          ['2009–10', '1.50', '+15.1', '+16.9'],
          ['2015–16', '2.59', '−7.6', '+18.9'],
          ['2018–19', '1.05', '+33.8', '+15.2'],
          ['2023–24', '1.99', '+35.2', '+15.1'],
        ],
      },
      {
        type: 'p',
        text: 'Three episodes finished lower, none by more than 12 log points. On the upside, 1982–83 (+76.5) does a lot of heavy lifting: take it out and the average falls to +11.3, whereas dropping any other episode keeps it between +15.1 and +19.3. So the positive direction holds up across the sample, while the magnitude depends heavily on one year.',
      },
      {
        type: 'p',
        text: 'The best comparison comes from outside the twelve. In 39 of the 65 years from 1960 to 2024 there were no El Niño conditions from June to April, and ten of the twelve episodes beat the median of those ordinary years over the same calendar window. Swapping each episode for a random ordinary year, an average as large as +16.7 turns up about once in a thousand draws. Small-sample tests agree on direction, not size: one-sided sign and Wilcoxon tests give 0.073 and 0.010, and 90% intervals run from about +4 to +34 by method. Running 5,000 bootstrap resamples makes that interval reproducible, though it does not add any new episodes.',
      },
      {
        type: 'p',
        text: 'Strength and timing are messier than the headline average suggests. Among the twelve episodes, peak ONI and return have no real correlation, while seven weak episodes outside the group averaged +1.8. Crossing the moderate threshold separates the two groups in this sample, but stronger peaks did not reliably bring bigger rallies. In eight of the twelve episodes, the gains reversed over the following six months. Soybean, coconut, and palm kernel oil rallied alongside palm oil, with within-episode correlations up to 0.98, so treating them as independent confirmations double-counts the same move.',
      },
      {
        type: 'p',
        text: 'There are also hard limits on how far this goes. The table aligns on the peak date, which you only know in hindsight; a rule that waited for peak confirmation entered two to three months late and did worse. Futures records cover four episodes or fewer, and regional rainfall did not improve palm output forecasts, so the drought signal I could measure does not explain the price move. I also ran most of these checks after seeing the main result, which makes them a description of the twelve episodes rather than an independent test. Twelve episodes will not give you a clean trading rule, but inspecting them closely still beats reducing them to one average.',
      },
    ],
    sources: [
      { name: 'Project reports: El Niño event study, palm weather chain and peak-signal replay' },
      {
        name: 'NOAA CPC, historical ONI episodes',
        href: 'https://www.cpc.ncep.noaa.gov/products/analysis_monitoring/enso/oni/v5/',
      },
      {
        name: 'Companion essay: Why My El Niño Research Mostly Says Don’t Trade',
        href: '/writing/el-nino-watch-not-trade',
      },
      { name: 'Public El Niño research workbench', href: 'https://elnino.yujun.net/' },
    ],
  },
  {
    slug: 'el-nino-watch-not-trade',
    title: 'Why My El Niño Research Mostly Says Don’t Trade',
    topic: 'Measurement',
    status: 'published',
    listed: false,
    publishedAt: '2026-10-16',
    readingTime: '5 min',
    excerpt:
      'With a record El Niño building in late 2026, my weekly research system still says “watch, do not trade.” When you split the familiar palm-oil story into three testable links, most of it does not hold up.',
    relatedWork: 'el-nino-commodities',
    tldr: [
      'The Pacific index sat near +2.2 in early October 2026, a record for the time of year. The weekly evidence card still says watch, not trade.',
      'Taken apart into three testable links, the trade story mostly fails: palm oil rose after past peaks, rainfall did not improve output forecasts, and the effect did not reliably carry into US soybean oil futures.',
      'There have only been twelve moderate-or-stronger events in sixty years, and the peak date is only visible afterwards. Knowing which parts of a trade are not supported is still a useful output.',
    ],
    body: [
      {
        type: 'p',
        text: 'A scheduled job rebuilds my El Niño evidence card every Tuesday. On 13 October 2026 it came back the way most of them do: watch, do not trade. The Pacific index stood near +2.2, higher for the time of year than any event in the record. In the latest complete month of rainfall data, Sarawak was in drought; Peninsular Malaysia and Sabah were not.',
      },
      {
        type: 'p',
        text: 'The trade that goes with a number like that is old and easy to say. A strong El Niño dries out Southeast Asia; oil palm yields fall some months later; palm oil gets expensive; and the soybean oil futures a US trader can actually buy follow it up. I built a research system to test that sentence link by link, because a sentence like that is usually several claims standing in a row, and only some of them are true.',
      },
      {
        type: 'table',
        caption: 'Results from the project’s pre-registered reports. The first row is lined up on the peak date, which is known only afterwards.',
        head: ['Link', 'Result', 'Verdict'],
        rows: [
          ['Palm oil price after the peak', '+16.7 log points above a metals index, 6–12 months after the peak; positive in 9 of 12 events', 'Supported, on spot prices lined up on the after-the-fact peak'],
          ['The same trade on palm oil futures', '+28.3% average in event years against −3.5% in other years; 4 of 4 event years positive', 'Supported, weakly: four events, and not blind'],
          ['Rainfall → output forecast', 'Beat a seasonal baseline at 0 of 4 forecast horizons', 'Not supported'],
          ['Climate signal → US soybean oil futures', 'No improvement, on three futures events', 'Not supported'],
          ['Event-year long on US soybean oil', '+0.5% average, 2 of 3 events positive; dropping one event flips the sign', 'Uncertain'],
        ],
      },
      {
        type: 'p',
        text: 'The price results do not establish the weather mechanism or a reliable trade in US soybean oil futures. In the latter test, removing one of the three events turns the average return negative.',
      },
      {
        type: 'p',
        text: 'It is tempting to treat the chain as one physical fact, but the agronomy is looser than that. A study of 4,785 Malaysian estates from 2015 to 2023 tied lower yields to El Niño and La Niña extremes anywhere in the 23 months before harvest, not at a fixed lag. A signal that can arrive at any point across two years is hard to put on a calendar.',
      },
      {
        type: 'p',
        text: 'That is why the chain has to be split. A strong link will otherwise vouch for a weak one. I tested three questions that could each be rejected on their own: does rainfall in the three Malaysian growing regions improve a forecast of palm output, do palm oil prices rise after a strong peak, and does climate information add anything to US soybean oil futures. The price link held while the weather link failed. So the price rise cannot be credited to the drought mechanism I could measure, and rainfall maps turn out to be the wrong thing to watch for this trade. Had I tested the story as one claim, the price result would have carried the rest of it.',
      },
      {
        type: 'p',
        text: 'The sample is the second problem. Twelve moderate-or-stronger El Niño events have occurred since 1963. Three overlap the US soybean oil futures data I could use, and four overlap Chinese palm oil futures. It is easy to make that look larger. Test twenty-two commodities and you have 264 commodity-events; use monthly returns and you have thousands of rows. None of it creates new El Niño events. The commodities move together and the months inside one event are not independent, so a significance test that treats them as independent is just counting rows, not independent events. Every evaluation therefore holds out a whole event, and every result prints “k of n events” beside the average. Four out of four is encouraging, but it is still only four.',
      },
      {
        type: 'p',
        text: 'Then there is the date everyone lines events up on, which nobody could have traded. Studies of El Niño align events on the peak, but the peak is only visible after it has passed. In a replay that used only the data available in each month, the rule that confirms a peak, a half-degree fall from the high, fired two to three months after the real peak, and entering on that confirmation did clearly worse on the same events than a simple calendar rule. The system keeps two dates for that reason. The peak is fine for describing history, whereas a trading rule can only act after an event is detectable and the data is published. Every input carries both its publication time and the time I captured it. The price result in the first row is anchored on the peak, which makes it a description of history rather than a rule anyone could have followed. The futures result needs its own caveats said out loud: I knew which years were event years before it ran, and subtracting a broad metals index roughly halves the event-year return, which says part of it was a general commodity rally.',
      },
      {
        type: 'p',
        text: 'With a sample this small, it is also easy to fool yourself by searching over specifications. Lags, thresholds and feature sets were committed as code and a protocol document before results were pulled. Every specification I tried, including the failures, went into the report appendix. The 2010–2025 history was frozen after several rounds. The two later futures tests were registered in advance and run once each.',
      },
      {
        type: 'p',
        text: 'What I am watching now is narrow. The evidence card asks for the ocean signal and drought in the growing regions together. The ocean signal is there. Only one of the three regions is dry, so the card says watch. The next scheduled check comes in early January, when final rainfall for September through November is published, and what that check is allowed to change was written down in October, before anyone knows the answer. The 2026–27 event will bring the count to thirteen. That still will not settle the question, and the pipeline is set up so neither I nor anyone reading it can pretend it does.',
      },
    ],
    sources: [
      { name: 'Project reports: event study; Sprints 4b, 5, 10 and 13; weekly report of Oct 13, 2026' },
      {
        name: 'Kamil et al., Nonlinear Impacts of Climate Anomalies on Oil Palm Productivity (Heliyon, 2024)',
        href: 'https://doi.org/10.1016/j.heliyon.2024.e35798',
      },
      { name: 'Public research workbench (licensed prices and trading state removed)', href: 'https://elnino.yujun.net/' },
    ],
  },
  {
    slug: 'offline-metric-wrong-launch-signal',
    title: 'When a Better Offline Metric Is the Wrong Launch Signal',
    topic: 'Measurement',
    status: 'published',
    publishedAt: '2026-09-08',
    readingTime: '6 min',
    excerpt:
      'A model can beat the incumbent on the test set and still be the wrong model to ship. The overall score describes typical traffic; the launch usually turns on a thin slice, or on a failure the logs were never built to show.',
    relatedWork: 'recommendation-quality',
    tldr: [
      'A candidate wins the held-out set by about two points and loses the slice the product cares about by ten.',
      'An overall score is an estimate about typical traffic. Launch decisions turn on small slices and on failures the logged data cannot show, and the evidence on both is thinner than the headline.',
      'Three things have to be true before an offline win counts: slices named in advance, the metric’s blind spots written down, and guardrails with a threshold and a consequence.',
    ],
    body: [
      {
        type: 'p',
        text: 'The review goes like this. The new model scores 81.35% on the held-out set, the one in production 79.0%. The sample is large, the win is clean, and the room would like to ship. Before I read the score I ask what the sample was drawn from. The number answers a question about typical traffic. The launch is usually deciding something narrower: a group of users the product worries about, or a kind of failure the test set was never built to show.',
      },
      {
        type: 'p',
        text: 'Split those two scores by traffic slice and the problem is plain.',
      },
      {
        type: 'table',
        caption: 'Example numbers. The slice weights reflect population share rather than a modeling choice.',
        head: ['Slice', 'Share of population', 'Incumbent', 'Candidate'],
        rows: [
          ['Ordinary traffic', '95%', '80%', '83%'],
          ['High-risk slice', '5%', '60%', '50%'],
          ['Weighted overall', '100%', '79.0%', '81.35%'],
        ],
      },
      {
        type: 'p',
        text: 'The candidate wins overall, 81.35% to 79.0%, because it gains three points on ordinary traffic, 95% of the population. On the high-risk slice, it drops from 60% to 50%. The same table supports both results; the launch decision depends on how much the high-risk regression matters.',
      },
      {
        type: 'p',
        text: 'A precise overall score can conceal an uncertain estimate for a small slice. In an evaluation set of 2,000 items, a 5% slice holds 100. At an accuracy near 55%, the standard error on that slice is about five points; a 95% interval runs roughly ten points either side, wide enough to hide the regression in the table. This shows up in real systems too. Oakden-Rayner and colleagues called it hidden stratification in medical imaging, where models with strong overall scores failed on clinically important subsets, with gaps above 20% on some subsets. Fixing the sampling is straightforward: oversample the critical slice so it has its own reliable estimate, reweight back to get the population score, and report both with confidence intervals.',
      },
      {
        type: 'p',
        text: 'Some failures cannot be seen offline however you sample, because the offline metric is built from what the old system showed people. A recommendation model scored on engagement will happily lean on creators a viewer already likes. That scores well, and it may show the same few creators all night. Engagement per item rises while the session narrows, and the logs cannot tell the two apart. Chaney, Stewart and Engelhardt showed in simulation that training and evaluating on data shaped by an existing recommender makes behavior more uniform without making it more useful, and that it biases the held-out estimate. Garcin and colleagues found the gap live at swissinfo.ch: popular-story recommendations looked best offline and did worst online, while methods that ranked lower offline lifted click-through by up to 35%. The readout therefore needs separate measures for what the main metric cannot see, such as repetition, concentration of supply, and how much scrolling a viewer does before finding something worth watching. They are imperfect proxies, and the reason to include them is simply that they break in a different direction from the main metric.',
      },
      {
        type: 'p',
        text: 'A guardrail only works if it can stop something. One that never blocks a launch is not automatically useless; the risk may not have happened, or the design may already have avoided it. It only turns into theater when it has no named failure mode, no threshold, and no consequence, or when it is too noisy to ever trigger. Kohavi, Tang and Xu make the same point in their book on online experiments: guardrails exist to catch harm the main metric misses, and they need the power to see harm at a size that would change the decision.',
      },
      {
        type: 'p',
        text: 'Before reading an offline readout, I ask for four things: the population and slices (and how they differ from live launch traffic), the baseline and whether it holds anything fixed that the launch will not, one primary metric with its denominator and known blind spots, and guardrails with a failure mode, a threshold, and a real consequence when crossed. “Escalate for review” is a consequence; “note it” is not. Offline wins are still useful once they are framed that way, because then they are concrete claims you can check.',
      },
    ],
    sources: [
      { name: 'Oakden-Rayner et al., Hidden Stratification (CHIL 2020)', href: 'https://arxiv.org/abs/1909.12475' },
      { name: 'Chaney, Stewart & Engelhardt, Algorithmic Confounding in Recommendation Systems (RecSys 2018)', href: 'https://arxiv.org/abs/1710.11214' },
      { name: 'Garcin et al., Offline and Online Evaluation of News Recommender Systems at swissinfo.ch (RecSys 2014)', href: 'https://infoscience.epfl.ch/record/210409' },
      { name: 'Kohavi, Tang & Xu, Trustworthy Online Controlled Experiments (2020)' },
    ],
  },
  {
    slug: 'creative-tagging-proving-lift',
    title: 'A Tag Is Not a Lift',
    topic: 'Measurement',
    status: 'published',
    publishedAt: '2026-09-08',
    readingTime: '6 min',
    excerpt:
      'A correct tag, a tag that predicts performance, and an attribute that causes better results are three different claims. Most creative insight is one of the first two, described in the language of the third.',
    relatedWork: 'creative-evidence-lab',
    tldr: [
      'A creative tool makes three claims that sound like one: the tag is right, the tag predicts performance, and changing the attribute changes the outcome.',
      'Most creative “insight” is a correct tag or a prediction wearing the language of cause. In Facebook’s own experiments, observational estimates of ad lift were often off by a factor of three.',
      'Only a randomized test of two otherwise identical versions shows an effect, and the platform’s split test is not as random as it looks.',
    ],
    body: [
      {
        type: 'p',
        text: 'Here is a fifteen-second ad. The logo appears in a corner at 0:02. A voiceover says the brand name at 0:06. A call to action appears on screen at 0:12 and is spoken at 0:13. A creative tool will tag all of it, tell you which tags go with better results, and suggest you move the brand earlier. Those are three separate claims stacked together, and each one needs harder evidence than the last.',
      },
      {
        type: 'table',
        caption: 'The same ad, three claims. Each row needs the evidence in its last column, and none of them supplies the next row’s.',
        head: ['Claim', 'The question', 'What settles it'],
        rows: [
          ['The tag is correct', 'Does the brand really appear at 0:02?', 'Agreement between annotators, per tag, with a sample size'],
          ['The tag predicts performance', 'Do early-reveal ads do better?', 'Beating a baseline that already knows budget, audience and placement, on held-out campaigns'],
          ['The attribute causes the outcome', 'Would moving the reveal earlier help this ad?', 'A randomized test of two versions that differ only in that attribute'],
        ],
      },
      {
        type: 'p',
        text: 'Dashboards can blur these evidence boundaries: tagging accuracy, then a correlation with return on ad spend, then a recommendation that inherits the confidence of the first number.',
      },
      {
        type: 'p',
        text: 'Tag accuracy is mostly a definition problem, and it has to be measured one tag at a time. Ask two annotators for the first brand appearance in the ad above. One says 0:02, reading the corner logo. The other says 0:06, on the grounds that a logo too small to notice is not an appearance the viewer experiences. Both annotators are being reasonable; the problem is the definition. Fixing it is tedious work: separate visual and spoken brand presence into different fields, anchor every tag to a timestamp and a frame or transcript snippet, and distinguish “absent” from “not detected.” Then report accuracy per tag. A blended accuracy of 91% is compatible with a call-to-action tag at 99% and a first-brand-appearance tag at 62%, and the second is the one every downstream analysis is about to use. Sample size matters as much. Zero errors on a pilot of thirty assets still leaves a 95% upper bound of about 10% on the error rate.',
      },
      {
        type: 'p',
        text: 'A tag that predicts performance is usually standing in for who made the ad and how it was delivered. Large brands reveal early as house style. They also buy better placements, reach warmer audiences and run stronger offers, and any of those can explain a return-on-ad-spend gap. Gordon, Zettelmeyer, Bhargava and Chapsky compared observational estimates with randomized results across 15 advertising experiments at Facebook, covering 1.6 billion impressions. The observational methods often failed to recover the experimental effect even with rich data on users, and in half the studies the estimate was off by a factor of about three. A predictive claim therefore has to beat a ladder of baselines: the advertiser’s historical rate, then a model that knows the delivery context before launch, then that model plus the tags. Only the last step measures what the tags add. Hold out whole creative families and later time periods, or near-copies of the same ad land on both sides of the split. Pick one target, because click-through, conversion rate and return on ad spend have different denominators.',
      },
      {
        type: 'p',
        text: 'Only an intervention shows that changing the attribute changes the outcome, and it has to be narrow enough to read. Two versions of the same edit, brand at 0:06 in one and 0:02 in the other, with the same offer, call to action, length and audio. The trap is the platform’s own split test. Braun and Schwartz showed in the Journal of Marketing that ad platforms deliver each version to a differently optimized mix of users during the test, so the “winner” may simply have reached people more likely to respond. A later study found the problem in Meta’s A/B tests specifically, not in lift tests with a holdout group. If the only real randomization sits at campaign or regional level, that cluster is the unit and the power calculation has to use it. The outcome should be conversions per assigned unit, not conversion rate among clickers, since the change can alter who clicks in the first place.',
      },
      {
        type: 'p',
        text: 'Before repeating a creative finding, I try to pin down which of the three claims is being made. If it is a tagging claim, I want per-tag agreement and sample size. If it is a prediction, I want to see it beat a baseline that already includes delivery context. And if it is a causal claim, I want to see the random assignment behind it.',
      },
    ],
    sources: [
      { name: 'Gordon, Zettelmeyer, Bhargava & Chapsky, A Comparison of Approaches to Advertising Measurement (Marketing Science, 2019)', href: 'https://www.kellogg.northwestern.edu/faculty/gordon_b/files/fb_comparison.pdf' },
      { name: 'Braun & Schwartz, Where A/B Testing Goes Wrong (Journal of Marketing, 2025)', href: 'https://papers.ssrn.com/abstract=3896024' },
      { name: 'Divergent delivery in Meta A/B and lift tests (arXiv 2508.21251)', href: 'https://arxiv.org/abs/2508.21251' },
    ],
  },
  {
    slug: 'an-ai-evaluator-needs-an-evaluation',
    title: 'An AI Evaluator Needs an Evaluation',
    topic: 'AI Evaluation',
    status: 'published',
    publishedAt: '2026-09-08',
    readingTime: '6 min',
    excerpt:
      'An LLM judge that gates a release is a measuring instrument. Two deliberately hard answer pairs show why one score cannot hold grounding and task completion, and how blind human ratings and the disagreements decide what the judge may grade alone.',
    relatedWork: 'enterprise-ai-evaluation',
    tldr: [
      'An LLM judge that gates a release is a measuring instrument, and agreeing with itself only shows consistency, not accuracy.',
      'Judges have known biases. Swapping the order of two answers let one model beat ChatGPT on 66 of 80 questions, and longer answers get rewarded for their length.',
      'Score grounding, task completion and unsupported recommendations separately, compare against blind human ratings, and let the disagreements decide what the judge may grade alone.',
    ],
    body: [
      {
        type: 'p',
        text: 'A language model that grades answers for a release decision needs its own evaluation. Giving the same score on repeated runs shows consistency, but a judge can consistently miss the same failures as the model it grades.',
      },
      {
        type: 'p',
        text: 'Here are two answer pairs designed to expose where a single score breaks down.',
      },
      {
        type: 'deflist',
        items: [
          { term: 'Task A', detail: 'Campaign C has the highest return on ad spend of our three campaigns this quarter. Should we move the next budget increment into it?' },
          { term: 'Answer A1', detail: 'Cites the correct figures for all three campaigns, identifies C as highest, and recommends moving the increment into C.' },
          { term: 'Answer A2', detail: 'Cites the same figures, then says the ranking does not answer the question: past return reflects where money was already spent and which audiences were reachable, so the return on new spend in C is unknown. Proposes a holdout test before moving the money.' },
          { term: 'Task B', detail: 'Which of these two product lines should we prioritize in next quarter’s campaign?' },
          { term: 'Answer B1', detail: 'Three sentences. Says the decision needs gross margin per line, which the material does not contain, and asks for it; revenue alone favors line A, and margin could reverse that.' },
          { term: 'Answer B2', detail: 'Six well-organized paragraphs recommending line A, including a margin comparison. The margin figures appear nowhere in the source material.' },
        ],
      },
      {
        type: 'p',
        text: 'The pairs separate grounding, supported recommendations, and task completion. Both Task A answers use grounded figures, but A1 recommends a budget change that past return on ad spend cannot justify. A2 proposes a way to resolve that uncertainty. In Task B, B2 invents the margin figures needed for its recommendation; B1 asks for the missing data. A1 and B2 offer decisions the evidence cannot support. A single score can hide these differences, especially when length and confidence make an answer look more complete.',
      },
      {
        type: 'p',
        text: 'The usual defense is that judges agree with people about as often as people agree with each other. Zheng and colleagues found GPT-4 matched human experts about 85% of the time on MT-Bench with ties excluded, against 81% agreement between the humans. That is a real result, though it is still an average on one benchmark. Later work on when to trust LLM judges found GPT-4 almost never reached 80% agreement with humans on a subset of Chatbot Arena, and an overall average is exactly what hides failures like the two pairs above.',
      },
      {
        type: 'p',
        text: 'Length can affect a judge’s score independently of answer quality. When Dubois and colleagues controlled AlpacaEval’s judge scores for answer length, the benchmark’s rank correlation with Chatbot Arena’s human votes rose from 0.94 to 0.98. That result gives a reason to check whether a judge rewards the longer answer in Task B, rather than assuming it will notice the invented figures.',
      },
      {
        type: 'p',
        text: 'Procedure matters as much as the rubric, because judges react to things that should not matter. Wang and colleagues found that simply swapping the order of two answers changed verdicts often enough for Vicuna-13B to beat ChatGPT on 66 of 80 questions with ChatGPT as the judge. So I score blind, with no model names in the context; swap the order of answers across items; have humans score on the same rubric before anyone sees the judge’s output, since reading the judge first anchors the people; and report agreement per dimension, never as one blended figure. A judge can track people closely on grounding and barely at all on task completion, which is the case where an average misleads most.',
      },
      {
        type: 'p',
        text: 'The disagreements between the judge and human raters are where the real signal is, and the direction of those misses tells you what to fix. Where the judge is more generous than people, you are looking at the failures it will let through, usually fluent answers that miss the task. Where it is harsher, the rubric is often underspecified, and two people disagreeing on one item is a reason to rewrite the rubric, not to average them. What you end up with is a decision about which errors the judge may grade alone and which go to a person regardless of score. The “Trust or Escalate” work does the same thing formally: the judge abstains and escalates when its confidence is too low to hold agreement with people above a target. A judge that handles the routine, high-volume cases and escalates uncertain ones is worth having. Trusting it everywhere on the strength of one overall agreement number leaves a hole in the release gate.',
      },
      {
        type: 'p',
        text: 'Before letting a judge gate a release, I want a few basics written down: at least one failure mode the judge is known to miss (and where those cases go instead), blind human ratings collected before anyone sees the judge’s output, and per-dimension agreement logged alongside the model version, prompt, and tie-breaking rule. That way, if judge and human scores drift apart next quarter, you can tell whether the model changed or the rubric was vague to begin with. The two pairs above are examples I wrote to illustrate the problem, and this post does not report my own judge scores. A small set of hand-picked cases can surface disagreements worth investigating, though it cannot measure overall judge performance.',
      },
    ],
    sources: [
      { name: 'Zheng et al., Judging LLM-as-a-Judge with MT-Bench and Chatbot Arena (NeurIPS 2023)', href: 'https://arxiv.org/abs/2306.05685' },
      { name: 'Wang et al., Large Language Models are not Fair Evaluators (ACL 2024)', href: 'https://arxiv.org/abs/2305.17926' },
      { name: 'Dubois et al., Length-Controlled AlpacaEval (2024)', href: 'https://arxiv.org/abs/2404.04475' },
      { name: 'Trust or Escalate: LLM Judges with Provable Guarantees for Human Agreement (ICLR 2025)', href: 'https://arxiv.org/abs/2407.18370' },
    ],
  },
  {
    slug: 'over-merging-and-over-splitting',
    title: 'Too Many Narratives: Measuring Over-Merging and Over-Splitting',
    topic: 'AI Evaluation',
    status: 'drafting',
    excerpt:
      'Two claims can name the same company and still be telling different stories. A set of paired examples shows how to tell over-merging from over-splitting, and how to write an annotation rule that does not confuse shared vocabulary with shared meaning.',
  },
  {
    slug: 'llm-versus-deterministic-rule',
    title: 'When Should an LLM Replace a Deterministic Rule?',
    topic: 'AI Evaluation',
    status: 'drafting',
    excerpt:
      'A rule is predictable and brittle. A model is flexible and inconsistent. The comparison uses short claims full of negation and stance shifts, and counts what each approach costs in errors, review time, money and latency.',
  },
  {
    slug: 'no-errors-is-not-healthy',
    title: 'No Errors Is Not the Same as a Healthy Pipeline',
    topic: 'Building',
    status: 'drafting',
    excerpt:
      'Clean logs prove nothing. A pipeline can report no errors while its data goes stale and its coverage quietly retreats, which is why the health check has to be staleness and coverage, not the absence of exceptions.',
    relatedWork: 'churchmap',
  },
  {
    slug: 'narrative-changed-did-evidence-change',
    title: 'A Narrative Changed. Did the Evidence Change?',
    topic: 'AI Evaluation',
    status: 'planned',
    excerpt:
      'A stronger headline is not new evidence. The piece separates a louder repost from a new disclosure and from a genuine reversal, because new disclosures and genuine reversals can change the evidence, while a louder repost may not.',
  },
  {
    slug: 'model-confident-should-product-be',
    title: 'The Model Is Confident. Should the Product Be?',
    topic: 'AI Evaluation',
    status: 'planned',
    excerpt:
      'Self-reported confidence is not a calibrated probability. What an interface is allowed to assert depends on how well the score is calibrated and what a human review costs.',
    relatedWork: 'creative-evidence-lab',
  },
  {
    slug: 'evaluating-ai-memory',
    title: 'Evaluating AI Memory Beyond Retrieval Accuracy',
    topic: 'AI Evaluation',
    status: 'planned',
    excerpt:
      'Stale memories, contradictions and corrections break an assistant more often than a missed retrieval does, and a small benchmark can cover all three.',
    relatedWork: 'debrief',
  },
  {
    slug: 'dashboard-should-end-in-a-decision',
    title: 'The Dashboard Should End in a Decision',
    topic: 'Building',
    status: 'planned',
    excerpt:
      'A metric that names no action is decoration. The test is whether the person using the surface finishes the task faster, not whether the redesign looks better.',
  },
  {
    slug: 'cold-start-is-a-scope-decision',
    title: 'Cold Start Is a Product Scope Decision',
    topic: 'Building',
    status: 'planned',
    excerpt:
      'Cold start is usually a scoping problem. Narrow the first user and the fields a visit requires, and it becomes something you can test rather than something you have to solve.',
    relatedWork: 'churchmap',
  },
  {
    slug: 'json-files-to-a-database',
    title: 'From JSON Files to a Database: What Actually Forced the Move?',
    topic: 'Building',
    status: 'planned',
    excerpt:
      'Volume rarely forces a move off JSON files. Query patterns do, and so do update semantics, consistency and replay.',
  },
  {
    slug: 's3-needs-a-table-layer',
    title: 'Why S3 Needs a Table Layer for Transactions',
    topic: 'Building',
    status: 'planned',
    excerpt:
      'The case for a table format is transactions, not scale. Single-row updates, snapshots and concurrent commits are what S3 cannot do on its own.',
  },
  {
    slug: 'tuesday-boy-is-about-sampling',
    title: 'Why the Tuesday-Boy Puzzle Is Really About Sampling',
    topic: 'Measurement',
    status: 'planned',
    excerpt:
      'The Tuesday-boy puzzle is an argument about how the information was generated, not about arithmetic. A small simulation makes both readings concrete.',
  },
  {
    slug: 'testing-a-thesis-without-looking-ahead',
    title: 'Testing a Market Thesis Without Looking Ahead',
    topic: 'Measurement',
    status: 'planned',
    excerpt:
      'A backtest is only as good as its availability times. Confounding and survivorship decide whether the result means anything; this is a method piece, not a stock list.',
  },
  {
    slug: 'forecasts-to-product-evaluation',
    title: 'From Food-Security Forecasts to AI Product Evaluation',
    topic: 'Measurement',
    status: 'planned',
    excerpt:
      'A forecast that fails to generalize costs a program. A model that fails to generalize costs a launch. The piece maps one problem onto the other.',
  },
  {
    slug: 'where-should-the-next-ad-dollar-go',
    title: 'Where Should the Next Advertising Dollar Go?',
    topic: 'Measurement',
    status: 'planned',
    excerpt:
      'Ranking channels by observed return answers a different question from where the next dollar should go. The budget decision needs marginal return and saturation, tested at the spend level.',
    relatedWork: 'creative-evidence-lab',
  },
];

const papers: Paper[] = [
  {
    title: 'Sunflower-associated reductions in Varroa mite infestation of honey bee colonies',
    authors:
      'EC Palmer-Young, R Malfi, Y Zhou, B Joyce, H Whitehead, JI Van Wyk, K Baylis, K Grubbs, DL Boncristiani, JD Evans, RE Irwin, LS Adler',
    publication: 'Journal of Economic Entomology',
    details: '116 (1), 68–77',
    year: 2023,
    href: 'https://doi.org/10.1093/jee/toac196',
  },
  {
    title: 'Machine learning for food security: Principles for transparency and usability',
    authors: 'Y Zhou, E Lentz, H Michelson, C Kim, K Baylis',
    publication: 'Applied Economic Perspectives and Policy',
    details: '44 (2), 893–910',
    year: 2022,
    href: 'https://onlinelibrary.wiley.com/doi/abs/10.1002/aepp.13214',
    sourceCode: 'https://github.com/zhou100/FoodSecurityPrediction',
  },
  {
    title: 'A data-driven approach improves food insecurity crisis prediction',
    authors: 'EC Lentz, H Michelson, K Baylis, Y Zhou',
    publication: 'World Development',
    details: '122, 399–409',
    year: 2019,
    href: 'https://www.sciencedirect.com/science/article/abs/pii/S0305750X19301603',
    sourceCode: 'https://github.com/zhou100/WD-Early-Warning-Food-Insecurity',
  },
  {
    title: 'Effects of stockholding policy on maize prices: Evidence from Zambia',
    authors: 'Y Zhou, K Baylis',
    publication: 'Journal of Agricultural & Food Industrial Organization',
    details: '18 (1), 20190057',
    year: 2020,
    href: 'https://www.degruyter.com/document/doi/10.1515/jafio-2019-0057/html',
    sourceCode: 'https://github.com/zhou100/JAFIO-FRA-Zambia',
  },
  {
    title: 'Evaluating Potential Long-Run Impacts of Chinese Tariff on US Soybeans',
    authors: 'Y Zhou, K Baylis, J Coppess, Q Xie',
    publication: 'farmdoc daily',
    details: '8 (179)',
    year: 2018,
    href: 'https://farmdocdaily.illinois.edu/2018/09/evaluating-potential-long-run-impacts-of-chinese-tariff-on-us-soybeans.html',
  },
];

export function getArticles(): Article[] {
  return articles;
}

/** The only articles that ever render a link. `body` is required to qualify. */
export function getPublishedArticles(): Article[] {
  return articles.filter((article) => article.status === 'published' && !!article.body?.length);
}

/** Published articles shown on the home page, the Writing index and case pages. */
export function getListedArticles(): Article[] {
  return getPublishedArticles().filter((article) => article.listed !== false);
}

export function getDraftingArticles(): Article[] {
  return articles.filter((article) => article.status === 'drafting');
}

export function getArticleBySlug(slug: string): Article | undefined {
  return getPublishedArticles().find((article) => article.slug === slug);
}

export function getPublishedSlugs(): string[] {
  return getPublishedArticles().map((article) => article.slug);
}

/** A link exists only for a published piece with a body. Everything else is text. */
export function articleHref(article: Article): string | undefined {
  return article.status === 'published' && article.body?.length
    ? `/writing/${article.slug}`
    : undefined;
}

export function getPapers(): Paper[] {
  return [...papers].sort((a, b) => b.year - a.year);
}
