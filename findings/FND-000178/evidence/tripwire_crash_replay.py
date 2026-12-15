#!/usr/bin/env python3
"""Experiment: does the P2MR Tripwire marker survive a crash in the middle of a coins flush?

node 0: victim. Receives the tripping block with -dbbatchsize/-dbcrashratio set, is
        killed by the simulated crash during the coins flush, then restarts plainly.
node 1: control. Never restarted, never crashes.
node 2: negative control. Same sequence as the victim, with the same -dbbatchsize,
        but without -dbcrashratio: flush and clean stop instead of the crash.

The script records what it sees; it asserts only the preconditions.
"""
import json
import os
import sys

sys.path.insert(0, "/private/tmp/shrincs-review/bitcoin-dev/test/functional")

from test_framework.crypto import p521  # noqa: E402
from test_framework.messages import (  # noqa: E402
    COutPoint,
    CTransaction,
    CTxIn,
    CTxInWitness,
    CTxOut,
)
from test_framework.p2mr import (  # noqa: E402
    LEAF_VERSION_ECC,
    p2mr_construct,
    p2mr_control_block,
    p2mr_sighash,
    p2mr_tripwire_script,
    sign_ecc,
)
from test_framework.script import (  # noqa: E402
    CScript,
    OP_CHECKSIG,
)
from test_framework.test_framework import BitcoinTestFramework  # noqa: E402
from test_framework.util import assert_equal  # noqa: E402
from test_framework.wallet import MiniWallet  # noqa: E402

ACTIVATION_HEIGHT = 120
AMOUNT = 100_000
FEE = 20_000
ANYONE = "raw(51)"
VICTIM, CONTROL, NEGATIVE = 0, 1, 2
NAMES = {VICTIM: "victim", CONTROL: "control", NEGATIVE: "negative-control"}


class TripwireCrashReplay(BitcoinTestFramework):
    def add_options(self, parser):
        parser.add_argument("--dbbatchsize", type=int, default=1)
        parser.add_argument("--dbcrashratio", type=int, default=1)
        parser.add_argument("--extrablocks", type=int, default=0, help="blocks mined after the tripping block, before the flush")

    def set_test_params(self):
        self.num_nodes = 3
        self.setup_clean_chain = True
        self.tripwire_seckey, self.tripwire_pubkey = p521.generate_key(b"tripwire")
        self.base_args = [
            f"-testactivationheight=p2mr@{ACTIVATION_HEIGHT}",
            f"-testp2mrtripwirekey={self.tripwire_pubkey.hex()}",
            "-acceptnonstdtxn=0",
        ]
        self.extra_args = [self.base_args] * 3

    def record(self, key, value):
        self.results[key] = value
        self.log.info(f"RESULT {key} = {json.dumps(value, default=str)}")

    def fund(self, scripts):
        tx = self.wallet.create_self_transfer(fee_rate=0)["tx"]
        tx.vout[0].nValue -= AMOUNT * len(scripts) + FEE
        for script in scripts:
            tx.vout.append(CTxOut(AMOUNT, script))
        self.wallet.sendrawtransaction(from_node=self.nodes[CONTROL], tx_hex=tx.serialize().hex())
        return [(COutPoint(tx.txid_int, 1 + i), tx.vout[1 + i]) for i in range(len(scripts))]

    def spend(self, outpoint, spent, leaf, seckey):
        tx = CTransaction()
        tx.version = 2
        tx.vin = [CTxIn(outpoint, nSequence=0xfffffffd)]
        tx.vout = [CTxOut(AMOUNT - FEE, self.wallet.get_output_script())]
        sighash = p2mr_sighash(tx, [spent], 0, 0, leaf)
        tx.wit.vtxinwit = [CTxInWitness()]
        tx.wit.vtxinwit[0].scriptWitness.stack = [sign_ecc(seckey, sighash), bytes(leaf.script), p2mr_control_block(leaf)]
        return tx

    def state(self, i):
        node = self.nodes[i]
        utxo = node.gettxoutsetinfo()
        return {
            "getbestblockhash": node.getbestblockhash(),
            "getblockcount": node.getblockcount(),
            "getp2mrtripwireinfo": node.getp2mrtripwireinfo(),
            "gettxoutsetinfo.txouts": utxo["txouts"],
            "gettxoutsetinfo.hash_serialized_3": utxo["hash_serialized_3"],
        }

    def try_rpc(self, fn, *args, **kwargs):
        try:
            return {"ok": fn(*args, **kwargs)}
        except Exception as e:  # recorded verbatim
            return {"error": f"{type(e).__name__}: {e}"}

    def run_test(self):
        self.results = {}
        victim, control, negative = self.nodes
        crash_args = [f"-dbbatchsize={self.options.dbbatchsize}", f"-dbcrashratio={self.options.dbcrashratio}"]
        negative_args = [f"-dbbatchsize={self.options.dbbatchsize}"]
        self.record("options", {"base_args": self.base_args, "victim_crash_args": crash_args, "negative_control_args": negative_args, "extrablocks": self.options.extrablocks})

        self.wallet = MiniWallet(control)
        seckey1, pubkey1 = p521.generate_key(b"one")
        _, pubkey2 = p521.generate_key(b"two")
        tree = p2mr_construct([
            ("ecc_p521", CScript([pubkey1, OP_CHECKSIG]), LEAF_VERSION_ECC),
            ("ecc_other", CScript([pubkey2, OP_CHECKSIG]), LEAF_VERSION_ECC),
        ])
        ecc_leaf = tree.leaves["ecc_p521"]
        assert_equal(ecc_leaf.version, 0xc4)
        tripwire_script, tripwire_leaf = p2mr_tripwire_script(self.tripwire_pubkey)

        self.log.info("a. Build the chain: activate P2MR, fund two Tripwire outputs and ECC-leaf outputs, confirm")
        self.generate(self.wallet, 10, sync_fun=self.sync_blocks)
        self.generate(control, ACTIVATION_HEIGHT - control.getblockcount(), sync_fun=self.sync_blocks)
        funded = self.fund([tripwire_script, tripwire_script] + [tree.scriptPubKey] * 4)
        self.generate(control, 1, sync_fun=self.sync_blocks)
        tripwires, coins = funded[:2], funded[2:]
        for n in self.nodes:
            info = n.getp2mrtripwireinfo()
            assert_equal(info["active"], True)
            assert_equal(info["tripped"], False)
            assert_equal(info["scriptPubKey"], tripwire_script.hex())
        ecc_spend = self.spend(*coins[0], ecc_leaf, seckey1)
        ecc_spend_hex = ecc_spend.serialize().hex()
        self.record("before_trip.testmempoolaccept_0xc4", {NAMES[i]: self.nodes[i].testmempoolaccept([ecc_spend_hex]) for i in range(3)})

        self.log.info("a. Isolate the nodes, flush that state with a clean restart; the victim gets the crash options")
        self.disconnect_nodes(0, 1)
        self.disconnect_nodes(1, 2)
        self.restart_node(VICTIM, extra_args=self.base_args + crash_args)
        self.restart_node(NEGATIVE, extra_args=self.base_args + negative_args)
        funded_tip = control.getbestblockhash()
        for n in self.nodes:
            assert_equal(n.getbestblockhash(), funded_tip)
            assert_equal(n.getpeerinfo(), [])

        self.log.info("b. The control mines the block that trips the Tripwire; victim and negative control get it with submitblock")
        trip = self.spend(*tripwires[0], tripwire_leaf, self.tripwire_seckey)
        trip_hash = self.generateblock(control, ANYONE, [trip.serialize().hex()], sync_fun=self.no_op)["hash"]
        hashes = [trip_hash]
        if self.options.extrablocks:
            hashes += self.generate(control, self.options.extrablocks, sync_fun=self.no_op)
        for block_hash in hashes:
            raw = control.getblock(block_hash, 0)
            for i in (VICTIM, NEGATIVE):
                assert_equal(self.nodes[i].submitblock(raw), None)
        self.record("trip_block", {"hash": trip_hash, "height": control.getblock(trip_hash)["height"], "tip": hashes[-1]})
        self.record("after_trip_in_memory.getp2mrtripwireinfo", {NAMES[i]: self.nodes[i].getp2mrtripwireinfo() for i in range(3)})
        self.record("after_trip_in_memory.testmempoolaccept_0xc4", {NAMES[i]: self.nodes[i].testmempoolaccept([ecc_spend_hex]) for i in range(3)})

        self.log.info("b. Flush the coins cache with gettxoutsetinfo: the victim is expected to die of the simulated crash")
        self.record("victim.gettxoutsetinfo_during_flush", self.try_rpc(victim.gettxoutsetinfo))
        victim.wait_until_stopped()
        self.record("negative_control.gettxoutsetinfo_during_flush", self.try_rpc(negative.gettxoutsetinfo))
        self.stop_node(NEGATIVE)

        self.log.info("c. Restart victim and negative control without the crash options")
        self.start_node(VICTIM, extra_args=self.base_args)
        self.start_node(NEGATIVE, extra_args=self.base_args)
        states = {NAMES[i]: self.state(i) for i in range(3)}
        self.record("after_restart.state", states)
        differs = states["victim"] != states["control"]
        self.record("after_restart.victim_differs_from_control", differs)
        self.record("after_restart.negative_control_differs_from_control", states["negative-control"] != states["control"])

        self.log.info("d. A valid spend through leaf version 0xc4, on every node")
        self.record("after_restart.testmempoolaccept_0xc4", {NAMES[i]: self.nodes[i].testmempoolaccept([ecc_spend_hex]) for i in range(3)})

        self.log.info("d. Each node tries to mine that spend; a block mined by the victim is offered to the others")
        for i in (CONTROL, NEGATIVE):
            self.record(f"{NAMES[i]}.generateblock_0xc4", self.try_rpc(self.nodes[i].generateblock, ANYONE, [ecc_spend_hex], called_by_framework=True))
        mined = self.try_rpc(victim.generateblock, ANYONE, [ecc_spend_hex], called_by_framework=True)
        self.record("victim.generateblock_0xc4", mined)
        if "ok" in mined:
            raw = victim.getblock(mined["ok"]["hash"], 0)
            for i in (CONTROL, NEGATIVE):
                self.record(f"{NAMES[i]}.submitblock_of_victim_block", self.try_rpc(self.nodes[i].submitblock, raw))
            self.log.info("d. The victim spends the second Tripwire output")
            second = self.spend(*tripwires[1], tripwire_leaf, self.tripwire_seckey)
            self.record("victim.generateblock_second_tripwire_spend", self.try_rpc(victim.generateblock, ANYONE, [second.serialize().hex()], called_by_framework=True))
        self.record("final.state", {NAMES[i]: self.state(i) for i in range(3)})
        self.record("final.getchaintips", {NAMES[i]: self.nodes[i].getchaintips() for i in range(3)})

        with open(os.path.join(self.options.tmpdir, "results.json"), "w") as f:
            json.dump(self.results, f, indent=1, default=str)


if __name__ == "__main__":
    TripwireCrashReplay(__file__).main()
