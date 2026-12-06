# Storyboard — Bloom filter: never wrong about NO

Status: approved · 1c952d36 · 2026-12-06

## Brief
- Topic: Bloom filters as a system-design building block, and their tradeoffs
- Audience: developers preparing for system-design interviews, or building data-heavy services
- Key takeaway: A Bloom filter answers "definitely not" or "probably yes" from a tiny bit array in RAM, trading a tunable false-positive rate for memory, with no deletes.
- Format: portrait 9:16 (Shorts / Reels / TikTok)
- Length target: 54.4 s
- Style notes: catalog (docs/style-catalog.md), calm pacing; one bit array (12 tiles, 3 hash lenses) stays on screen from beat 2 to beat 5 and changes in place
- Facts to verify: bits per item = −ln p / (ln 2)², so 10 % ≈ 4.8, 1 % ≈ 9.6, 0.1 % ≈ 14.4 (Wikipedia "Bloom filter", optimal parameters); Cassandra, HBase and RocksDB use Bloom filters to skip disk reads (Cassandra docs "Bloom filters", HBase reference guide "Bloom filters", RocksDB wiki "RocksDB Bloom Filter")
- World map: hook 0–1920 · filter 1920–3840 (beats 2–5) · tradeoff 3840–5760 · real world 5760–7680 · end 7680–9600

## Beats

### 1 · Hook (0–6.5 s)
- VO: You have millions of users. How do you quickly check if a username is taken?
- Screen: Quickly check if a username is *taken*
- Draw: card "NEW SIGN-UP · @alice_42" → arrow down → database → black bar "USERS" counting to 10,000,000
- Camera: hold; glide down to the filter as the beat ends
- Zone: hook

### 2 · How it works (6.5–15 s)
- VO: Use a Bloom filter: a small bit array. To add a name, hash it with three different hash functions and set those bits to one.
- Screen: A Bloom filter: a small *bit array*
- Screen: Three hash functions, set bits to *1*
- Draw: 12 grey tiles (two rows of six, indexed 0–11) with label "12 BITS · ALL 0"; card "ADD · alice"; three dashed lenses h1 h2 h3; one dot from each lens to bits 2, 5, 9, which fill blue one by one; card changes to "ADD · dave" → bits 0, 5, 7; yellow ring on bit 5 with note "already 1 · shared"
- Camera: hold
- Zone: filter

### 3 · Lookup: definitely not (15–21.5 s)
- VO: To check a name, look at the same bits. If at least one bit is zero, it's definitely not there.
- Screen: One 0 bit → *definitely not* there
- Draw: card changes to "LOOKUP · bob"; dots to bits 3, 5, 9; yellow rings on 5 and 9; red ring on bit 3 (still 0); red stamp "DEFINITELY NOT" on the card
- Camera: hold
- Zone: filter

### 4 · The catch: false positives (21.5–27 s)
- VO: If they're all one, it's probably there. But it could be a false positive.
- Screen: All 1s → *probably* there
- Draw: card changes to "LOOKUP · carol"; dots to bits 2, 7, 9, all already blue; yellow rings on all three; red stamp "FALSE POSITIVE"; note "carol was never added"
- Camera: hold
- Zone: filter

### 5 · Tradeoff one: no deletes (27–36 s)
- VO: Tradeoff one: you can't remove a name, since names share bits. A counting Bloom filter can, but uses more memory.
- Screen: Tradeoff one: can't *remove* names
- Draw: card changes to "REMOVE · alice"; bits 2, 5, 9 turn back to 0 one by one; red ring on bit 5 with note "dave now looks missing"; black tag "counting Bloom filter = more memory"
- Camera: hold; glide down to the tradeoff as the beat ends
- Zone: filter

### 6 · Tradeoff two: memory vs accuracy (36–43.7 s)
- VO: Tradeoff two: memory versus errors. Ten bits per name keeps errors around one percent.
- Screen: Tradeoff two: memory versus *errors*
- Draw: three bars, one at a time, each with a small caps label: "10 % FALSE POSITIVES" → 4.8 bits/item, "1 %" → 9.6 bits/item (yellow), "0.1 %" → 14.4 bits/item; bar length follows the bits; black tag "≈ 10 bits per item → 1 %"
- Camera: hold; glide down to the real world as the beat ends
- Zone: tradeoff

### 7 · Real world + close (43.7–51.4 s)
- VO: Cassandra, HBase and RocksDB use one to skip disk reads. When it says no, it's right.
- Screen: Used to skip *disk reads*
- Screen: When it says *no*, it's right
- Draw: a strip of six tiles labelled "BLOOM FILTER · IN RAM" → arrow down → database labelled "DISK"; label "CASSANDRA · HBASE · ROCKSDB"; the closing line replaces the first sentence in hero size and holds to the end
- Camera: hold; glide down to the end frame as the beat ends
- Zone: real world
- Notes: the closing line echoes the hook (definitely-not answers)

### 8 · End frame (51.4–54.4 s)
- VO: Follow for more system design.
- Screen: Follow for more *system design*
- Draw: the series end frame (same in every video): the follow line large in the centre; a card "TODAY · Bloom filter" with a black tag "when it says no, it's right" under it; everything arrives one at a time, then holds completely still for the last two seconds
- Camera: hold to the end
- Zone: end
