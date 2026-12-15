//! Runs the wallet crate (bdk_shrincs, shrincsnet/bdk-dev 88a2202a) on the vectors in wallet.txt.
//! One output line per vector: <id>|<op>|<observed>. Panics are caught and reported, never hidden.
use bdk_shrincs::{internals, keygen, sign, signature_kind, verify, PublicKey, SecretKey, SignatureKind, Structure};
use bdk_shrincs::{BXMSS_MAX_DEPTH, STATEFUL_SIGNATURE_SIZE_MAX, STATELESS_SIGNATURE_SIZE};
use std::panic::{catch_unwind, AssertUnwindSafe};

fn unhex(s: &str) -> Vec<u8> {
    (0..s.len()).step_by(2).map(|i| u8::from_str_radix(&s[i..i + 2], 16).expect("hex")).collect()
}
fn hex(b: &[u8]) -> String { b.iter().map(|x| format!("{:02x}", x)).collect() }
fn seed() -> [u8; 48] { let mut s = [0u8; 48]; for (i, b) in s.iter_mut().enumerate() { *b = i as u8; } s }
fn key(name: &str) -> (SecretKey, PublicKey) {
    let depth: u8 = name[1..].parse().expect("depth");
    let st = if name.starts_with('B') { Structure::balanced(depth).expect("balanced") } else { Structure::unbalanced(depth) };
    keygen(&seed(), st).expect("keygen")
}
fn panic_text(e: Box<dyn std::any::Any + Send>) -> String {
    let m = e.downcast_ref::<&str>().map(|s| s.to_string()).or_else(|| e.downcast_ref::<String>().cloned()).unwrap_or_default();
    format!("PANIC: {}", m.replace('|', "/").chars().take(140).collect::<String>())
}

fn main() {
    std::panic::set_hook(Box::new(|_| {}));
    let mode = if cfg!(debug_assertions) { "debug" } else { "release" };
    let text = std::fs::read_to_string("wallet.txt").expect("wallet.txt");
    for line in text.lines().filter(|l| !l.trim().is_empty()) {
        let f: Vec<&str> = line.split('|').collect();
        let (id, op) = (f[0], f[1]);
        let r = catch_unwind(AssertUnwindSafe(|| -> String {
            match op {
                "verify" => {
                    let (msg, sig, ctx, pk) = (unhex(f[2]), unhex(f[3]), unhex(f[4]), unhex(f[5]));
                    match PublicKey::from_slice(&pk) {
                        Ok(pk) => verify(&msg, &sig, &ctx, &pk).to_string(),
                        Err(e) => format!("PublicKey::from_slice Err({:?}) (verify takes &PublicKey; a {}-byte key cannot reach it)", e, pk.len()),
                    }
                }
                "sign" | "signkind" => {
                    let (msg, ctx) = (unhex(f[2]), unhex(f[3]));
                    let (sk, _) = key(f[4]);
                    let ctr: u64 = f[5].parse().expect("ctr");
                    match sign(&msg, &ctx, &sk, Some(ctr), None) {
                        Err(e) => format!("Err({:?})", e),
                        Ok(sig) if op == "signkind" => match signature_kind(&sig) {
                            Some(SignatureKind::Stateless) => format!("stateless signature, {} bytes", sig.len()),
                            other => format!("{:?}, {} bytes", other, sig.len()),
                        },
                        Ok(sig) => if hex(&sig) == f[6] { "identical to the R1 signature".into() } else { format!("DIFFERS from R1 ({} bytes)", sig.len()) },
                    }
                }
                "keygen" => {
                    let st = unhex(f[2]);
                    match Structure::from_bytes([st[0], st[1]]) {
                        Err(e) => format!("Structure::from_bytes Err({:?})", e),
                        Ok(s) => match keygen(&seed(), s) {
                            Ok((sk, pk)) => {
                                let stateless = match sign(b"x", b"", &sk, Some(0), None) {
                                    Ok(sig) => format!("{:?}", signature_kind(&sig)),
                                    Err(e) => format!("Err({:?})", e),
                                };
                                format!("Ok (pubkey {}..; sign at state_ctr 0 gives {})", &hex(&pk.to_bytes())[..16], stateless)
                            }
                            Err(e) => format!("keygen Err({:?})", e),
                        },
                    }
                }
                "base2b" => {
                    let (x, b, n) = (unhex(f[2]), f[3].parse::<u32>().unwrap(), f[4].parse::<usize>().unwrap());
                    let mut out = vec![0u32; n];
                    internals::base_2b(&x, b, &mut out);
                    format!("{:?}", out)
                }
                "const110" => format!("BXMSS_MAX_DEPTH = {} (FXMSS_INDEX_BITS is private, 64 at lib.rs:84): {}", BXMSS_MAX_DEPTH, BXMSS_MAX_DEPTH <= 64),
                "const150" => format!("STATEFUL_SIGNATURE_SIZE_MAX {} < STATELESS_SIGNATURE_SIZE {}: {}", STATEFUL_SIGNATURE_SIZE_MAX, STATELESS_SIGNATURE_SIZE, STATEFUL_SIGNATURE_SIZE_MAX < STATELESS_SIGNATURE_SIZE),
                _ => format!("unknown op {}", op),
            }
        }));
        println!("{}|{}|{}|{}", id, op, mode, r.unwrap_or_else(panic_text));
    }
}
