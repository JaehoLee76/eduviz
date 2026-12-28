"""0024 분할정복·다항식·백트래킹 실계산 검증 스크립트."""
import math
import cmath

# §1 카라츠바: 1234 * 5678
x, y = 1234, 5678
x1, x0 = 12, 34
y1, y0 = 56, 78
z2 = x1 * y1
z0 = x0 * y0
z1 = (x1 + x0) * (y1 + y0) - z2 - z0
kar_res = z2 * 10000 + z1 * 100 + z0
assert kar_res == x * y

# §2 스트라센: 2x2 행렬곱 A*B
A = [[1, 3], [7, 5]]
B = [[6, 8], [4, 2]]
M1 = (A[0][0] + A[1][1]) * (B[0][0] + B[1][1])
M2 = (A[1][0] + A[1][1]) * B[0][0]
M3 = A[0][0] * (B[0][1] - B[1][1])
M4 = A[1][1] * (B[1][0] - B[0][0])
M5 = (A[0][0] + A[0][1]) * B[1][1]
M6 = (A[1][0] - A[0][0]) * (B[0][0] + B[0][1])
M7 = (A[0][1] - A[1][1]) * (B[1][0] + B[1][1])
C = [
    [M1 + M4 - M5 + M7, M3 + M5],
    [M2 + M4, M1 - M2 + M3 + M6],
]
assert C == [[18, 14], [62, 66]]

# §3~§4 FFT 다항식 곱: (1 + 2x) * (3 + 4x) = 3 + 10x + 8x^2
def fft(a, inv=False):
    n = len(a)
    if n == 1:
        return a
    even = fft(a[0::2], inv)
    odd = fft(a[1::2], inv)
    ang = 2 * math.pi / n * (-1 if inv else 1)
    w, wn = 1, cmath.exp(1j * ang)
    y_out = [0] * n
    for k in range(n // 2):
        y_out[k] = even[k] + w * odd[k]
        y_out[k + n // 2] = even[k] - w * odd[k]
        w *= wn
    return y_out

fa = fft([1, 2, 0, 0])
fb = fft([3, 4, 0, 0])
fc = fft([fa[i] * fb[i] for i in range(4)], inv=True)
fft_res = [round(c.real / 4) for c in fc]
assert fft_res == [3, 10, 8, 0]

# §5 NTT (mod 998244353, g=3)
MOD = 998244353
def ntt(a, inv=False):
    n = len(a)
    a = a[:]
    j = 0
    for i in range(1, n):
        bit = n >> 1
        while j & bit:
            j ^= bit
            bit >>= 1
        j ^= bit
        if i < j:
            a[i], a[j] = a[j], a[i]
    length = 2
    while length <= n:
        wlen = pow(3, (MOD - 1) // length, MOD)
        if inv:
            wlen = pow(wlen, MOD - 2, MOD)
        for i in range(0, n, length):
            w = 1
            for k in range(length // 2):
                u = a[i + k]
                v = a[i + k + length // 2] * w % MOD
                a[i + k] = (u + v) % MOD
                a[i + k + length // 2] = (u - v) % MOD
                w = w * wlen % MOD
        length <<= 1
    if inv:
        inv_n = pow(n, MOD - 2, MOD)
        a = [x * inv_n % MOD for x in a]
    return a

na = ntt([1, 2, 0, 0])
nb = ntt([3, 4, 0, 0])
ntt_res = ntt([na[i] * nb[i] % MOD for i in range(4)], inv=True)
assert ntt_res == [3, 10, 8, 0]

# §6 WHT (XOR 합성곱): [1, 2, 0, 0] * [3, 4, 0, 0] -> [3+8=11, 4+6=10, 0, 0]
def wht(a, inv=False):
    n = len(a)
    a = a[:]
    h = 1
    while h < n:
        for i in range(0, n, h * 2):
            for j in range(i, i + h):
                u, v = a[j], a[j + h]
                a[j] = u + v
                a[j + h] = u - v
        h *= 2
    if inv:
        a = [x // n for x in a]
    return a

wa = wht([1, 2, 0, 0])
wb = wht([3, 4, 0, 0])
wht_res = wht([wa[i] * wb[i] for i in range(4)], inv=True)
assert wht_res == [11, 10, 0, 0]

# §10 N-퀸 해 개수
def nqueens_count(n):
    cnt = 0
    cols, d1, d2 = set(), set(), set()
    def dfs(r):
        nonlocal cnt
        if r == n:
            cnt += 1
            return
        for c in range(n):
            if c in cols or (r - c) in d1 or (r + c) in d2:
                continue
            cols.add(c); d1.add(r - c); d2.add(r + c)
            dfs(r + 1)
            cols.remove(c); d1.remove(r - c); d2.remove(r + c)
    dfs(0)
    return cnt

nq = {n: nqueens_count(n) for n in range(1, 9)}
assert nq == {1: 1, 2: 0, 3: 0, 4: 2, 5: 10, 6: 4, 7: 40, 8: 92}

print("ALL_0024_CALCS_OK", kar_res, C, fft_res, ntt_res, wht_res, nq)
