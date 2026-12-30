# TODO: system-design videos

One line per video: the problem it opens with, and the one picture that carries it. Work from the top. To start one, ask Claude Code "Make a video about <topic>" (or `/make-video <slug>`), and tick it here once it is published. Claims and numbers are checked at the storyboard stage, not here.

## Done or in progress
- [x] `bloom-filter`: is this username taken? · a bit array
- [ ] `counting-bloom-filter`: a Bloom filter can't forget · bits become counters *(rendered; still to publish)*

## Next up
- [ ] `consistent-hashing`: add one cache server and almost every key moves · a ring of servers and keys
- [ ] `cache-stampede`: one popular key expires and the database falls over · a crowd at one cache slot
- [ ] `rate-limiting`: one client eats all the capacity · a token bucket that refills
- [ ] `idempotency-keys`: the payment timed out, so was the card charged twice? · one key, two requests, one charge
- [ ] `hyperloglog`: count a billion unique visitors in a few kilobytes · coin flips and the longest run

## Probabilistic structures (follow the Bloom filter pair)
- [ ] `count-min-sketch`: which videos are trending right now? · a small grid of counters
- [ ] `cuckoo-filter`: deletes without the counters · fingerprints kicked from nest to nest

## Caching
- [ ] `cache-aside`: who fills the cache, and when? · app, cache and database in a triangle
- [ ] `write-through-vs-write-back`: fast writes or safe writes? · one write, two paths
- [ ] `lru-vs-lfu`: the cache is full, so who leaves? · a shelf with one slot too few
- [ ] `cdn`: the server is an ocean away · copies near the users

## Storage and databases
- [ ] `database-index`: one row in ten million · a B-tree walked from the root
- [ ] `lsm-tree`: how some databases make writes so fast · memory table, then sorted files merging
- [ ] `write-ahead-log`: the power goes out mid-write · a log written before the page
- [ ] `sharding`: the data no longer fits on one machine · one table split across machines
- [ ] `hot-partition`: one celebrity melts one shard · one shard red, the rest idle
- [ ] `replication-lag`: you posted it, refreshed, and it's gone · a leader and a slow follower

## Distributed systems
- [ ] `cap-theorem`: the network splits, so what do you give up? · two halves that can't talk
- [ ] `quorum`: how many copies must agree? · read and write sets that overlap
- [ ] `leader-election`: the leader dies, who takes over? · votes and terms (Raft)
- [ ] `split-brain`: two leaders at once · two crowns, one cluster
- [ ] `distributed-lock`: the lock expired while you still held it · a fencing token that goes up
- [ ] `saga-pattern`: step three failed, so undo steps one and two · a chain that runs backwards
- [ ] `two-phase-commit`: everyone commits or nobody does · a coordinator asking for votes

## Messaging
- [ ] `message-queue`: traffic spikes and the workers can't keep up · a line between producer and worker
- [ ] `delivery-guarantees`: at most once, at least once, exactly once · one message, three outcomes
- [ ] `outbox-pattern`: the order saved but the event got lost · an outbox table in the same transaction
- [ ] `dead-letter-queue`: one bad message blocks the rest · a side tray for failures

## Reliability and traffic
- [ ] `load-balancing`: round robin sends work to a busy server · power of two choices
- [ ] `circuit-breaker`: one slow service takes down the rest · a switch that opens and half-opens
- [ ] `retry-backoff-jitter`: everyone retries at the same second · a wave spread out by jitter
- [ ] `backpressure`: when to say "slow down" · a pipe that fills up

## Design a … (needs more than 60 s: consider `--landscape`)
- [ ] `url-shortener`: a short code for every link
- [ ] `news-feed`: fan-out on write or on read?
- [ ] `unique-ids`: IDs from many machines that never clash (Snowflake)
- [ ] `nearby-search`: find drivers near me (geohash)
- [ ] `chat-app`: online, delivered, read
