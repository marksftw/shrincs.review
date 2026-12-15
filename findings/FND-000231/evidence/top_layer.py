"""FND-000231. Exhaust the top-layer message set for a public test pattern.

This is an independent computation of 512 Merkle roots, with no external
inputs. It generates no signatures. The fixed bytes are for arithmetic only.
Reference for field order and sizes: PIN-R1-bip-impl, impl/shrincs.py,
lines 99-147, 156-163, 267-311, 400-478, 497-513, 645-649, 745-752,
1028-1042 and 1721-1725.
"""
from collections import Counter
from hashlib import sha256
from struct import pack


def layer_three_root(tree):
    # Fixed byte pattern 00 through 2f, inclusive. Only two slices are used.
    domain = bytes(range(32, 48)) + bytes(48) + pack(">BQ", 3, tree)
    base = sha256(domain)

    def digest(suffix):
        state = base.copy()
        state.update(suffix)
        return state.digest()[:16]

    nodes = []
    for leaf in range(512):
        tips = bytearray()
        for chain in range(35):
            pair = pack(">II", leaf, chain)
            value = digest(b"\x05" + pair + bytes(4) + bytes(range(16)))
            prefix = b"\x00" + pair
            for step in range(15):
                value = digest(prefix + pack(">I", step) + value)
            tips.extend(value)
        nodes.append(digest(pack(">BIII", 1, leaf, 0, 0) + tips))

    for height in range(1, 10):
        nodes = [
            digest(pack(">BIII", 2, 0, height, j) + left + right)
            for j, (left, right) in enumerate(zip(nodes[::2], nodes[1::2]))
        ]
    assert len(nodes) == 1
    return nodes[0]


def steps(root):
    checksum = sum(15 - int(x, 16) for x in root.hex())
    cost = checksum + sum(15 - int(x, 16) for x in f"{checksum:03x}")
    assert cost == 45 + 15 * (checksum // 16 + checksum // 256)
    return cost


if __name__ == "__main__":
    roots = [layer_three_root(i) for i in range(512)]
    fingerprint = sha256(b"".join(roots)).hexdigest()
    costs = list(map(steps, roots))
    print("Root list SHA-256", fingerprint)
    print("Histogram", sorted(Counter(costs).items()))
    print("Minimum at", [i for i, c in enumerate(costs) if c == min(costs)])
    print("Maximum at", [i for i, c in enumerate(costs) if c == max(costs)])
    bounds = (242 + 4 * 45 + min(costs), 242 + 4 * 510 + max(costs))
    print("Outer bounds for this example", bounds)
    assert fingerprint == "b0829e602d89c9f00767d1854e0be7d51b41fe3f4c030526bdad1643b9665e2a"
    assert bounds == (617, 2642)
