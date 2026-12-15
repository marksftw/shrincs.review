"""Vector generator for TASK-000435 (wots_tw_chain_iter), TASK-000436 (wots_c_chain_iter),
TASK-000437 (wots_c_grind_to_constant_sum) and TASK-000438 (xmss_node).

Runs the R1 reference (impl/shrincs.py, blob 414ed01c at 4a01ad55) on each input and records what it does.
Written for a network-off sandbox. Output: JSON Lines between ==BEGIN <name>== / ==END <name>== markers, then one
input line per vector for the wallet and node harnesses (==BEGIN probes==): <id>|<op>|<args...>.
"""
import json, sys, traceback
sys.setrecursionlimit(400)
sys.path.insert(0, "impl")
import shrincs as S

H = lambda b: b.hex()
out = {"435": [], "436": [], "437": [], "438": [], "probes": []}


def run(fn):
    try:
        r = fn()
    except AssertionError:
        tb = traceback.extract_tb(sys.exc_info()[2])[-1]
        return {"result": "AssertionError", "at": "impl/shrincs.py:%d" % tb.lineno}
    except RecursionError:
        return {"result": "RecursionError"}
    except Exception as e:  # recorded, not hidden
        tb = traceback.extract_tb(sys.exc_info()[2])[-1]
        return {"result": type(e).__name__, "detail": str(e)[:120], "at": "impl/shrincs.py:%d" % tb.lineno}
    if isinstance(r, S.Err):
        return {"result": "Err", "error": type(r.error).__name__}
    if isinstance(r, (bytes, bytearray)):
        return {"result": "bytes", "len": len(r), "hex": H(r)}
    if isinstance(r, tuple) and len(r) == 2 and isinstance(r[0], int):
        idx = list(r[1])
        return {"result": "ok", "counter": r[0], "indexes": idx, "sum": sum(idx)}
    return {"result": repr(r)[:200]}


def add(task, vid, op, inp, expected, reason, fn, probe=None):
    obs = run(fn)
    out[task].append({"format": "shrincs-vector/1", "id": vid, "task": task, "op": op, "input": inp,
                      "expected": expected, "reason": reason, "observed": {"reference": obs}})
    for p in ([probe] if isinstance(probe, str) else probe or []):
        out["probes"].append(vid + "|" + p)
    return obs


NODE = bytes(range(16))
PKS = bytes(range(0x20, 0x30))
SKS = bytes(range(16))
SPEC = "SHRINCS.md:512-518 (entry assertions are normative for callers; an implementation need not check them at run time)"

# ============ TASK-000435: wots_tw_chain_iter (impl/shrincs.py:611-650, assertion :645) ============
R435 = "impl/shrincs.py:629-632, :645; SHRINCS.md:1296-1299 (start < 2**WOTS_TW_CHAIN_BITS; stop at least start, at most 2**WOTS_TW_CHAIN_BITS - 1)"
def TW(vid, node, a, b, addr, expected, reason, probe=True):
    layer, tree, kp, ch = addr
    return add("435", vid, "wots_tw_chain_iter",
               {"node": H(node), "start": a, "stop": b, "pk_seed": H(PKS), "layer": layer, "tree_address": tree,
                "keypair_index": kp, "chain_index": ch}, expected, reason,
               lambda: S.wots_tw_chain_iter(node, a, b, PKS, layer, tree, kp, ch),
               probe=("twchain|%s|%d|%d|%s|%d|%d|%d|%d" % (H(node), a, b, H(PKS), layer, tree, kp, ch)) if probe else None)
A0 = (0, 0, 0, 0)
TW("435-start-gt-stop", NODE, 5, 4, A0, "AssertionError at :645 (start <= stop)", R435)
TW("435-stop-16", NODE, 0, 16, A0, "AssertionError at :645 (stop < 16, just outside)", R435)
TW("435-start16-stop16", NODE, 16, 16, A0, "AssertionError at :645 (start <= stop holds, stop < 16 fails)", R435)
TW("435-stop-u32max", NODE, 0, 2**32 - 1, A0, "AssertionError at :645 (largest UInt32 stop)", R435, probe=False)
TW("435-in-0-0", NODE, 0, 0, A0, "node unchanged (no step)", R435 + " (lower edge, inside)")
TW("435-in-15-15", NODE, 15, 15, A0, "node unchanged (no step)", R435 + " (upper edge, inside)")
TW("435-in-0-1", NODE, 0, 1, A0, "one F step at hash index 0", "SHRINCS.md:1286-1323 (one step, hash index set to that step)")
TW("435-in-14-15", NODE, 14, 15, A0, "one F step at hash index 14 (the last used)", "SHRINCS.md:1286-1323")
TW("435-in-0-15", NODE, 0, 15, A0, "15 steps, hash indexes 0..14 (the shape keygen uses, :748-750)", "SHRINCS.md:1286-1323")
mid = S.wots_tw_chain_iter(NODE, 0, 7, PKS, *A0)
TW("435-compose-7-15", mid, 7, 15, A0, "equal to 435-in-0-15 (a chain resumed at index 7)", "impl/shrincs.py:647-648 (step-by-step definition)")
TW("435-addr-max", NODE, 3, 15, (0, 2**36 - 1, 511, 34), "12 steps; largest tree_address, keypair_index and chain_index verify passes",
   "impl/shrincs.py:1587-1588, :1199 (tree_address below 2**36 at layer 0, keypair_index below 2**9, chain_index below 35)")
TW("435-neg-start-stop", NODE, -1, -1, A0, "node unchanged: :645 has no lower bound and no step runs (out of type: UInt32)",
   "SHRINCS.md:494-495 (UInt32 is [0, 2**32)); Python-only: the node and wallet types cannot hold -1", probe=False)
TW("435-neg-start", NODE, -1, 0, A0, "AssertionError at :44 (to_bytes of hash index -1), not :645",
   "SHRINCS.md:494-495, :536; Python-only", probe=False)
SIG560 = bytes((7 * i + 3) % 256 for i in range(560))
for vid, msg, why in (("435-verify-ff", b"\xff" * 16, "indexes [15]*32 + [0,0,0]: 32 chains with no step, 3 checksum chains with 15"),
                      ("435-verify-00", b"\x00" * 16, "indexes [0]*32 + checksum digits: full chains and short checksum chains")):
    add("435", vid, "wots_tw_pubkey_from_sig", {"signature": H(SIG560), "message": H(msg), "pk_seed": H(PKS), "layer": 0,
        "tree_address": 0, "keypair_index": 0}, "16-byte public key; " + why,
        "impl/shrincs.py:789-823 (the verifier's call into wots_tw_chain_iter, :818-821)",
        lambda msg=msg: S.wots_tw_pubkey_from_sig(SIG560, msg, PKS, 0, 0, 0),
        probe="twpkfromsig|%s|%s|%s|0|0|0" % (H(SIG560), H(msg), H(PKS)))
add("435", "435-pubkey-gen", "wots_tw_pubkey_gen", {"sk_seed": H(SKS), "pk_seed": H(PKS), "layer": 0, "tree_address": 0,
    "keypair_index": 0}, "16-byte public key: all 35 chains (0, 15)", "impl/shrincs.py:721-752 (keygen's call, :748-750)",
    lambda: S.wots_tw_pubkey_gen(SKS, PKS, 0, 0, 0), probe="twpkgen|%s|%s|0|0|0" % (H(SKS), H(PKS)))

# ============ TASK-000436: wots_c_chain_iter (impl/shrincs.py:651-685, assertion :680) ============
R436 = "impl/shrincs.py:667-670, :680; SHRINCS.md:1343-1350 (start < 2**WOTS_C_CHAIN_BITS; stop at least start, at most 2**WOTS_C_CHAIN_BITS - 1)"
T = (250, 1, 7)
def WC(vid, node, a, b, t, expected, reason, probe=True):
    h, i, c = t
    return add("436", vid, "wots_c_chain_iter",
               {"node": H(node), "start": a, "stop": b, "pk_seed": H(PKS), "node_height": h, "node_index": i, "chain_index": c},
               expected, reason, lambda: S.wots_c_chain_iter(node, a, b, PKS, h, i, c),
               probe=("cchain|%s|%d|%d|%s|%d|%d|%d" % (H(node), a, b, H(PKS), h, i, c)) if probe else None)
WC("436-start-gt-stop", NODE, 5, 4, T, "AssertionError at :680 (start <= stop)", R436)
WC("436-stop-16", NODE, 0, 16, T, "AssertionError at :680 (stop < 16, just outside)", R436)
WC("436-start16-stop16", NODE, 16, 16, T, "AssertionError at :680 (stop < 16 fails)", R436)
WC("436-u32max-u32max", NODE, 2**32 - 1, 2**32 - 1, T, "AssertionError at :680 (largest UInt32 start and stop)", R436)
WC("436-in-0-0", NODE, 0, 0, T, "node unchanged (no step)", R436 + " (lower edge, inside)")
WC("436-in-15-15", NODE, 15, 15, T, "node unchanged (no step)", R436 + " (upper edge, inside)")
WC("436-in-0-1", NODE, 0, 1, T, "one F step at hash index 0", "SHRINCS.md:1335-1337 (hash index set to that step)")
WC("436-in-14-15", NODE, 14, 15, T, "one F step at hash index 14 (the last used)", "SHRINCS.md:1335-1337")
WC("436-in-0-15", NODE, 0, 15, T, "15 steps (the shape keygen uses)", "SHRINCS.md:1335-1337")
mid = S.wots_c_chain_iter(NODE, 0, 5, PKS, *T)
WC("436-compose-5-12", mid, 5, 12, T, "equal to the 0..12 chain below", "impl/shrincs.py:682-684 (step-by-step definition)")
WC("436-in-0-12", NODE, 0, 12, T, "12 steps (compare with 436-compose-5-12)", "SHRINCS.md:1335-1337")
WC("436-reach-max-height", NODE, 3, 15, (254, 1, 31), "12 steps; largest node_height the verifier accepts (signer-reachable), last chain",
   "impl/shrincs.py:1778 (SHRINCS.md:3127), leaf (1, 254); verifier impl/shrincs.py:1938, :1950")
WC("436-reach-max-index", NODE, 3, 15, (191, 2**64 - 1, 31), "12 steps; node_index 2**64 - 1 (leaf depth 64, no bound in the verifier)",
   "impl/shrincs.py:1946-1950 (verifier: no index bound at depth 64; a balanced depth-64 signer tree reaches it, impl/shrincs.py:1781-1782, though the docstring at :1277-1278 says < 2**32)")
WC("436-height-256", NODE, 0, 1, (256, 1, 7), "AssertionError at :44 (to_bytes of height 256), not :680",
   "SHRINCS.md:494-495, :509-510, :536; Python-only (u8 / uint8_t)", probe=False)
WC("436-height-256-noop", NODE, 0, 0, (256, 1, 7), "node unchanged: no address is built when no step runs, so :680 does not guard it",
   "SHRINCS.md:494-495; Python-only", probe=False)

# ============ TASK-000437: wots_c_grind_to_constant_sum (impl/shrincs.py:855-881, error site :880) ============
R437 = "impl/shrincs.py:859-871, :875-880; SHRINCS.md:1620-1630 (lowest counter in [0, 2**16) whose index set sums to WOTS_C_CONSTANT_SUM, or Err)"
DIG = bytes(range(32))
def G(vid, pk, dig, h, i, expected, reason, probe=True):
    return add("437", vid, "wots_c_grind_to_constant_sum", {"pk_seed": H(pk), "message_digest": H(dig), "node_height": h, "node_index": i},
               expected, reason, lambda: S.wots_c_grind_to_constant_sum(pk, dig, h, i),
               probe=("grind|%s|%s|%d|%d" % (H(pk), H(dig), h, i)) if probe else None)
G("437-ok-h0-i0", PKS, DIG, 0, 0, "(counter, 32 indexes): the lowest constant-sum counter", R437)
G("437-ok-h254-i1", PKS, DIG, 254, 1, "(counter, indexes) at the unbalanced leaf (254, 1)", R437 + "; impl/shrincs.py:1778 (SHRINCS.md:3127)")
G("437-ok-h255-i0", PKS, DIG, 255, 0, "(counter, indexes): 255 is inside UInt8 (no caller passes it)", R437)
G("437-ok-i-u64max", PKS, DIG, 1, 2**64 - 1, "(counter, indexes): node_index 2**64 - 1, inside UInt64", R437)
# digests whose lowest counter is 0, and one whose lowest counter needs both counter bytes (>= 256)
c0 = next(bytes([k]) * 32 for k in range(256) if S.wots_c_map_digest(PKS, bytes([k]) * 32, 0, 0, 0) is not None)
G("437-counter0", PKS, c0, 0, 0, "counter 0 (the lower boundary)", R437 + " (a digest chosen so counter 0 is constant-sum)")
hi = None
for k in range(4096):
    d = k.to_bytes(2, "big") * 16
    r = S.wots_c_grind_to_constant_sum(PKS, d, 0, 0)
    if not isinstance(r, S.Err) and r[0] >= 256:
        hi = d
        break
if hi is not None:
    G("437-counter-ge256", PKS, hi, 0, 0, "counter >= 256: both bytes of to_bytes(counter, 2) are used", R437 + "; SHRINCS.md:1628")
G("437-h256", PKS, DIG, 256, 0, "AssertionError at :44 (to_bytes of height 256)", "SHRINCS.md:494-495, :509-510; Python-only (u8 / uint8_t)", probe=False)
G("437-i-2p64", PKS, DIG, 0, 2**64, "AssertionError at :44 (to_bytes of index 2**64)", "SHRINCS.md:494-495, :509-510; Python-only (u64 / uint64_t)", probe=False)
G("437-digest-31", PKS, DIG[:31], 0, 0, "no check in R1: a result over 31 bytes (input is Bytes[32])", "SHRINCS.md:488, :517-518 (annotations are inert in R1)")
G("437-pkseed-15", PKS[:15], DIG, 0, 0, "no check in R1: a result over a 15-byte pk_seed (input is Bytes[16])", "SHRINCS.md:488, :517-518")
def forced():
    old = S.WOTS_C_CONSTANT_SUM
    S.WOTS_C_CONSTANT_SUM = 481          # above the largest possible sum, 32 * 15 = 480
    try:
        return S.wots_c_grind_to_constant_sum(PKS, DIG, 0, 0)
    finally:
        S.WOTS_C_CONSTANT_SUM = old
add("437", "437-exhaust-forced", "wots_c_grind_to_constant_sum",
    {"pk_seed": H(PKS), "message_digest": H(DIG), "node_height": 0, "node_index": 0, "WOTS_C_CONSTANT_SUM": 481},
    "Err(WotsCGrindExhausted) from :880 after all 2**16 counters (the constant is overridden to 481 for this call only)",
    "impl/shrincs.py:871, :880; SHRINCS.md:1702 (below 1 in 2**1450 with the real constant)", forced)

# ============ TASK-000438: xmss_node (impl/shrincs.py:1002-1043, assertions :1028, :1029) ============
R438 = "impl/shrincs.py:1028-1029; SHRINCS.md:1952-1953 (node_height at most SPHX_XMSS_HEIGHT = 9; node_index below 2**(9 - node_height))"
SEED = bytes(range(48))
SK, PK = SEED[0:16], SEED[32:48]
def X(vid, i, h, layer, tree, expected, reason, probe=None):
    return add("438", vid, "xmss_node", {"sk_seed": H(SK), "node_index": i, "node_height": h, "pk_seed": H(PK), "layer": layer,
               "tree_address": tree}, expected, reason, lambda: S.xmss_node(SK, i, h, PK, layer, tree), probe=probe)
X("438-h10-i0", 0, 10, 4, 0, "AssertionError at :1028 (height 10 > 9)", R438)
X("438-h9-i1", 1, 9, 4, 0, "AssertionError at :1029 (one node at height 9)", R438)
X("438-h8-i2", 2, 8, 4, 0, "AssertionError at :1029 (just outside at height 8)", R438)
X("438-h1-i256", 256, 1, 4, 0, "AssertionError at :1029 (just outside at height 1)", R438)
X("438-h0-i512", 512, 0, 4, 0, "AssertionError at :1029 (leaf index 512 of 512 leaves)", R438)
X("438-h0-i2p32", 2**32, 0, 4, 0, "AssertionError at :1029 (out of UInt32, caught by the tighter bound)", R438)
X("438-h0-ineg1", -1, 0, 4, 0, "AssertionError at :44, not :1029 (-1 < 512 passes; no lower bound)", "SHRINCS.md:494-495; Python-only")
X("438-hneg1", 0, -1, 4, 0, "neither assertion fires (-1 <= 9; 0 < 2**10); recursion never reaches height 0", "SHRINCS.md:494-495; Python-only, no cross-implementation expectation")
X("438-layer256", 0, 0, 256, 0, "AssertionError at :44 (layer is UInt8)", "SHRINCS.md:494-495; Python-only")
X("438-tree2p64", 0, 0, 4, 2**64, "AssertionError at :44 (tree_address is UInt64)", "SHRINCS.md:494-495; Python-only")
X("438-h0-i511", 511, 0, 4, 0, "16 bytes: the last leaf, equal to wots_tw_pubkey_gen(sk, pk, 4, 0, 511)", R438 + " (just inside)",
  probe="twpkgen|%s|%s|4|0|511" % (H(SK), H(PK)))
X("438-h8-i1", 1, 8, 4, 0, "16 bytes: the right child of the root", R438 + " (just inside at height 8)")
X("438-h9-i0", 0, 9, 4, 0, "16 bytes: the root, equal to sl_root of shrincs_keygen(SEED) (the keygen call, :1725)", R438,
  probe="xmssroot|%s|%s|4|0" % (H(SK), H(PK)))
X("438-h9-i0-lmax", 0, 9, 255, 2**64 - 1, "16 bytes: inside UInt8 and UInt64 although no caller passes these", "SHRINCS.md:494-495",
  probe="xmssroot|%s|%s|255|%d" % (H(SK), H(PK), 2**64 - 1))

for name in ("435", "436", "437", "438"):
    print("==BEGIN %s==" % name)
    for row in out[name]:
        print(json.dumps(row, separators=(",", ":")))
    print("==END %s==" % name)
print("==BEGIN probes==")
for line in out["probes"]:
    print(line)
print("==END probes==")
# R1 self-checks: composition equalities and the root/leaf identities
chk = {
    "435-compose": S.wots_tw_chain_iter(mid := S.wots_tw_chain_iter(NODE, 0, 7, PKS, *A0), 7, 15, PKS, *A0) == S.wots_tw_chain_iter(NODE, 0, 15, PKS, *A0),
    "436-compose": S.wots_c_chain_iter(S.wots_c_chain_iter(NODE, 0, 5, PKS, *T), 5, 12, PKS, *T) == S.wots_c_chain_iter(NODE, 0, 12, PKS, *T),
    "438-leaf": S.xmss_node(SK, 511, 0, PK, 4, 0) == S.wots_tw_pubkey_gen(SK, PK, 4, 0, 511),
    "438-root-is-sl_root": S.xmss_node(SK, 0, 9, PK, 4, 0) == S.shrincs_keygen(SEED, b"\x00\x03")[1][16:32],
}
print("==BEGIN checks==")
print(json.dumps(chk))
print("==END checks==")
