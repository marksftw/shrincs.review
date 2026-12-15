// Timing of the node's own hash code (shrincsnet/bitcoin-dev @ d8b78453, src/crypto) on stack elements of
// 6000 bytes (P2MR PQC leaf limit) and 520 bytes (BIP 342 limit). Each iteration models one
// OP_DUP OP_<hash> OP_DROP step: copy the element, hash the copy. Written by the reviewer; runs offline.
#include <crypto/ripemd160.h>
#include <crypto/sha1.h>
#include <crypto/sha256.h>

#include <chrono>
#include <cstdio>
#include <cstring>
#include <string>
#include <vector>

template <typename H>
static double run(size_t size, long iters, unsigned char* sink)
{
    std::vector<unsigned char> elem(size, 0x5a);
    unsigned char out[H::OUTPUT_SIZE];
    auto t0 = std::chrono::steady_clock::now();
    for (long i = 0; i < iters; ++i) {
        std::vector<unsigned char> dup(elem);  // OP_DUP copies the element
        H().Write(dup.data(), dup.size()).Finalize(out);
        sink[0] ^= out[0];
    }
    auto t1 = std::chrono::steady_clock::now();
    return std::chrono::duration<double>(t1 - t0).count();
}

int main()
{
    std::string impl = SHA256AutoDetect();
    std::printf("sha256 implementation: %s\n", impl.c_str());
    unsigned char sink[1] = {0};
    // Iterations: 3 script bytes per step. A 400,000-weight-unit standard transaction with one input and one
    // P2MR output holds 131,192 steps next to one 6000-byte witness element (6,421 weight units of fixed
    // parts), and a P2TR 0xc0 spend holds 133,019 steps next to one 520-byte pushed element (941 fixed: 418 of transaction parts plus the 523-byte push).
    const long steps_6000 = 131192;
    const long steps_520 = 133019;
    struct Row { const char* name; size_t size; long iters; double secs; };
    std::vector<Row> rows;
    for (int rep = 0; rep < 5; ++rep) {
        rows.push_back({"SHA256", 6000, steps_6000, run<CSHA256>(6000, steps_6000, sink)});
        rows.push_back({"SHA256", 520, steps_520, run<CSHA256>(520, steps_520, sink)});
        rows.push_back({"RIPEMD160", 6000, steps_6000, run<CRIPEMD160>(6000, steps_6000, sink)});
        rows.push_back({"RIPEMD160", 520, steps_520, run<CRIPEMD160>(520, steps_520, sink)});
        rows.push_back({"SHA1", 6000, steps_6000, run<CSHA1>(6000, steps_6000, sink)});
        rows.push_back({"SHA1", 520, steps_520, run<CSHA1>(520, steps_520, sink)});
    }
    std::printf("hash,element_bytes,steps_per_400kWU_tx,seconds_per_tx,ns_per_step\n");
    for (const auto& r : rows) {
        std::printf("%s,%zu,%ld,%.3f,%.0f\n", r.name, r.size, r.iters, r.secs, r.secs * 1e9 / r.iters);
    }
    std::printf("sink %d\n", (int)sink[0]);
    return 0;
}
