# Storyboard — Bloom filter: never wrong about NO (playful)

Status: approved · 1af5d7eb · 2026-12-07

## Brief
- Topic: Bloom filters as a system-design building block, and their tradeoffs
- Audience: developers preparing for system-design interviews, or building data-heavy services
- Key takeaway: A Bloom filter answers "definitely not" or "probably yes" from a tiny bit array in RAM, trading a tunable false-positive rate for memory, with no deletes.
- Format: portrait 9:16 (Shorts / Reels / TikTok)
- Length target: 54.4 s
- Style notes: playful (docs/style-playful.md); cast: three hash characters h1 h2 h3 (pink, blue, purple) and an orange database with a face; one 16-slot bit array stays in the same place from beat 2 to beat 5 and changes in place; added names alice → bits 2, 7, 12 and dave → 4, 7, 10 (7 shared)
- Facts to verify: bits per item = −ln p / (ln 2)², so 10 % ≈ 4.8, 1 % ≈ 9.6, 0.1 % ≈ 14.4 (Wikipedia "Bloom filter", optimal parameters); Cassandra, HBase and RocksDB use Bloom filters to skip disk reads (Cassandra docs "Bloom filters", HBase reference guide "Bloom filters", RocksDB wiki "RocksDB Bloom Filter")
- Scene map: ask the database · is it taken · meet the filter · adding · checking · all ones · can't remove · memory vs errors · skip the disk · follow
- Voice: shared with bloom-filter (public/bloom-filter/): keep every beat's time and spoken words; the VO may only add *highlights*

## Beats

### 1 · Hook (0–6.5 s)
- VO: You have *millions* of users. How do you quickly check if a username is *taken?*
- Screen: Ask the database every time?
- Screen: Is this username taken?
- Draw: database with a face pops in; black counter "10,000,000 users" counts up on "millions"; request bubbles "taken?", "free?", "exists?" fly at it one by one; it starts to sweat; red tag "SLOW". Cut on "How": sign-up card "Create account" types "alice_dev", spinner "checking…"; yellow "?" badge on "taken"
- Camera: cut on "How"; cut to the filter as the beat ends
- Zone: ask the database · is it taken

### 2 · How it works (6.5–15 s)
- VO: Use a *Bloom filter:* a small *bit array.* To add a name, hash it with *three* different hash functions and set those bits to *one.*
- Screen: Meet the Bloom filter
- Screen: Adding a name
- Draw: card "BLOOM FILTER · 16 bits", 16 slots of 0 in two rows of eight; hint "all bits start at 0". Cut on "add": name chip "alice"; hash characters h1 h2 h3 pop in on "hash"; each hops and draws a cable to its slot (2, 7, 12), which turns green "1" on "set". Then the chip changes to "dave": cables to 4, 7, 10; 4 and 10 turn green; yellow ring on 7 with note "already 1 · shared"
- Camera: cut on "add"; cut as the beat ends
- Zone: meet the filter · adding

### 3 · Lookup: definitely not (15–21.5 s)
- VO: To *check* a name, look at the same bits. If at least one bit is *zero,* it's *definitely not* there.
- Screen: Checking a name
- Draw: same bit array (2, 4, 7, 10, 12 are 1); name chip "bob"; the three characters hop and draw cables to 2, 9, 7; green rings on 2 and 7; red ring on 9 (still 0) on "zero"; red banner "DEFINITELY NOT" slams in below the array
- Camera: cut as the beat ends
- Zone: checking

### 4 · The catch: false positives (21.5–27 s)
- VO: If they're all *one,* it's *probably* there. But it could be a *false positive.*
- Screen: When every bit is one
- Draw: same array; name chip "carol"; cables to 4, 12, 2, all already green; green rings on all three; amber banner "PROBABLY YES" on "probably"; then red tag "FALSE POSITIVE" and hint "carol was never added"
- Camera: cut as the beat ends
- Zone: all ones

### 5 · Tradeoff one: no deletes (27–36 s)
- VO: Tradeoff one: you can't *remove* a name, since names *share* bits. A *counting* Bloom filter can, but uses more memory.
- Screen: Can't remove a name
- Draw: same array; name chip "alice" with red tag "REMOVE"; bits 2, 7, 12 turn back to 0 one by one; red ring on 7 on "share" with note "dave now looks missing"; black note "counting Bloom filter = more memory" on "counting"
- Camera: cut as the beat ends
- Zone: can't remove

### 6 · Tradeoff two: memory vs accuracy (36–43.7 s)
- VO: Tradeoff two: *memory* versus *errors.* Ten bits per name keeps errors around *one percent.*
- Screen: Memory versus errors
- Draw: three chunky bars pop in one at a time, length following the bits: "10 % errors · 4.8 bits", "1 % · 9.6 bits" (yellow, on "one percent"), "0.1 % · 14.4 bits"; black note "≈ 10 bits per name → 1 %"
- Camera: cut as the beat ends
- Zone: memory vs errors
- Notes: needs a new playful component, PBar (a chunky horizontal bar with a mono label)

### 7 · Real world + close (43.7–51.4 s)
- VO: *Cassandra,* *HBase* and *RocksDB* use one to skip *disk reads.* When it says *no,* it's right.
- Screen: Skip the disk read
- Draw: black note "Cassandra · HBase · RocksDB"; a small filter card "BLOOM FILTER · in RAM" (8 slots) above the database, calm and smiling this time, hint "on disk"; bubble "bob?" flies to the filter and stops there with red tag "NO" on "no"; green banner "ALWAYS RIGHT" on "right"
- Camera: cut as the beat ends
- Zone: skip the disk
- Notes: echoes the hook: the same database, now relaxed, because the filter answers first

### 8 · End frame (51.4–54.4 s)
- VO: Follow for more *system design.*
- Screen: Follow for more system design
- Draw: green summary card "Today: Bloom filter" with "when it says no, it's right" under it; the three hash characters below it hop once in turn; then everything holds still (blinks only) for the last two seconds
- Camera: hold to the end
- Zone: follow
