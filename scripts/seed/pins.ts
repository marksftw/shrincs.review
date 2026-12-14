// Baseline R0 pin data. Every hash, path, license and window below is restated from docs/02 §2.1–2.2
// (the only permitted source). Values docs/02 does not give are the literal string "unverified" and are
// listed in each pin's `unverified` field. Descriptions are our own words (MIT).

export const R0_DATE = "2026-12-10";
export const BIP_COMMIT = "5a6878a03bb9e7be713b310f3d7ca31d8a05ec14";
export const SHRINCS_MD_BLOB = "0aa1d997043ebfba4ab4db665eab65dbdb66bee3";
export const CSM_COMMIT = "81bcdb2182341e15ad38089888eac635d4da228413d8a03e904558b90e5d54b6";

export type Template = "A" | "B" | "C" | "D";

export interface PinData {
  key: string;
  title: string;
  summary: string;
  role: string;
  repo: string;
  commit: string;
  branch?: string;
  paths: Record<string, string>;
  license: string;
  licenseNote: string;
  family: "A" | "B" | "C" | "-";
  tier?: string;
  bip_window: string;
  constant_time_claim: boolean;
  unverified: string[];
  template: Template;
  attribution: string; // the filled-in template line (our wording)
  description: string; // our own short description
  citation?: Record<string, string>;
  never_run?: boolean;
}

const U = "unverified";

function tree(repo: string, commit: string): string {
  return `https://github.com/${repo}/tree/${commit}`;
}
export function blobUrl(repo: string, commit: string, path: string, lines?: string): string {
  const anchor = lines ? `#L${lines.replace("-", "-L")}` : "";
  return `https://github.com/${repo}/blob/${commit}/${path}${anchor}`;
}

function implPin(p: {
  key: string; repo: string; commit: string; family: "A" | "B" | "C" | "-"; window: string; role: string; license: string;
  licenseNote: string; template: Template; holder?: string; tier?: string; title: string; summary: string; description: string;
  never_run?: boolean; familyUnverified?: boolean;
}): PinData {
  const unverified = ["paths", "constant_time_claim"];
  if (p.familyUnverified) unverified.push("family");
  if (p.window === "unpinned") unverified.push("bip_window");
  let attribution: string;
  if (p.template === "A") {
    attribution = `\`${p.repo}\` at commit \`${p.commit}\`, ${tree(p.repo, p.commit)}. Licensed as stated in that repository: no license stated. Not copied into this repository.`;
  } else if (p.template === "C") {
    attribution = `\`${p.repo}\` at \`${p.commit}\`, ${p.holder ?? p.license}.`;
  } else {
    attribution = `\`${p.repo}\` at \`${p.commit}\`, ${p.license === "AGPL-3.0" ? "GNU Affero General Public License 3.0" : "Apache License 2.0"}. ${p.license === "AGPL-3.0" ? "Courtesy credit only" : `NOTICE: see the repository's NOTICE file (if any) at ${tree(p.repo, p.commit)}`}. No files from it are included in this repository.`;
  }
  return {
    key: p.key, title: p.title, summary: p.summary, role: p.role, repo: p.repo, commit: p.commit, paths: {},
    license: p.license, licenseNote: p.licenseNote, family: p.family, tier: p.tier, bip_window: p.window,
    constant_time_claim: false, unverified, template: p.template, attribution, description: p.description, never_run: p.never_run,
  };
}

export const PINS: PinData[] = [
  {
    key: "bip",
    title: "SHRINCS BIP draft (canonical specification and state guidance)",
    summary: "The draft BIP text SHRINCS.md plus its companion state-management note and templating scripts, pinned at the R0 commit.",
    role: "Canonical spec & state guidance (BIP draft)",
    repo: "SHRINCS/shrincs-bip",
    commit: BIP_COMMIT,
    branch: "main",
    paths: {
      "SHRINCS.md": SHRINCS_MD_BLOB,
      "docs/state.md": U,
      "pydoc_insert.py": U,
      "impl/meta/*.py": U,
    },
    license: "CC0-1.0 OR MIT",
    licenseNote: "SHRINCS.md carries an in-document `CC0-1.0 OR MIT` statement (lines 13 and 3269 at R0). The repository has no LICENSE file and the GitHub API reports no license. `docs/state.md` and the scripts carry no separate license header, so quotations from them follow the unlicensed limits (50/150 words).",
    family: "A",
    bip_window: BIP_COMMIT,
    constant_time_claim: false,
    unverified: ["paths.docs/state.md", "paths.pydoc_insert.py", "paths.impl/meta/*.py", "citation.revision", "citation.archive_url", "citation.pdf_sha256"],
    template: "A",
    attribution: `Quoted from \`SHRINCS/shrincs-bip\` at commit \`${BIP_COMMIT}\`, \`SHRINCS.md\` lines \`<a–b>\`, ${blobUrl("SHRINCS/shrincs-bip", BIP_COMMIT, "SHRINCS.md")}. Licensed as stated in that document: \`CC0-1.0 OR MIT\`. Not copied into this repository.`,
    description: "SHRINCS.md is the draft Bitcoin Improvement Proposal for the SHRINCS hash-based signature scheme (3,310 lines at R0). It is the primary review target. `docs/state.md` holds the caller-side state-management guidance that is in launch review scope (Bitcoin RBF, PSBT retries, backup split-brain). `pydoc_insert.py` is the script that copies Python functions and constants from `impl/shrincs.py` into the Markdown.",
    citation: {
      kind: "external-paper",
      title: "ePrint 2025/2203 (academic paper the BIP derives from)",
      url: "https://eprint.iacr.org/2025/2203",
      revision: "unverified (not pinned in docs/02; one third-party implementation cites revision 2025-12-05)",
      archive_url: "unverified (timestamped archive copy to be recorded at Phase 1 bootstrap)",
      pdf_sha256: "unverified (to be computed at Phase 1 bootstrap)",
      license: "not checked",
    },
  },
  {
    key: "bip-impl",
    title: "SHRINCS reference implementation (impl/shrincs.py)",
    summary: "The Python reference implementation the BIP text calls its normative source. Demonstration code: naive and not constant-time.",
    role: "Reference implementation (normative per SHRINCS.md L3243)",
    repo: "SHRINCS/shrincs-bip",
    commit: BIP_COMMIT,
    branch: "main",
    paths: { "impl/shrincs.py": "2f5dc84e68deebd63dfca5cc67be5ac59e134b45" },
    license: "CC0-1.0 OR MIT",
    licenseNote: "Covered by the Copyright section of SHRINCS.md, which applies `CC0-1.0 OR MIT` to \"the SHRINCS reference code\". That coverage is docs/02's reading (tagged inferred).",
    family: "A",
    tier: "Tier-1",
    bip_window: BIP_COMMIT,
    constant_time_claim: false,
    unverified: ["license (coverage of impl/shrincs.py by the in-document statement is inferred in docs/02)"],
    template: "A",
    attribution: `Quoted from \`SHRINCS/shrincs-bip\` at commit \`${BIP_COMMIT}\`, \`impl/shrincs.py\` lines \`<a–b>\`, ${blobUrl("SHRINCS/shrincs-bip", BIP_COMMIT, "impl/shrincs.py")}. Licensed as stated in that document: \`CC0-1.0 OR MIT\`. Not copied into this repository.`,
    description: "`impl/shrincs.py` (1,907 lines at R0) is the Python implementation that the specification text names as normative for its algorithms. It is demonstration code: naive and explicitly not constant-time, so `constant_time_claim` is false and timing side-channel claims against it are out of scope (01 §3.5).",
  },
  {
    key: "bip-vectors",
    title: "SHRINCS official test-vector generator and fingerprints",
    summary: "The upstream vector generator script at R0, with SHA-256 fingerprints of the CSV files it produces. The CSVs are never committed here.",
    role: "Official test vectors (fingerprints only; the CSVs are generated)",
    repo: "SHRINCS/shrincs-bip",
    commit: BIP_COMMIT,
    branch: "main",
    paths: {
      "gen_test_vectors.py": "d2165e58da1121b8b9bc289798a2d80f44f6bf39",
      "keygen.csv": "bb95274a3fdcca72c7743fe0f4336827e62bab92f8a048320edacfc0548f672a", // gitleaks:allow (public SHA-256 fingerprint, not a secret)
      "signatures_valid.csv": "d63891b6bbc7076b8e7b2b7e8c8e6a8ed346d45f1b2f77c2d37f49a9e21c364a",
    },
    license: "none",
    licenseNote: "The generator script carries no license statement (docs/02 tags this inferred). Generated `V-up` rows are never committed (C17, REQ-334).",
    family: "A",
    bip_window: BIP_COMMIT,
    constant_time_claim: false,
    unverified: ["license"],
    template: "A",
    attribution: `\`SHRINCS/shrincs-bip\` at commit \`${BIP_COMMIT}\`, \`gen_test_vectors.py\`, ${blobUrl("SHRINCS/shrincs-bip", BIP_COMMIT, "gen_test_vectors.py")}. Licensed as stated in that document: no license stated. Not copied into this repository.`,
    description: "`gen_test_vectors.py` is a git blob ID. `keygen.csv` and `signatures_valid.csv` are not files in the upstream tree: they are the generator's outputs, identified by the SHA-256 of their content. The trusted image build regenerates them and checks these fingerprints (docs/02 §6.1).",
  },
  {
    key: "bip-snapshot",
    title: "BIP-format snapshot of SHRINCS (not submitted)",
    summary: "A BIP-repository-format copy of the draft on a fork, 16 commits behind R0. Secondary reference only.",
    role: "Secondary: BIP-format snapshot (not submitted)",
    repo: "SHRINCS/bips",
    commit: "f399161242684e1133a0decfb80d6f14b090a1a9",
    branch: "shrincs-bip",
    paths: { "bip-XXXX.md": U, "bip-XXXX/impl/shrincs.py": U },
    license: "CC0-1.0 OR MIT",
    licenseNote: "Same in-document statement as SHRINCS.md; the fork has no repository license.",
    family: "A",
    bip_window: "d0efccc",
    constant_time_claim: false,
    unverified: ["paths.bip-XXXX.md", "paths.bip-XXXX/impl/shrincs.py", "bip_window (short hash only in docs/02)"],
    template: "A",
    attribution: "Quoted from `SHRINCS/bips` at commit `f399161242684e1133a0decfb80d6f14b090a1a9`, `bip-XXXX.md` lines `<a–b>`, https://github.com/SHRINCS/bips/blob/f399161242684e1133a0decfb80d6f14b090a1a9/bip-XXXX.md. Licensed as stated in that document: `CC0-1.0 OR MIT`. Not copied into this repository.",
    description: "Branch `shrincs-bip` of the `SHRINCS/bips` fork holds the draft laid out as a BIP-repository submission. Its text corresponds to shrincs-bip commit `d0efccc`, 16 commits before R0. It has not been submitted to the Bitcoin BIPs repository.",
  },
  {
    key: "csm",
    title: "CHECKSIGMUX tapscript integration draft (leaf version 0xc2)",
    summary: "The Bitcoin integration draft that adds a tapscript leaf version dispatching on a scheme flag byte. In launch review scope.",
    role: "Bitcoin integration draft",
    repo: "pqc-workgroup/CHECKSIGMUX",
    commit: CSM_COMMIT,
    paths: { "leaf-version-0xc2.mediawiki": U, "schnorr-bip340.mediawiki": U },
    license: "BSD-3-Clause",
    licenseNote: "In-document BSD-3-Clause; the repository has no LICENSE file. Do not imply endorsement by the authors (clause 3).",
    family: "-",
    bip_window: "n/a",
    constant_time_claim: false,
    unverified: ["paths.leaf-version-0xc2.mediawiki", "paths.schnorr-bip340.mediawiki"],
    template: "A",
    attribution: `Quoted from \`pqc-workgroup/CHECKSIGMUX\` at commit \`${CSM_COMMIT}\`, \`leaf-version-0xc2.mediawiki\` lines \`<a–b>\`, ${blobUrl("pqc-workgroup/CHECKSIGMUX", CSM_COMMIT, "leaf-version-0xc2.mediawiki")}. Licensed as stated in that document: \`BSD-3-Clause\`. Not copied into this repository.`,
    description: "The CHECKSIGMUX draft defines tapscript leaf version `0xc2`, which dispatches signature checks on a scheme flag byte. No SHRINCS flag is assigned yet. This repository uses the SHA-256 git object format, so its commit ID has 64 hex digits (REQ-1104).",
  },
  {
    key: "sa",
    title: "SHRINCS security analysis (author-side research drafts)",
    summary: "Four research-draft PDFs analysing the scheme, written author-side and not peer reviewed. Pinned by PDF SHA-256; the PDFs are not stored here.",
    role: "Security analysis (author-side, research drafts)",
    repo: "SHRINCS/Security-Analysis",
    commit: "1507370cb408d53e527c4411de88079adf7f2972",
    branch: "main",
    paths: {
      "SHRINCS-Security-Analysis.pdf": "3ca0b8632197e0dcf1d180ae31c595f9064e74f9ae6e999cd5d68fcfb2ba4138",
      "ITSR-Classical.pdf": "8cbbcbf987be9a1a648c9b6e507dfafce79fc45185685477b6857e8cc0ca43b3",
      "Undetectability.pdf": "ef86e199f441dd98d6d2364e138ca6a3bab0a1962eb487e8fdb1f46813714afc",
      "Reprogramming-Techniques.pdf": "ad88d36154817c849d0ae743a2d385d230e7ab62012cb788a8b7592ffca7fff0",
    },
    license: "CC-BY-4.0",
    licenseNote: "CC BY 4.0 (LICENSE file; the API reports CC-BY-4.0). Quotations: 50 words each, 150 per node, Template B.",
    family: "-",
    bip_window: "spec accessed 2026-11-03 (as stated in the PDFs)",
    constant_time_claim: false,
    unverified: [],
    template: "B",
    attribution: "SHRINCS security-analysis research drafts by the authors named in the repository README, https://github.com/SHRINCS/Security-Analysis/tree/1507370cb408d53e527c4411de88079adf7f2972, licensed under CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Used unmodified (cited by hash; not copied). This project is not endorsed by the authors.",
    description: "Four PDFs: the main security analysis, a classical-ROM ITSR analysis, an undetectability note and a reprogramming-techniques note. They are review targets (Q-B8), including the QROM-versus-classical gap and the BUFF bounds that are in launch scope (01 §3.5).",
  },
  {
    key: "sa-lean-1",
    title: "Lean 4 formalisation of the three earlier analysis papers (draft PR 1)",
    summary: "An open, unmerged draft pull request formalising the earlier analysis papers in Lean 4, from a personal fork. AI-generated per its description.",
    role: "Formal (Lean 4): the three earlier papers; open draft PR 1 by kevaundray",
    repo: "kevaundray/SHRINCS-Security-Analysis",
    commit: "70b8733c0252f4f1df34dd5baac0a09eeeb37034",
    branch: "lean-formalization",
    paths: { "lean/": U },
    license: "CC-BY-4.0",
    licenseNote: "No license file or SPDX header under `lean/`; the branch inherits the repository's CC BY 4.0 LICENSE (docs/02 X4). Whether the contributors intend that is not stated. Never paste or adapt its Lean code into MIT files.",
    family: "-",
    bip_window: "n/a (targets the analysis papers; base ef52303)",
    constant_time_claim: false,
    unverified: ["paths.lean/ (directory; tree hash not given)", "license intent"],
    template: "B",
    attribution: "Lean 4 formalisation of the SHRINCS analysis papers by `kevaundray`, https://github.com/kevaundray/SHRINCS-Security-Analysis/tree/70b8733c0252f4f1df34dd5baac0a09eeeb37034, licensed under CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Used unmodified (referenced by imported identifier only). This project is not endorsed by the authors.",
    description: "Branch `lean-formalization` (base `ef52303`) adds a Lean 4 project under `lean/` with 227 `.lean` files. It is an open draft pull request against `SHRINCS/Security-Analysis`, not merged. Review it by Lake import and imported identifiers only (docs/02 §5.4 lane F2).",
  },
  {
    key: "sa-lean-2",
    title: "Lean 4 formalisation of the reprogramming note (draft PR 2)",
    summary: "An open draft pull request formalising the reprogramming-techniques note in Lean 4. Described by its author as fully AI-generated and not reviewed by a human.",
    role: "Formal (Lean 4): the reprogramming note; open draft PR 2 by error0024",
    repo: "SHRINCS/Security-Analysis",
    commit: "3c915682f2332b92809ea1cadaa1004485d59e38",
    branch: "lean-reprogramming-note",
    paths: { "lean-reprogramming/": U },
    license: "CC-BY-4.0",
    licenseNote: "CC BY 4.0 by the repository LICENSE (docs/02 X4). Never paste or adapt its Lean code into MIT files.",
    family: "-",
    bip_window: "n/a (targets Reprogramming-Techniques.pdf; base 1507370)",
    constant_time_claim: false,
    unverified: ["paths.lean-reprogramming/ (directory; tree hash not given)"],
    template: "B",
    attribution: "Lean 4 formalisation of the reprogramming note by `error0024`, https://github.com/SHRINCS/Security-Analysis/tree/3c915682f2332b92809ea1cadaa1004485d59e38, licensed under CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Used unmodified (referenced by imported identifier only). This project is not endorsed by the authors.",
    description: "Branch `lean-reprogramming-note` (base `1507370`) adds a standalone Lean 4 project under `lean-reprogramming/` with 26 `.lean` files. Open draft pull request, unmerged.",
  },
  {
    key: "libshrincs",
    title: "libshrincs: Rocq proofs and C implementation of the WOTS+C leaf",
    summary: "Author-side Rocq 9.2 proofs and a C implementation of the WOTS+C one-time signature leaf, transcribed from an older BIP commit.",
    role: "Formal (Rocq) + C implementation of the WOTS+C leaf (author-side)",
    repo: "SHRINCS/libshrincs",
    commit: "e33b4a62a686330f68b043e1c75ff70deeb8db71",
    branch: "main",
    paths: { "proof/theorem.v": U, "test/spec/gen_vectors.py": U },
    license: "MIT",
    licenseNote: "MIT, Copyright (c) 2026 remix7531 (a listed BIP author).",
    family: "A",
    tier: "component",
    bip_window: "86cfca6ddcf79da87cd9a6d0ddc388cf43176b95",
    constant_time_claim: false,
    unverified: ["paths.proof/theorem.v", "paths.test/spec/gen_vectors.py", "constant_time_claim"],
    template: "C",
    attribution: "`SHRINCS/libshrincs` at `e33b4a62a686330f68b043e1c75ff70deeb8db71`, MIT, Copyright (c) 2026 remix7531.",
    description: "Rocq 9.2 development (85 `.v` files) covering only the WOTS+C leaf: functional correctness, C refinement and a one-time security bound. Main theorems in `proof/theorem.v` are `shrincs_correct_and_secure` (line 32) and `sha256_c_correct` (line 85). It targets BIP commit `86cfca6`, not R0, and makes no claim about full FXMSS. CompCert/VST parts are excluded from our CI (Q-L3).",
  },
  implPin({
    key: "impl-appliedpqc", repo: "AppliedPQC/shrincs-rs", commit: "e4b37e8c7536ae54f616f55d7e5f73970ad18918", family: "A", window: "f6ec72b",
    role: "Tier-1 differential target (Rust, full API + components)", license: "CC0-1.0", licenseNote: "CC0-1.0 (no conditions; credited as a courtesy).",
    template: "C", holder: "CC0-1.0 (no conditions; credited as a courtesy)", tier: "Tier-1",
    title: "AppliedPQC shrincs-rs (Rust, family A)", summary: "Rust implementation of the BIP draft with full API and component functions. Same vector fingerprints as R0 at its BIP window.",
    description: "A signing and verifying Rust implementation of family A, targeting BIP commit `f6ec72b`, which produces the same vector fingerprints as R0. A Tier-1 differential cross-test target.",
  }),
  implPin({
    key: "impl-yuvadm", repo: "yuvadm/shrincs", commit: "fa5eb85a664562efc74a50a99b69e4cdf71819ca", family: "A", window: "f6ec72b",
    role: "Tier-1 differential target (Rust, no_std)", license: "MIT", licenseNote: "MIT (copyright holder as stated in the repository's LICENSE file).",
    template: "C", holder: "MIT, Copyright (c) as stated in the repository LICENSE", tier: "Tier-1",
    title: "yuvadm shrincs (Rust no_std, family A)", summary: "A no_std Rust implementation of the BIP draft. Same vector fingerprints as R0 at its BIP window.",
    description: "A signing and verifying `no_std` Rust implementation of family A, targeting BIP commit `f6ec72b`. Its author also contributes to shrincs-bip (docs/02 §2.3). A Tier-1 differential target.",
  }),
  implPin({
    key: "impl-mpc", repo: "pGerhart/SHRINCS-MPC", commit: "431a01456b2376fb9bb0082ba7da2b19af1822e0", family: "A", window: "0329bb2",
    role: "Tier-2 (needs a window-aware run)", license: "MIT", licenseNote: "MIT.", template: "C", holder: "MIT, Copyright (c) as stated in the repository LICENSE", tier: "Tier-2",
    title: "SHRINCS-MPC (Rust crate with MPC wrapper, family A)", summary: "A Rust crate with a multi-party-computation wrapper, targeting an older BIP window with an older signature fingerprint.",
    description: "A signing Rust crate of family A with an MPC wrapper. It targets BIP commit `0329bb2`, so cross-tests must compare it against vectors regenerated at that window.",
  }),
  implPin({
    key: "impl-bench", repo: "jonasnick/shrincs-bench", commit: "13dd66d11acad092b0bf2dae64c511eb5570bd67", family: "A", window: "ad93be7",
    role: "Tier-2, verify only", license: "none", licenseNote: "No license. Built and run only inside isolated no-network CI containers, never vendored (Q-B6). Quotations: 50/150 words.",
    template: "A", tier: "Tier-2",
    title: "shrincs-bench (verify-only benchmark port, family A)", summary: "A verify-only benchmarking port by a BIP author, targeting an older BIP window. No license.",
    description: "Verify-only family-A code targeting BIP commit `ad93be7`. Its author is a listed BIP author (docs/02 §2.3).",
  }),
  implPin({
    key: "impl-flockroot", repo: "starius/flockroot", commit: "246f2559e7447f2471f5b0cddfb625232b7ce00d", family: "A", window: "unpinned", familyUnverified: true,
    role: "Tier-2", license: "MIT AND (MIT OR Apache-2.0)", licenseNote: "Three license files: LICENSE is MIT, Copyright (c) 2026 Boris Nagaev; LICENSE-MIT is MIT, Copyright (c) 2026 Succinct Labs, Benedikt Bunz and William Wang; LICENSE-APACHE is Apache-2.0 (docs/02 X6).",
    template: "C", holder: "MIT, Copyright (c) 2026 Boris Nagaev; and MIT, Copyright (c) 2026 Succinct Labs, Benedikt Bunz and William Wang (also offered under Apache-2.0)", tier: "Tier-2",
    title: "flockroot (family A, BIP window unpinned)", summary: "An implementation believed to follow family A, with no declared BIP window. Two copyright holders.",
    description: "Family membership is docs/02's inference, and the BIP window is not pinned. Its author also contributes to shrincs-bip (docs/02 §2.3, X6).",
  }),
  implPin({
    key: "impl-chialisp", repo: "bramcohen/chialisp-shrincs", commit: "285fd6f38ae30e5a55eb55da69b470e6db193ba8", family: "A", window: "a5891ec5",
    role: "Tier-3, verify only (CLVM)", license: "Apache-2.0", licenseNote: "Apache-2.0.", template: "D", tier: "Tier-3",
    title: "chialisp-shrincs (CLVM verifier, family A)", summary: "A verify-only port for the Chialisp virtual machine, targeting BIP window a5891ec5.",
    description: "Verify-only family-A code for CLVM. Supports only empty `ctx` per the coverage matrix in docs/02 §6.5.",
  }),
  implPin({
    key: "impl-rue", repo: "Rigidity/rue-shrincs", commit: "fd732341731364bc2963dcf75276d983432d0a45", family: "A", window: "a5891ec5",
    role: "Tier-3, verify only + Rust driver", license: "Apache-2.0", licenseNote: "Apache-2.0 with a NOTICE file.", template: "D", tier: "Tier-3",
    title: "rue-shrincs (Rue verifier with Rust driver, family A)", summary: "A verify-only port in the Rue language with a Rust driver, targeting BIP window a5891ec5.",
    description: "Verify-only family-A code plus a Rust driver that can also sign. Apache-2.0 with NOTICE.",
  }),
  implPin({
    key: "impl-gsr", repo: "bitcoin-gsr/shrincs-gsr", commit: "83ec6cc7f2028736796c44b8cb67019930792ebb", family: "A", window: "4cd63a6",
    role: "Tier-3, script verifier on a GSR node", license: "none", licenseNote: "No license. Run only in isolated no-network CI containers, never vendored (Q-B6).", template: "A", tier: "Tier-3",
    title: "shrincs-gsr (script verifier on a GSR node, family A)", summary: "A script-level verifier running on a GSR regtest node, targeting BIP window 4cd63a6. No license.",
    description: "Verify-only family-A code expressed as script for a GSR node.",
  }),
  implPin({
    key: "famB-spec", repo: "BlockstreamResearch/shrincs-specification", commit: "85e77944bed51e1f6d1e029827932acda3ab4f83", family: "B", window: "n/a",
    role: "separate lane (Q-B2)", license: "CC0-1.0", licenseNote: "CC0-1.0.", template: "C", holder: "CC0-1.0 (no conditions; credited as a courtesy)",
    title: "Blockstream SHRINCS LaTeX specification (family B)", summary: "A separate LaTeX specification of a scheme also called SHRINCS, incompatible with the BIP family. Separate review lane.",
    description: "Family B: follows a different specification and cannot share test vectors with the BIP.",
  }),
  implPin({
    key: "famB-cpp", repo: "BlockstreamResearch/shrincs-cpp", commit: "7643d9530c568f8671b21b9502e51bd9722b2e8d", family: "B", window: "n/a",
    role: "separate lane", license: "CC0-1.0", licenseNote: "CC0-1.0.", template: "C", holder: "CC0-1.0 (no conditions; credited as a courtesy)",
    title: "shrincs-cpp (C++, family B)", summary: "C++ implementation of the family-B specification. Separate lane.", description: "Family B C++ code.",
  }),
  implPin({
    key: "famB-c", repo: "BlockstreamResearch/shrincs-c", commit: "345b0a64ce8d00c16c35952375dea6d13ec48c85", family: "B", window: "n/a",
    role: "separate lane", license: "none", licenseNote: "No license. Quotations: 50/150 words.", template: "A",
    title: "shrincs-c (C, family B)", summary: "C implementation of the family-B specification. No license. Separate lane.", description: "Family B C code.",
  }),
  implPin({
    key: "famB-simplicity", repo: "BlockstreamResearch/shrincs-simplicity-verifier", commit: "9d3791a2331928d6596abf922c5125ffec58aeeb", family: "B", window: "n/a",
    role: "separate lane; contains a prebuilt Mach-O binary: never run", license: "CC0-1.0", licenseNote: "CC0-1.0.", template: "C", holder: "CC0-1.0 (no conditions; credited as a courtesy)", never_run: true,
    title: "shrincs-simplicity-verifier (family B)", summary: "A Simplicity verifier for family B. Ships a prebuilt Mach-O binary that must never be run; build from pinned source only.",
    description: "Family B verifier. The bundled prebuilt binary is never executed anywhere in this project.",
  }),
  implPin({
    key: "famB-rs", repo: "XuJiandong/shrincs-rs", commit: "f597f7990635e626f0d550fd2ef45decfc6fb2c6", family: "B", window: "n/a",
    role: "separate lane (has pass/fail .rsp)", license: "CC0-1.0", licenseNote: "CC0-1.0.", template: "C", holder: "CC0-1.0 (no conditions; credited as a courtesy)",
    title: "XuJiandong shrincs-rs (Rust, family B)", summary: "Rust implementation of family B with pass/fail response files. Separate lane.", description: "Family B Rust code with `.rsp` vector files.",
  }),
  implPin({
    key: "famB-lock", repo: "XuJiandong/shrincs-lock", commit: "d9326f524216acf3c6972e82ea600041631efeed", family: "B", window: "n/a",
    role: "inventory only (not built in CI)", license: "none", licenseNote: "No license.", template: "A",
    title: "shrincs-lock (family B, inventory only)", summary: "Family-B lock script code. Inventory only; not built in CI. No license.", description: "Inventory-only family B code.",
  }),
  implPin({
    key: "famB-ledger", repo: "DmitriiKJ/ledger_shrincs", commit: "197c36ef63aa069c190b3345f74308d382dd31cd", family: "B", window: "n/a",
    role: "inventory only (not built in CI)", license: "none", licenseNote: "No license.", template: "A",
    title: "ledger_shrincs (family B, inventory only)", summary: "Family-B hardware-wallet application code. Inventory only; not built in CI. No license.", description: "Inventory-only family B code.",
  }),
  implPin({
    key: "famC-hashsig", repo: "andrepatta/hashsig", commit: "da711b11f03c4af0d610996f89848e9e15770b73", family: "C", window: "n/a",
    role: "inventory only (out of review/CI scope, Q-B2/Q-B6)", license: "MIT", licenseNote: "MIT.", template: "C", holder: "MIT, Copyright (c) as stated in the repository LICENSE",
    title: "hashsig (family C, inventory only)", summary: "Code following the ePrint paper directly (family C). Out of review and CI scope.", description: "Family C: inventory only.",
  }),
  implPin({
    key: "famC-quip", repo: "QuipNetwork/hashsigs-rs", commit: "2aee878ffbe50e43779f0f5b1e2a0af7388a8eee", family: "C", window: "n/a",
    role: "inventory only (AGPL-3.0; out of review/CI scope)", license: "AGPL-3.0", licenseNote: "AGPL-3.0 (copyleft): never vendored, never run, short quotations only.", template: "D",
    title: "hashsigs-rs (family C, AGPL-3.0, inventory only)", summary: "Family-C Rust code under AGPL-3.0. Inventory only: never vendored or run.", description: "Family C: inventory only. Copyleft, so it is incompatible with this MIT-only repository.",
  }),
  implPin({
    key: "rel-golf", repo: "Layr-Labs/shrincs.golf", commit: "23d9989d50adc39d05c9a577c79597e69f78adb3", family: "-", window: "n/a",
    role: "Related work only (graph pin only; Lean contest kit for new designs, not the BIP)", license: "Apache-2.0", licenseNote: "Apache-2.0.", template: "D",
    title: "shrincs.golf (related work: Lean contest kit)", summary: "A Lean contest kit for new signature designs. Related work only; not the BIP algorithms.", description: "Related work, graph pin only.",
  }),
  implPin({
    key: "rel-camus", repo: "SimsGautam/camus-shrincs-kit", commit: "dd96cef5daa95d13ab43d02e9665b8ed5e986f7d", family: "-", window: "n/a",
    role: "Related work only (graph pin only)", license: "MIT", licenseNote: "MIT.", template: "C", holder: "MIT, Copyright (c) as stated in the repository LICENSE",
    title: "camus-shrincs-kit (related work)", summary: "A contest kit related to SHRINCS-style designs. Related work only.", description: "Related work, graph pin only.",
  }),
  implPin({
    key: "rel-ff", repo: "FF-GardenFn/shrincs-plus-research", commit: "6779a1825a6e96f4cb35b2540c5318064405ee48", family: "-", window: "n/a",
    role: "Related work only (graph pin only)", license: "Apache-2.0", licenseNote: "Apache-2.0 with a NOTICE file.", template: "D",
    title: "shrincs-plus-research (related work)", summary: "Research code on SHRINCS-style variants. Related work only.", description: "Related work, graph pin only.",
  }),
];

export const PIN_IDS = new Set(PINS.map((p) => `PIN-R0-${p.key}`));
export function pin(key: string): PinData {
  const p = PINS.find((x) => x.key === key);
  if (!p) throw new Error(`unknown pin ${key}`);
  return p;
}
