# Fiduciary: Human-AI Evidence Review Research

**Research date:** 2026-11-25  
**Purpose:** Continue the research pass interrupted by the prior session limit; challenge Fiduciary's direction using cognition, legal evidence review, human-AI collaboration, practitioner workflows, adjacent products, and comparable winners.  
**Method:** Ten source pages reviewed in Chrome, one page at a time. Earlier direct practitioner discussions from the saved Reddit research are cited as prior-session evidence, not counted among these ten.

## Executive Finding

Keep Fiduciary in litigation, but sharpen it from an **Evidence Map plus privacy gate** into a **source-first deposition verification workspace**. Its main job is to make omissions, contradictory testimony, and unresolved evidence cheap to find before a polished narrative anchors the reviewer.

The privacy boundary remains necessary for the hackathon, but is not differentiated by itself. Current PII-Zero submissions already claim local redaction, a pre-send gate, cloud analysis, local restoration, receipts, cross-document support, a Chrome extension, and Android. Everlaw's deposition workflow already covers transcripts, testimony extraction, facts, timelines, evidence, and team collaboration. Fiduciary should not compete on feature count or generic summarization.

The strongest product opportunity in this pass is a **review surface that shows what supports a finding, what conflicts with it, and what has not been accounted for**, with direct source navigation and low-effort correction. Avoid asking a lawyer to type a justification for every AI suggestion: a large human-AI review experiment found that extra correction effort reduced corrections and increased acceptance of incorrect suggestions.

## Ten Sources

1. **Romeo & Conti, 2025, “Exploring automation bias in human-AI collaboration.”** [Springer article](https://link.springer.com/article/10.1007/s00146-025-02422-7). Systematic review of 35 experimental studies, totaling 19,774 participants, across 2015-2025. Trust, task complexity, time pressure, verification burden, expertise, AI literacy, and advice order interact. Explanations alone often do not improve decision accuracy; forcing functions can reduce reliance on incorrect advice, but add effort and can disproportionately benefit people with higher need for cognition. **Limit:** the evidence base is heterogeneous and heavily weighted toward healthcare; legal practice is not well represented.

2. **Buçinca, Malaya & Gajos, 2021, “To Trust or to Think.”** [ACM DOI](https://doi.org/10.1145/3449287) | [Open arXiv text](https://arxiv.org/html/2102.09692v1). Controlled experiment with 199 participants. Cognitive forcing reduced over-reliance on wrong AI advice relative to simple explanations, but the most effective conditions were rated less favorably; participants with higher need for cognition benefited more. **Implication:** use selective, task-relevant friction, not a mandatory typed rationale on every finding. **Limit:** proxy task, not lawyers or deposition review.

3. **Kleider-Offutt, Clevinger & Bond, 2016, “Working memory and cognitive load in the legal system.”** [APA record](https://doi.org/10.1016/j.jarmac.2016.04.008). Review across police decisions, interrogations, and juror decisions; overload can reduce controlled processing and undermine decision reliability. The authors explicitly note that most studies were laboratory-based and call for field studies. **Implication:** minimize interface overhead and make evidence inspection navigable. **Limit:** not a study of modern legal-AI tools or attorney transcript workflows.

4. **Pennington & Hastie, 1992, “Explaining the Evidence: Tests of the Story Model.”** [APA record](https://doi.org/10.1037/0022-3514.62.2.189). Across three experiments, story-construction ease affected verdict judgments and credibility evidence; story completeness mattered when participants used story construction. Global end-of-case judgments followed the story model more than Bayesian or linear updating, while item-by-item judgments followed linear anchor-and-adjust models. **Implication:** an AI-written coherent narrative can make gaps feel resolved; put source coverage and alternatives ahead of narrative polish. **Limit:** mock juror research does not directly establish how litigators review transcripts.

5. **Vaccaro, Almaatouq & Malone, 2024, “When combinations of humans and AI are useful.”** [Nature Human Behaviour](https://www.nature.com/articles/s41562-024-02024-1). Preregistered systematic review/meta-analysis of 106 experiments and 370 effect sizes. Human-AI teams performed below the better individual agent on average (Hedges' g = -0.23); losses were concentrated in decision tasks, while creation tasks showed a different pattern. Combining agents is not automatically complementary. **Implication:** define Fiduciary as a source-grounded creation/organization tool, not an AI decision-maker, and measure whether review actually improves coverage or error detection. **Limit:** studies predate much current GenAI use and span diverse tasks.

6. **Han et al., 2026, “Reimagining Legal Fact Verification with GenAI.”** [CHI/arXiv full text](https://arxiv.org/html/2602.06305v2) | [DOI](https://doi.org/10.1145/3772318.3791088). Semi-structured interviews with 18 experienced non-litigation lawyers. Verification was iterative, cross-source, and interpretive; lawyers described fragmented records, inconsistent disclosures, expertise gaps, and time pressure. They used GenAI for orientation, routine drafting, and search preparation, with professional verification retained. **Implication:** treat verification as continuing sensemaking, not a one-time “AI checked it” badge. **Limit:** small sample and non-litigation practice; transfer to deposition litigators is a hypothesis.

7. **Beck, Eckman, Kern & Kreuter, 2026, “Bias in the Loop.”** [Harvard Data Science Review](https://hdsr.mitpress.mit.edu/pub/nrcn4h7d). Randomized task with 2,784 participants checking AI-extracted greenhouse-gas values. Requiring people to type a corrected value reduced corrections and increased acceptance of wrong suggestions; general pro-AI attitudes predicted weaker review more than demographics. Early AI accuracy impressions and bonus incentives did not materially change performance. **Implication:** keep correction actions cheap (accept, reject, mark unresolved, open source); do not add text entry between spotting an error and correcting it. **Limit:** crowdworkers verifying tables, not legal professionals.

8. **PII-Zero, current #BuildHybridAI submission.** [Devpost entry](https://devpost.com/software/devpost-buildhybridai-2026-31808). Entrant-reported features include local Gemini Nano scrubbing, an 18-category matcher, pre-send gate, local restoration, audit receipt, multi-file vault, Chrome side panel, and Android app. **Implication:** privacy airlock, receipt, and multi-platform surface are visibly occupied competition territory. **Limit:** all implementation, quality, and privacy guarantees on the page are entrant claims and were not independently tested in this pass.

9. **Chrome for Developers, 2025 Built-in AI Challenge winners.** [Official winner report](https://developer.chrome.com/blog/ai-challenge-winners-2025). The announced selection emphasized functionality, purpose, content, user experience, and technical execution; hybrid winners paired a clear user need with a clear reason for local/cloud inference. **Implication:** show a complete, concrete workflow and live hybrid value early; avoid pitching architecture as the product. This is a comparable event, not a prediction of #BuildHybridAI judging.

10. **Everlaw, “Introduction to Depositions on Everlaw,” updated 2026-11-10.** [Product documentation](https://support.everlaw.com/hc/en-us/articles/43716908407963-Introduction-to-Depositions-on-Everlaw). The product supports deposition preparation, transcript upload, annotation, testimony extraction, facts/timelines, and reuse across later depositions. **Implication:** a generic deposition workspace or evidence timeline is not novel; the differentiated claim must be about review quality, source traceability, and privacy-preserving interaction. **Limit:** vendor documentation describes product capability, not independent effectiveness.

## Cross-Source Synthesis

- **Narrative is useful and dangerous.** The Story Model explains how people assemble evidence into a coherent account; coherent presentation does not establish completeness. Keep every generated proposition anchored to spans, and visibly account for contradictions and gaps.
- **“Human in the loop” is not a control by itself.** Review quality depends on sequence, attention, effort, task difficulty, and the ability to inspect source material. Evidence review should be observable and practical, not a green approval badge.
- **Friction has a cost.** Independent first impressions can reduce anchoring in some AI tasks, but forcing functions lower acceptance and may privilege users who already enjoy effortful analysis. Use optional or targeted prompts on ambiguous/high-impact findings; do not make reviewers write an essay before every correction.
- **Make correction cheaper than compliance.** When correction requires extra work, users are less likely to correct. Provide one-action dispositions and direct span navigation; allow notes as optional context.
- **Differentiation is a narrow intersection.** Generic privacy masking is crowded. Broad deposition management is mature. The credible wedge is a deposition-specific evidence review where each proposed point has exact source coordinates, supporting and conflicting testimony, speaker context, and a visible “not covered / unresolved” state.
- **Be cautious about transfer.** Several cognitive findings concern mock jurors, healthcare decision tasks, or crowdsourced annotation. They motivate design hypotheses; they do not prove the same effect sizes or behavior for practicing litigators.

## Product Direction for Implementation

**Working product statement:** Fiduciary helps litigators check a deposition review without letting a polished AI summary hide missing or conflicting testimony. Every proposed finding is paired with source spans; the reviewer can inspect supporting, contrary, and unaccounted testimony before accepting it.

For the first client-side core slice:

- Keep one clearly synthetic, line-numbered transcript local.
- Define stable page/line/speaker spans and verify quotes deterministically.
- Represent a finding separately from its source spans; support evidence for, against, context, and unresolved coverage.
- Make review actions one-click; do not require written rationales by default.
- Avoid a single story-first summary as the primary surface, numeric risk scores, and claims that a model found “the truth.”
- Preserve the previous privacy gate requirements: no raw transcript in cloud requests, explicit sanitized preview, bounded attack probe, and fail-closed behavior.

This refines, rather than erases, `FIDUCIARY_MVP_SCOPE.md`. The initial scope's Evidence Map is retained, but the primary distinction is now **coverage and contradiction-aware verification**, not a digest.

## Previously Collected Practitioner Evidence

The prior-session archive and `FIDUCIARY_RESEARCH_2026-11-25.md` contain direct, logged-in Reddit threads from `r/LawFirm`, `r/Lawyertalk`, `r/paralegal`, and `r/legaltech`. Those posts describe wrong page/line references, omissions that are costly to detect, manual anonymization, and human review remaining necessary. Treat these as practitioner anecdotes, not representative estimates. Reddit blocked this browser session during the current pass; the earlier captures were preserved locally.

## Next Research Questions

- Test the refined review workflow with litigators/paralegals before claiming that the interaction is novel or saves review time.
- Find an appropriately licensed synthetic/public deposition excerpt with stable page/line coordinates.
- Measure correction time, citation resolution, unrepresented spans, and false accept/reject rates in the synthetic fixture.
- Re-check current #BuildHybridAI entries and submission requirements before public launch; competitor pages and rules may change.
