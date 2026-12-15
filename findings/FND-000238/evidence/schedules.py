"""Integer checks for the R1 custom FXMSS schedule argument.

This enumerates depths, small full binary trees and two 256-leaf examples.
It does not generate keys, signatures or large trees. Python 3.9+.
"""
from collections import Counter
from fractions import Fraction
from functools import lru_cache
from itertools import combinations

LIMIT = 1 << 32


def length(depth):
    # Indicator, randomizer, serialized index, counter, 32 words, Merkle path.
    return 1 + 16 + (min(depth, 64) + 7) // 8 + 2 + 32 * 16 + 16 * depth


def ones(x):
    return bin(x).count('1')


def check_sizes():
    pairs = list(combinations(range(1, 256), 2))
    doubles = [(a, b) for a, b in pairs if 2 * length(a) == length(b)]
    assert len(pairs) == 32385
    assert doubles == [(1, 35), (2, 37), (3, 39), (9, 51), (10, 53), (11, 55)]
    assert all(b - a >= 34 for a, b in doubles)
    assert length(2) == 564 and length(4) == 596
    print("Exact doubling pairs", doubles)
    # If there are no intervening leaves, every branch must reach level b.
    allowed = [(a, b) for a, b in pairs if (1 << (b - a)) <= LIMIT]
    best = max(allowed, key=lambda p: Fraction(length(p[1]), length(p[0])))
    assert best == (1, 33)
    assert max(length(b) - length(a) for a, b in allowed) == 516
    print("Maximum sustained ratio", Fraction(length(33), length(1)))
    # Root-right leaf and a full root-left subtree, counted symbolically.
    for b, bits, fits in [(35, 64, True), (35, 32, False), (33, 32, True)]:
        assert ((1 << (b - 1)) - 1 < 1 << bits) == fits
    print("Depth 1, 33, 35 sizes", [length(d) for d in [1, 33, 35]])
    for a, b in doubles:
        k = b - a
        possible = [q for q in range(1, 257) if q + ones((1 << b) - q) <= 256]
        assert max(possible) <= 224
        for r in range(27):
            assert 1 + r + (1 << (k - r)) >= 283


def small_witness():
    # A leaf is (depth from root, horizontal index). Each split preserves
    # fullness. No omitted children and no need to infer existence from sizes.
    leaves = {(0, 0)}

    def split(d, i):
        leaves.remove((d, i))
        assert d < 255 and 2 * i + 1 < LIMIT
        leaves.update(((d + 1, 2 * i), (d + 1, 2 * i + 1)))

    for d in range(28):
        split(d, 0)
    for d in range(28, 35):
        for i in range(1 << (d - 28)):
            split(d, i)
    for i in range(100):
        split(35, i)

    first = [(1, 1), (35, 100)]
    order = first + sorted(leaves.difference(first))
    assert len(order) == len(set(order)) == len(leaves) == 256
    assert set(order) == leaves
    assert sum(Fraction(1, 1 << d) for d, i in leaves) == 1
    sizes = [length(d) for d, i in order]
    assert sizes[:2] == [548, 1096]
    assert sum(sizes[0] < x < sizes[1] for x in sizes[2:]) == 27
    print("256-leaf example", Counter(d for d, i in leaves if d >= 35),
          "and one leaf per depth from 1 through 28")


def long_run():
    # Pair the first 224 nodes at depth 35 from right to left. If a level
    # has an odd population, add the missing right sibling as a leaf.
    current = 224
    leaves = {(35, i) for i in range(current)}
    for depth in range(35, 0, -1):
        if current % 2:
            leaves.add((depth, current))
            current += 1
        current //= 2
    assert current == 1 and len(leaves) == 252
    for depth in (2, 3, 4, 5):
        leaves.remove((depth, 1))
        leaves.update([(depth + 1, 2), (depth + 1, 3)])

    # Literal binary addresses cross-check both fullness and disjointness.
    assert all(0 <= i < min(1 << d, LIMIT) for d, i in leaves)
    paths = [format(i, f"0{d}b") for d, i in leaves]
    assert all(not x.startswith(y) and not y.startswith(x)
               for x, y in combinations(paths, 2))
    assert sum(1 << (35 - len(w)) for w in paths) == (1 << 35)
    order = [(1, 1)] + [(35, i) for i in range(224)]
    order += sorted(leaves.difference(order))
    assert set(order) == leaves and len(order) == len(leaves) == 256
    assert [length(d) for d, i in order[:225]] == [548] + [1096] * 224
    assert all(548 < length(d) < 1096 for d, i in order[225:])
    print("Longest doubled run", 224, "remaining intermediate sizes", 31)


@lru_cache(None)
def all_trees(k):
    # Exhaust all ordered full trees of height at most k as depth tuples.
    # Equal tuples from different trees are deliberately counted separately.
    if k == 0:
        return [(0,)]
    smaller = all_trees(k - 1)
    return [(0,)] + [tuple(d + 1 for d in left + right)
                     for left in smaller for right in smaller]


def check_frontiers():
    checked = 0
    for k in range(1, 5):
        minima = {}
        for depths in all_trees(k):
            q = depths.count(k)
            if not q:
                continue
            r = len(depths) - q
            assert r >= ones((1 << k) - q) == k - ones(q - 1)
            assert (q << r) >= 1 << k
            minima[r] = min(q, minima.get(r, q))
            checked += 1
        assert all(minima[r] == 1 << (k - r) for r in range(k))
    assert checked == 676
    print("Exhausted toy trees of exact heights 1 through 4", checked)


if __name__ == "__main__":
    check_sizes()
    small_witness()
    long_run()
    check_frontiers()
