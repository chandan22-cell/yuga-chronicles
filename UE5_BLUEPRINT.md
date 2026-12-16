# Yuga Chronicles — Unreal Engine 5 Blueprint (Movie-Grade 3D)

## 1. Visual & Character Pipeline
- **Human Characters (Shri Rama, Lakshmana, Arjuna, Shri Krishna):** MetaHuman Creator (photorealistic skin, hair, eyes, facial expressions) + custom Indian silk dhoti/armour clothing in Marvelous Designer / Blender.
- **Environments:** Quixel Megascans (Indian sandstone temples, banyan forests, rocky ridges, riverbanks) with **Nanite** + **Lumen** real-time global illumination.
- **Divine Astras:** **Niagara** GPU particle systems for Agneyastra, Varunastra, and Brahmastra.

## 2. Core Systems (Strict Timeline Separation)
- **GameInstance (`UYugaGameInstance`):** Holds `EYugaTimeline::Treta` vs `EYugaTimeline::Dvapara` so Ramayana and Mahabharata levels, characters, and quests never mix.
- **Dharma Choice System (`UDharmaSubsystem`):** DataTable-driven `FDharmaChapter` structs mirroring `docs/src/dharmaStories.js`, tracking `Dharma`, `Tapas`, and `Prana` across branching dialogues.