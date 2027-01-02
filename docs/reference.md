[CALMness](../README.md) › [Docs](README.md) › Reference

# Reference

The research and standards behind CALMness, what each one shows, and where the evidence is thin.

**How this was used:** these sources were found by web search and used from their abstracts, extracts and summaries. The papers were not read in full. Read the original before relying on a detail.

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
| Findlater, L. & McGrenere, J. (2004). [A Comparison of Static, Adaptive, and Adaptable Menus](https://www.cs.ubc.ca/labs/edapt/papers/findlater2004.pdf). CHI 2004. | With 27 people, a menu that rearranged itself was slower than a fixed one. 15 preferred the menu they arranged themselves, using arrow buttons. | Pins chosen by the person, sorted by them, never moved for them: [All menu](components/AllMenu.md) |
| Scarr, J., Cockburn, A. & Gutwin, C. (2013). [Supporting and Exploiting Spatial Memory in User Interfaces](https://doi.org/10.1561/1100000046). Foundations and Trends in HCI. | A review: knowing where a control is lets people use it fluidly. | Places keep their position; the sidebar returns to its first level: [All menu](components/AllMenu.md) |
| Gutwin, C., van der Kamp, M., Storring, J., Cockburn, A. & Phillips, C. (2020). [Testing the Limits of the Spatial Approach](https://graphicsinterface.org/wp-content/uploads/gi2020-22.pdf). Graphics Interface 2020. | With 700 items, a layout that never moved was faster for going back to something, though overall times were similar. | The same |
| Larson, K. & Czerwinski, M. (1998). [Web Page Design: Implications of Memory, Structure and Scent for Information Retrieval](https://www.microsoft.com/en-us/research/publication/web-page-design-implications-memory-structure-scent-information-retrieval/). CHI 1998. | More depth slowed searching, and a middle ground beat the broadest layout. | One extra level at most, never two: [All menu](components/AllMenu.md) |
| Parhi, P., Karlson, A. K. & Bederson, B. B. (2006). [Target Size Study for One-Handed Thumb Use on Small Touchscreen Devices](https://www.microsoft.com/en-us/research/?p=155150). MobileHCI 2006. | Targets of 9.2 mm for single taps and 9.6 mm for repeated ones are large enough for a thumb. | 44px handles and arrows for a finger: [All menu](components/AllMenu.md) |
| Myers, C., Furqan, A., Nebolsky, J., Caro, K. & Zhu, J. (2018). [Patterns for How Users Overcome Obstacles in Voice User Interfaces](https://doi.org/10.1145/3173574.3173580). CHI 2018. | When voice fails, people guess at commands more than they look for help. | Every control answers to the name shown: [Voice commands](components/VoiceCommands.md) |

## Industry studies

Usability research by practitioners, not peer-reviewed.

| Source | What it says | Used for |
|---|---|---|
| Nielsen Norman Group. [Hamburger Menus and Hidden Navigation Hurt UX Metrics](https://www.nngroup.com/articles/hamburger-menus/) ([method](https://www.nngroup.com/articles/hidden-navigation-methodology/)) | With 179 people, hiding the main navigation cut discoverability almost in half. | Home, Ask and All always in sight; All as a sidebar on wide screens: [All menu](components/AllMenu.md) |
| Nielsen Norman Group. [Intelligent Assistants Have Poor Usability](https://www.nngroup.com/articles/intelligent-assistant-usability/) | With 17 people, voice worked well only for simple questions with short answers. | Voice first, never voice only |
| Nielsen Norman Group. [Mobile Subnavigation](https://www.nngroup.com/articles/mobile-subnavigation/) | Compares four ways to show a second level on a phone. | All's second level slides in |
| Nielsen, J. [AI: First New UI Paradigm in 60 Years](https://www.nngroup.com/articles/ai-paradigm/) | An opinion piece: people state the outcome, not the steps. | Ask as the main way to move |
| Laubheimer, P. (2021). Nielsen Norman Group. [Left-Side Vertical Navigation on Desktop](https://www.nngroup.com/articles/vertical-nav/) | Keep desktop navigation visible. Icons alone suit only apps used daily, where names show by default and hiding them is a choice. | The folded sidebar keeps names, and folding is the person's choice: [All menu](components/AllMenu.md) |
| Nielsen Norman Group. [Icon Usability](https://www.nngroup.com/articles/icon-usability/) | Navigation icons need a text label that is always visible, not one shown on hover. | The same |
| Laubheimer, P. (2020). Nielsen Norman Group. [Drag-and-Drop: How to Design for Ease of Use](https://www.nngroup.com/articles/drag-drop/) | Show a handle, lift the item, move the others aside in about 100 ms, and offer a precise alternative. On touch, drag only when people expect it. | Sorting pins: [All menu](components/AllMenu.md). [Dashboards](patterns/dashboard.md) |

## Standards

| Standard | What it asks | Used for |
|---|---|---|
| WCAG 2.2, [2.5.8 Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html), level AA | 24 by 24 CSS pixels, with exceptions | The floor for a mouse |
| WCAG 2.2, [2.5.5 Target Size (Enhanced)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced.html), level AAA | 44 by 44 CSS pixels, with exceptions | The size for a finger: [Density](components/Density.md) |
| WCAG 2.2, [2.5.3 Label in Name](https://www.w3.org/WAI/WCAG22/Understanding/label-in-name.html), level A | The accessible name contains the visible text | [Voice commands](components/VoiceCommands.md) |
| WCAG 2.2, [2.5.7 Dragging Movements](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html), level AA | Anything done by dragging can also be done with taps or clicks. Keys alone don't count. | Arrows beside the drag handle: [All menu](components/AllMenu.md) |
| WAI-ARIA Authoring Practices, [Combobox pattern](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/) | Roles and keys for a searchable list | [Combobox](components/Combobox.md) |

## Where the evidence is thin

- **Second-level menus are disputed.** Smashing Magazine's [Designing Navigation for Mobile](https://www.smashingmagazine.com/2022/11/navigation-design-mobile-ux/) argues that accordions usually work better than slide-in menus. All slides in.
- **The font is not proven better.** Atkinson Hyperlegible was chosen for its distinct letters, not on a study. In [one reader survey](https://github.com/thibaudcolas/readability-group-survey) of 20 fonts it scored 62%, behind SF Pro at 69%.
- **No study of folding sidebars was found.** The choice is inferred from studies of hidden menus and of icons.
- **Returning a menu to its first level is a judgement.** Research favours places that stay put, but none of these sources tests this behaviour.
- **Small samples.** The voice assistant, dashboard, menu and driving studies had 17, 20, 27 and 32 people.

## Our own judgement, not research

Change these when real use says otherwise:

- Talk button: 60px to lock, 80px to cancel, 350ms for a tap, 4 seconds for the Listening message, 30 seconds for the longest hold.
- Sidebar: 80px when folded, every icon in the same place as when open, and the arrow halfway down the edge.
- Dashboards: 4, 6 and 8 columns, cards up to 3 × 3, and 200ms for a card to glide into place.
- Pins: five shown before "All pins"; a page is offered after five opens.
- Suggestions: a dismissal hides one for 30 days, and three hide it for good.
- How bar charts show their values on a phone.
- App accents and the overall look.

## Adding a source

Add the full citation and a link, say in one line what it found, and link the component it changed. If it disagrees with a choice made here, list it under "Where the evidence is thin".
