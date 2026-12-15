// Runs the SHRINCSNET node verifier (src/crypto/shrincs.cpp at d8b78453, compiled as is, asserts on) on the
// verify vectors in wallet.txt, and probes its internal Nibbles<COUNT> helper (the node's base_2b, b = 4).
// Each probe runs in a forked child so an assert abort is reported, not fatal.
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
int main() {
    std::ifstream in("wallet.txt"); std::string line;
    while (std::getline(in, line)) {
        std::vector<std::string> f; size_t a = 0, b;
        while ((b = line.find('|', a)) != std::string::npos) { f.push_back(line.substr(a, b - a)); a = b + 1; }
        f.push_back(line.substr(a));
        if (f.size() >= 6 && f[1] == "verify") {
            auto m = unhex(f[2]), s = unhex(f[3]), c = unhex(f[4]), k = unhex(f[5]);
            std::string r = child([&] { return std::string(shrincs::Verify(m, s, c, k) ? "true" : "false"); });
            printf("%s|verify|node|%s\n", f[0].c_str(), r.c_str());
        }
    }
    // Nibbles<COUNT>(x): the node's only base_2b, b fixed at 4.
    auto nib = [](auto arr) { std::string r = "["; for (size_t i = 0; i < arr.size(); ++i) r += (i ? ", " : "") + std::to_string(arr[i]); return r + "]"; };
    std::vector<unsigned char> x16; for (int i = 0xF0; i < 0x100; ++i) x16.push_back(i);
    std::vector<unsigned char> xab{0xAB}, xe;
    printf("434-b4-n32|base2b|node|%s\n", child([&] { return nib(shrincs::Nibbles<32>(shrincs::Bytes{x16})); }).c_str());
    printf("434-outlen1-inside|base2b|node|%s\n", child([&] { return nib(shrincs::Nibbles<1>(shrincs::Bytes{x16})); }).c_str());
    printf("434-short-x|base2b|node|%s\n", child([&] { return nib(shrincs::Nibbles<4>(shrincs::Bytes{xab})); }).c_str());
    printf("434-empty-x|base2b|node|%s\n", child([&] { return nib(shrincs::Nibbles<2>(shrincs::Bytes{xe})); }).c_str());
    printf("434-outlen0|base2b|node|%s\n", child([&] { return nib(shrincs::Nibbles<0>(shrincs::Bytes{x16})); }).c_str());
    return 0;
}
