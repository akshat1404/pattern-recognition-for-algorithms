# Practice: Name the Pattern

Each problem below is stated without any hint of the pattern that solves it. Read the statement, decide what it asks for and what it offers, and name the pattern before opening the reveal.

## 1. Brick Wall

[Brick Wall](https://leetcode.com/problems/brick-wall/description/) gives a wall made of rows of bricks. Every row has the same total width, and `wall[i]` lists the widths of the bricks in row `i`, from left to right. Draw one vertical line from the top of the wall to the bottom. Where the line passes through a brick, it crosses that brick, and where it runs along the edge between two bricks, it crosses nothing in that row. The line cannot be drawn along the wall's left or right edge. Return the fewest bricks the line can cross.

For this wall the answer is `2`.

```
wall = [[1, 2, 2, 1],
        [3, 1, 2],
        [1, 3, 2],
        [2, 4],
        [3, 1, 2],
        [1, 3, 1, 1]]
```

<details>
<summary>Reveal</summary>

**Pattern.** [Hashing](./hashing/asking-the-right-questions.md), a frequency count.

**Asks for.** The fewest bricks crossed, which is the number of rows minus the most rows the line can pass through at an edge.

**Offers.** Edge positions that can be written down as numbers. In each row, the edges sit at the running sums of the brick widths.

**Why it fits.** Write each row's edges as prefix sums, leaving out the last one, since that is the wall's right edge and the line cannot go there.

```
row 0: 1, 3, 5
row 1: 3, 4
row 2: 1, 4
row 3: 2
row 4: 3, 4
row 5: 1, 4, 5
```

Every width is at least `1`, so each row's sums only go up, and a position appears at most once per row. Counting how often each position appears across the whole wall therefore counts how many rows have an edge there. Position `4` appears in four rows, the most of any, so a line there crosses only the other `6 - 4 = 2` rows. The key is the edge position, the value is how many rows have an edge at it.

**Looks like.** A scan across the wall's width, checking every possible line position. The widths can be huge, so the positions to check are only the ones where some edge actually sits, and a map holds exactly those.

```javascript
{{#include ./practice/brick-wall.js}}
```

</details>

## 2. Car Fleet

[Car Fleet](https://leetcode.com/problems/car-fleet/description/) gives `n` cars on a one-lane road, all driving toward a destination at mile `target`. `position[i]` is car `i`'s starting mile and `speed[i]` its speed in miles per hour, and no two cars start at the same mile. A car can never pass the car ahead of it. When a faster car catches up to a slower one, it slows down and the two drive together from then on at the slower speed, as a fleet. A car that catches up exactly at the destination still joins that fleet. A single car on its own also counts as a fleet. Return the number of fleets that arrive at the destination.

For `target = 12`, `position = [10, 8, 0, 5, 3]`, and `speed = [2, 4, 1, 1, 3]`, the answer is `3`. The cars at `10` and `8` meet at mile `12` and arrive together. The car at `0` arrives alone. The cars at `5` and `3` meet at mile `6` and arrive together.

<details>
<summary>Reveal</summary>

**Pattern.** [Stack](./stack/asking-the-right-questions.md), a monotonic stack over the cars in road order.

**Asks for.** A count of groups, the fleets, decided by which cars catch which.

**Offers.** An order that never changes, since no car can pass another, and one number per car that decides who catches whom, the time it would take to reach the target alone, `(target - position) / speed`.

**Why it fits.** Speed alone does not decide whether a car catches the one ahead. The road ends at the target, and a car that arrives stops counting, so the catch has to happen by then. A car joins the car ahead exactly when its time alone is no more than that car's time. Sorted by position, the times are these.

```
position   0   3   5   8  10
time      12   3   7   1   1
```

Walk from mile `0` toward the target. A car cannot be decided when it is read, since it joins a fleet only if some car ahead of it turns out to be slower, and the cars ahead have not been read yet. So it waits. When a slower car shows up, it settles the cars waiting behind it, the most recent one first, and keeps settling while the waiting car's time is no more than its own. Car `3`, with time `3`, waits behind car `0`. Car `5`, with time `7`, arrives and settles car `3`, which catches it, then stops at car `0`, whose time of `12` is larger. The newest waiting car is always settled first, which is a stack, and the cars left on it at the end, `12`, `7`, `1`, are the three fleets.

**Looks like.** Binary Search, because the answer is a count between `1` and `n` and the positions can be sorted. But checking a guess of `3` fleets means working out which cars merge, which is the count itself, so the guess adds nothing. Sorting is part of the answer, guessing is not.

Walking the other way, from the car nearest the target back to mile `0`, every car ahead is already decided when a car is read. Only the time of the fleet directly ahead matters, so one number replaces the stack. Both versions are below.

```javascript
{{#include ./practice/car-fleet.js}}
```

</details>

## 3. Max Consecutive Ones III

[Max Consecutive Ones III](https://leetcode.com/problems/max-consecutive-ones-iii/description/) gives an array `nums` of `0`s and `1`s and a number `k`. You may change at most `k` of the `0`s into `1`s. Return the length of the longest run of consecutive `1`s you can end up with.

For `nums = [1, 1, 1, 0, 0, 0, 1, 1, 1, 1, 0]` and `k = 2`, the answer is `6`. Changing the `0`s at indices `5` and `10` gives `[1, 1, 1, 0, 0, 1, 1, 1, 1, 1, 1]`, which ends in six `1`s in a row. For `nums = [0, 0, 1, 1, 0, 0, 1, 1, 1, 0, 1, 1, 0, 0, 0, 1, 1, 1, 1]` and `k = 3`, the answer is `10`.

<details>
<summary>Reveal</summary>

**Pattern.** [Sliding Window](./sliding-window/asking-the-right-questions.md), a window with a limit on what it holds.

**Asks for.** The longest contiguous run, a maximum over a stretch of the array.

**Offers.** A rule for which stretches are allowed. A stretch can be turned into all `1`s exactly when it holds at most `k` zeros, since every zero inside it has to be changed.

**Why it fits.** The question stops being about changing anything. It becomes the longest window with at most `k` zeros in it. The count of zeros moves in one direction with the window. Growing it on the right can only keep the count or raise it, and dropping an element from the left can only keep it or lower it. So when the window holds too many zeros, moving the left edge forward is always the fix, and it moves forward until the window is allowed again. Every allowed window is a candidate, and the longest one is the answer.

In the first example with `k = 2`, the window grows over `1, 1, 1, 0, 0` and stays allowed. The third zero at index `5` makes three, so the left edge moves past index `3`, the first zero. The longest allowed window turns out to be indices `5` to `10`, six elements with two zeros.

**Looks like.** A problem about choosing which zeros to change, which suggests trying combinations. Reading it as a limit on the window removes the choice, since any window with at most `k` zeros can be filled.

```javascript
{{#include ./practice/max-consecutive-ones-iii.js}}
```

</details>

## 4. Successful Pairs of Spells and Potions

[Successful Pairs of Spells and Potions](https://leetcode.com/problems/successful-pairs-of-spells-and-potions/description/) gives two arrays of positive integers, `spells` of length `n` and `potions` of length `m`, and a number `success`. `spells[i]` is the strength of spell `i` and `potions[j]` the strength of potion `j`. A spell and a potion make a successful pair when the product of their strengths is at least `success`. Return an array of length `n` where entry `i` is the number of potions that make a successful pair with spell `i`. Both arrays can hold up to `100,000` values.

For `spells = [5, 1, 3]`, `potions = [1, 2, 3, 4, 5]`, and `success = 7`, the answer is `[4, 0, 3]`. Spell `5` succeeds with every potion except `1`, spell `1` with none, and spell `3` with `3`, `4`, and `5`. For `spells = [3, 1, 2]`, `potions = [8, 5, 8]`, and `success = 16`, the answer is `[2, 0, 2]`.

<details>
<summary>Reveal</summary>

**Pattern.** [Binary Search](./binary-search/asking-the-right-questions.md), on the sorted potions, once per spell.

**Asks for.** A count for each spell, how many values in the second array reach a threshold.

**Offers.** A condition, `spell × potion >= success`, that only depends on the potions' values, never on where they sit, so the potions can be sorted freely.

**Why it fits.** Stripped down, the problem is two arrays, and for each value `x` in the first, a count of the values `y` in the second with `x × y >= success`. For a fixed spell, a stronger potion only makes the product bigger. Once the potions are sorted, the check is no for the weak ones and yes from some point to the end, and it flips exactly once.

```
spell 3, success 7
potion   1  2  3  4  5
3 × p    3  6  9 12 15
>= 7?    no no yes yes yes
```

A yes at index `2` settles indices `3` and `4` without checking them, and a no at index `1` settles index `0`. Binary search finds the first yes, and the count is every potion from there to the end, `5 - 2 = 3`. Checking one potion is a single multiplication, far easier than counting all of them, so the guess pays off.

**Looks like.** Hashing, since only values matter and a potion's position never enters the question. But a hash map answers exact lookups, whether a value is there and how often, and this asks how many values are at least a threshold. A threshold needs the values in order, which a map does not keep. Checking every pair also works, but with up to `100,000` of each, that is `10` billion products.

Two Pointers works too. Sort the spells as well, keeping their original indices. A stronger spell needs a weaker potion, so as the spells go up, the first successful potion only moves left, and one pointer walking down the potions serves every spell.

```javascript
{{#include ./practice/successful-pairs-of-spells-and-potions.js}}
```

</details>

## 5. Furthest Building You Can Reach

[Furthest Building You Can Reach](https://leetcode.com/problems/furthest-building-you-can-reach/description/) gives an array `heights`, where `heights[i]` is the height of building `i`, along with a number of `bricks` and a number of `ladders`. You start on building `0` and move to the next building, one at a time. Moving down or staying level costs nothing. Moving up from building `i` to building `i + 1` needs either one ladder, whatever the climb, or exactly `heights[i + 1] - heights[i]` bricks. Bricks and ladders are used up once spent. Return the index of the furthest building you can reach.

For `heights = [4, 2, 7, 6, 9, 14, 12]`, `bricks = 5`, and `ladders = 1`, the answer is `4`. The climb from `2` to `7` uses `5` bricks, the drop to `6` is free, and the climb from `6` to `9` uses the ladder. The climb from `9` to `14` cannot be paid for. For `heights = [4, 12, 2, 7, 3, 18, 20, 3, 19]`, `bricks = 10`, and `ladders = 2`, the answer is `7`.

<details>
<summary>Reveal</summary>

**Pattern.** [Heap](./heap/asking-the-right-questions.md), a min-heap that keeps the largest climbs seen so far, one per ladder.

**Asks for.** The furthest building reached, which ends at the first climb that cannot be paid for.

**Offers.** Climbs that arrive one at a time, and a ladder that covers any climb, whatever its height, while bricks pay by height.

**Why it fits.** A ladder saves the most bricks on the biggest climb, so with `x` ladders, the ladders belong on the `x` largest climbs passed so far, and bricks pay for the rest. Sorting the climbs would say which those are, but the climbs keep arriving, and the walk has to decide at every step whether it can go on. That is the `x` largest of a growing list, a min-heap of size `x`. Each climb goes on a ladder. When there are more climbs on ladders than ladders, the smallest of them, the top of the heap, switches to bricks. The first time the bricks run out, the walk stops there.

```
heights = [4, 2, 7, 6, 9, 14, 12], bricks = 5, ladders = 1

step     climb   on ladders   switched to bricks   bricks left
2 → 7      5       [5]              none                5
6 → 9      3       [5]               3                  2
9 → 14     5       [5]               5                 -3, stop at building 4
```

The climb that switches is picked by its value, not by when it arrived, which is what separates this from a stack or a queue.

**Looks like.** A walk where each climb is decided on the spot, which suggests spending bricks first and ladders when bricks run out. That fails, since bricks spent early on a big climb cannot be taken back. Keeping every climb on a ladder until a cheaper one is known is what lets the heap correct earlier choices.

Binary Search also works. Whether building `k` can be reached flips from yes to no exactly once, and a guess is checked by sorting the climbs up to `k`, giving the ladders to the largest, and adding up the rest. Every check redoes that sorting from scratch, and the heap does the same work once, in a single walk.

```javascript
{{#include ./practice/furthest-building-you-can-reach.js}}
```

</details>

## 6. Boats to Save People

[Boats to Save People](https://leetcode.com/problems/boats-to-save-people/description/) gives an array `people`, where `people[i]` is the weight of person `i`, and a number `limit`. Every boat can carry at most two people at the same time, as long as their total weight is at most `limit`. No person weighs more than `limit`, so everyone fits in a boat alone. Return the fewest boats needed to carry every person.

For `people = [3, 2, 2, 1]` and `limit = 3`, the answer is `3`, with boats `(1, 2)`, `(2)`, and `(3)`. For `people = [3, 5, 3, 4]` and `limit = 5`, the answer is `4`, since no two people fit together. For `people = [1, 2]` and `limit = 3`, it is `1`.

<details>
<summary>Reveal</summary>

**Pattern.** [Two Pointers](./two-pointers/asking-the-right-questions.md), from both ends of the sorted weights.

**Asks for.** The fewest boats, which means as many boats as possible should carry two people.

**Offers.** At most two people per boat, a condition on their sum, `a + b <= limit`, and weights whose order in the array does not matter, so they can be sorted.

**Why it fits.** Look at the heaviest person left. If even the lightest person left cannot ride with them, nobody can, so the heaviest goes alone. If the lightest can ride with them, sending the two together never hurts. The lightest is the easiest partner for anyone, and using them on the hardest person to pair leaves the middle weights for each other. After every boat, the heaviest left and the lightest left sit at the two ends of what remains of the sorted array, so two pointers move inward and each step looks only at the two people under them.

```
people = [1, 2, 2, 3], limit = 3

low  high   pair     fits?   boat
1    3      1 + 3    no      (3)
1    2      1 + 2    yes     (1, 2)
2    2      same     one left (2)
```

That makes `3` boats.

**Looks like.** Hashing, since only weights matter and a pair has to meet a sum. But the condition is a sum of at most `limit`, a threshold, not an exact value that a map could look up. It can also look like a packing problem where any number of people share a boat, which would be far harder. The limit of two per boat is what makes every boat a pair from the two ends.

```javascript
{{#include ./practice/boats-to-save-people.js}}
```

</details>

## 7. As Far from Land as Possible

[As Far from Land as Possible](https://leetcode.com/problems/as-far-from-land-as-possible/description/) gives an `n x n` grid where `0` is water and `1` is land. The distance between two cells `(r1, c1)` and `(r2, c2)` is `|r1 - r2| + |c1 - c2|`. Find a water cell whose distance to the nearest land cell is as large as possible, and return that distance. If the grid has no land or no water, return `-1`.

For the grid below the answer is `2`. The center cell is water, and every land cell is two steps from it.

```
1 0 1
0 0 0
1 0 1
```

For the grid below the answer is `4`. The bottom-right water cell is four steps from the only land cell.

```
1 0 0
0 0 0
0 0 0
```

<details>
<summary>Reveal</summary>

**Pattern.** [Queue](./queue/asking-the-right-questions.md), a multi-source BFS that starts from every land cell at once.

**Asks for.** The largest, over all water cells, of the distance to the nearest land.

**Offers.** A grid with no walls, where a distance of `|r1 - r2| + |c1 - c2|` is the number of up, down, left, and right steps between two cells.

**Why it fits.** Every water cell needs its distance to the nearest land. Searching outward from each water cell separately repeats the same work over and over. Turning it around, all land cells spread at once, one step per round, and a water cell is reached first by the land nearest to it, so the round it is reached in is its distance. Everything reached in round `d` has to spread before anything reached in round `d + 1`, so the cells waiting to spread are settled earliest first, which is a queue. It is the same shape as Rotting Oranges and 01 Matrix, with every land cell in the queue at the start.

```
1 0 0        0 1 2
0 0 0   →    1 2 3
0 0 0        2 3 4
```

The last cell taken from the queue was reached in the last round, so it is the farthest from land, and its distance is the answer, `4` here.

**Looks like.** Binary Search, because the answer is a maximum of minimums, the same words as Magnetic Force. But in Magnetic Force the balls are placed, so there is a choice to guess over. Here every water cell's nearest land is fixed by the grid, and checking a guessed distance needs those distances, which is the whole problem. A grid of `0`s and `1`s does not settle it either, since Maximal Square is a grid of `0`s and `1`s solved with no search at all, and Number of Islands is one where any search works, because the order cells are visited in does not matter. The cue is distance spreading one step at a time, from many starting points at once.

```javascript
{{#include ./practice/as-far-from-land-as-possible.js}}
```

</details>

## 8. Delete the Middle Node of a Linked List

[Delete the Middle Node of a Linked List](https://leetcode.com/problems/delete-the-middle-node-of-a-linked-list/description/) gives the head of a singly linked list. Delete the middle node and return the head of the changed list. For a list of `n` nodes, the middle node is the one at index `⌊n / 2⌋`, counting from `0`. The length of the list is not given.

For `1 → 3 → 4 → 7 → 1 → 2 → 6`, there are `7` nodes, the middle is index `3`, the node `7`, and the answer is `1 → 3 → 4 → 1 → 2 → 6`. For `1 → 2 → 3 → 4`, the middle is index `2`, the node `3`, and the answer is `1 → 2 → 4`. For `2 → 1`, the middle is index `1`, and the answer is `2`.

<details>
<summary>Reveal</summary>

**Pattern.** [Two Pointers](./two-pointers/asking-the-right-questions.md), fast and slow, through the linked list.

**Asks for.** One node removed, chosen by its position, the middle.

**Offers.** A linked list with no length given, so the middle cannot be reached by index.

**Why it fits.** The statement says linked list, but the only rewiring is a single pointer, the node before the middle skipping over it. The real work is finding a position, which the decision tree sends back to Question 3. One pointer moves one node per step and another moves two. When the fast one runs out of list, the slow one has covered half of it and sits on the middle. Deleting a node in a singly linked list needs the node before it, so a third pointer, `prev`, trails one behind the slow one.

```
1 → 2 → 3 → 4

step   prev   slow   fast
start  none    1      1
1       1      2      3
2       2      3      past the end
```

`slow` stops on `3`, index `2`, and `prev` on `2`, so `2` now points to `4`. With `7` nodes, `fast` stops on the last node instead, and `slow` on index `3`. A single node is its own middle, and deleting it leaves an empty list.

**Looks like.** Two passes, one to count the nodes and one to walk to index `⌊n / 2⌋ - 1`. That works too. The fast and slow pointers do it in one pass. Another way to get the node before the middle is to give `fast` a head start of two nodes, so that `slow` stops one node early and no `prev` is needed.

```javascript
{{#include ./practice/delete-the-middle-node.js}}
```

</details>

## 9. Continuous Subarray Sum

[Continuous Subarray Sum](https://leetcode.com/problems/continuous-subarray-sum/description/) gives an array `nums` of non-negative integers and a positive integer `k`. Return `true` if some contiguous subarray of at least two elements has a sum that is a multiple of `k`, and `false` otherwise. `0` counts as a multiple of `k`.

For `nums = [23, 2, 4, 6, 7]` and `k = 6`, the answer is `true`, since `[2, 4]` sums to `6`. For `nums = [23, 2, 6, 4, 7]` and `k = 6`, it is `true`, since the whole array sums to `42`, which is `7 × 6`. For the same array with `k = 13`, it is `false`.

<details>
<summary>Reveal</summary>

**Pattern.** [Hashing](./hashing/asking-the-right-questions.md), prefix sums with a map from remainder to first index.

**Asks for.** Whether some contiguous stretch of at least two elements sums to a multiple of `k`.

**Offers.** A contiguous run, but a condition, being a multiple of `k`, that does not move one way as the run grows. A sum of `29` is further from a multiple of `6` than `25` is, and adding `6` lands back on one.

**Why it fits.** The contiguous run sends the problem to Sliding Window, and the failed direction check sends it on to prefix sums, as decision tree Question 2 says. A stretch sums to the difference of two running sums, and two numbers differ by a multiple of `k` exactly when they leave the same remainder after dividing by `k`. If `x - y = k × c`, then `x = k × c + y`, and adding whole groups of `k` to `y` cannot change what is left over.

```
nums         23   2   4   6   7
running sum  23  25  29  35  42
sum % 6       5   1   5   5   0
```

Remainder `5` appears after index `0` and again after index `2`, so the elements in between, `[2, 4]`, sum to a multiple of `6`. Checking every pair of running sums would take two loops. Asking whether this remainder has been seen before is an exact lookup, which is what a map does in one step. The key is the remainder, and the value is the index where it first appeared.

Two details come from the statement. The stretch needs at least two elements, so a match counts only when the two indices are at least `2` apart. Remainder `5` after index `2` and again after index `3` covers only `[6]`, and is rejected. The map keeps the first index of each remainder and never overwrites it, since an earlier start gives a longer stretch. For `[5, 0, 0]` with `k = 3`, every running sum leaves `2`. Overwriting would compare each index only with the one just before it and never find a stretch of two, while keeping the first index finds `[0, 0]`. The map starts with remainder `0` at index `-1`. Before any element is added, the running sum is `0`, and a stretch that starts at index `0` has to be compared with that sum. For `[2, 4]` with `k = 6`, the running sums are `2` and `6`, with remainders `2` and `0`. Without the starting entry, remainder `0` is new at index `1` and nothing matches. With it, remainder `0` was already seen at index `-1`, the gap is `1 - (-1) = 2`, and `[2, 4]` is found.

**Looks like.** Sliding Window, because it asks about a contiguous subarray and its sum. But nothing tells the window which way to move, so the run is found through two running sums that agree instead.

```javascript
{{#include ./practice/continuous-subarray-sum.js}}
```

</details>

## 10. Find Median from Data Stream

[Find Median from Data Stream](https://leetcode.com/problems/find-median-from-data-stream/description/) asks for a class `MedianFinder` with two operations. `addNum(num)` adds an integer from a stream, and `findMedian()` returns the median of all the integers added so far. The median is the middle value once the integers are sorted, or the mean of the two middle values when there is an even number of them. There are up to `50,000` calls, and `findMedian` is only called after at least one `addNum`.

```
addNum(1)      addNum(2)
findMedian()   -> 1.5
addNum(3)
findMedian()   -> 2
```

After `1` and `2`, the two middle values are `1` and `2`, and their mean is `1.5`. After `3`, the sorted values are `[1, 2, 3]`, and the middle one is `2`.

<details>
<summary>Reveal</summary>

**Pattern.** [Heap](./heap/asking-the-right-questions.md), two of them, a max-heap and a min-heap.

**Asks for.** The middle of all the values so far, after every addition.

**Offers.** Values only, with no position that matters. Sorting the values would give the answer, but the data keeps changing, which is the "after each addition" case of decision tree Question 7.

**Why it fits.** Picture the values sorted and cut in two at the middle, a left part and a right part. The left part holds the smaller half, and gets the extra value when the count is odd.

```
sorted:   1  3  |  5  8  15
          left     right
```

The median depends on only the two values next to the cut, the largest in the left part and the smallest in the right part. On an odd count it is the largest in the left part, and on an even count it is the mean of the two. Nothing else in either part is ever read, so neither part needs to be sorted. The left part needs only its largest value, which is a max-heap, and the right part needs only its smallest, which is a min-heap.

Two rules keep the cut at the middle after every addition. Everything in the left part is at most everything in the right part, and the left part holds as many values as the right part, or one more. A new value goes into the left part if it is at most the largest value there, and into the right part otherwise, which keeps the first rule. If that breaks the second rule, the value next to the cut on the bigger side crosses over. Only an edge value crosses, so the first rule still holds.

```
add   goes to   left | right          sizes   fix                median
5     left      [5] | []              1, 0    -                  5
15    right     [5] | [15]            1, 1    -                  (5 + 15) / 2 = 10
1     left      [1, 5] | [15]         2, 1    -                  5
3     left      [1, 3, 5] | [15]      3, 1    5 crosses right
                [1, 3] | [5, 15]      2, 2                       (3 + 5) / 2 = 4
8     right     [1, 3] | [5, 8, 15]   2, 3    5 crosses left
                [1, 3, 5] | [8, 15]   3, 2                       5
```

Every addition is at most two pushes and one pop, `O(log n)`, and `findMedian` reads the two tops in `O(1)`. The heaps hold all `n` values, `O(n)` space.

**Looks like.** One sorted array with the median read from its middle. That works, but every insertion shifts the values after it, `O(n)` per addition, and keeps an order nobody reads.

The code below uses a stand-in for a heap, a class that sorts its array on every push and keeps the top at the end. It is quick to write in an interview, but each push costs `O(n log n)` instead of `O(log n)`, so it is too slow to pass every test.

```javascript
{{#include ./practice/find-median-from-data-stream.js}}
```

</details>

## Multiple Patterns

The problems above each come down to one pattern. Many problems need more than one, and they combine in two ways. In sequence, one step builds what the next step needs, sorting before a binary search, prefix sums before a hash map lookup. At the same time, several structures hold the same elements, each answering a different question about them, as in LRU Cache.

The approach is the same for both. List every question the problem asks, one per operation or per requirement. Run the decision tree on each question on its own. Then find where the questions share elements, since that is where the structures have to be kept consistent with each other, and it is usually the hard part.

### M1. The Priority Window Scheduler

A scheduler keeps at most `K` tasks in an active window. Every task has a unique ID and a priority, where a higher number is more urgent, and tasks are numbered by arrival. Design a class with these operations.

`addTask(id, priority)` adds a task. If the window has fewer than `K` tasks, the task joins it. Otherwise it waits, and waiting tasks are admitted strictly in arrival order. A high-priority waiting task cannot skip ahead.

`processTask()` removes and returns the active task with the highest priority, the earlier arrival first on a tie, or `-1` if the window is empty.

`removeOldest()` removes and returns the active task that arrived first, whatever its priority, or `-1` if the window is empty.

`cancelTask(id)` cancels a task. An active task is removed, and a waiting task will never be admitted. It returns `true` on success and `false` if the task was already processed, already cancelled, or never added.

Whenever an active task leaves, by being processed, removed as the oldest, or cancelled, the oldest waiting task is admitted at once. There are up to `200,000` operations and `K` can be up to `100,000`, so no operation may scan the window, and each should take `O(log K)` time on average.

```
K = 2
addTask("A", 4)    addTask("B", 9)    addTask("C", 10)
processTask()      -> "B"
addTask("D", 6)
cancelTask("A")    -> true
addTask("E", 6)
removeOldest()     -> "C"
processTask()      -> "D"
processTask()      -> "E"
processTask()      -> -1
```

`A` and `B` fill the window and `C` waits. `B` has the higher priority, so it is processed, and `C` is admitted. `D` waits. Cancelling `A` frees a slot for `D`. `E` waits. `C` arrived before `D`, so it is the oldest, and removing it admits `E`. `D` and `E` have the same priority, and `D` arrived first.

<details>
<summary>Reveal</summary>

**Patterns.** [Queue](./queue/asking-the-right-questions.md) twice, [Heap](./heap/asking-the-right-questions.md), and [Hashing](./hashing/asking-the-right-questions.md), tied together with lazy deletion.

**The questions.** Each operation asks for one task out of a group, and decision tree Question 5 asks which one in the waiting list is settled first.

| Question | Settled first | Piece |
|---|---|---|
| Which waiting task is admitted next? | The earliest | Waiting queue |
| Which active task is processed? | The best by priority, then by arrival | Active heap |
| Which active task is the oldest? | The earliest | Active queue |
| Where is task `id` right now? | An exact lookup by ID | Map from ID to task |

The active queue stays in arrival order without any sorting. Tasks reach the window only in arrival order, directly when they arrive, or from the waiting queue, which is first in, first out. So pushing every admitted task to the back keeps the oldest at the front.

**Where the pieces meet.** Every active task sits in both the heap and the active queue. `processTask` takes the top of the heap, but the same task is still somewhere in the active queue. `removeOldest` takes the front of the active queue, but the same task is still somewhere in the heap. `cancelTask` can hit a task in the middle of either, and a heap or a queue can only give up its top or its front.

The task is never taken out of the middle. It is marked `"done"` in the map, and the other pieces drop it when it reaches their top or front, the only place they are ever read. This is lazy deletion. Each entry is dropped once, so the skipping costs `O(1)` per operation on average.

Two details follow from leaving entries behind. The window size can no longer be read from the length of the heap, so a separate count of live active tasks decides whether there is space. And a true or false flag is not enough in the map. Cancelling an active task frees a slot and admits a waiting one, while cancelling a waiting task frees nothing, so the map keeps three states, `"waiting"`, `"active"`, and `"done"`.

```
step              active queue      state changes
add A, B, C       A B               A, B active, C waiting
process -> B      A ~B C            B done, C admitted
add D             A ~B C            D waiting
cancel A          ~A ~B C D         A done, D admitted
add E             ~A ~B C D         E waiting
removeOldest      skip ~A, ~B, C    C done, E admitted
```

**Keeping the heap small.** A stale entry below a live high-priority task never reaches the top. Adding and cancelling low-priority tasks under one urgent task that stays would grow the heap toward the number of tasks ever added. So when stale entries outnumber live ones, the heap is rebuilt from its live entries. Each rebuild costs about as much as the operations that made the stale entries since the last one, so the heap stays within twice the window, `O(K)`, at `O(1)` extra cost per operation on average.

**Cost.** Every operation is `O(log K)` on average, from at most one push into the heap and the dropping of stale entries. The map and the queues take `O(N)` space for `N` tasks added, and the heap takes `O(K)`.

```javascript
{{#include ./practice/multi-pattern-algorithm/priority-window-scheduler.js}}
```

</details>

### M2. The Domino Chain Reaction

`N` dominoes stand in a line, with IDs `1` to `N` from left to right, and each has a positive strength. They are knocked down in rounds.

At the start of a round, take the two adjacent standing dominoes with the smallest combined strength, the leftmost pair on a tie, and mark both to fall, the left one first. If only one domino is left, mark it.

When a domino falls, it leaves the chain, and its standing neighbours on each side lose `1` strength. A neighbour that drops to `0` or below is marked to fall, and when both neighbours drop at once, the left one is marked first. Dominoes fall in the order they were marked. A marked domino stays in the chain until its turn, can take more damage, and is never marked twice. Once a domino leaves, its two neighbours are adjacent. Every chain reaction finishes before the next round starts.

Return the IDs that fall in each round, in the order they fall. `N` can be up to `200,000`, so no round may scan the chain, and removing a domino may not shift an array.

```
strengths = [4, 2, 1, 1, 1, 4, 2, 2]
answer    = [[3, 4, 2, 5], [7, 8], [1, 6]]
```

Dominoes `3` and `4` have the smallest sum, `2`, and fall. The fall of `4` drops both `2` and `5` to `0`, so they fall too. That leaves `1`, `6`, `7`, `8` with strengths `2`, `3`, `2`, `2`. Then `7` and `8` fall, and then `1` and `6`. For `[1, 1, 1, 1, 1]` every domino falls in the first round, `[[1, 2, 3, 4, 5]]`.

<details>
<summary>Reveal</summary>

**Patterns.** [Heap](./heap/asking-the-right-questions.md), [Linked List](./linked-list/asking-the-right-questions.md), and [Queue](./queue/asking-the-right-questions.md), tied together with lazy deletion.

**The questions.**

| Question | Rule | Piece |
|---|---|---|
| Which adjacent pair has the smallest sum, every round? | Rule 1 | Min-heap of `{ sum, left, right }`, the smaller sum first, then the smaller left ID |
| Who are a domino's neighbours, and how is it removed without shifting? | Rules 2 and 4 | Doubly linked list of dominoes |
| Which marked domino falls next? | Rule 3 | Queue, the earliest marked first |
| Has this domino been marked already? | Rule 3 | A flag on each domino |

IDs are the original positions, and removing dominoes never reorders the rest, so a smaller left ID always means a pair further left. That is the whole tie-break.

Both dominoes of the pair are marked when the round starts, before anything falls. So anything the left one's fall knocks loose joins the queue behind the right one, which is why `2` and `5` fall after `4` in the example.

**Where the pieces meet.** Every fall changes the pairs the heap knows about. The two neighbours lose strength, so the pairs they belong to have smaller sums, and the two neighbours become a pair that was never in the heap at all. The old entries cannot be taken out of the middle of a heap, so they stay, and an entry is checked when it reaches the top. It is still good only if both dominoes are standing, they are still next to each other, and its sum matches their current strengths. Anything else is popped and thrown away.

So that every real pair is in the heap with its current sum, each fall pushes up to three fresh entries. Old entries are never edited.

```
before:   LL  L  x  R  RR
after:    LL  L  R  RR

push (LL, L)   L lost 1
push (L, R)    new neighbours
push (R, RR)   R lost 1
```

Strengths only ever go down, so a fresh entry always has a smaller sum than the stale one for the same pair, and surfaces first.

Two sentinel dominoes, one before the first and one after the last, give every real domino a neighbour on both sides. Removing a domino is then always the same two pointer changes, and the sentinel at the front points to the leftmost domino still standing, which settles the round with one domino left.

**Cost.** The heap starts with `N - 1` pairs and gains at most three per fall, so it holds `O(N)` entries over the whole run. Each is pushed once and popped at most once, for `O(N log N)` time. The dominoes, the heap, and the queue take `O(N)` space.

```javascript
{{#include ./practice/multi-pattern-algorithm/domino-chain-reaction.js}}
```

</details>

### M3. The Hierarchical Data Merger

Folders form a tree. Every folder has an ID, a sorted singly linked list of integers, which may be empty, and a list of child folders in a given order. The root is at depth `0`, its children at depth `1`, and so on.

`mergeByDepth(root)` merges the records of all folders at the same depth into one sorted linked list, and never mixes records from different depths. It returns an array with the head of the merged list for each depth, starting at depth `0`, and `null` for a depth whose folders are all empty. Equal values from different folders keep the order of their folders in level order, and equal values from the same folder keep their original order. The existing nodes are reused by changing their `next` pointers, with no new nodes in the output. An empty tree returns an empty array. There are up to `100,000` folders and `200,000` records.

The input is one object, the root folder. Each folder holds only the head of its list and an array of its children, so the rest of the tree is reached through `children` and the rest of a list through `next`.

```
          A: [2, 8]
        /     |     \
 B: [1, 9] C: [1, 4, 7] D: []
      |          |
 E: [0, 6]   F: [3, 5]

depth 0:  2 → 8
depth 1:  1 → 1 → 4 → 7 → 9
depth 2:  0 → 3 → 5 → 6
```

The first `1` at depth `1` is the node from `B`, since `B` comes before `C` in level order.

<details>
<summary>Reveal</summary>

**Patterns.** Level-order traversal, the [Queue](./queue/asking-the-right-questions.md) shape, and merging sorted [Linked Lists](./linked-list/asking-the-right-questions.md) in pairs.

**The questions.**

| Question | Piece |
|---|---|
| Which folders are at each depth, in level order? | Breadth-first search, one array per level |
| How do one depth's sorted lists become one sorted list? | Merging neighbouring lists in pairs, round after round |
| How do equal values keep their order? | Left list first on equal values, and only neighbours merged |
| How are the nodes reused? | A dummy head and a tail pointer, rewiring `next` |

**Grouping by depth.** Start with `[root]`. The next level is the children of every folder in the current level, taken from left to right, each folder's children in their given order. That is a queue split into levels. The array for the current level is the front of the queue and the array being built is the back, so the folders at each depth come out in level order, and each depth arrives as its own group.

**Merging one depth.** Two sorted lists merge in one walk with two pointers. For `k` lists, merging them one at a time, the first two, then the result with the third, walks the growing result again on every merge, and the first records take part in up to `k - 1` merges. Merging neighbours in pairs instead halves the number of lists every round.

```
round 1:  L1 + L2 → M12     L3 + L4 → M34     L5 waits
round 2:  M12 + M34 → M1234                   L5 waits
round 3:  M1234 + L5 → result
```

Every round walks each record once, and `k` lists need about `log₂ k` rounds. With `1,000` lists of one record each, one at a time takes about `500,000` steps, and pairs take about `10,000`.

**Ties.** Each merge joins a left group and its right neighbour, so the left group always holds folders that come earlier in level order. Taking from the left list whenever the values are equal, `<=` and not `<`, puts the earlier folder's records first and never swaps two equal records from one folder.

**Reusing nodes.** Each merge starts from a dummy node and attaches the smaller front with `tail.next = node`. The dummy is never part of the output, so every node in the result is one of the original nodes.

**Cost.** With `T` records at a depth spread over `k` folders, merging that depth takes `O(T log k)`. Over the whole tree that is at most `O(T log F)` for `F` folders, since no depth has more folders than the tree. The traversal adds `O(F)`. The level arrays take `O(F)` space, and the merge takes none beyond them.

</details>

### M4. The Memory Fragmentation Manager

Memory has `M` units with addresses `0` to `M - 1`, all free at the start. `MemoryManager(M, Q)` supports two operations.

`allocate(id, size)` picks the largest free block that can hold `size`, the one with the smallest starting address on a tie, and takes `size` units from its beginning. The rest of the block stays free. It returns the starting address, or `-1` if no free block is large enough.

`free(id)` releases the memory of `id`, which is always currently allocated. Released memory does not become free right away. It goes into quarantine, which holds at most `Q` blocks, and when a release makes it hold more than `Q`, the oldest quarantined block becomes free. A block that becomes free merges with each neighbour that is also free. Allocated and quarantined blocks never merge.

`M` can be up to `10⁹`, so no array of size `M` is allowed, and no allocation may scan all the blocks. There are up to `200,000` operations.

```
M = 12, Q = 1
allocate("A", 4)  allocate("B", 3)  allocate("C", 2)   -> 0, 4, 7
free("A")         allocate("D", 2)                      -> 9
free("B")         allocate("E", 3)                      -> 0
free("C")         allocate("F", 4)                      -> 3
```

`A`, `B`, and `C` take `0` to `3`, `4` to `6`, and `7` to `8`. Freeing `A` puts it in quarantine, so `D` goes to the only free block, `9` to `11`. Freeing `B` pushes the quarantine past `1`, so `A` becomes free, and `E` takes `0` to `2`, leaving `3` free. Freeing `C` makes `B` free, and `4` to `6` merges with `3` into a block of size `4`, which `F` gets.

<details>
<summary>Reveal</summary>

**Patterns.** [Heap](./heap/asking-the-right-questions.md), [Linked List](./linked-list/asking-the-right-questions.md), [Queue](./queue/asking-the-right-questions.md), and [Hashing](./hashing/asking-the-right-questions.md), tied together with lazy deletion.

**Blocks, not addresses.** Storing one entry per address is the array of size `M` the statement forbids. A block, a start, a size, and a state of free, allocated, or quarantined, stands for any number of addresses. Memory starts as one free block, and each operation adds at most one block, so there are `O(N)` blocks for `N` operations, whatever `M` is.

**The questions.**

| Question | Piece |
|---|---|
| Which free block is largest, the smallest start on a tie? | Max-heap of free blocks |
| How is a block split or merged, and who are its neighbours by address? | Doubly linked list of blocks in address order |
| Which quarantined block becomes free next? | Queue, the oldest first |
| Where is block `id`? | Map from ID to block |

A plain array of blocks in address order would hold the neighbours, but every split and every merge would shift the blocks after it, and finding the largest free block would mean scanning. The linked list makes the split and the merge constant time, and the heap finds the largest without a scan.

**Allocating.** The top of the heap is the block to use. If it is smaller than the request, nothing fits, and the answer is `-1`. Otherwise the block is popped and replaced in the list by two new blocks, the allocated part first and the free rest after it, and the free rest goes into the heap. When the request takes the whole block, one new allocated block replaces it, and nothing goes into the heap.

```
before:   [7, size 2, C]  ⇄  [9, size 3, free]
after:    [7, size 2, C]  ⇄  [9, size 2, D]  ⇄  [11, size 1, free]
```

**Freeing.** The block becomes quarantined and joins the back of the queue. When the queue holds more than `Q` blocks, the front one becomes free. Its free neighbours are found through the list, and one new free block, running from the first of them to the last, replaces them all in the list and goes into the heap. With `Q = 0`, every freed block passes straight through.

**Where the pieces meet.** A free neighbour that is merged away is still in the heap, still marked free, and a heap cannot give it up from the middle. Left alone, it would be popped later and its memory handed out a second time. So a merged-away block is marked `"merged"`, and `allocate` pops tops until it finds one that is still free.

That one check is enough because a block in the heap never changes. A split replaces the old block with two new ones instead of shrinking it, and a merge builds a new block instead of growing one, so every block keeps the size and start it was pushed with, and the heap's order never goes out of date. The only way an entry goes stale is by being merged away.

```
call              live heap entries, size@start      picked
allocate A, 4     12@0                               0
allocate B, 3     8@4                                4
allocate C, 2     5@7                                7
allocate D, 2     3@9                                9
free B            4@0  1@11                          A becomes free
allocate E, 3     4@0  1@11                          0
free C            4@3  1@11                          B merges with 3
allocate F, 4     4@3  1@11                          3
```

The quarantine queue has no stale entries, since a quarantined block only ever leaves through the front, so its length is the real count.

**Cost.** Every operation pushes a constant number of heap entries, and each entry is popped at most once, so each operation is `O(log N)` amortized. The list, the heap, the queue, and the map all take `O(N)` space.

```javascript
{{#include ./practice/multi-pattern-algorithm/memory-fragmentation-manager.js}}
```

</details>

### M5. The Live Audience Analytics

A streaming platform receives viewing events one at a time. Every event has a user ID and a duration, a positive integer, and one user can send many events. The dashboard looks only at the most recent `W` events, and before `W` events have arrived it looks at all of them. `AudienceAnalytics(W)` supports one operation.

`recordEvent(userID, duration)` adds an event and returns `(medianDuration, leastRecentlySeenUser)` for the events in the window.

The median is the middle duration in sorted order, the smaller of the two middle values when the window holds an even number of events, so `[2, 4, 6, 8]` gives `4`.

The least recently seen user is the one whose latest event in the window is the oldest. Only a user's latest event counts, not the first, so a new event makes its user the most recently seen. A user whose events have all left the window is no longer considered.

`W` can be up to `100,000`, there are up to `200,000` events, and durations go up to `10⁹`. User IDs and durations can repeat. No operation may sort the window or scan all the users.

```
W = 4
recordEvent("A", 8)    -> (8, "A")
recordEvent("B", 2)    -> (2, "A")
recordEvent("C", 6)    -> (6, "A")
recordEvent("A", 4)    -> (4, "B")
recordEvent("D", 10)   -> (4, "B")
recordEvent("B", 1)    -> (4, "C")
recordEvent("D", 3)    -> (3, "A")
```

After the fourth event the window holds `A 8`, `B 2`, `C 6`, `A 4`, and the sorted durations `[2, 4, 6, 8]` give `4`. `A` sent the first event but also the latest one, so `B` is the least recently seen. The fifth event pushes out `A 8`, but `A 4` is still in the window, so `A` stays. After the seventh event the window holds `A 4`, `D 10`, `B 1`, `D 3`. The durations `[1, 3, 4, 10]` give `3`, and `A`, last seen at the fourth event, is older than `B` at the sixth and `D` at the seventh.

<details>
<summary>Reveal</summary>

**Patterns.** [Queue](./queue/asking-the-right-questions.md), two [Heaps](./heap/asking-the-right-questions.md) with lazy deletion, a [Linked List](./linked-list/asking-the-right-questions.md), and [Hashing](./hashing/asking-the-right-questions.md). The median half is Sliding Window Median, and the recency half is LRU Cache with a different rule for leaving.

**The questions.**

| Question | Piece |
|---|---|
| Which event leaves the window? | Queue of `{ user, duration }`, the oldest at the front |
| What is the lower median of the window? | Max-heap for the lower half, min-heap for the upper half |
| How does an expired duration leave a heap? | Lazy deletion, with a map of dead copies and a live count per half |
| Which user's latest event is the oldest? | Doubly linked list of users, the least recent at the head |
| Where is user `id` in the list, and how many of their events are in the window? | Map from user ID to node, and a count in the node |

**Least recently seen is not the oldest event.** The front of the event queue is the oldest event, but its user may have sent a newer one since. After the fourth event the queue is `A 8`, `B 2`, `C 6`, `A 4`. `A 8` is at the front, but `A` also sent `A 4`, the latest event. The answer looks only at each user's latest event, `B` at the second, `C` at the third, `A` at the fourth, and the oldest of those is `B`. So users need an order of their own, separate from the order of events.

**The median.** Picture the window's durations sorted and cut in two, with the left part holding the extra value on an odd count. The lower median is the largest value in the left part, and an arriving value only ever moves the values next to the cut. That is a max-heap for the left part and a min-heap for the right part, with the insert and the rebalance of [Find Median from Data Stream](#10-find-median-from-data-stream). Only the lower median is asked for, so the answer is always the top of the max-heap.

**Removing from a heap.** The expired duration can sit anywhere in either heap, and a heap only gives up its top. So it is never taken out. Removing a value changes the median in only one way, by shrinking one side of the cut, and two pieces of bookkeeping stand in for the removal.

A live count for each half drops by one the moment a value on that side expires, and the rebalance reads these counts in place of the heaps' lengths, which still include the dead copies. A map from duration to the number of dead copies says which tops to throw away. Whenever a top could have become dead, after a pop or when the expired value is the top itself, dead copies are popped off and the map's count goes down. Durations repeat, but any copy of a value is as good as another for a median, so a count is enough, and nothing records which event a copy came from.

```
window 1 3 5 8 9   lower [1, 3, 5]   upper [8, 9]      live 3, 2   median 5
9 leaves           dead {9: 1}                         live 3, 1
5 crosses          lower [1, 3]      upper [5, 8, 9]   live 2, 2   median 3
```

The `9` is still inside the min-heap, but it is not counted, and it sits under `5` and `8`, so no read ever reaches it. It is popped when it finally reaches the top, and the dead count throws it away there.

**The recency list.** Each user has one node in a doubly linked list, and every event moves its user to the tail, so the list stays in order of the users' latest events, the oldest at the head. The answer is the user at the head, with no search. A map from user ID to node finds the node to move without walking the list. As in LRU Cache, a node is unlinked from the middle and appended at the tail in constant time.

The difference from LRU Cache is when a user leaves. LRU Cache drops the head when it is full. Here a user leaves when their last event leaves the window, from anywhere in the list. Each node keeps a count of its user's events in the window, raised on arrival and lowered on expiry, and the node is unlinked when the count reaches `0`. The arrival is handled before the expiry, so a user whose oldest event expires in the same call as their new one, `B` at the sixth event, never drops to `0`.

**Where the pieces meet.** The event queue is the shared piece. Every expiry feeds both halves, its duration to the heaps and its user to the count, which is why each entry holds both.

```
recordEvent(user, d)
   │
   ├─ queue.push({user, d})
   ├─ median.add(d)                       ← sliding window median
   ├─ move/add user to tail, count++      ← LRU list + map
   │
   └─ if queue > W:
         old = queue.shift()
         median.remove(old.d)             ← lazy deletion
         count(old.user)--, unlink at 0   ← count-based eviction
   │
   return (median.median(), head.next.user)
```

```
call   event   expires   window             median   list (head → tail)   answer
1      A 8     -         8                  8        A                    A
2      B 2     -         8 2                2        A B                  A
3      C 6     -         8 2 6              6        A B C                A
4      A 4     -         8 2 6 4            4        B C A                B
5      D 10    A 8       2 6 4 10           4        B C A D              B
6      B 1     B 2       6 4 10 1           4        C A D B              C
7      D 3     C 6       4 10 1 3           3        A B D                A
```

At the fifth event `A 8` expires, but `A`'s count only drops from `2` to `1`, so `A` stays. At the seventh, `D` moves to the tail, then `C 6` expires, `C`'s count reaches `0`, and `C` leaves from the head.

**Cost.** Every event is a constant number of heap pushes and pops, each `O(log W)`, and each dead copy is popped only once, so an event costs `O(log W)` amortized. The queue, the list, and the maps take constant time per event, with a real queue in place of `shift`. The queue and the list take `O(W)` space. The heaps take `O(W)` for live values plus the dead copies not yet popped, `O(N)` in the worst case for `N` events.

</details>
