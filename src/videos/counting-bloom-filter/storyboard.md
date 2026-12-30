# Storyboard — Counting Bloom filter: a filter that can forget

Status: approved · a559e87e · 2026-12-26

## Brief
- Topic: Counting Bloom filters: how swapping bits for counters makes deletes possible, and what it costs
- Audience: developers preparing for system-design interviews who roughly know what a Bloom filter is (follow-up to the bloom-filter video)
- Key takeaway: Replace each bit with a small counter and a Bloom filter can delete, for about four times the memory, as long as you only remove what you really added.
- Format: portrait 9:16 (Shorts / Reels / TikTok)
- Length target: 57 s
- Style notes: playful (docs/style-playful.md); cast: the three hash characters h1 h2 h3 (pink, blue, purple); one 16-slot array stays in the same place from beat 1 to beat 5 and changes in place. Same names and slots as the playful bloom-filter video (alice 2, 7, 12 · dave 4, 7, 10 · carol 2, 4, 12), plus erin 2, 12, 14. New playful feature needed: array slots that show any count, not only 0 or 1
- Facts to verify: 4-bit counters are the usual choice and overflow is negligible (Fan et al. bound, 1.37 × 10^-15 × m; pdsa docs "Counting Bloom Filter", arXiv 1804.04777); 4 bits instead of 1 per slot = 4× the space at the same slot count, so 1 % errors goes from 9.6 to 38.4 bits per item (arithmetic on −ln p / (ln 2)²); removing a false positive causes false negatives (follows from the counters, shown in beat 5); introduced for web proxies sharing cache summaries (Fan, Cao, Almeida, Broder, "Summary Cache", SIGCOMM 1998 / IEEE/ACM ToN 2000)
- Scene map: can't forget · bits become counters · adding · sharing a slot · removing · never added · four times the memory · pages come and go · follow

## Beats

### 1 · Hook (0–6.9 s)
- VO: A Bloom filter can't *forget.* Remove alice, and dave can go *missing* too, because they *share* a bit.
- Screen: Why can't it forget?
- Draw: card "BLOOM FILTER · 16 bits" with 2, 4, 7, 10, 12 already green; name chip "alice" with red tag "REMOVE"; bits 2, 7, 12 turn back to 0 one by one; red ring on 7 on "missing" with note "dave needed this one"
- Camera: cut as the beat ends
- Zone: can't forget

### 2 · Bits become counters (6.9–15.3 s)
- VO: A *counting* Bloom filter fixes that. Swap every bit for a small *counter.* To add alice, add *one* to each of its three counters.
- Screen: Swap bits for counters
- Screen: Adding a name
- Draw: same array, now all 0, label changes to "COUNTING BLOOM FILTER · 16 counters" on "Swap"; hint "all counters start at 0". Cut on "To add": name chip "alice"; h1 h2 h3 pop in, hop and draw cables to 2, 7, 12, which go 0 → 1 and turn green one by one
- Camera: cut on "To add"; cut as the beat ends
- Zone: bits become counters · adding

### 3 · The shared counter (15.3–19.7 s)
- VO: Add dave too, and the counter they *share* goes up to *two.*
- Screen: Sharing a slot
- Draw: same array; yellow name chip "dave"; cables to 4, 10 and 7; 4 and 10 go to 1, then 7 goes 1 → 2; yellow ring on 7
- Camera: cut as the beat ends
- Zone: sharing a slot

### 4 · Remove works (19.7–27.5 s)
- VO: To remove alice, *subtract* one from each. The shared counter drops to *one,* not zero, so dave is *still there.*
- Screen: Removing a name
- Draw: same array; name chip "alice" with red tag "REMOVE"; 2 and 12 go 1 → 0, then 7 goes 2 → 1 on "shared"; the chip changes to "dave", green rings on 4, 7, 10; green banner "STILL THERE"
- Camera: cut as the beat ends
- Zone: removing

### 5 · The catch (27.5–38 s)
- VO: But be careful. Now erin joins. Carol *never* did, yet all three counters say *yes.* Remove carol, and dave goes *missing.* Only remove what you *added.*
- Screen: Be careful what you remove
- Draw: same array; name chip "erin", 2, 12 and 14 go to 1; chip changes to "carol" with hint "never added"; yellow rings on 2, 4, 12 on "yes"; red tag "REMOVE" and the three go 1 → 0; red ring on 4 on "missing" with note "dave needed this one"
- Camera: cut as the beat ends
- Zone: never added

### 6 · Tradeoff: memory (38–44.9 s)
- VO: The price is *memory.* Each slot takes *four* bits instead of one, so the filter is *four times* bigger.
- Screen: What does it cost?
- Draw: two chunky bars, one at a time, length true to scale: "Bloom filter" → 9.6, "Counting Bloom filter" → 38.4 (red), heading "bits per name at 1 % errors"; black note "4 bits count up to 15"
- Camera: cut as the beat ends
- Zone: four times the memory

### 7 · Real world + close (44.9–53.3 s)
- VO: It was built for *web caches,* where pages come and go. If your data never leaves, use *bits.* If it does, *count.*
- Screen: Built for web caches
- Screen: Bits or counters?
- Draw: card "WEB CACHE" above a row of eight counters; bubble "/home" flies in and one counter goes 1 → 2; it flies out and the counter goes back to 1. Cut on "If": yellow card "Data never leaves" / "use bits", then green card "Data comes and goes" / "count"
- Camera: cut on "If"; cut as the beat ends
- Zone: pages come and go
- Notes: the closing cards answer the hook (a filter that can forget)

### 8 · End frame (53.3–57 s)
- VO: Follow for more *system design.*
- Screen: Follow for more system design
- Draw: green summary card "Today: Counting Bloom filter" with "count, and you can delete" under it; the three hash characters below it hop once in turn; then everything holds still (blinks only)
- Camera: hold to the end
- Zone: follow
