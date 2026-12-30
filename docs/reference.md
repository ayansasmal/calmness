[CALMness](../README.md) › [Docs](README.md) › Reference

# Reference

The research and standards behind CALMness, what each one shows, and where the evidence is thin.

**How this was used:** these sources were found by web search and used from their abstracts and extracts. The papers were not read in full. Read the original before relying on a detail.

## Research papers

| Paper | What it found | Used for |
|---|---|---|
| Kirschthaler, P., Porcheron, M. & Fischer, J. E. (2020). [What Can I Say? Effects of Discoverability in VUIs on Task Performance and User Experience](https://nottingham-repository.worktribe.com/output/4632840/what-can-i-say-effects-of-discoverability-in-vuis-on-task-performance-and-user-experience). CUI 2020. | Voice users did better with help than without it, whether prompts came by themselves or on request. | [Suggestions](components/Suggestions.md) |
| Srinivasan, A., Dontcheva, M., Adar, E. & Walker, S. (2019). [Discovering Natural Language Commands in Multimodal Interfaces](https://doi.org/10.1145/3301275.3302292). IUI 2019. | Example commands shown in place help people find speech and use it. | Hints in context, never a tutorial: [Help people find things](patterns/finding-things.md) |
| Sagawa, H., Mitamura, T. & Nyberg, E. (2004). [A comparison of confirmation styles for error handling in a speech dialog system](https://www.isca-archive.org/interspeech_2004/sagawa04_interspeech.html). Interspeech 2004. | With no errors, one final check is preferred. After an error, a direct question is. | Confirming by risk (design direction) |
| Setlur, V., Battersby, S. E., Tory, M., Gossweiler, R. & Chang, A. X. (2016). [Eviza: A Natural Language Interface for Visual Analysis](https://doi.org/10.1145/2984511.2984588). UIST 2016. | A system for asking follow-up questions about a chart already on screen. | Editable filter chips (voice concept) |
| Chowdhury, I., Moeid, A., Hoque, E., Kabir, M. A., Hossain, M. S. & Islam, M. M. (2020). [Designing and Evaluating Multimodal Interactions for Facilitating Visual Analysis With Dashboards](https://doi.org/10.1109/ACCESS.2020.3046623). IEEE Access. | In a study of 20 people, speech plus pointing kept analysis flowing. | Voice alongside touch, never instead of it: [Voice commands](components/VoiceCommands.md) |
| Chen, J., Zhang, Y., Zhang, Y., Shao, Y. & Yang, D. (2025). [Generative Interfaces for Language Models](https://arxiv.org/abs/2508.19227). arXiv:2508.19227. | People preferred generated screens to chat replies. | Answering with real components, not chat text (voice concept) |
| Monk, C., Ayala, A., Yu, C. S. P., Fitch, G. M. & Gruber, D. (2026). [Visual and Cognitive Demands of a Large Language Model-Powered In-vehicle Conversational Agent](https://arxiv.org/abs/2601.15034). arXiv:2601.15034. | With 32 drivers, average glances stayed under the 2-second safety limit. | Car mode idea (not built) |
| Strayer, D. L., Cooper, J. M., Turrill, J., Coleman, J., Medeiros-Ward, N. & Biondi, F. (2013). [Measuring Cognitive Distraction in the Automobile](https://www.aaafoundation.org/measuring-cognitive-distraction-automobile). AAA Foundation for Traffic Safety. | Speech-to-text rated 3.06 for distraction, against 1.21 for the radio. | Car mode idea (not built) |

## Industry studies

Usability research by practitioners, not peer-reviewed.

| Source | What it says | Used for |
|---|---|---|
| Nielsen Norman Group. [Hamburger Menus and Hidden Navigation Hurt UX Metrics](https://www.nngroup.com/articles/hamburger-menus/) ([method](https://www.nngroup.com/articles/hidden-navigation-methodology/)) | With 179 people, hiding the main navigation cut discoverability almost in half. | Home, Ask and All always in sight; All as a sidebar on wide screens: [All menu](components/AllMenu.md) |
| Nielsen Norman Group. [Intelligent Assistants Have Poor Usability](https://www.nngroup.com/articles/intelligent-assistant-usability/) | With 17 people, voice worked well only for simple questions with short answers. | Voice first, never voice only |
| Nielsen Norman Group. [Mobile Subnavigation](https://www.nngroup.com/articles/mobile-subnavigation/) | Compares four ways to show a second level on a phone. | All's second level slides in |
| Nielsen, J. [AI: First New UI Paradigm in 60 Years](https://www.nngroup.com/articles/ai-paradigm/) | An opinion piece: people state the outcome, not the steps. | Ask as the main way to move |

## Standards

| Standard | What it asks | Used for |
|---|---|---|
| WCAG 2.2, [2.5.8 Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html), level AA | 24 by 24 CSS pixels, with exceptions | The floor for a mouse |
| WCAG 2.2, [2.5.5 Target Size (Enhanced)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced.html), level AAA | 44 by 44 CSS pixels, with exceptions | The size for a finger: [Density](components/Density.md) |
| WCAG 2.2, [2.5.3 Label in Name](https://www.w3.org/WAI/WCAG22/Understanding/label-in-name.html), level A | The accessible name contains the visible text | [Voice commands](components/VoiceCommands.md) |
| WAI-ARIA Authoring Practices, [Combobox pattern](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/) | Roles and keys for a searchable list | [Combobox](components/Combobox.md) |

## Where the evidence is thin

- **Second-level menus are disputed.** Smashing Magazine's [Designing Navigation for Mobile](https://www.smashingmagazine.com/2022/11/navigation-design-mobile-ux/) argues that accordions usually work better than slide-in menus. All slides in.
- **The font is not proven better.** Atkinson Hyperlegible was chosen for its distinct letters, not on a study. In [one reader survey](https://github.com/thibaudcolas/readability-group-survey) of 20 fonts it scored 62%, behind SF Pro at 69%.
- **Small samples.** The voice assistant, dashboard and driving studies had 17, 20 and 32 people.

## Our own judgement, not research

Change these when real use says otherwise:

- Talk button: 60px to lock, 80px to cancel, 350ms for a tap, 4 seconds for the Listening message, 30 seconds for the longest hold.
- Pins: five shown before "All pins"; a page is offered after five opens.
- Suggestions: a dismissal hides one for 30 days, and three hide it for good.
- How bar charts show their values on a phone.
- App accents and the overall look.

## Adding a source

Add the full citation and a link, say in one line what it found, and link the component it changed. If it disagrees with a choice made here, list it under "Where the evidence is thin".
