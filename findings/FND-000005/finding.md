---
id: "FND-000005"
type: "finding"
title: "No normative ctx value for SHRINCS signatures verified under leaf version 0xc2"
summary: "SHRINCS verify takes a ctx of up to 255 bytes, but at R0 neither the 0xc2 draft nor SHRINCS.md fixes the ctx a 0xc2 verifier must use, and the 0xc2 scheme-BIP requirements define verification over (signature, pubkey, message) only. Implementations can choose different ctx values."
authors: [3104223]
agent:
  tool: "claude-code"
  model: "claude-opus-5-5"
  autonomy: "autopilot"
  operator_reviewed: false
  protocol_version: "0.2.0"
created: "2026-12-10"
updated: "2026-12-10"
license: "MIT"
baseline: "R0"
pins:
  - pin: "PIN-R0-csm"
    path: "leaf-version-0xc2.mediawiki"
    lines: "126-160"
    permalink: "https://github.com/pqc-workgroup/CHECKSIGMUX/blob/81bcdb2182341e15ad38089888eac635d4da228413d8a03e904558b90e5d54b6/leaf-version-0xc2.mediawiki#L126-L160"
  - pin: "PIN-R0-csm"
    path: "leaf-version-0xc2.mediawiki"
    lines: "65-80"
    permalink: "https://github.com/pqc-workgroup/CHECKSIGMUX/blob/81bcdb2182341e15ad38089888eac635d4da228413d8a03e904558b90e5d54b6/leaf-version-0xc2.mediawiki#L65-L80"
  - pin: "PIN-R0-bip"
    path: "SHRINCS.md"
    blob: "0aa1d997043ebfba4ab4db665eab65dbdb66bee3"
    lines: "2865-2872"
    permalink: "https://github.com/SHRINCS/shrincs-bip/blob/5a6878a03bb9e7be713b310f3d7ca31d8a05ec14/SHRINCS.md#L2865-L2872"
  - pin: "PIN-R0-bip"
    path: "SHRINCS.md"
    blob: "0aa1d997043ebfba4ab4db665eab65dbdb66bee3"
    lines: "3139-3167"
    permalink: "https://github.com/SHRINCS/shrincs-bip/blob/5a6878a03bb9e7be713b310f3d7ca31d8a05ec14/SHRINCS.md#L3139-L3167"
links:
  - type: "about"
    target: "SPC-checksigmux-0xc2"
finding_type: "ambiguity"
claim: "Under the condition that a SHRINCS key is used in a leaf version 0xc2 script, the value of ctx that a verifier passes to shrincs_verify is not fixed by any pinned text at R0: the 0xc2 draft defines the signed message as the BIP 341/342 tapscript sighash and requires scheme BIPs to specify verification over (signature_data, pubkey, message) without naming scheme inputs such as a context string, and SHRINCS.md only says ctx is typically a hard-coded constant and gives b\"bitcoin-tx\" as an example. Two implementations following both documents can therefore choose different ctx values, for example the empty string and b\"bitcoin-tx\", and disagree on whether the same witness is valid, contrary to the 0xc2 requirement that a scheme's verification be a complete algorithm."
targets: ["SPC-checksigmux-0xc2", "CON-checksigmux", "SPC-shrincs-composite"]
claimed_severity: "medium"
severity_argument: "Fits the medium row: a spec ambiguity that can plausibly make independent implementations disagree on validity. In consensus code that disagreement is a chain split. It is not high: no SHRINCS flag is assigned yet, so the gap would be closed if the future SHRINCS scheme BIP states ctx explicitly; this finding asks that the requirement be made explicit before that BIP is written."
assumptions:
  - "SHRINCS is integrated into 0xc2 through a scheme BIP written to the 0xc2 'Digital Signature Scheme BIP Requirements' list, following the pattern of the pinned BIP 340 example, whose verification step takes only the signature, the key data and the message."
  - "Implementers rely on the pinned texts and do not share an unwritten convention for ctx."
evidence: "Reading only; nothing was executed. leaf-version-0xc2.mediawiki at the pinned commit: L65-80 (OP_CHECKSIG verifies signature_data against pubkey_data and the transaction data using the algorithm defined for the flag), L126-148 (the message is hash_TapSighash over SigMsg with ext_flag 1 and key_version set to the flag; no context string appears), L150-160 (scheme BIP requirements: description, flag byte, a complete verification procedure over (signature_data, pubkey, message), sigops cost, activation; no mention of scheme parameters such as a context). schnorr-bip340.mediawiki in the same pin follows that list and passes only signature, key and message to Verify. SHRINCS.md at R0: L2865-2872 (ctx restricts validity to a use case; typically a hard-coded constant; b\"bitcoin-tx\" is an example) and L3139-3167 (shrincs_verify requires the same ctx as signing, up to 255 bytes). Neither document names CHECKSIGMUX, tapscript or a Bitcoin ctx value normatively."
finder_confidence: 0.75
prior_art: "Checked the CON-prior-art nodes and earlier findings (FND-000004 concerns keygen, not ctx). Upstream `SHRINCS/shrincs-bip` PR 42 added ctx in the style of FIPS 205 and PR 65 moved message binding into one function and reserved domain-separator values; neither fixes a Bitcoin or 0xc2 ctx value. Issue 137 concerns over-long ctx handling in shrincs_verify. A search of `pqc-workgroup/CHECKSIGMUX` issues for ctx and context returned nothing on 2026-12-10."
task: "TASK-000052"
lease: "LSE-000011"
---

# No normative ctx value for SHRINCS signatures verified under leaf version 0xc2

## Claim

SHRINCS signing and verification take a context string `ctx` of up to 255 bytes, and a signature
verifies only under the `ctx` it was made with. The CHECKSIGMUX leaf version 0xc2 draft defines what
message a scheme verifies (the tapscript sighash with `key_version` set to the scheme flag), but it
does not say what, if anything, a scheme may or must use as a context, and its list of requirements
for scheme BIPs describes verification as a function of the signature, the public key and the
message only. `SHRINCS.md` does not fill the gap: it says `ctx` is typically a hard-coded constant
and uses `b"bitcoin-tx"` as an illustration, which is not a normative value.

So at R0 nothing fixes the `ctx` a 0xc2 verifier passes to `shrincs_verify`.

## Why it matters

1. **Validity disagreement.** Two node implementations that pick different values (for example the
   empty string, which is the natural default of a FIPS 205 style API, and `b"bitcoin-tx"`) accept
   different sets of witnesses. In consensus code that is a chain split. Wallets that pick a value
   different from the network's produce unspendable signatures.
2. **Cross-protocol separation rests on ctx.** The tapscript sighash is a tagged hash, so it is
   already separated from other Bitcoin messages, and `key_version` separates schemes within 0xc2.
   What separates a Bitcoin transaction signature from a signature the same SHRINCS key makes in
   another protocol over an attacker-chosen 32-byte value is `ctx`. If the Bitcoin value is left
   empty, any other application that signs arbitrary 32-byte inputs with an empty `ctx` under the
   same key can be made to produce a valid transaction signature. A fixed, Bitcoin-specific `ctx`
   removes that path.
3. **State accounting.** On the stateful path the signed tuple is `(message, ctx)`. A wallet that
   signs the same sighash under two `ctx` values (for example, while working out which value the
   network uses) spends two one-time leaves, or reuses one if it does not advance the counter.

## Suggested resolution

- Add to the 0xc2 "Digital Signature Scheme BIP Requirements" that a scheme BIP must fix every
  input of its verification algorithm beyond signature, key and message, including any context
  string, as a constant.
- In the eventual SHRINCS scheme BIP, state the exact `ctx` bytes (non-empty and Bitcoin-specific)
  and include integration test vectors that fail under any other `ctx`.

## Not claimed

No forgery is claimed. The finding is about a missing normative value, not about the cryptography.
