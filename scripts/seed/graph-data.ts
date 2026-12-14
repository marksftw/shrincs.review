// Knowledge-graph seed nodes (01 §11; docs/02 §4, §6.5). Line numbers are those docs/02 gives for SHRINCS.md at R0.
// Where docs/02 gives only a heading line, `lines` is that single line and the node says the extent is unverified.
// All titles and summaries are our own words.

export interface SpcData {
  slug: string;
  title: string;
  lines: string; // "a-b" or "a" (heading line only)
  summary: string;
  track: "cryptography" | "engineering";
  review: boolean; // gets area-review seed tasks
}

export const SPC_SECTIONS: SpcData[] = [
  { slug: "header", title: "Preamble and header fields", lines: "1-15", summary: "BIP preamble: title, the six listed authors, Draft status, no assigned number, and the in-document license statement.", track: "engineering", review: false },
  { slug: "abstract", title: "Abstract", lines: "16-25", summary: "Short statement of what SHRINCS is: a compact hash-based signature scheme for Bitcoin built on SHA-256.", track: "cryptography", review: false },
  { slug: "motivation", title: "Motivation", lines: "26-41", summary: "Why a hash-based scheme is proposed: authorising Bitcoin spends if large quantum computers break elliptic-curve signatures.", track: "cryptography", review: true },
  { slug: "overview", title: "Overview: one key, two signing paths", lines: "42-87", summary: "How a single 48-byte public key commits to a stateful part and a stateless part, either of which can produce a valid signature.", track: "cryptography", review: true },
  { slug: "relation-to-slh-dsa", title: "Relation to SLH-DSA", lines: "88", summary: "How the stateless path relates to the standardised SLH-DSA (FIPS 205) construction. Heading line only; extent unverified.", track: "cryptography", review: true },
  { slug: "performance", title: "Performance", lines: "99-177", summary: "The spec's own size and speed figures for keys and for stateful and stateless signatures.", track: "engineering", review: true },
  { slug: "rationale", title: "Rationale", lines: "178-376", summary: "Design rationale: choice of hash, of WOTS+C, of statefulness, of flexible XMSS tree shapes and of the signature budget.", track: "cryptography", review: true },
  { slug: "why-sha256", title: "Rationale: why SHA-256", lines: "269", summary: "The argument for building everything on SHA-256 with truncated outputs. Heading line only; extent unverified.", track: "cryptography", review: false },
  { slug: "why-wots-c", title: "Rationale: why WOTS+C", lines: "274", summary: "Why the stateful side uses the WOTS+C one-time signature with a grinding counter. Heading line only; extent unverified.", track: "cryptography", review: false },
  { slug: "why-statefulness", title: "Rationale: why statefulness", lines: "285", summary: "Why a stateful signing path is offered at all. Heading line only; extent unverified.", track: "cryptography", review: false },
  { slug: "statefulness-safety", title: "Rationale: is statefulness unsafe?", lines: "296", summary: "The spec's discussion of the risks of signer state. Heading line only; extent unverified.", track: "cryptography", review: true },
  { slug: "why-flexible-xmss", title: "Rationale: why flexible XMSS", lines: "305", summary: "Why the stateful tree may take different shapes. Heading line only; extent unverified.", track: "cryptography", review: false },
  { slug: "budget", title: "Rationale: signature budget", lines: "331", summary: "How many signatures each path is sized for. Heading line only; extent unverified.", track: "cryptography", review: true },
  { slug: "parameters", title: "Parameters", lines: "379", summary: "The single SHRINCS parameter set. Heading line only; extent unverified.", track: "cryptography", review: true },
  { slug: "stateless-parameters", title: "Stateless parameters", lines: "393", summary: "The non-standard SLH-DSA-style parameter set chosen for a budget of 2^40 stateless signatures. Heading line only; extent unverified.", track: "cryptography", review: true },
  { slug: "derived-constants", title: "Derived constants", lines: "407-446", summary: "Constants computed from the parameters, such as lengths used by signing and verification.", track: "engineering", review: true },
  { slug: "padding", title: "Padding", lines: "460", summary: "How inputs are padded before hashing. Heading line only; extent unverified.", track: "engineering", review: true },
  { slug: "value-types", title: "Value types and encodings", lines: "466-537", summary: "Byte and integer types and the to_bytes / from_bytes conversions the algorithms rely on.", track: "engineering", review: true },
  { slug: "base-2b", title: "base_2b, shifts and XOR helpers", lines: "538-607", summary: "Helper functions that split byte strings into base-2^b digits and the bit operations around them.", track: "engineering", review: true },
  { slug: "adrs", title: "ADRS: hash-call addresses", lines: "633-828", summary: "The 22-byte address structure that makes every hash call unique, and how its fields are set and serialised.", track: "engineering", review: true },
  { slug: "hash-and-prf-functions", title: "Hash and PRF functions", lines: "829-1208", summary: "The hash, tweakable-hash, PRF and message-digest functions, all derived from SHA-256 truncated to 16 bytes.", track: "cryptography", review: true },
  { slug: "tweakable-hash", title: "Tweakable hash functions", lines: "855", summary: "Hash functions keyed by a public seed and an address. Heading line only; extent unverified.", track: "cryptography", review: true },
  { slug: "h-grind", title: "H_grind: the grinding hash", lines: "971", summary: "The hash used to search for a WOTS+C counter. Heading line only; extent unverified.", track: "cryptography", review: true },
  { slug: "prfs", title: "Pseudorandom functions", lines: "1000-1113", summary: "PRFs that derive secret values and randomisers from the secret seed.", track: "cryptography", review: true },
  { slug: "message-digests", title: "Message digests", lines: "1114-1208", summary: "How a message, its context and a randomiser are hashed into the digest that gets signed.", track: "cryptography", review: true },
  { slug: "implementation-notes", title: "Implementation notes on hashing", lines: "1193", summary: "Notes for implementers inside the digest section. Heading line only; extent unverified.", track: "engineering", review: false },
  { slug: "wots-schemes", title: "WOTS schemes: introduction", lines: "1209", summary: "Introduction to the Winternitz one-time signature family used on both paths. Heading line only; extent unverified.", track: "cryptography", review: false },
  { slug: "wots-informal", title: "WOTS: informal description", lines: "1227", summary: "Plain-language description of hash chains and digit encoding. Heading line only; extent unverified.", track: "cryptography", review: false },
  { slug: "wots-chains", title: "WOTS chain iteration", lines: "1249-1339", summary: "How hash chains are iterated from a secret value toward the public value.", track: "cryptography", review: true },
  { slug: "wots-tw", title: "WOTS-TW (stateless side)", lines: "1340-1565", summary: "The tweakable-hash Winternitz one-time signature used inside the stateless hypertree.", track: "cryptography", review: true },
  { slug: "wots-c", title: "WOTS+C (stateful side)", lines: "1566-1809", summary: "The constant-sum Winternitz variant with a grinding counter, used for each stateful leaf; signing can fail and retry.", track: "cryptography", review: true },
  { slug: "xmss", title: "XMSS Merkle trees", lines: "1810-2021", summary: "Merkle trees over one-time keys and their authentication paths.", track: "cryptography", review: true },
  { slug: "hypertree", title: "Hypertree", lines: "2022-2119", summary: "The 5-layer tree of trees used by the stateless path.", track: "cryptography", review: true },
  { slug: "fxmss", title: "FXMSS: flexible XMSS", lines: "2120-2421", summary: "The stateful Merkle structure whose shape the signer chooses (unbalanced UXMSS or balanced BXMSS); the verifier does not need to know the shape.", track: "cryptography", review: true },
  { slug: "fxmss-shapes", title: "FXMSS tree shapes", lines: "2146", summary: "UXMSS and BXMSS shapes and their depth limits. Heading line only; extent unverified.", track: "cryptography", review: true },
  { slug: "fors", title: "FORS few-time signatures", lines: "2422-2662", summary: "The forest of random subsets used to sign message digests on the stateless path.", track: "cryptography", review: true },
  { slug: "slh-dsa", title: "SLH-DSA stateless path", lines: "2663-2830", summary: "The stateless signing and verification path, an SLH-DSA construction with custom parameters.", track: "cryptography", review: true },
  { slug: "shrincs-composite", title: "SHRINCS composition", lines: "2831-3227", summary: "How the two paths are combined: key generation, signing, verification, the indicator byte and length rules.", track: "cryptography", review: true },
  { slug: "shrincs-keys", title: "SHRINCS keys", lines: "2838", summary: "Structure of the 48-byte public key and 82-byte secret key. Heading line only; extent unverified.", track: "cryptography", review: true },
  { slug: "contexts", title: "Contexts (ctx)", lines: "2865", summary: "The optional 0-255 byte context string bound into signatures. Heading line only; extent unverified.", track: "cryptography", review: true },
  { slug: "on-managing-state", title: "On managing state", lines: "2874", summary: "Normative guidance on signer state, including when only the stateless path may be used. Heading line only; extent unverified.", track: "cryptography", review: true },
  { slug: "shrincs-algorithms", title: "SHRINCS algorithms", lines: "2912-3227", summary: "Top-level keygen, pubkey_from_seckey, leaf selection, sign and verify procedures.", track: "engineering", review: true },
  { slug: "pubkey-from-seckey", title: "pubkey_from_seckey", lines: "2965", summary: "Recomputing the public key from the secret key. Heading line only; extent unverified.", track: "engineering", review: true },
  { slug: "leaf-select", title: "Stateful leaf selection", lines: "2983", summary: "How the signer picks the next stateful leaf from its counter. Heading line only; extent unverified.", track: "engineering", review: true },
  { slug: "signing-fallibility", title: "On signing fallibility", lines: "3228-3240", summary: "Cases where signing can fail (for example grinding exhaustion) and how callers should react.", track: "engineering", review: true },
  { slug: "reference-implementation", title: "Reference implementation and test vectors", lines: "3243-3256", summary: "Names impl/shrincs.py as normative, and lists open work: comprehensive per-algorithm vectors and an optimised implementation.", track: "engineering", review: true },
  { slug: "acknowledgements", title: "Acknowledgements", lines: "3264", summary: "People thanked by the authors. Heading line only; extent unverified.", track: "engineering", review: false },
  { slug: "copyright", title: "Copyright", lines: "3269", summary: "The section applying CC0-1.0 OR MIT to the document and the reference code. Heading line only; extent unverified.", track: "engineering", review: false },
];

export interface ConData {
  slug: string;
  title: string;
  summary: string;
  explains?: string[]; // SPC- or CON- ids
  instanceOf?: string[];
  pinsCited?: string[];
}

export const CONCEPTS: ConData[] = [
  { slug: "digital-signature", title: "Digital signature", summary: "A scheme with key generation, signing and verification, where only the secret-key holder can produce signatures that verify under the public key.", explains: ["SPC-abstract", "SPC-motivation"] },
  { slug: "hash-function", title: "Cryptographic hash function", summary: "A function mapping any input to a fixed-size output, assumed hard to invert or to collide; SHRINCS uses SHA-256 truncated to 16 bytes.", explains: ["SPC-hash-and-prf-functions", "SPC-why-sha256", "SPC-padding"] },
  { slug: "tweakable-hash", title: "Tweakable hash", summary: "A hash that also takes a public seed and a per-call tweak, so that attacks on one call do not carry over to another.", explains: ["SPC-tweakable-hash"], instanceOf: ["CON-hash-function"] },
  { slug: "adrs", title: "Hash address (ADRS)", summary: "A structured value naming the position of each hash call inside the scheme; used as the tweak of the tweakable hash.", explains: ["SPC-adrs"] },
  { slug: "lamport-ots", title: "Lamport one-time signature", summary: "The simplest hash-based signature: reveal one of two secret preimages per message bit. Safe for one message only.", explains: ["SPC-wots-schemes"], instanceOf: ["CON-digital-signature"] },
  { slug: "wots", title: "Winternitz one-time signature (WOTS)", summary: "A one-time signature that signs base-2^w digits by walking hash chains, trading signature size for hashing work.", explains: ["SPC-wots-informal", "SPC-wots-chains", "SPC-base-2b"], instanceOf: ["CON-lamport-ots"] },
  { slug: "wots-tw", title: "WOTS-TW", summary: "WOTS built on a tweakable hash, as used in SPHINCS+-style constructions.", explains: ["SPC-wots-tw"], instanceOf: ["CON-wots"] },
  { slug: "wots-c", title: "WOTS+C (constant-sum WOTS with counter)", summary: "A WOTS variant that grinds a counter until the digest's digits have a fixed sum, removing the checksum chains; signing may fail.", explains: ["SPC-wots-c", "SPC-h-grind", "SPC-why-wots-c", "SPC-signing-fallibility"], instanceOf: ["CON-wots"] },
  { slug: "merkle-tree", title: "Merkle tree and authentication path", summary: "A hash tree that commits many one-time public keys to one root; a signature carries the sibling hashes up to the root.", explains: ["SPC-xmss"] },
  { slug: "stateful-hbs", title: "Stateful hash-based signature", summary: "A many-time scheme built from one-time keys where the signer must never reuse a key, so it keeps state between signatures.", explains: ["SPC-why-statefulness", "SPC-statefulness-safety", "SPC-on-managing-state"] },
  { slug: "state-counter", title: "Signer state counter", summary: "The counter that records which one-time keys have been used; losing or rolling it back can cause key reuse.", explains: ["SPC-on-managing-state", "SPC-leaf-select", "SPC-docs-state-md"] },
  { slug: "fors", title: "FORS few-time signature", summary: "A few-time scheme using several small trees with one revealed leaf each; security degrades gradually with each extra use.", explains: ["SPC-fors"] },
  { slug: "hypertree", title: "Hypertree", summary: "A tree of Merkle trees whose upper layers sign the roots of lower layers, allowing a very large number of leaves.", explains: ["SPC-hypertree"], instanceOf: ["CON-merkle-tree"] },
  { slug: "slh-dsa", title: "SLH-DSA (stateless hash-based signature)", summary: "The NIST-standardised stateless scheme (FIPS 205, formerly SPHINCS+): random leaf choice in a hypertree with FORS at the bottom.", explains: ["SPC-slh-dsa", "SPC-relation-to-slh-dsa", "SPC-stateless-parameters"] },
  { slug: "message-digest", title: "Randomised message digest", summary: "Hashing the message with a randomiser and context before signing, so the signed value is unpredictable to an attacker.", explains: ["SPC-message-digests", "SPC-prfs"] },
  { slug: "fxmss", title: "Flexible XMSS (FXMSS)", summary: "A Merkle structure over one-time keys whose shape the signer picks; the verifier handles any shape.", explains: ["SPC-fxmss", "SPC-why-flexible-xmss", "SPC-fxmss-shapes"], instanceOf: ["CON-merkle-tree"] },
  { slug: "uxmss", title: "Unbalanced XMSS (UXMSS)", summary: "An FXMSS shape where early leaves sit near the root, giving very small signatures for the first few uses.", explains: ["SPC-fxmss-shapes"], instanceOf: ["CON-fxmss"] },
  { slug: "bxmss", title: "Balanced XMSS (BXMSS)", summary: "An FXMSS shape that is a balanced tree, giving uniform signature size for many uses; key generation cost grows with 2^depth.", explains: ["SPC-fxmss-shapes"], instanceOf: ["CON-fxmss"] },
  { slug: "shrincs", title: "SHRINCS (composite scheme)", summary: "The proposed scheme: a stateful FXMSS/WOTS+C path and a stateless SLH-DSA path under one 48-byte public key.", explains: ["SPC-shrincs-md", "SPC-overview", "SPC-shrincs-composite"] },
  { slug: "shrincs-keys", title: "SHRINCS key structure", summary: "One public key committing to both a stateful root and a stateless root; the secret key holds seeds but no counter.", explains: ["SPC-shrincs-keys"] },
  { slug: "ctx", title: "Signature context string", summary: "An application-chosen byte string bound into the signed digest so a signature for one context does not verify in another.", explains: ["SPC-contexts"] },
  { slug: "checksigmux", title: "CHECKSIGMUX", summary: "A proposed tapscript mechanism (leaf version 0xc2) that dispatches signature checking on a scheme flag byte.", explains: ["SPC-checksigmux", "SPC-checksigmux-0xc2"] },
  { slug: "shrincs-flag-bip-placeholder", title: "Placeholder: SHRINCS flag assignment", summary: "Placeholder for the not-yet-assigned CHECKSIGMUX scheme flag for SHRINCS; replaced when a flag BIP exists.", explains: ["SPC-checksigmux-0xc2"] },
  { slug: "bitcoin-state-reuse", title: "Bitcoin operational state reuse", summary: "Ways real wallet workflows can reuse a stateful leaf: fee bumps, PSBT signing retries, device disconnects, backup restores, split-brain signers.", explains: ["SPC-docs-state-md", "SPC-on-managing-state"] },
  { slug: "qrom", title: "Quantum random-oracle model (QROM)", summary: "A proof model where the adversary may query the hash in quantum superposition; classical-ROM proofs do not automatically carry over.", explains: ["SPC-rationale"] },
  { slug: "buff-security", title: "BUFF security properties", summary: "Beyond-unforgeability properties such as exclusive ownership, message-bound signatures and non-resignability, relevant to malicious-key attacks.", explains: ["SPC-shrincs-composite"] },
  { slug: "security-analysis-map", title: "Map of the SHRINCS security analysis", summary: "Which author-side analysis document covers which component and model, without restating its arguments.", pinsCited: ["PIN-R0-sa"] },
  { slug: "formal-verification-map", title: "Map of formal work on SHRINCS", summary: "Which prover artifact covers what, at which revision: Rocq WOTS+C proofs and draft Lean formalisations of the papers.", pinsCited: ["PIN-R0-libshrincs", "PIN-R0-sa-lean-1", "PIN-R0-sa-lean-2"] },
];

/** Prior-art nodes for upstream TODOs and open items listed in docs/02 (never clickable upstream links, REQ-1218). */
export const PRIOR_ART: (ConData & { body: string })[] = [
  { slug: "prior-art-test-vectors-todo", title: "Prior art: comprehensive test vectors are an upstream TODO", summary: "SHRINCS.md at R0 itself lists comprehensive per-algorithm test vectors as future work (line 3245). Vector-gap findings should cite this.", explains: ["SPC-reference-implementation"], pinsCited: ["PIN-R0-bip", "PIN-R0-bip-vectors"], body: "The specification at R0 records that comprehensive per-algorithm test vectors are still to do (SHRINCS.md line 3245). A finding that only restates this gap is already known; findings should name a specific untested behaviour." },
  { slug: "prior-art-optimised-implementation-todo", title: "Prior art: an optimised implementation is an upstream TODO", summary: "SHRINCS.md at R0 lists an optimised implementation as future work (line 3256); the reference Python is demonstration code.", explains: ["SPC-reference-implementation"], pinsCited: ["PIN-R0-bip", "PIN-R0-bip-impl"], body: "The specification at R0 says an optimised implementation is still to do (SHRINCS.md line 3256). The Python reference is naive and not constant-time, so performance or timing remarks about it are known and out of scope." },
  { slug: "prior-art-security-proof-issue-29", title: "Prior art: security proof write-up is an open upstream issue", summary: "Upstream tracks the security-proof write-up as `SHRINCS/shrincs-bip` issue 29, open since 2026-08-03. No formal artifact is stated against R0.", explains: ["SPC-rationale"], pinsCited: ["PIN-R0-bip", "PIN-R0-sa"], body: "Upstream tracks the security proof write-up as `SHRINCS/shrincs-bip` issue 29, open since 2026-08-03 (as of 2026-12-10). The analysis PDFs and Lean drafts target earlier spec states; none is stated against R0." },
  { slug: "prior-art-easy-formalization-pr-82", title: "Prior art: upstream draft PR on formalisation", summary: "An upstream draft pull request, `SHRINCS/shrincs-bip` PR 82, changes SHRINCS.md and impl/shrincs.py toward easier formalisation. Not merged at R0.", explains: ["SPC-shrincs-md"], pinsCited: ["PIN-R0-bip"], body: "`SHRINCS/shrincs-bip` PR 82 (draft, by a BIP author) edits only SHRINCS.md and impl/shrincs.py. It is not part of R0; findings about text it changes should say so." },
  { slug: "prior-art-slh-dsa-custom-params-pr-156", title: "Prior art: independent SLH-DSA with custom parameters", summary: "docs/02 notes upstream PR 156 in connection with checking the stateless path against an independent SLH-DSA implementation with custom parameters.", explains: ["SPC-slh-dsa"], pinsCited: ["PIN-R0-bip"], body: "docs/02 §6.5 refers to upstream PR 156 when planning differential tests of the stateless path against an independent SLH-DSA implementation using SHRINCS's custom parameters. Referenced here as `SHRINCS/shrincs-bip` PR 156 (not verified which repository; treat as unverified)." },
];

export interface ImpData {
  key: string; // pin key
  title: string;
  summary: string;
  path: string;
  blob?: string;
  tier: string;
}

export const IMPLEMENTATIONS: ImpData[] = [
  { key: "bip-impl", title: "Reference implementation impl/shrincs.py", summary: "The upstream Python implementation that SHRINCS.md calls normative. Naive, not constant-time; Tier-1 cross-test target.", path: "impl/shrincs.py", blob: "2f5dc84e68deebd63dfca5cc67be5ac59e134b45", tier: "Tier-1" },
  { key: "impl-appliedpqc", title: "AppliedPQC shrincs-rs", summary: "Rust family-A implementation with full API and component functions; same vector fingerprints as R0. Tier-1 differential target.", path: ".", tier: "Tier-1" },
  { key: "impl-yuvadm", title: "yuvadm shrincs (no_std Rust)", summary: "no_std Rust family-A implementation; same vector fingerprints as R0. Tier-1 differential target.", path: ".", tier: "Tier-1" },
  { key: "impl-mpc", title: "SHRINCS-MPC", summary: "Rust family-A crate with an MPC wrapper at an older BIP window (0329bb2). Tier-2.", path: ".", tier: "Tier-2" },
  { key: "impl-bench", title: "shrincs-bench", summary: "Verify-only family-A benchmark port at BIP window ad93be7. No license; run only in isolated CI. Tier-2.", path: ".", tier: "Tier-2" },
  { key: "impl-flockroot", title: "flockroot", summary: "Implementation believed to be family A, with no declared BIP window. Tier-2.", path: ".", tier: "Tier-2" },
  { key: "impl-chialisp", title: "chialisp-shrincs", summary: "Verify-only family-A port for CLVM at BIP window a5891ec5; empty ctx only. Tier-3.", path: ".", tier: "Tier-3" },
  { key: "impl-rue", title: "rue-shrincs", summary: "Verify-only family-A port in Rue with a Rust driver, BIP window a5891ec5. Tier-3.", path: ".", tier: "Tier-3" },
  { key: "impl-gsr", title: "shrincs-gsr", summary: "Script verifier for a GSR node at BIP window 4cd63a6. No license; run only in isolated CI. Tier-3.", path: ".", tier: "Tier-3" },
  { key: "libshrincs", title: "libshrincs C implementation of the WOTS+C leaf", summary: "C code and Rocq proofs for the WOTS+C leaf only, transcribed from BIP commit 86cfca6 (not R0). Component-level target.", path: "proof/theorem.v", tier: "component" },
];
