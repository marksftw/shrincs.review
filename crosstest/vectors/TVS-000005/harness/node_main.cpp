// Runs the SHRINCSNET node verifier code (src/crypto/shrincs.cpp at d8b78453, compiled as is, asserts on) on the
// probes in probes.txt (TVS for TASK-000435..438). The node is verify-only and has no chain, grind or xmss_node
// function: `twpkfromsig` calls the node's own wots_tw_pubkey_from_sig; `twchain`, `cchain` and `grind` are
// ASSEMBLED here from the node's Hasher::Chain, Hasher::Grind and Nibbles (labelled so in the output); `twpkgen` and
// `xmssroot` have no node counterpart. Each probe runs in a forked child so an assert abort is reported, not fatal.
#include "src/crypto/shrincs.cpp"
#include <cstdio>
#include <fstream>
#include <string>
#include <vector>
#include <sys/wait.h>
#include <unistd.h>
static std::vector<unsigned char> unhex(const std::string& s) {
    std::vector<unsigned char> v;
    for (size_t i = 0; i + 1 < s.size(); i += 2) v.push_back((unsigned char)std::stoi(s.substr(i, 2), nullptr, 16));
    return v;
}
static std::string hex(const unsigned char* p, size_t n) {
    static const char* d = "0123456789abcdef"; std::string r;
    for (size_t i = 0; i < n; ++i) { r += d[p[i] >> 4]; r += d[p[i] & 15]; }
    return r;
}
template <typename F> static std::string child(F f) {
    fflush(stdout);
    int p[2]; if (pipe(p)) return "pipe failed";
    pid_t pid = fork();
    if (pid == 0) { close(p[0]); std::string r = f(); (void)!write(p[1], r.data(), r.size()); _exit(0); }
    close(p[1]); std::string r; char buf[4096]; ssize_t n;
    while ((n = read(p[0], buf, sizeof buf)) > 0) r.append(buf, n);
    close(p[0]); int st = 0; waitpid(pid, &st, 0);
    if (WIFSIGNALED(st)) return "ABORT (signal " + std::to_string(WTERMSIG(st)) + ", assert)";
    return r;
}
static bool fits(const std::string& s, unsigned long long max) {
    try { size_t k; unsigned long long v = std::stoull(s, &k); return k == s.size() && v <= max; } catch (...) { return false; }
}
static shrincs::Node to_node(const std::vector<unsigned char>& v) { shrincs::Node n{}; std::copy_n(v.begin(), std::min<size_t>(16, v.size()), n.begin()); return n; }

int main() {
    std::ifstream in("probes.txt"); std::string line;
    while (std::getline(in, line)) {
        std::vector<std::string> f; size_t a = 0, b;
        while ((b = line.find('|', a)) != std::string::npos) { f.push_back(line.substr(a, b - a)); a = b + 1; }
        f.push_back(line.substr(a));
        const std::string& id = f[0]; const std::string& op = f[1];
        std::string r;
        if (op == "twchain" || op == "cchain") {
            bool tw = op == "twchain";
            // u32 start/stop, u8 height/layer, u64 index/tree, u32 words
            bool ok = fits(f[3], 0xffffffffULL) && fits(f[4], 0xffffffffULL) && fits(f[6], 0xff) && fits(f[7], ~0ULL)
                      && fits(f[8], 0xffffffffULL) && (!tw || fits(f[9], 0xffffffffULL));
            if (!ok) r = "not expressible: an argument does not fit the node's integer types";
            else r = "assembled from Hasher::Chain (the node's loop is inline, cpp:194 / cpp:310, with constant bounds): " + child([&] {
                auto nv = unhex(f[2]), pv = unhex(f[5]);
                shrincs::Hasher h{shrincs::Bytes{pv}};
                shrincs::Node node = to_node(nv);
                unsigned long long s = std::stoull(f[3]), e = std::stoull(f[4]);
                for (unsigned long long j = s; j < e; ++j) {
                    if (tw) h.Chain({.height = (uint8_t)std::stoul(f[6]), .index = std::stoull(f[7]), .type = shrincs::SL_WOTS_TW_HASH,
                                     .word1 = (uint32_t)std::stoul(f[8]), .word2 = (uint32_t)std::stoul(f[9]), .word3 = (uint32_t)j}, node);
                    else h.Chain({.height = (uint8_t)std::stoul(f[6]), .index = std::stoull(f[7]), .type = shrincs::SF_WOTS_C_HASH,
                                  .word2 = (uint32_t)std::stoul(f[8]), .word3 = (uint32_t)j}, node);
                }
                return hex(node.data(), node.size());
            });
        } else if (op == "twpkfromsig") {
            r = child([&] {
                auto sig = unhex(f[2]), msg = unhex(f[3]), pv = unhex(f[4]);
                shrincs::Hasher h{shrincs::Bytes{pv}};
                shrincs::Node pk = shrincs::wots_tw_pubkey_from_sig(h, shrincs::Bytes{sig}, to_node(msg), (uint8_t)std::stoul(f[5]), std::stoull(f[6]), (uint32_t)std::stoul(f[7]));
                return hex(pk.data(), pk.size());
            });
        } else if (op == "grind") {
            r = "assembled from Hasher::Grind and Nibbles (the node has no grind; its map is inline, cpp:297-301): " + child([&] {
                auto pv = unhex(f[2]), dv = unhex(f[3]);
                shrincs::Hasher h{shrincs::Bytes{pv}};
                for (unsigned c = 0; c <= 0xffff; ++c) {
                    const shrincs::Node hashed{h.Grind({.height = (uint8_t)std::stoul(f[4]), .index = std::stoull(f[5]), .type = shrincs::SF_WOTS_C_GRIND}, shrincs::Bytes{dv}, (uint16_t)c)};
                    const auto idx{shrincs::Nibbles<shrincs::WOTS_C_CHAIN_COUNT>(hashed)};
                    unsigned sum = 0; for (auto x : idx) sum += x;
                    if (sum == shrincs::WOTS_C_CONSTANT_SUM) {
                        std::string s = "counter=" + std::to_string(c) + " sum=" + std::to_string(sum) + " indexes=[";
                        for (size_t i = 0; i < idx.size(); ++i) s += (i ? ", " : "") + std::to_string(idx[i]);
                        return s + "]";
                    }
                }
                return std::string("none of 2**16 counters");
            });
        } else if (op == "twpkgen") {
            r = "not reachable: the node is verify-only (src/crypto/shrincs.h:19), no WOTS-TW key generation";
        } else if (op == "xmssroot") {
            r = "not reachable: the node is verify-only, no xmss_node or tree generation";
        } else continue;
        printf("%s|%s|node|%s\n", id.c_str(), op.c_str(), r.c_str());
    }
    return 0;
}
