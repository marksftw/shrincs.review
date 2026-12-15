"""FND-000231. Exact integer counting and directed bounds for the ideal model.
No keys, signatures, hash functions, input files or third-party dependencies.
"""
from math import comb, log2

N = 2**128


def product(left, right):
    result = [0] * (len(left) + len(right) - 1)
    for i, x in enumerate(left):
        for j, y in enumerate(right):
            result[i + j] += x * y
    return result


def score_counts():
    # The checksum is the sum of the 32 complemented digits.
    weight = [1]
    for _ in range(32):
        weight = product(weight, [1] * 16)
    labels = [0] * 32
    for c, ways in enumerate(weight):
        steps = c + sum(15 - int(d, 16) for d in f"{c:03x}")
        score, remainder = divmod(steps - 45, 15)
        assert not remainder and score == c // 16 + c // 256
        labels[score] += ways
    assert sum(labels) == N and labels[0] == comb(47, 15) and labels[31] == 1
    assert [i for i, x in enumerate(labels) if x == 0] == [16]
    return labels


def union_bound(labels):
    # Uniform independent labels on each single path suffice for this part.
    totals = [1]
    for _ in range(5):
        totals = product(totals, labels)
    assert len(totals) == 156 and all(totals) and sum(totals) == 2**640
    outside = sum(totals[:30]) + sum(totals[121:])
    assert outside * 2**45 < 2**(640 - 66)
    print("Outer interval", 467 + 15 * 30, 467 + 15 * 120)
    print("log2 of union bound (display only)", log2(outside) + 45 - 640)


# The following calculation assumes independent labels on distinct edges.
# State values are CDF bounds on a grid of 10^-42. Compute the 512th power
# as an exact rational before rounding the result down or up at each depth.
Q = 10**42
DEN = (N * Q)**512


def max_cdf(labels, upper):
    table = [Q]
    for depth in range(1, 6):
        row = []
        for t in range(31 * depth + 1):
            mass = sum(w * table[min(t - j, len(table) - 1)]
                       for j, w in enumerate(labels) if j <= t)
            row.append((Q * mass**512 + (DEN - 1 if upper else 0)) // DEN)
        table = row
    return table


def report(labels, minimum, thresholds):
    # For the minimum, reflect each score s to 31 - s and use
    # P(min <= t) = 1 - P(max reflected <= 154 - t).
    weights = labels[::-1] if minimum else labels
    low, high = max_cdf(weights, False), max_cdf(weights, True)
    assert all(0 <= hi - lo < Q // 10**24 for lo, hi in zip(low, high))
    for k, t in enumerate(thresholds):
        if minimum:
            a, b = Q - high[154 - t], Q - low[154 - t]
        else:
            a, b = low[t], high[t]
        assert (2 * b < Q if k == 0 else 2 * a > Q)
        print("min" if minimum else "max", 467 + 15 * t, "CDF in",
              (a * 10**8 // Q / 10**8, -(-b * 10**8 // Q) / 10**8))


if __name__ == "__main__":
    counts = score_counts()
    union_bound(counts)
    report(counts, True, (45, 46))
    report(counts, False, (104, 105))
