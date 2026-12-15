//! Runs the wallet crate (bdk_shrincs, shrincsnet/bdk-dev 88a2202a) on the probes in probes.txt (TVS for
//! TASK-000435..438). One output line per probe: <id>|<op>|<debug|release>|<observed>. Panics are caught and
//! reported, never hidden. `chain_iter_probe` is a harness-only shim that makes the private `chain_iter` callable;
//! everything else is the crate's public `internals` API.
use bdk_shrincs::internals::{self, Adrs, Hasher, Node};
use std::panic::{catch_unwind, AssertUnwindSafe};

fn unhex(s: &str) -> Vec<u8> {
    (0..s.len()).step_by(2).map(|i| u8::from_str_radix(&s[i..i + 2], 16).expect("hex")).collect()
}
fn hex(b: &[u8]) -> String { b.iter().map(|x| format!("{:02x}", x)).collect() }
fn node(s: &str) -> Result<Node, String> {
    let v = unhex(s);
    <[u8; 16]>::try_from(v.as_slice()).map_err(|_| format!("not expressible: a {}-byte value where the crate takes Node ([u8; 16])", v.len()))
}
fn panic_text(e: Box<dyn std::any::Any + Send>) -> String {
    let m = e.downcast_ref::<&str>().map(|s| s.to_string()).or_else(|| e.downcast_ref::<String>().cloned()).unwrap_or_default();
    format!("PANIC: {}", m.replace('|', "/").chars().take(160).collect::<String>())
}
macro_rules! num {
    ($s:expr, $t:ty) => {
        match $s.parse::<$t>() { Ok(v) => v, Err(_) => return format!("not expressible: {} does not fit {}", $s, stringify!($t)) }
    };
}

fn main() {
    std::panic::set_hook(Box::new(|_| {}));
    let mode = if cfg!(debug_assertions) { "debug" } else { "release" };
    let text = std::fs::read_to_string("probes.txt").expect("probes.txt");
    for line in text.lines().filter(|l| !l.trim().is_empty()) {
        let f: Vec<&str> = line.split('|').collect();
        let (id, op) = (f[0], f[1]);
        let r = catch_unwind(AssertUnwindSafe(|| -> String {
            match op {
                "twchain" => {
                    let n = match node(f[2]) { Ok(n) => n, Err(e) => return e };
                    let pks = match node(f[5]) { Ok(n) => n, Err(e) => return e };
                    let (a, b) = (num!(f[3], u32), num!(f[4], u32));
                    let adrs = Adrs::wots_tw_hash(num!(f[6], u8), num!(f[7], u64), num!(f[8], u32), num!(f[9], u32), 0);
                    hex(&internals::chain_iter_probe(&Hasher::new(&pks), n, a, b, adrs))
                }
                "cchain" => {
                    let n = match node(f[2]) { Ok(n) => n, Err(e) => return e };
                    let pks = match node(f[5]) { Ok(n) => n, Err(e) => return e };
                    let (a, b) = (num!(f[3], u32), num!(f[4], u32));
                    let adrs = Adrs::wots_c_hash(num!(f[6], u8), num!(f[7], u64), num!(f[8], u32), 0);
                    hex(&internals::chain_iter_probe(&Hasher::new(&pks), n, a, b, adrs))
                }
                "twpkfromsig" => {
                    let sig = unhex(f[2]);
                    let msg = match node(f[3]) { Ok(n) => n, Err(e) => return e };
                    let pks = match node(f[4]) { Ok(n) => n, Err(e) => return e };
                    hex(&internals::wots_tw_pubkey_from_sig(&Hasher::new(&pks), &sig, &msg, num!(f[5], u8), num!(f[6], u64), num!(f[7], u32)))
                }
                "twpkgen" => {
                    let sk = match node(f[2]) { Ok(n) => n, Err(e) => return e };
                    let pks = match node(f[3]) { Ok(n) => n, Err(e) => return e };
                    hex(&internals::wots_tw_pubkey_gen(&Hasher::new(&pks), &sk, num!(f[4], u8), num!(f[5], u64), num!(f[6], u32)))
                }
                "grind" => {
                    let pks = match node(f[2]) { Ok(n) => n, Err(e) => return e };
                    let d = unhex(f[3]);
                    let dig = match <[u8; 32]>::try_from(d.as_slice()) {
                        Ok(x) => x,
                        Err(_) => return format!("not expressible: a {}-byte digest where the crate takes &[u8; 32]", d.len()),
                    };
                    match internals::wots_c_grind_to_constant_sum(&Hasher::new(&pks), &dig, num!(f[4], u8), num!(f[5], u64)) {
                        Some((c, idx)) => format!("counter={} sum={} indexes={:?}", c, idx.iter().sum::<u32>(), idx),
                        None => "None (exhausted)".into(),
                    }
                }
                "xmssroot" => {
                    let sk = match node(f[2]) { Ok(n) => n, Err(e) => return e };
                    let pks = match node(f[3]) { Ok(n) => n, Err(e) => return e };
                    hex(&internals::xmss_root(&Hasher::new(&pks), &sk, num!(f[4], u8), num!(f[5], u64)))
                }
                _ => format!("unknown op {}", op),
            }
        }));
        println!("{}|{}|{}|{}", id, op, mode, r.unwrap_or_else(panic_text));
    }
}
